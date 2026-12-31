// The book's two sounds, made on the spot so no two are quite alike: the thud
// of a stamp and the brush of a turning page.
//
// One shared context. Browsers only let it start inside a user gesture, so
// `wakeSounds` is called from the click or key press, and the sounds themselves
// stay silent until that has happened (the book turning by itself on arrival
// makes no noise).

let audio: { ctx: AudioContext; noise: AudioBuffer } | null = null;

export function wakeSounds() {
  if (typeof window === 'undefined') return;
  if (!audio) {
    const Ctx =
      window.AudioContext ??
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctx) return;
    const ctx = new Ctx();
    const noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
    const data = noise.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
    audio = { ctx, noise };
  }
  if (audio.ctx.state === 'suspended') void audio.ctx.resume();
}

function running() {
  return audio && audio.ctx.state === 'running' ? audio : null;
}

function burst(
  at: number,
  type: BiquadFilterType,
  frequency: number,
  q: number,
  peak: number,
  decay: number,
) {
  if (!audio) return;
  const { ctx, noise } = audio;
  const source = ctx.createBufferSource();
  source.buffer = noise;
  const filter = ctx.createBiquadFilter();
  filter.type = type;
  filter.frequency.value = frequency;
  filter.Q.value = q;
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(peak, at);
  gain.gain.exponentialRampToValueAtTime(0.0001, at + decay);
  source.connect(filter).connect(gain).connect(ctx.destination);
  // Start somewhere new in the noise each time.
  source.start(at, Math.random() * 0.8);
  source.stop(at + decay + 0.02);
}

/** Rubber meets paper: a low thud, the slap of contact, then the ink letting go. */
export function playStamp() {
  const a = running();
  if (!a) return;
  const { ctx } = a;
  const t = ctx.currentTime;
  const pitch = 0.88 + Math.random() * 0.24;
  const weight = 0.85 + Math.random() * 0.3;

  const thud = ctx.createOscillator();
  thud.type = 'sine';
  thud.frequency.setValueAtTime(165 * pitch, t);
  thud.frequency.exponentialRampToValueAtTime(52 * pitch, t + 0.09);
  const body = ctx.createGain();
  body.gain.setValueAtTime(0.0001, t);
  body.gain.exponentialRampToValueAtTime(0.5 * weight, t + 0.006);
  body.gain.exponentialRampToValueAtTime(0.0001, t + 0.17);
  thud.connect(body).connect(ctx.destination);
  thud.start(t);
  thud.stop(t + 0.2);

  burst(t, 'lowpass', 1300 * pitch, 0.7, 0.3 * weight, 0.07);
  burst(t + 0.11 + Math.random() * 0.03, 'bandpass', 2500 * pitch, 1.2, 0.06, 0.05);
}

/** Paper brushing through the air for as long as the turn lasts, then landing. */
export function playPageTurn(seconds: number) {
  const a = running();
  if (!a) return;
  const { ctx, noise } = a;
  const t = ctx.currentTime;
  const pitch = 0.9 + Math.random() * 0.2;

  const source = ctx.createBufferSource();
  source.buffer = noise;
  source.loop = true;
  const band = ctx.createBiquadFilter();
  band.type = 'bandpass';
  band.Q.value = 0.8;
  band.frequency.setValueAtTime(700 * pitch, t);
  band.frequency.exponentialRampToValueAtTime(2400 * pitch, t + seconds * 0.45);
  band.frequency.exponentialRampToValueAtTime(1100 * pitch, t + seconds);
  const high = ctx.createBiquadFilter();
  high.type = 'highpass';
  high.frequency.value = 320;
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.0001, t);
  gain.gain.exponentialRampToValueAtTime(0.1, t + seconds * 0.35);
  gain.gain.exponentialRampToValueAtTime(0.04, t + seconds * 0.72);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + seconds);
  source.connect(band).connect(high).connect(gain).connect(ctx.destination);
  source.start(t, Math.random() * 0.5);
  source.stop(t + seconds + 0.02);

  burst(t + seconds * 0.8, 'lowpass', 520 * pitch, 0.7, 0.11, 0.09);
}
