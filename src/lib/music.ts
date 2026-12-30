// Musiques d'ambiance : Kevin MacLeod, CC BY 4.0, crédits dans le README et à la dernière étape.

const PLAYLIST = ["/musique/soiree-1.mp3", "/musique/soiree-2.mp3"];
const SPEECH = "/musique/discours.mp3";
const SPEECH_UNDER = 0.3;
const SPEECH_OVER = 1.1;

type Track = { element: HTMLAudioElement; gain: GainNode };

let ac: AudioContext | undefined;
let ambience: Track;
let speech: Track;
let base = 0;
const ducks = new Set<number>();

function load(out: AudioNode, src: string): Track {
  const element = new Audio(src);
  const gain = ac!.createGain();
  gain.gain.value = 0;
  ac!.createMediaElementSource(element).connect(gain).connect(out);
  return { element, gain };
}

const fade = ({ gain }: Track, level: number, seconds: number) =>
  gain.gain.setTargetAtTime(level, ac!.currentTime, seconds / 3);

function apply() {
  if (ac) fade(ambience, Math.min(base, ...ducks), 1.5);
}

/** Démarre la musique au premier geste, seul moment où le navigateur l'accepte. */
export function startMusic(context: AudioContext, out: AudioNode) {
  ac = context;
  let index = 0;
  ambience = load(out, PLAYLIST[0]);
  speech = load(out, SPEECH);
  speech.element.preload = "auto";
  speech.element.loop = true;
  // Fichier personnel illisible : retour au morceau d'origine.
  speech.element.onerror = () => {
    if (!speech.element.src.endsWith(SPEECH)) speech.element.src = SPEECH;
  };
  void savedSpeech().then((file) => file && loadSpeech(file));
  ambience.element.onended = () => {
    ambience.element.src = PLAYLIST[++index % PLAYLIST.length];
    void ambience.element.play().catch(() => {});
  };
  void ambience.element.play().catch(() => {});
  apply();
}

export function setAmbience(level: number) {
  base = level;
  apply();
}

/** Baisse le fond jusqu'à l'appel de la fonction renvoyée. */
export function duck(level: number) {
  // Objet Number : deux baisses de même niveau restent distinctes.
  const entry = Object(level) as number;
  ducks.add(entry);
  apply();
  return () => {
    ducks.delete(entry);
    apply();
  };
}

const loadSpeech = (file: Blob | null) => {
  if (!ac) return;
  if (speech.element.src.startsWith("blob:")) URL.revokeObjectURL(speech.element.src);
  speech.element.src = file ? URL.createObjectURL(file) : SPEECH;
};

function store<T>(mode: IDBTransactionMode, run: (files: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  return new Promise((resolve, reject) => {
    const open = indexedDB.open("oscars", 1);
    open.onupgradeneeded = () => open.result.createObjectStore("musique");
    open.onerror = () => reject(open.error);
    open.onsuccess = () => {
      const request = run(open.result.transaction("musique", mode).objectStore("musique"));
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    };
  });
}

/** Le fichier choisi reste dans ce navigateur : il n'est jamais envoyé. */
export const savedSpeech = () =>
  store<File | undefined>("readonly", (files) => files.get("discours")).catch(() => undefined);

export async function chooseSpeech(file: File | null) {
  loadSpeech(file);
  await store<unknown>("readwrite", (files) => (file ? files.put(file, "discours") : files.delete("discours")) as IDBRequest<unknown>).catch(() => {});
}

/** Musique du discours, sous la voix. */
export function startSpeechMusic() {
  const release = duck(0);
  if (ac) {
    speech.element.currentTime = 0;
    void speech.element.play().catch(() => {});
    fade(speech, SPEECH_UNDER, 2);
  }
  let stopped = false;
  return {
    /** Le temps est écoulé : l'orchestre couvre la voix. */
    swell() {
      if (ac && !stopped) fade(speech, SPEECH_OVER, 7);
    },
    stop() {
      stopped = true;
      if (ac) fade(speech, 0, 1.2);
      release();
    },
  };
}
