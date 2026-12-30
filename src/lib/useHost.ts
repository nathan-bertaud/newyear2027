"use client";

import { useEffect, useRef } from "react";
import { useCeremony } from "./useCeremony";

const CODE_KEY = "oscars.host";

/** Connexion de la régie : le code accepté par le serveur est retenu sur cet appareil. */
export function useHost(onClap?: (name: string) => void) {
  const code = useRef("");
  const ceremony = useCeremony(() => {
    code.current ||= localStorage.getItem(CODE_KEY) ?? "";
    return code.current ? { type: "host", code: code.current } : null;
  }, onClap);
  const { isHost, send, clearError } = ceremony;

  useEffect(() => {
    if (isHost) localStorage.setItem(CODE_KEY, code.current);
  }, [isHost]);

  const login = (value: string) => {
    clearError();
    code.current = value;
    send({ type: "host", code: value });
  };
  return { ...ceremony, login };
}
