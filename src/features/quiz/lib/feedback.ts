import { useSyncExternalStore } from "react";
import { prefersReducedMotion } from "@/features/motion/lib/gsap";

/*
 * Umpan balik suara dan getar untuk jawaban kuis. Nadanya dibuat langsung dengan Web Audio,
 * jadi tidak ada file suara yang diunduh. Semua kegagalan diabaikan: kuis tetap jalan tanpa suara.
 */

const SOUND_KEY = "belajar:suara-kuis";
const listeners = new Set<() => void>();
let audio: AudioContext | null = null;

function readSound(): boolean {
  try {
    return localStorage.getItem(SOUND_KEY) !== "off";
  } catch {
    return true;
  }
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  window.addEventListener("storage", listener);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", listener);
  };
}

/** Pilihan suara efek pelajar. Nyala kecuali pernah dimatikan; diingat di browser ini. */
export function useQuizSound(): [boolean, (on: boolean) => void] {
  const on = useSyncExternalStore(subscribe, readSound, () => true);
  const set = (next: boolean) => {
    try {
      localStorage.setItem(SOUND_KEY, next ? "on" : "off");
    } catch {
      // Penyimpanan diblokir: pilihannya berlaku sampai halaman ditutup saja.
    }
    listeners.forEach((listener) => listener());
  };
  return [on, set];
}

/**
 * Menyiapkan audio di dalam klik pelajar. Safari hanya mengizinkan audio yang dimulai dari
 * gestur langsung, sedangkan nadanya baru diputar setelah server menjawab.
 */
export function primeSound() {
  try {
    audio ??= new AudioContext();
    if (audio.state === "suspended") void audio.resume();
  } catch {
    audio = null;
  }
}

function note(
  ctx: AudioContext,
  start: number,
  from: number,
  to: number,
  length: number,
  type: OscillatorType,
) {
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(from, start);
  osc.frequency.exponentialRampToValueAtTime(to, start + length);
  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.exponentialRampToValueAtTime(0.16, start + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + length);
  osc.connect(gain).connect(ctx.destination);
  osc.start(start);
  osc.stop(start + length + 0.02);
}

/** "Ding" naik untuk jawaban benar (makin tinggi saat beruntun), dengung turun untuk yang salah. */
export function playAnswerSound(correct: boolean, streak: number) {
  if (!audio) return;
  try {
    const now = audio.currentTime;
    if (correct) {
      const lift = 2 ** (Math.min(Math.max(streak - 1, 0), 7) / 12);
      note(audio, now, 660 * lift, 660 * lift, 0.12, "sine");
      note(audio, now + 0.09, 990 * lift, 990 * lift, 0.24, "sine");
    } else {
      note(audio, now, 220, 130, 0.3, "triangle");
    }
  } catch {
    // Audio tidak tersedia: lewati.
  }
}

/** Getar singkat di ponsel. Dilewati jika pelajar meminta gerak dikurangi. */
export function vibrateAnswer(correct: boolean) {
  if (prefersReducedMotion() || !("vibrate" in navigator)) return;
  navigator.vibrate(correct ? 30 : [60, 50, 60]);
}
