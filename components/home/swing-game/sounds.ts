/** The swing's own little sounds, made on the spot. Only from a tap: browsers keep quiet until then. */
export function swingSounds() {
  let ctx: AudioContext | null = null;
  try {
    ctx = new AudioContext();
  } catch {
    // No audio; the swing still works.
  }
  const c = ctx;
  const out = c?.createDynamicsCompressor();
  if (c && out) out.connect(c.destination);
  const wake = () => {
    if (c?.state === 'suspended') void c.resume().catch(() => {});
  };
  // iOS only lets sound through when a finger comes up, not when it goes down.
  window.addEventListener('pointerup', wake);

  /** One note that slides through `hz`, and fades. */
  const note = (hz: number[], type: OscillatorType, loud: number, long: number, wait = 0) => {
    if (!c || !out) return;
    const [osc, gain, at] = [c.createOscillator(), c.createGain(), c.currentTime + wait];
    osc.type = type;
    osc.frequency.setValueAtTime(hz[0], at);
    hz.slice(1).forEach((f, i) => osc.frequency.exponentialRampToValueAtTime(f, at + (long * (i + 1)) / hz.length));
    gain.gain.setValueAtTime(0, at);
    gain.gain.linearRampToValueAtTime(loud, at + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.001, at + long);
    osc.connect(gain).connect(out);
    osc.start(at);
    osc.stop(at + long + 0.02);
  };
  let air: AudioBuffer | null = null;

  return {
    /** A push. */
    chirp(pitch: number) {
      wake();
      note([390 * pitch, 780 * pitch, 590 * pitch], 'triangle', 0.055, 0.19);
    },
    /** Off they go. */
    whee() {
      note([420, 1500, 1900, 900], 'triangle', 0.06, 0.95);
      note([210, 750, 950, 450], 'sine', 0.05, 0.95);
    },
    /** Right over the top: three notes up, higher every time round. */
    over(times: number) {
      const root = 392 * 2 ** ([0, 2, 4, 7, 9][(times - 1) % 5] / 12 + Math.min(1, Math.floor((times - 1) / 5)));
      [1, 1.25, 1.5].forEach((k, i) => note([root * k], 'square', 0.022, 0.16, i * 0.055));
    },
    /** Air going past, from one ear to the other: a low rush with a thin, high edge on it. The faster, the shorter and brighter. */
    swish(spin: number) {
      const speed = Math.abs(spin);
      const loud = Math.min(1, (speed - 1.5) / 6.5);
      if (!c || !out || loud <= 0.02) return;
      if (!air) {
        air = c.createBuffer(1, c.sampleRate, c.sampleRate);
        const data = air.getChannelData(0);
        for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
      }
      const at = c.currentTime;
      const long = Math.max(0.2, Math.min(0.5, 1.9 / speed));
      const peak = at + long * 0.38;
      const pan = c.createStereoPanner?.();
      pan?.pan.setValueAtTime(-0.7 * Math.sign(spin), at);
      pan?.pan.linearRampToValueAtTime(0.7 * Math.sign(spin), at + long);
      pan?.connect(out);
      const layer = (type: BiquadFilterType, q: number, from: number, to: number, gainTo: number) => {
        const [src, tone, gain] = [c.createBufferSource(), c.createBiquadFilter(), c.createGain()];
        src.buffer = air;
        tone.type = type;
        tone.Q.value = q;
        tone.frequency.setValueAtTime(from, at);
        tone.frequency.exponentialRampToValueAtTime(to, peak);
        tone.frequency.exponentialRampToValueAtTime(from * 0.8, at + long);
        gain.gain.setValueAtTime(0.0005, at);
        gain.gain.exponentialRampToValueAtTime(gainTo, peak);
        gain.gain.exponentialRampToValueAtTime(0.0005, at + long);
        src.connect(tone).connect(gain).connect(pan ?? out);
        src.start(at, Math.random() * 0.4);
        src.stop(at + long + 0.02);
      };
      layer('bandpass', 1.1, 220, 600 + 900 * loud, 0.06 + 0.2 * loud);
      layer('bandpass', 0.8, 1800, 3600 + 2600 * loud, 0.004 + 0.045 * loud);
    },
    close() {
      window.removeEventListener('pointerup', wake);
      void c?.close().catch(() => {});
    },
  };
}
