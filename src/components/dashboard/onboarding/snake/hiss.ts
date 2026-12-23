const NOISE_FREQUENCY_HZ = 5200;
const ATTACK_SECONDS = 0.04;
const VIBRATION_MS = 25;

export interface Hiss {
  play: (volume?: number, duration?: number) => void;
  dispose: () => void;
}

/** The AudioContext is created on the first tap: browsers block audio started without a gesture. */
export function createHiss(enabled: boolean): Hiss {
  let context: AudioContext | null = null;

  const playNoise = (volume: number, duration: number): void => {
    if (typeof AudioContext === "undefined") return;
    context ??= new AudioContext();
    context.resume().catch(() => undefined);
    const buffer = context.createBuffer(1, (context.sampleRate * duration) | 0, context.sampleRate);
    const channel = buffer.getChannelData(0);
    for (let i = 0; i < channel.length; i++) channel[i] = Math.random() * 2 - 1;
    const source = context.createBufferSource();
    source.buffer = buffer;
    const filter = context.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.value = NOISE_FREQUENCY_HZ;
    filter.Q.value = 0.7;
    const gain = context.createGain();
    const start = context.currentTime;
    gain.gain.setValueAtTime(0, start);
    gain.gain.linearRampToValueAtTime(volume, start + ATTACK_SECONDS);
    gain.gain.exponentialRampToValueAtTime(0.001, start + duration);
    source.connect(filter).connect(gain).connect(context.destination);
    source.start();
  };

  return {
    play: (volume = 0.2, duration = 0.75) => {
      if (enabled) {
        try {
          playNoise(volume, duration);
        } catch {
          // Audio is decoration: a blocked or broken AudioContext must not stop the tour.
        }
      }
      if (typeof navigator !== "undefined") navigator.vibrate?.(VIBRATION_MS);
    },
    dispose: () => {
      context?.close().catch(() => undefined);
      context = null;
    },
  };
}
