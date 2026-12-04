// English pronunciation with the browser's built-in Web Speech API (no server, no API key).
// Every element marked lang="en" inside the reading panels gets a 🔊 button.
const synth = window.speechSynthesis;
const RATE_KEY = 'english-islands-speech-rate';
const RATES = [
  {value: 1, label: '正常'},
  {value: 0.75, label: '慢速'},
  {value: 0.55, label: '超慢'}
];
const SPEAKER = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 10h4l5-4v12l-5-4H4Z"/><path class="wave wave-1" d="M16 9.5c1.3 1.4 1.3 3.6 0 5"/><path class="wave wave-2" d="M18.6 7c2.6 2.8 2.6 7.2 0 10"/></svg>';

let voice = null;
let rateIndex = Math.max(0, RATES.findIndex(r => String(r.value) === localStorage.getItem(RATE_KEY)));
let activeButton = null;

function pickVoice() {
  const voices = synth.getVoices().filter(v => /^en[-_]/i.test(v.lang));
  if (!voices.length) return null;
  // Prefer natural-sounding US/UK voices when the system has them.
  const preferred = [/Google US English/i, /Microsoft (Aria|Jenny|Guy|Ava|Andrew).*Online/i, /Samantha/i, /Google UK English Female/i, /Microsoft (Zira|David)/i, /Daniel/i];
  for (const pattern of preferred) {
    const match = voices.find(v => pattern.test(v.name));
    if (match) return match;
  }
  return voices.find(v => /en-US/i.test(v.lang)) || voices[0];
}

function clean(text) {
  // Semicolons separate phrases in the summaries: turn them into short pauses.
  return text.replace(/\s*;\s*/g, '. ').replace(/[’‘]/g, "'").replace(/\s+/g, ' ').trim();
}

function setActive(button) {
  activeButton?.classList.remove('speaking');
  activeButton?.setAttribute('aria-pressed', 'false');
  activeButton = button;
  button?.classList.add('speaking');
  button?.setAttribute('aria-pressed', 'true');
}

export function speak(text, button) {
  if (!synth) return;
  if (activeButton && activeButton === button && synth.speaking) {
    synth.cancel();
    setActive(null);
    return;
  }
  synth.cancel();
  voice = voice || pickVoice();
  const utterance = new SpeechSynthesisUtterance(clean(text));
  utterance.lang = voice?.lang || 'en-US';
  if (voice) utterance.voice = voice;
  utterance.rate = RATES[rateIndex].value;
  utterance.pitch = 1;
  utterance.onend = utterance.onerror = () => { if (activeButton === button) setActive(null); };
  setActive(button);
  synth.speak(utterance);
}

function addButtons(root) {
  root.querySelectorAll('[lang="en"]:not([data-speech])').forEach(element => {
    const text = element.textContent.trim();
    element.dataset.speech = '1';
    if (!text) return;
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'speak-button';
    button.innerHTML = SPEAKER;
    button.setAttribute('aria-label', `播放發音：${text}`);
    button.setAttribute('aria-pressed', 'false');
    button.title = '播放發音';
    button.addEventListener('click', event => {
      event.stopPropagation();
      speak(text, button);
    });
    // Block elements (sentences) get the button inside, at the end; inline ones right after.
    if (element.tagName === 'P') element.append(button);
    else element.after(button);
  });
}

function addRateToggle(container) {
  if (!container || container.querySelector('.speech-rate')) return;
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'speech-rate';
  const render = () => {
    button.innerHTML = `${SPEAKER}<span>語速：${RATES[rateIndex].label}</span>`;
    button.setAttribute('aria-label', `切換英文發音語速，目前為${RATES[rateIndex].label}`);
  };
  button.addEventListener('click', () => {
    rateIndex = (rateIndex + 1) % RATES.length;
    try { localStorage.setItem(RATE_KEY, String(RATES[rateIndex].value)); } catch {}
    document.querySelectorAll('.speech-rate').forEach(b => b.dispatchEvent(new Event('speech-rate-render')));
  });
  button.addEventListener('speech-rate-render', render);
  render();
  container.append(button);
}

if (synth && 'SpeechSynthesisUtterance' in window) {
  document.documentElement.classList.add('speech-ready');
  synth.addEventListener?.('voiceschanged', () => { voice = pickVoice(); });
  voice = pickVoice();

  const watched = ['#notebook-body', '#utility-body'].map(s => document.querySelector(s)).filter(Boolean);
  const observer = new MutationObserver(() => watched.forEach(addButtons));
  watched.forEach(node => {
    addButtons(node);
    observer.observe(node, {childList: true, subtree: true});
  });
  addRateToggle(document.querySelector('.notebook-tabs'));

  // Stop talking when a panel closes or the app goes to the background.
  ['#notebook', '#utility'].forEach(s => document.querySelector(s)?.addEventListener('close', () => { synth.cancel(); setActive(null); }));
  document.addEventListener('visibilitychange', () => { if (document.hidden) { synth.cancel(); setActive(null); } });
}
