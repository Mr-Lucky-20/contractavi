import { useEffect } from 'react';

const WELCOME_AUDIO_SRC = '/audio/hindi/01_welcome_lang.mp3';
const STORAGE_KEY = 'buildplus_welcome_voice_played';

// Module-level synchronous guard prevents double playback under React 18 StrictMode
let welcomeVoiceStarted = false;
let sharedWelcomeAudio = null;

export const HindiVoiceGuide = () => {
  useEffect(() => {
    if (welcomeVoiceStarted) return;

    try {
      if (sessionStorage.getItem(STORAGE_KEY) === '1') {
        welcomeVoiceStarted = true;
        return;
      }
    } catch {}

    welcomeVoiceStarted = true;
    const audio = new Audio(WELCOME_AUDIO_SRC);
    audio.preload = 'auto';
    sharedWelcomeAudio = audio;

    const markPlayed = () => {
      try {
        sessionStorage.setItem(STORAGE_KEY, '1');
      } catch {}
    };

    let cleaned = false;
    const removeGestureListeners = () => {
      if (cleaned) return;
      cleaned = true;
      window.removeEventListener('pointerdown', playOnFirstTap);
      window.removeEventListener('keydown', playOnFirstTap);
    };

    const playOnFirstTap = () => {
      removeGestureListeners();
      if (!sharedWelcomeAudio) return;
      sharedWelcomeAudio.play().then(markPlayed).catch(() => {});
    };

    audio
      .play()
      .then(markPlayed)
      .catch(() => {
        window.addEventListener('pointerdown', playOnFirstTap, { once: true });
        window.addEventListener('keydown', playOnFirstTap, { once: true });
      });

    return () => {
      removeGestureListeners();
    };
  }, []);

  return null;
};

export default HindiVoiceGuide;
