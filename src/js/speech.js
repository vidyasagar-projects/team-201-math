// Text-to-speech using the browser's built-in speech synthesizer.
const Speech = (() => {
  const synth = window.speechSynthesis || null;
  let voice = null;
  let rate = 0.9;
  const live = () => document.getElementById('live');

  function pickVoice() {
    if (!synth) return;
    const v = synth.getVoices();
    voice = v.find(x => x.lang === 'en-IN') || v.find(x => x.lang === 'en-GB') ||
            v.find(x => x.lang && x.lang.startsWith('en')) || v[0] || null;
  }
  if (synth) { pickVoice(); synth.onvoiceschanged = pickVoice; }

  // Make spoken text friendlier: read operator symbols as words.
  function clean(t) {
    return String(t).replace(/×/g, ' times ').replace(/−/g, ' minus ').replace(/÷/g, ' divided by ');
  }

  function say(text, opts = {}) {
    const el = live();
    if (el) el.textContent = text;
    if (!synth) return;
    if (!opts.queue) synth.cancel();
    const u = new SpeechSynthesisUtterance(clean(text));
    u.rate = rate;
    if (voice) { u.voice = voice; u.lang = voice.lang; }
    synth.speak(u);
  }

  function busy() { return !!synth && (synth.speaking || synth.pending); }
  function stop() { if (synth) synth.cancel(); }

  return { say, busy, stop, setRate(r) { rate = r; }, available: !!synth };
})();
