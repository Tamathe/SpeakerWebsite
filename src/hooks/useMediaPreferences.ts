import { useSyncExternalStore } from "react";

interface NetworkInformation extends EventTarget {
  readonly saveData?: boolean;
}

type NavigatorWithConnection = Navigator & {
  readonly connection?: NetworkInformation;
};

export interface MediaPreferences {
  readonly preferencesKnown: boolean;
  readonly reduceMotion: boolean;
  readonly saveData: boolean;
  readonly allowAutoplay: boolean;
}

const KNOWN = 4;
const REDUCE_MOTION = 1;
const SAVE_DATA = 2;

function subscribe(onStoreChange: () => void): () => void {
  const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
  const connection = (navigator as NavigatorWithConnection).connection;
  mediaQuery.addEventListener("change", onStoreChange);
  connection?.addEventListener("change", onStoreChange);
  return () => {
    mediaQuery.removeEventListener("change", onStoreChange);
    connection?.removeEventListener("change", onStoreChange);
  };
}

function getBrowserSnapshot(): number {
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const saveData = (navigator as NavigatorWithConnection).connection?.saveData === true;
  return KNOWN | (reduceMotion ? REDUCE_MOTION : 0) | (saveData ? SAVE_DATA : 0);
}

function getServerSnapshot(): number {
  return 0;
}

export function useMediaPreferences(): MediaPreferences {
  const snapshot = useSyncExternalStore(subscribe, getBrowserSnapshot, getServerSnapshot);
  const preferencesKnown = (snapshot & KNOWN) !== 0;
  const reduceMotion = (snapshot & REDUCE_MOTION) !== 0;
  const saveData = (snapshot & SAVE_DATA) !== 0;
  return {
    preferencesKnown,
    reduceMotion,
    saveData,
    allowAutoplay: preferencesKnown && !reduceMotion && !saveData,
  };
}
