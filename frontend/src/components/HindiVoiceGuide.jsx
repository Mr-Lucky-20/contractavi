import React, { useState, useEffect, useRef } from 'react';
import { Volume2, Pause } from 'lucide-react';

const WELCOME_AUDIO_SRC = '/audio/hindi/01_welcome_lang.mp3';
const STORAGE_KEY = 'buildplus_welcome_voice_played';

export const HindiVoiceGuide = () => {
  const [isPlaying, setIsPlaying] = useState(false);
  const audioRef = useRef(null);

  useEffect(() => {
    const audio = new Audio(WELCOME_AUDIO_SRC);
    audio.preload = 'auto';
    audioRef.current = audio;

    const onPlay = () => setIsPlaying(true);
    const onPause = () => setIsPlaying(false);
    const onEnded = () => setIsPlaying(false);

    audio.addEventListener('play', onPlay);
    audio.addEventListener('pause', onPause);
    audio.addEventListener('ended', onEnded);

    let alreadyPlayed = false;
    try {
      alreadyPlayed = sessionStorage.getItem(STORAGE_KEY) === '1';
    } catch {}

    let cleaned = false;
    const removeGestureListeners = () => {
      if (cleaned) return;
      cleaned = true;
      window.removeEventListener('pointerdown', playOnFirstTap);
      window.removeEventListener('keydown', playOnFirstTap);
    };

    const markPlayed = () => {
      try {
        sessionStorage.setItem(STORAGE_KEY, '1');
      } catch {}
    };

    const playOnFirstTap = () => {
      removeGestureListeners();
      audio
        .play()
        .then(markPlayed)
        .catch(() => {});
    };

    if (!alreadyPlayed) {
      audio
        .play()
        .then(markPlayed)
        .catch(() => {
          window.addEventListener('pointerdown', playOnFirstTap, { once: true });
          window.addEventListener('keydown', playOnFirstTap, { once: true });
        });
    }

    return () => {
      removeGestureListeners();
      audio.removeEventListener('play', onPlay);
      audio.removeEventListener('pause', onPause);
      audio.removeEventListener('ended', onEnded);
      audio.pause();
    };
  }, []);

  return null;
};

export default HindiVoiceGuide;
