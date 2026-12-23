import { create } from "zustand";
import { todayKey } from "@/lib/journal/dates";
import { useJournal } from "@/lib/journal/store";

type TimerMode = "focus" | "break";
type TimerStatus = "idle" | "running" | "paused";

interface TimerState {
  mode: TimerMode;
  status: TimerStatus;
  focusMinutes: number;
  duration: number;
  remaining: number;
  endsAt: number | null;
  label: string;
  justFinished: TimerMode | null;
  setLabel: (label: string) => void;
  setFocusMinutes: (minutes: number) => void;
  start: () => void;
  pause: () => void;
  reset: () => void;
  finish: () => void;
  savePartial: () => void;
  clearNotice: () => void;
}

let tickId: number | null = null;

function stopTick() {
  if (tickId != null && typeof window !== "undefined") {
    window.clearInterval(tickId);
  }
  tickId = null;
}

function startTick() {
  if (typeof window === "undefined" || tickId != null) return;
  tickId = window.setInterval(() => {
    const state = useTimer.getState();
    if (state.status !== "running" || state.endsAt == null) return;
    const left = Math.max(0, Math.round((state.endsAt - Date.now()) / 1000));
    if (left <= 0) {
      state.finish();
      return;
    }
    if (left !== state.remaining) useTimer.setState({ remaining: left });
  }, 250);
}

export const useTimer = create<TimerState>((set, get) => ({
  mode: "focus",
  status: "idle",
  focusMinutes: 25 * 60,
  duration: 25 * 60,
  remaining: 25 * 60,
  endsAt: null,
  label: "Учёба",
  justFinished: null,
  setLabel: (label) => set({ label }),
  setFocusMinutes: (minutes) => {
    const state = get();
    if (state.status === "running") return;
    const seconds = Math.min(180, Math.max(1, Math.round(minutes))) * 60;
    set({
      focusMinutes: seconds,
      mode: "focus",
      duration: seconds,
      remaining: seconds,
      endsAt: null,
      status: "idle",
    });
  },
  start: () => {
    const state = get();
    const remaining = state.remaining > 0 ? state.remaining : state.duration;
    set({
      status: "running",
      remaining,
      endsAt: Date.now() + remaining * 1000,
      justFinished: null,
    });
    startTick();
  },
  pause: () => {
    const state = get();
    if (state.status !== "running" || state.endsAt == null) return;
    const remaining = Math.max(0, Math.round((state.endsAt - Date.now()) / 1000));
    stopTick();
    set({ status: "paused", remaining, endsAt: null });
  },
  reset: () => {
    const state = get();
    stopTick();
    const duration = state.mode === "break" ? 5 * 60 : state.focusMinutes;
    set({ status: "idle", duration, remaining: duration, endsAt: null, justFinished: null });
  },
  finish: () => {
    const state = get();
    if (state.status !== "running") return;
    stopTick();
    if (state.mode === "focus") {
      const minutes = Math.max(1, Math.round(state.duration / 60));
      useJournal.getState().addFocus({
        date: todayKey(),
        minutes,
        label: state.label.trim() || "Фокус",
      });
    }
    const nextMode: TimerMode = state.mode === "focus" ? "break" : "focus";
    const nextDuration = nextMode === "break" ? 5 * 60 : state.focusMinutes;
    set({
      status: "idle",
      mode: nextMode,
      duration: nextDuration,
      remaining: nextDuration,
      endsAt: null,
      justFinished: state.mode,
    });
  },
  savePartial: () => {
    const state = get();
    if (state.mode !== "focus") return;
    const elapsed = state.duration - state.remaining;
    const minutes = Math.round(elapsed / 60);
    if (minutes < 1) return;
    useJournal.getState().addFocus({
      date: todayKey(),
      minutes,
      label: state.label.trim() || "Фокус",
    });
    stopTick();
    set({
      status: "idle",
      remaining: state.focusMinutes,
      duration: state.focusMinutes,
      endsAt: null,
      justFinished: "focus",
    });
  },
  clearNotice: () => set({ justFinished: null }),
}));
