"use client";

import React, {
  useState,
  useRef,
  useEffect,
  useCallback,
  useImperativeHandle,
  forwardRef,
} from "react";

export interface AudioToggleHandle {
  play: () => void;
}

interface AudioToggleProps {
  visible?: boolean;
}

const AudioToggle = forwardRef<AudioToggleHandle, AudioToggleProps>(function AudioToggle({ visible = true }, ref) {
  const [playing, setPlaying] = useState(false);
  const [ready, setReady] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    const audio = new Audio("/music.mp3");
    audio.loop = true;
    audio.volume = 0.3;
    audio.preload = "auto";
    audio.setAttribute("playsinline", "");
    audioRef.current = audio;
    setReady(true);

    // Resume playback when user returns to the tab (iOS pauses on background)
    const handleVisibility = () => {
      if (document.visibilityState === "visible" && audioRef.current && !audioRef.current.paused) {
        audioRef.current.play().catch(() => {});
      }
    };
    document.addEventListener("visibilitychange", handleVisibility);

    return () => {
      document.removeEventListener("visibilitychange", handleVisibility);
      audio.pause();
      audio.src = "";
    };
  }, []);

  useImperativeHandle(ref, () => ({
    play() {
      if (!audioRef.current) return;
      audioRef.current.play().catch(() => {});
      setPlaying(true);
    },
  }));

  const toggle = useCallback(() => {
    if (!audioRef.current) return;
    if (playing) {
      audioRef.current.pause();
    } else {
      audioRef.current.play().catch(() => {});
    }
    setPlaying((p) => !p);
  }, [playing]);

  if (!ready || !visible) return null;

  return (
    <button
      onClick={toggle}
      className="audio-btn"
      aria-label={playing ? "Pause music" : "Play music"}
      title={playing ? "Pause music" : "Play music"}
    >
      {playing ? (
        <svg viewBox="0 0 24 24" className="w-5 h-5" fill="#1a0e04">
          {/* Bell with sound waves */}
          <path
            d="M12,2 Q8,2 8,8 L8,14 Q8,16 6,18 L18,18 Q16,16 16,14 L16,8 Q16,2 12,2 Z"
            opacity="0.8"
          />
          <circle cx="12" cy="20" r="2" opacity="0.8" />
          <path
            d="M4,10 Q2,10 2,8"
            stroke="#1a0e04"
            strokeWidth="1.5"
            fill="none"
            opacity="0.5"
          />
          <path
            d="M20,10 Q22,10 22,8"
            stroke="#1a0e04"
            strokeWidth="1.5"
            fill="none"
            opacity="0.5"
          />
        </svg>
      ) : (
        <svg viewBox="0 0 24 24" className="w-5 h-5" fill="#1a0e04">
          {/* Bell muted */}
          <path
            d="M12,2 Q8,2 8,8 L8,14 Q8,16 6,18 L18,18 Q16,16 16,14 L16,8 Q16,2 12,2 Z"
            opacity="0.4"
          />
          <circle cx="12" cy="20" r="2" opacity="0.4" />
          <line
            x1="4"
            y1="4"
            x2="20"
            y2="20"
            stroke="#1a0e04"
            strokeWidth="2"
            opacity="0.6"
          />
        </svg>
      )}
    </button>
  );
});

export default AudioToggle;
