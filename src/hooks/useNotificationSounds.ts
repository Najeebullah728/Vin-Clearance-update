import { useCallback, useRef, useEffect } from 'react';

export type NotificationSoundType = 'info' | 'success' | 'warning' | 'error' | 'payment' | 'admin_login' | 'vin_request';

interface NotificationSounds {
  [key: string]: string;
}

// Sound file mappings
const SOUND_FILES: NotificationSounds = {
  info: '/sounds/notification-info.mp3',
  success: '/sounds/notification-success.mp3',
  warning: '/sounds/notification-warning.mp3',
  error: '/sounds/notification-error.mp3',
  payment: '/sounds/notification-payment.mp3',
  admin_login: '/sounds/notification-admin.mp3',
  vin_request: '/sounds/notification-request.mp3',
};

// Fallback to browser beep if audio files are not available
const FALLBACK_FREQUENCIES: { [key: string]: number } = {
  info: 800,
  success: 1000,
  warning: 600,
  error: 400,
  payment: 1200,
  admin_login: 900,
  vin_request: 700,
};

export function useNotificationSounds() {
  const audioCache = useRef<{ [key: string]: HTMLAudioElement }>({});
  const audioContext = useRef<AudioContext | null>(null);
  const isEnabled = useRef(true);

  // Initialize audio context
  useEffect(() => {
    if (typeof window !== 'undefined' && 'AudioContext' in window) {
      audioContext.current = new AudioContext();
    }
  }, []);

  // Preload audio files
  useEffect(() => {
    Object.entries(SOUND_FILES).forEach(([type, src]) => {
      if (typeof window !== 'undefined') {
        const audio = new Audio(src);
        audio.preload = 'auto';
        audio.volume = 0.5; // Set default volume
        audioCache.current[type] = audio;
      }
    });
  }, []);

  // Play beep sound as fallback
  const playBeep = useCallback((frequency: number, duration: number = 200) => {
    if (!audioContext.current || !isEnabled.current) return;

    try {
      const oscillator = audioContext.current.createOscillator();
      const gainNode = audioContext.current.createGain();

      oscillator.connect(gainNode);
      gainNode.connect(audioContext.current.destination);

      oscillator.frequency.value = frequency;
      oscillator.type = 'sine';

      gainNode.gain.setValueAtTime(0.3, audioContext.current.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.current.currentTime + duration / 1000);

      oscillator.start(audioContext.current.currentTime);
      oscillator.stop(audioContext.current.currentTime + duration / 1000);
    } catch (error) {
      console.warn('Failed to play beep sound:', error);
    }
  }, []);

  // Play notification sound
  const playNotificationSound = useCallback((type: NotificationSoundType) => {
    if (!isEnabled.current) return;

    const audio = audioCache.current[type];
    
    if (audio) {
      // Try to play the audio file
      audio.currentTime = 0;
      audio.play().catch((error) => {
        console.warn(`Failed to play ${type} notification sound:`, error);
        // Fallback to beep
        const frequency = FALLBACK_FREQUENCIES[type] || 800;
        playBeep(frequency);
      });
    } else {
      // Fallback to beep if audio file is not available
      const frequency = FALLBACK_FREQUENCIES[type] || 800;
      playBeep(frequency);
    }
  }, [playBeep]);

  // Enable/disable sounds
  const setSoundsEnabled = useCallback((enabled: boolean) => {
    isEnabled.current = enabled;
    // Store preference in localStorage
    if (typeof window !== 'undefined') {
      localStorage.setItem('notificationSoundsEnabled', enabled.toString());
    }
  }, []);

  // Get current sound preference
  const getSoundsEnabled = useCallback(() => {
    if (typeof window !== 'undefined') {
      const stored = localStorage.getItem('notificationSoundsEnabled');
      return stored !== null ? stored === 'true' : true;
    }
    return true;
  }, []);

  // Initialize sound preference from localStorage
  useEffect(() => {
    isEnabled.current = getSoundsEnabled();
  }, [getSoundsEnabled]);

  // Set volume for all cached audio
  const setVolume = useCallback((volume: number) => {
    const clampedVolume = Math.max(0, Math.min(1, volume));
    Object.values(audioCache.current).forEach(audio => {
      audio.volume = clampedVolume;
    });
    
    // Store volume preference
    if (typeof window !== 'undefined') {
      localStorage.setItem('notificationVolume', clampedVolume.toString());
    }
  }, []);

  // Get current volume
  const getVolume = useCallback(() => {
    if (typeof window !== 'undefined') {
      const stored = localStorage.getItem('notificationVolume');
      return stored !== null ? parseFloat(stored) : 0.5;
    }
    return 0.5;
  }, []);

  // Initialize volume from localStorage
  useEffect(() => {
    const volume = getVolume();
    setVolume(volume);
  }, [getVolume, setVolume]);

  return {
    playNotificationSound,
    setSoundsEnabled,
    getSoundsEnabled,
    setVolume,
    getVolume,
    playBeep,
  };
}

export default useNotificationSounds;
