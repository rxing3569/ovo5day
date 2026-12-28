import type { Game } from "./star";
import { watch, onMounted, onBeforeUnmount, type Ref } from "vue";
export function useParkAudio(
  g: Ref<Game>,
  readonlyTab: Ref<boolean>,
  url: string,
) {
  let ctx: AudioContext | undefined,
    music: HTMLAudioElement | undefined,
    gain: GainNode | undefined,
    work: GainNode | undefined;
  function sync() {
    if (!music || !gain) return;
    gain.gain.value = g.value.musicVolume / 100;
    if (
      document.hidden ||
      readonlyTab.value ||
      !g.value.music ||
      !gain.gain.value
    )
      music.pause();
    else if (music.paused) void music.play().catch(() => {});
    if (document.hidden || !g.value.sound || readonlyTab.value) stop();
  }
  function unlock() {
    if (!window.AudioContext || readonlyTab.value) return;
    if (!ctx) {
      ctx = new AudioContext();
      music = new Audio(url);
      music.loop = true;
      gain = ctx.createGain();
      ctx
        .createMediaElementSource(music)
        .connect(gain)
        .connect(ctx.destination);
    }
    if (ctx.state === "suspended") void ctx.resume();
    sync();
  }
  watch(
    () => [
      g.value.music,
      g.value.musicVolume,
      g.value.sound,
      readonlyTab.value,
    ],
    sync,
  );
  onMounted(() => {
    window.addEventListener("click", unlock, true);
    document.addEventListener("visibilitychange", sync);
  });
  onBeforeUnmount(() => {
    window.removeEventListener("click", unlock, true);
    document.removeEventListener("visibilitychange", sync);
    music?.pause();
    void ctx?.close();
  });
  function stop() {
    work?.disconnect();
    work = undefined;
  }
  function build(ms: number) {
    stop();
    if (!ctx || !g.value.sound) return;
    work = ctx.createGain();
    work.gain.value = g.value.volume / 100;
    work.connect(ctx.destination);
    for (const [phase, hz, end, len] of [
      [0, 180, 520, 0.28],
      [0.16, 160, 35, 0.38],
      [0.34, 480, 130, 0.12],
      [0.46, 410, 120, 0.14],
      [0.59, 470, 130, 0.13],
      [0.73, 230, 65, 0.19],
      [0.85, 1320, 1330, 0.36],
    ]) {
      const t = ctx.currentTime + (ms * phase) / 1000,
        o = ctx.createOscillator(),
        v = ctx.createGain();
      o.type = phase === 0.16 ? "sawtooth" : phase > 0.8 ? "sine" : "triangle";
      o.frequency.setValueAtTime(hz, t);
      o.frequency.exponentialRampToValueAtTime(end, t + len);
      v.gain.setValueAtTime(0.0001, t);
      v.gain.linearRampToValueAtTime(
        phase === 0.16 || phase > 0.8 ? 0.12 : 0.36,
        t + 0.008,
      );
      v.gain.exponentialRampToValueAtTime(0.0001, t + len);
      o.connect(v).connect(work);
      o.start(t);
      o.stop(t + len);
    }
  }
  return { build, stop };
}
