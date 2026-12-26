let ctx: AudioContext | null = null;

export function playAlertTone(pattern: 'critical' | 'warning' | 'info' = 'critical') {
  try {
    if (!ctx) {
      const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      ctx = new AC();
    }
    if (ctx.state === 'suspended') void ctx.resume();
    const beeps = pattern === 'critical' ? 3 : pattern === 'warning' ? 2 : 1;
    let t = ctx.currentTime;
    for (let i = 0; i < beeps; i++) {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'square';
      osc.frequency.value = pattern === 'critical' ? 880 : pattern === 'warning' ? 620 : 440;
      gain.gain.setValueAtTime(0.08, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.18);
      osc.connect(gain).connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.2);
      t += 0.28;
    }
  } catch {
    // audio not available
  }
}
