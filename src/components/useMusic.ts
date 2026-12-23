"use client";

import { useCallback, useEffect, useRef, useState } from "react";

/**
 * Background music that is only downloaded and started from a tap. If the file
 * is missing or the browser refuses, `available` turns false and the letter
 * carries on in silence.
 */
export function useMusic(src: string, enabled: boolean) {
  const audio = useRef<HTMLAudioElement | null>(null);
  const wanted = useRef(false);
  const [playing, setPlaying] = useState(false);
  const [available, setAvailable] = useState(enabled);

  const stop = useCallback(() => {
    wanted.current = false;
    audio.current?.pause();
    setPlaying(false);
  }, []);

  const play = useCallback(() => {
    if (!enabled) return;
    wanted.current = true;
    let el = audio.current;
    if (!el) {
      el = new Audio(src);
      el.loop = true;
      el.volume = 0.75;
      el.addEventListener("error", () => {
        setAvailable(false);
        setPlaying(false);
      });
      audio.current = el;
    }
    el.play().then(
      () => setPlaying(true),
      () => setPlaying(false),
    );
  }, [enabled, src]);

  const restart = useCallback(() => {
    if (audio.current) audio.current.currentTime = 0;
    play();
  }, [play]);

  useEffect(() => {
    const onVisibility = () => {
      if (document.hidden) audio.current?.pause();
      else if (wanted.current) audio.current?.play().catch(() => {});
    };
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      document.removeEventListener("visibilitychange", onVisibility);
      audio.current?.pause();
      audio.current = null;
    };
  }, []);

  return { playing, available, restart, stop, toggle: () => (playing ? stop() : play()) };
}
