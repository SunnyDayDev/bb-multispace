import { useLayoutEffect, useSyncExternalStore } from "react";

// BB resolves Automatic and may substitute its own list on errors.
// Count actual mounts in this window. Do not change the user's slot picks.
const mounts = { rail: 0, list: 0 };
const observers = new Set<() => void>();
function subscribe(notify: () => void) {
  observers.add(notify);
  return () => {
    observers.delete(notify);
  };
}
function paired() {
  return mounts.rail > 0 && mounts.list > 0;
}
function change(slot: keyof typeof mounts, delta: number) {
  mounts[slot] += delta;
  observers.forEach((notify) => notify());
}

export function usePair(slot?: keyof typeof mounts) {
  useLayoutEffect(() => {
    if (!slot) return;
    change(slot, 1);
    return () => change(slot, -1);
  }, [slot]);
  return useSyncExternalStore(subscribe, paired, () => false);
}

let dismiss: (() => void) | undefined;
export function useDrawer(onNavigate: () => void) {
  useLayoutEffect(() => {
    dismiss = onNavigate;
    return () => {
      if (dismiss === onNavigate) dismiss = undefined;
    };
  }, [onNavigate]);
}
export function dismissDrawer() {
  dismiss?.();
}
