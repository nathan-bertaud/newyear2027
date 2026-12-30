"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { ClientMessage, ErrorCode, PublicState, ServerMessage } from "./protocol";

const PING_EVERY = 20_000;

function socketUrl() {
  const { protocol, hostname, host } = window.location;
  if (process.env.NODE_ENV === "development") return `ws://${hostname}:8799/ws`;
  return `${protocol === "https:" ? "wss" : "ws"}://${host}/ws`;
}

/** `hello` est rejoué à chaque (re)connexion et après une remise à zéro. */
export function useCeremony(hello: () => ClientMessage | null, onClap?: (name: string) => void) {
  const [state, setState] = useState<PublicState | null>(null);
  const [stepStartedAt, setStepStartedAt] = useState(0);
  const [you, setYou] = useState<{ name: string; votes: Record<string, string> } | null>(null);
  const [isHost, setIsHost] = useState(false);
  const [error, setError] = useState<ErrorCode | null>(null);
  const [connected, setConnected] = useState(false);
  const socket = useRef<WebSocket | null>(null);
  const helloRef = useRef(hello);
  const clapRef = useRef(onClap);
  useEffect(() => {
    helloRef.current = hello;
    clapRef.current = onClap;
  });

  useEffect(() => {
    let stopped = false;
    let attempts = 0;
    let retry: ReturnType<typeof setTimeout> | undefined;
    let lastSeen = Date.now();

    const sayHello = (ws: WebSocket) => {
      const msg = helloRef.current();
      if (msg) ws.send(JSON.stringify(msg));
    };

    const connect = () => {
      clearTimeout(retry);
      const ws = new WebSocket(socketUrl());
      socket.current = ws;
      lastSeen = Date.now();

      ws.onopen = () => {
        if (socket.current !== ws) return;
        attempts = 0;
        setConnected(true);
        sayHello(ws);
      };
      ws.onmessage = (event) => {
        if (socket.current !== ws) return;
        lastSeen = Date.now();
        if (event.data === "pong") return;
        const msg = JSON.parse(event.data) as ServerMessage;
        if (msg.type === "state") {
          setState(msg.state);
          setStepStartedAt(Date.now() - msg.state.elapsed);
        }
        else if (msg.type === "clap") clapRef.current?.(msg.name);
        else if (msg.type === "you") {
          setYou({ name: msg.name, votes: msg.votes });
          setError(null);
        } else if (msg.type === "host_ok") {
          setIsHost(true);
          setError(null);
        } else if (msg.type === "reset") {
          setYou(null);
          sayHello(ws);
        } else setError(msg.code);
      };
      ws.onclose = () => {
        if (stopped || socket.current !== ws) return;
        socket.current = null;
        setConnected(false);
        retry = setTimeout(connect, Math.min(5000, 500 * 2 ** attempts++));
      };
    };

    const reconnect = () => {
      const old = socket.current;
      socket.current = null;
      setConnected(false);
      old?.close();
      connect();
    };

    const heartbeat = setInterval(() => {
      const ws = socket.current;
      if (ws?.readyState !== WebSocket.OPEN) return;
      if (Date.now() - lastSeen > PING_EVERY * 2.5) reconnect();
      else ws.send("ping");
    }, PING_EVERY);

    // Au réveil du téléphone, la socket est souvent morte sans le dire.
    const onVisible = () => {
      if (document.visibilityState !== "visible") return;
      const ws = socket.current;
      if (ws?.readyState !== WebSocket.OPEN) return reconnect();
      const askedAt = Date.now();
      ws.send("ping");
      setTimeout(() => {
        if (!stopped && socket.current === ws && lastSeen < askedAt) reconnect();
      }, 2500);
    };

    connect();
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      stopped = true;
      clearTimeout(retry);
      clearInterval(heartbeat);
      document.removeEventListener("visibilitychange", onVisible);
      socket.current?.close();
      socket.current = null;
    };
  }, []);

  const send = useCallback((msg: ClientMessage) => {
    if (socket.current?.readyState !== WebSocket.OPEN) return false;
    socket.current.send(JSON.stringify(msg));
    return true;
  }, []);

  return { state, stepStartedAt, you, isHost, error, connected, send, clearError: useCallback(() => setError(null), []) };
}
