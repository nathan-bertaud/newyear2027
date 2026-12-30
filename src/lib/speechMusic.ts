import { duck, startSpeechMusic } from "./music";
import { isMuted } from "./sound";

/** Thème de fin des Oscars, lu par le lecteur officiel de YouTube. */
const VIDEO = "hA5YwVzFzR8";
const UNDER = 30;
const OVER = 100;
/** Sans lecture au bout de ce délai, le Canon prend le relais. */
const PATIENCE = 5000;
const PLAYING = 1;

type Player = {
  playVideo(): void;
  setVolume(volume: number): void;
  unMute(): void;
  getPlayerState(): number;
  destroy(): void;
};
type YouTube = { Player: new (element: HTMLElement, options: object) => Player };
type YouTubeWindow = Window & { YT?: Partial<YouTube>; onYouTubeIframeAPIReady?: () => void };

let api: Promise<YouTube> | undefined;

function loadApi() {
  return (api ??= new Promise((resolve, reject) => {
    const w = window as YouTubeWindow;
    w.onYouTubeIframeAPIReady = () => resolve(w.YT as YouTube);
    const script = document.createElement("script");
    script.src = "https://www.youtube.com/iframe_api";
    script.onerror = () => {
      api = undefined;
      script.remove();
      reject(new Error("YouTube injoignable"));
    };
    document.head.append(script);
  }));
}

/** Prépare le lecteur dans `box`, pour que `play` démarre sans attente. */
export function prepareSpeechMusic(box: HTMLElement) {
  let player: Player | undefined;
  let ready = false, wanted = false, stopped = false;
  let level = 0, target = UNDER;
  let release: (() => void) | undefined;
  let backup: ReturnType<typeof startSpeechMusic> | undefined;
  let patience: ReturnType<typeof setTimeout> | undefined;

  const drop = () => {
    ready = false;
    player?.destroy();
    player = undefined;
    box.replaceChildren();
    box.dataset.live = "false";
  };
  const fallBack = () => {
    drop();
    if (!wanted || stopped || backup) return;
    backup = startSpeechMusic();
    if (target === OVER) backup.swell();
  };
  const begin = () => {
    if (!ready || !wanted || stopped) return;
    player!.unMute();
    player!.setVolume(0);
    player!.playVideo();
    box.dataset.live = "true";
  };

  loadApi().then(({ Player }) => {
    if (stopped || backup) return;
    const slot = document.createElement("div");
    box.append(slot);
    player = new Player(slot, {
      videoId: VIDEO,
      width: "100%",
      height: "100%",
      playerVars: { controls: 0, disablekb: 1, fs: 0, playsinline: 1, rel: 0 },
      events: {
        onReady: () => {
          ready = true;
          begin();
        },
        onError: fallBack,
      },
    });
  }).catch(fallBack);

  // YouTube n'a pas de fondu : le volume avance par petits pas.
  const fader = setInterval(() => {
    if (!ready || !wanted) return;
    level += (target - level) * 0.05;
    player?.setVolume(isMuted() ? 0 : Math.round(level));
  }, 100);

  // Un clic dans la vignette ne doit pas voler le clavier à la télécommande.
  const keepKeyboard = () => setTimeout(() => {
    if (box.contains(document.activeElement)) window.focus();
  });
  window.addEventListener("blur", keepKeyboard);

  return {
    play() {
      wanted = true;
      release = duck(0);
      begin();
      patience = setTimeout(() => {
        if (!ready || player?.getPlayerState() !== PLAYING) fallBack();
      }, PATIENCE);
    },
    /** Le temps est écoulé : l'orchestre couvre la voix. */
    swell() {
      target = OVER;
      backup?.swell();
    },
    stop() {
      stopped = true;
      clearTimeout(patience);
      clearInterval(fader);
      window.removeEventListener("blur", keepKeyboard);
      drop();
      backup?.stop();
      release?.();
    },
  };
}
