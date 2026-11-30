/**
 * A short, soft "tock" for tapping an app, made in the browser with Web Audio: no sound
 * file to download. A sine wave drops quickly in pitch while it fades out.
 */
let context: AudioContext | undefined;

export function playTapSound(): void {
  if (typeof window === "undefined" || !("AudioContext" in window)) return;
  context ??= new AudioContext();
  // Browsers start audio suspended until a tap; this runs inside one.
  if (context.state === "suspended") void context.resume();

  const start = context.currentTime;
  const tone = context.createOscillator();
  const volume = context.createGain();

  tone.type = "sine";
  tone.frequency.setValueAtTime(880, start);
  tone.frequency.exponentialRampToValueAtTime(320, start + 0.07);

  volume.gain.setValueAtTime(0.0001, start);
  volume.gain.exponentialRampToValueAtTime(0.18, start + 0.004);
  volume.gain.exponentialRampToValueAtTime(0.0001, start + 0.11);

  tone.connect(volume).connect(context.destination);
  tone.start(start);
  tone.stop(start + 0.12);
}
