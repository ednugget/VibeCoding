const keyToSound = {
  A: "kick",
  S: "snare",
  D: "tom-low",
  F: "tom-high",
  G: "hat-closed",
  H: "hat-open",
};

const buttons = Array.from(document.querySelectorAll(".drum-button"));
const buttonByKey = new Map(
  buttons.map((button) => [button.dataset.key, button])
);

let audioContext = null;

function getAudioContext() {
  if (!audioContext) {
    audioContext = new window.AudioContext();
  }

  if (audioContext.state === "suspended") {
    audioContext.resume();
  }

  return audioContext;
}

function playKick(ctx, when) {
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.type = "sine";
  osc.frequency.setValueAtTime(140, when);
  osc.frequency.exponentialRampToValueAtTime(48, when + 0.18);

  gain.gain.setValueAtTime(1.1, when);
  gain.gain.exponentialRampToValueAtTime(0.001, when + 0.2);

  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(when);
  osc.stop(when + 0.22);
}

function playSnare(ctx, when) {
  const duration = 0.16;
  const bufferSize = ctx.sampleRate * duration;
  const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
  const output = buffer.getChannelData(0);

  for (let i = 0; i < bufferSize; i += 1) {
    output[i] = (Math.random() * 2 - 1) * (1 - i / bufferSize);
  }

  const noise = ctx.createBufferSource();
  noise.buffer = buffer;

  const filter = ctx.createBiquadFilter();
  filter.type = "highpass";
  filter.frequency.setValueAtTime(1200, when);

  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.55, when);
  gain.gain.exponentialRampToValueAtTime(0.001, when + duration);

  noise.connect(filter);
  filter.connect(gain);
  gain.connect(ctx.destination);
  noise.start(when);
  noise.stop(when + duration);
}

function playTom(ctx, when, frequency) {
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.type = "triangle";
  osc.frequency.setValueAtTime(frequency, when);
  osc.frequency.exponentialRampToValueAtTime(frequency * 0.68, when + 0.18);

  gain.gain.setValueAtTime(0.7, when);
  gain.gain.exponentialRampToValueAtTime(0.001, when + 0.22);

  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(when);
  osc.stop(when + 0.25);
}

function playHat(ctx, when, isOpen) {
  const duration = isOpen ? 0.26 : 0.08;
  const bufferSize = ctx.sampleRate * duration;
  const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
  const output = buffer.getChannelData(0);

  for (let i = 0; i < bufferSize; i += 1) {
    output[i] = (Math.random() * 2 - 1) * (1 - i / bufferSize);
  }

  const source = ctx.createBufferSource();
  source.buffer = buffer;

  const bandpass = ctx.createBiquadFilter();
  bandpass.type = "bandpass";
  bandpass.frequency.setValueAtTime(9000, when);

  const highpass = ctx.createBiquadFilter();
  highpass.type = "highpass";
  highpass.frequency.setValueAtTime(6500, when);

  const gain = ctx.createGain();
  gain.gain.setValueAtTime(isOpen ? 0.24 : 0.18, when);
  gain.gain.exponentialRampToValueAtTime(0.001, when + duration);

  source.connect(bandpass);
  bandpass.connect(highpass);
  highpass.connect(gain);
  gain.connect(ctx.destination);
  source.start(when);
  source.stop(when + duration);
}

function triggerSound(sound) {
  const ctx = getAudioContext();
  const now = ctx.currentTime;

  switch (sound) {
    case "kick":
      playKick(ctx, now);
      break;
    case "snare":
      playSnare(ctx, now);
      break;
    case "tom-low":
      playTom(ctx, now, 110);
      break;
    case "tom-high":
      playTom(ctx, now, 170);
      break;
    case "hat-closed":
      playHat(ctx, now, false);
      break;
    case "hat-open":
      playHat(ctx, now, true);
      break;
    default:
      break;
  }
}

function flashPad(button) {
  button.classList.remove("is-active");
  void button.offsetWidth;
  button.classList.add("is-active");
  window.setTimeout(() => {
    button.classList.remove("is-active");
  }, 90);
}

function triggerByKey(rawKey) {
  const key = rawKey.toUpperCase();
  const sound = keyToSound[key];
  if (!sound) {
    return;
  }

  const button = buttonByKey.get(key);
  if (button) {
    flashPad(button);
  }

  triggerSound(sound);
}

buttons.forEach((button) => {
  button.addEventListener("click", () => {
    triggerByKey(button.dataset.key);
  });
});

window.addEventListener("keydown", (event) => {
  if (event.repeat) {
    return;
  }

  triggerByKey(event.key);
});
