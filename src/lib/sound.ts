// Les effets sont synthétisés ; les musiques sont dans music.ts.
import { startMusic } from "./music";

const MUTE_KEY = "oscars.muted";
const VOLUME = 0.7;

let ctx: AudioContext | undefined;
let master: GainNode;
let noise: AudioBuffer;
let roll: AudioBuffer | undefined;
let reveal: AudioBuffer | undefined;
let muted = false;

/** Insiste jusqu'à réussir : un raté réseau rendrait la révélation muette toute la soirée. */
async function load(ac: AudioContext, name: string): Promise<AudioBuffer> {
  for (;;) {
    try {
      const response = await fetch(`/musique/${name}.mp3`);
      if (response.ok) return await ac.decodeAudioData(await response.arrayBuffer());
    } catch {
      // Nouvel essai ci-dessous.
    }
    await new Promise((resolve) => setTimeout(resolve, 2000));
  }
}

/** À appeler sur un geste : les navigateurs bloquent le son avant. */
export function unlockSound() {
  if (!ctx) {
    ctx = new AudioContext();
    const limiter = ctx.createDynamicsCompressor();
    master = ctx.createGain();
    master.gain.value = muted ? 0 : VOLUME;
    master.connect(limiter).connect(ctx.destination);
    noise = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
    const data = noise.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
    startMusic(ctx, master);
    void load(ctx, "tambour").then((buffer) => (roll = buffer));
    void load(ctx, "revelation").then((buffer) => (reveal = buffer));
  }
  if (ctx.state !== "running") void ctx.resume();
}

export function readMuted() {
  return (muted = localStorage.getItem(MUTE_KEY) === "1");
}

export function setMuted(value: boolean) {
  muted = value;
  localStorage.setItem(MUTE_KEY, value ? "1" : "0");
  if (ctx) master.gain.setTargetAtTime(value ? 0 : VOLUME, ctx.currentTime, 0.03);
}

type Play = (ac: AudioContext, out: GainNode, at: number) => void;

/** Joue une séquence et renvoie de quoi la couper en fondu. */
function play(sequence: Play) {
  if (!ctx || ctx.state !== "running") return () => {};
  const ac = ctx;
  const out = ac.createGain();
  out.connect(master);
  sequence(ac, out, ac.currentTime + 0.02);
  return () => {
    out.gain.setTargetAtTime(0, ac.currentTime, 0.06);
    setTimeout(() => out.disconnect(), 600);
  };
}

function hiss(ac: AudioContext, out: AudioNode, at: number, length: number, volume: number, type: BiquadFilterType, frequency: number) {
  const source = ac.createBufferSource();
  const filter = ac.createBiquadFilter();
  const gain = ac.createGain();
  source.buffer = noise;
  filter.type = type;
  filter.frequency.value = frequency;
  gain.gain.setValueAtTime(volume, at);
  gain.gain.exponentialRampToValueAtTime(0.0001, at + length);
  source.connect(filter).connect(gain).connect(out);
  source.start(at, Math.random());
  source.stop(at + length);
}

function sample(ac: AudioContext, out: AudioNode, at: number, buffer: AudioBuffer | undefined, volume: number) {
  if (!buffer) return;
  const source = ac.createBufferSource();
  const gain = ac.createGain();
  source.buffer = buffer;
  gain.gain.value = volume;
  source.connect(gain).connect(out);
  source.start(at);
}

function boom(ac: AudioContext, out: AudioNode, at: number, volume: number) {
  const osc = ac.createOscillator();
  const gain = ac.createGain();
  osc.frequency.setValueAtTime(130, at);
  osc.frequency.exponentialRampToValueAtTime(42, at + 0.35);
  gain.gain.setValueAtTime(volume, at);
  gain.gain.exponentialRampToValueAtTime(0.0001, at + 0.9);
  osc.connect(gain).connect(out);
  osc.start(at);
  osc.stop(at + 0.9);
}

function brass(ac: AudioContext, out: AudioNode, at: number, length: number, frequency: number, volume: number, slide = 1) {
  const filter = ac.createBiquadFilter();
  const gain = ac.createGain();
  filter.type = "lowpass";
  filter.frequency.setValueAtTime(frequency * 1.5, at);
  filter.frequency.linearRampToValueAtTime(frequency * 5, at + 0.07);
  filter.frequency.linearRampToValueAtTime(frequency * 2.5, at + length);
  gain.gain.setValueAtTime(0, at);
  gain.gain.linearRampToValueAtTime(volume, at + 0.03);
  gain.gain.setValueAtTime(volume, at + length * 0.7);
  gain.gain.linearRampToValueAtTime(0, at + length);
  filter.connect(gain).connect(out);
  for (const detune of [-7, 7]) {
    const osc = ac.createOscillator();
    osc.type = "sawtooth";
    osc.detune.value = detune;
    osc.frequency.setValueAtTime(frequency, at);
    osc.frequency.linearRampToValueAtTime(frequency * slide, at + length);
    osc.connect(filter);
    osc.start(at);
    osc.stop(at + length);
  }
}

/** Roulement de tambour : son coup final tombe `ms` après le départ, sur l'éclair. */
export function drumroll(ms: number) {
  const startedAt = Date.now();
  const stop = play((ac, out, at) => sample(ac, out, at, roll, 1.4));
  // Arrivé au bout, on laisse résonner le coup final.
  return () => {
    if (Date.now() - startedAt < ms - 100) stop();
  };
}

/** Final d'orchestre et salle qui applaudit, une dizaine de secondes. */
export const fanfare = () =>
  play((ac, out, at) => {
    boom(ac, out, at, 0.8);
    sample(ac, out, at, reveal, 1.2);
  });

/** Trombone dépité, quand personne n'a voté. */
export const sadTrombone = () =>
  play((ac, out, at) => {
    [233.1, 220, 207.7].forEach((note, i) => brass(ac, out, at + i * 0.42, 0.38, note, 0.2));
    brass(ac, out, at + 1.26, 1.3, 196, 0.2, 0.9);
  });

/** Une salve d'environ 1,5 s qui s'éteint : plusieurs téléphones forment une vraie salle. */
export const clapSound = () =>
  play((ac, out, at) => {
    for (let t = 0; t < 1.5; t += 0.09 + Math.random() * 0.08) {
      hiss(ac, out, at + t, 0.08 + Math.random() * 0.04, 0.26 * (1 - t / 1.7), "bandpass", 900 + Math.random() * 1000);
    }
  });

/** Un coup par seconde avant minuit. */
export const tick = () =>
  play((ac, out, at) => {
    boom(ac, out, at, 0.8);
    brass(ac, out, at, 0.18, 523.3, 0.12);
  });
