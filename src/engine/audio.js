// Strike Of The Seven (SOTS) — Audio & Synthesized Announcer Engine
// Implements Slide 3, Slide 4, Slide 6

window.SOTS = window.SOTS || {};

window.SOTS.Audio = (function () {
  let ctx = null;
  let muted = false;
  let onSubtitle = null;

  function ensureCtx() {
    if (!ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) ctx = new AudioCtx();
    }
    if (ctx && ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    return ctx;
  }

  function setSubtitleCallback(cb) {
    onSubtitle = cb;
  }

  function toggleMute() {
    muted = !muted;
    if (muted && window.speechSynthesis) {
      window.speechSynthesis.cancel();
    }
    return muted;
  }

  function isMuted() {
    return muted;
  }

  // --- Procedural Web Audio SFX ---
  function playTone(freq, type, duration, gainVal, slideTo) {
    if (muted) return;
    const c = ensureCtx();
    if (!c) return;
    const now = c.currentTime;
    const osc = c.createOscillator();
    const gain = c.createGain();
    osc.type = type || 'sine';
    osc.frequency.setValueAtTime(freq, now);
    if (slideTo) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), now + duration);
    }
    gain.gain.setValueAtTime(gainVal || 0.2, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
    osc.connect(gain);
    gain.connect(c.destination);
    osc.start(now);
    osc.stop(now + duration);
  }

  function playNoise(duration, filterFreq, gainVal) {
    if (muted) return;
    const c = ensureCtx();
    if (!c) return;
    const bufferSize = Math.floor(c.sampleRate * duration);
    const buffer = c.createBuffer(1, bufferSize, c.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    const noise = c.createBufferSource();
    noise.buffer = buffer;

    const filter = c.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = filterFreq || 1000;

    const gain = c.createGain();
    const now = c.currentTime;
    gain.gain.setValueAtTime(gainVal || 0.25, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(c.destination);
    noise.start(now);
  }

  function playHit(strength) {
    if (strength === 'light') {
      playNoise(0.08, 1600, 0.22);
      playTone(180, 'triangle', 0.08, 0.25, 60);
    } else if (strength === 'medium') {
      playNoise(0.13, 1200, 0.32);
      playTone(140, 'sawtooth', 0.12, 0.28, 45);
    } else {
      playNoise(0.22, 900, 0.45);
      playTone(110, 'sawtooth', 0.22, 0.38, 30);
    }
  }

  function playBlock() {
    playNoise(0.07, 600, 0.18);
    playTone(220, 'square', 0.06, 0.12, 120);
  }

  function playParry() {
    // Blue flash crystalline parry chime + time-freeze sub
    playTone(880, 'sine', 0.25, 0.3, 1320);
    playTone(1320, 'triangle', 0.22, 0.22, 1760);
    playTone(90, 'sine', 0.2, 0.35, 40);
  }

  function playCounter() {
    playTone(520, 'sawtooth', 0.14, 0.25, 260);
    playNoise(0.15, 2200, 0.3);
  }

  function playBeatdown(level) {
    if (level === 4) {
      // 200% Overdrive cinematic bass drop
      playTone(160, 'sawtooth', 0.6, 0.4, 32);
      playTone(440, 'sine', 0.45, 0.25, 880);
      playNoise(0.4, 1500, 0.35);
    } else {
      playTone(220 + level * 70, 'sawtooth', 0.28, 0.28, 80);
      playNoise(0.18, 1400, 0.25);
    }
  }

  function playKO() {
    playTone(130, 'sawtooth', 0.85, 0.45, 28);
    playNoise(0.55, 700, 0.4);
  }

  function playUISelect() {
    playTone(520, 'sine', 0.07, 0.14, 720);
  }

  // --- Web Speech API Announcer & Character Voices ---
  function pickVoice(isAnnouncer) {
    if (!window.speechSynthesis) return null;
    const voices = window.speechSynthesis.getVoices();
    if (!voices || !voices.length) return null;
    if (isAnnouncer) {
      // Speak English with an English (en-GB / en) accent
      return voices.find(v => /en-GB|en_GB/i.test(v.lang)) ||
             voices.find(v => /^en/i.test(v.lang)) ||
             voices[0];
    }
    return voices.find(v => /en-US|en_US/i.test(v.lang)) ||
           voices.find(v => /^en/i.test(v.lang)) ||
           voices[0];
  }

  function speakAnnouncer(text) {
    if (muted || !window.speechSynthesis) return;
    try {
      window.speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(text);
      const voice = pickVoice(true);
      if (voice) u.voice = voice;
      u.lang = voice ? voice.lang : 'en-GB';
      u.volume = 1.0;
      u.pitch = 0.88; // Booming English arcade ring announcer
      u.rate = 1.08;
      window.speechSynthesis.speak(u);
    } catch (e) {}
  }

  function speakCharacter(charObj, text, durationMs) {
    if (onSubtitle) {
      onSubtitle(charObj.name, text, durationMs || 2800);
    }
    if (muted || !window.speechSynthesis) return;
    try {
      const u = new SpeechSynthesisUtterance(text);
      const voice = pickVoice(false);
      if (voice) u.voice = voice;
      u.volume = 0.95;
      u.pitch = charObj.voicePitch || 1.0;
      u.rate = charObj.voiceRate || 1.0;
      window.speechSynthesis.speak(u);
    } catch (e) {}
  }

  return {
    ensureCtx,
    setSubtitleCallback,
    toggleMute,
    isMuted,
    playHit,
    playBlock,
    playParry,
    playCounter,
    playBeatdown,
    playKO,
    playUISelect,
    speakAnnouncer,
    speakCharacter
  };
})();
