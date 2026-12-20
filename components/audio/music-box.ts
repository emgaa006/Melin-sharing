import { MELODIES, type MelodyId } from "@/lib/melodies";

export interface MusicBox {
  play(id: MelodyId, loops?: number): void;
  stop(): void;
  setMuted(muted: boolean): void;
  isMuted(): boolean;
  dispose(): void;
}

const VOLUME = 0.2;
// Partials of a music-box tine: slightly inharmonic overtones give the metallic shimmer.
const PARTIALS: [number, number][] = [
  [1, 1],
  [2, 0.3],
  [3.01, 0.11],
  [4.17, 0.05],
];

/** A tiny Web Audio music box. Call play() from a user gesture (tap) so browsers allow sound. */
export function createMusicBox(): MusicBox {
  let ctx: AudioContext | null = null;
  let master: GainNode | null = null;
  let timer: ReturnType<typeof setInterval> | null = null;
  let muted = false;

  function ensure(): AudioContext | null {
    if (typeof window === "undefined") return null;
    if (!ctx) {
      const AC =
        window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
      master = ctx.createGain();
      master.gain.value = muted ? 0 : VOLUME;
      const dry = ctx.createGain();
      dry.gain.value = 0.8;
      const wet = ctx.createGain();
      wet.gain.value = 0.32;
      const reverb = ctx.createConvolver();
      reverb.buffer = impulse(ctx, 2.4, 2.6);
      master.connect(dry).connect(ctx.destination);
      master.connect(reverb).connect(wet).connect(ctx.destination);
    }
    if (ctx.state === "suspended") void ctx.resume();
    return ctx;
  }

  function impulse(ac: AudioContext, seconds: number, decay: number): AudioBuffer {
    const length = Math.floor(ac.sampleRate * seconds);
    const buffer = ac.createBuffer(2, length, ac.sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const data = buffer.getChannelData(ch);
      for (let i = 0; i < length; i++) data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / length, decay);
    }
    return buffer;
  }

  function pluck(ac: AudioContext, freq: number, when: number) {
    const env = ac.createGain();
    env.gain.setValueAtTime(0.0001, when);
    env.gain.exponentialRampToValueAtTime(0.9, when + 0.004);
    env.gain.exponentialRampToValueAtTime(0.0001, when + 1.5);
    env.connect(master!);
    for (const [mult, amp] of PARTIALS) {
      const osc = ac.createOscillator();
      osc.type = "sine";
      osc.frequency.value = freq * mult;
      const g = ac.createGain();
      g.gain.value = amp;
      osc.connect(g).connect(env);
      osc.start(when);
      osc.stop(when + 1.6);
    }
  }

  function stop() {
    if (timer) clearInterval(timer);
    timer = null;
  }

  function play(id: MelodyId, loops = 3) {
    stop();
    const ac = ensure();
    const melody = MELODIES[id];
    if (!ac || !melody) return;
    const beat = 60 / melody.bpm;
    let index = 0;
    let played = 0;
    let next = ac.currentTime + 0.08;
    const schedule = () => {
      while (next < ac.currentTime + 0.3) {
        if (index >= melody.notes.length) {
          index = 0;
          played += 1;
          if (played >= loops) {
            stop();
            return;
          }
          next += beat * 4;
          continue;
        }
        const [midi, beats] = melody.notes[index++];
        if (midi !== null) pluck(ac, 440 * Math.pow(2, (midi - 69) / 12), next);
        next += beats * beat;
      }
    };
    schedule();
    timer = setInterval(schedule, 60);
  }

  return {
    play,
    stop,
    setMuted(m) {
      muted = m;
      if (ctx && master) master.gain.setTargetAtTime(m ? 0 : VOLUME, ctx.currentTime, 0.05);
    },
    isMuted: () => muted,
    dispose() {
      stop();
      void ctx?.close();
      ctx = null;
      master = null;
    },
  };
}
