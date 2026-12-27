import { atom, type SetStateAction, type WritableAtom } from "jotai";
import type {
  PreferenceKey,
  PreferenceValue,
} from "../../shared/preferences.js";
import {
  layoutUnavailable,
  preferenceValueAtom,
  schedulePreferenceWrite,
} from "./preferences-sync.js";

export type SyncedPreferenceAtom<Key extends PreferenceKey> = WritableAtom<
  PreferenceValue<Key>,
  [SetStateAction<PreferenceValue<Key>>],
  void
>;

export function createSyncedPreferenceAtom<Key extends PreferenceKey>(
  key: Key,
): SyncedPreferenceAtom<Key> {
  return atom(
    (get) => get(preferenceValueAtom(key)),
    (get, set, update: SetStateAction<PreferenceValue<Key>>) => {
      if (get(layoutUnavailable)) return;
      const valueAtom = preferenceValueAtom(key);
      const previous = get(valueAtom);
      const next = typeof update === "function" ? update(previous) : update;
      if (Object.is(next, previous)) return;
      set(valueAtom, next);
      schedulePreferenceWrite(key, next);
    },
  );
}
