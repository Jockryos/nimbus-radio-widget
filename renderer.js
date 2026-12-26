import { RadioAudioEngine, STATIONS } from './audio-engine.js';

const TIMER_STEPS = [0, 15, 30, 60];

const engine = new RadioAudioEngine();

const widgetEl = document.getElementById('widget');
const freqBadge = document.getElementById('freqBadge');
const stationTitle = document.getElementById('stationTitle');
const stationSubtitle = document.getElementById('stationSubtitle');
const tuningNeedle = document.getElementById('tuningNeedle');
const playBtn = document.getElementById('playBtn');
const prevBtn = document.getElementById('prevBtn');
const nextBtn = document.getElementById('nextBtn');
const volumeSlider = document.getElementById('volumeSlider');
const volumeValue = document.getElementById('volumeValue');
const timerBtn = document.getElementById('timerBtn');
const timerText = document.getElementById('timerText');
const pinBtn = document.getElementById('pinBtn');
const minimizeBtn = document.getElementById('minimizeBtn');
const closeBtn = document.getElementById('closeBtn');

let currentStationIndex = 0;
let timerStepIndex = 0;
let sleepIntervalId = null;
let sleepRemainingSec = 0;

const isDesktop = Boolean(window.widgetAPI?.isDesktopWidget);
if (!isDesktop) {
  document.body.classList.add('browser-preview');
  minimizeBtn.style.display = 'none';
  closeBtn.style.display = 'none';
  pinBtn.style.display = 'none';
}

function getStation() {
  return STATIONS[currentStationIndex];
}

function getDialPositionPercent(freqStr) {
  const num = parseFloat(freqStr);
  if (Number.isNaN(num)) return 10;
  const pct = ((num - 88) / (108 - 88)) * 100;
  return Math.max(2, Math.min(98, pct));
}

function updateUI() {
  const station = getStation();
  document.documentElement.style.setProperty('--accent', station.accent);
  freqBadge.textContent = station.freq.replace(' FM', '');
  stationTitle.textContent = station.name;
  stationSubtitle.textContent = station.subtitle;
  tuningNeedle.style.left = `${getDialPositionPercent(station.freq)}%`;

  widgetEl.dataset.playing = String(engine.isPlaying);
  playBtn.setAttribute('aria-label', engine.isPlaying ? 'Pausar' : 'Tocar');
}

async function selectStation(index, autoPlay = true) {
  currentStationIndex = (index + STATIONS.length) % STATIONS.length;
  const station = getStation();
  localStorage.setItem('nimbus:station', station.id);

  if (autoPlay || engine.isPlaying) {
    await engine.play(station.id);
  } else {
    engine.currentStationId = station.id;
  }
  updateUI();
}

async function togglePlay() {
  if (engine.isPlaying) {
    engine.pause();
  } else {
    await engine.play(getStation().id);
  }
  updateUI();
}

function syncVolume() {
  const val = Number(volumeSlider.value);
  volumeSlider.style.setProperty('--attr-min', volumeSlider.min || '0');
  volumeSlider.style.setProperty('--attr-max', volumeSlider.max || '100');
  volumeSlider.style.setProperty('--control-value', String(val));
  volumeSlider.setAttribute('aria-valuetext', `${val}%`);
  volumeValue.textContent = `${val}%`;
  engine.setVolume(val / 100);
  localStorage.setItem('nimbus:volume', String(val));
}

function cycleSleepTimer() {
  timerStepIndex = (timerStepIndex + 1) % TIMER_STEPS.length;
  const minutes = TIMER_STEPS[timerStepIndex];

  clearInterval(sleepIntervalId);
  sleepIntervalId = null;

  if (minutes <= 0) {
    sleepRemainingSec = 0;
    timerText.textContent = 'Off';
    timerBtn.classList.remove('active');
    return;
  }

  sleepRemainingSec = minutes * 60;
  timerBtn.classList.add('active');
  updateTimerDisplay();

  sleepIntervalId = setInterval(() => {
    sleepRemainingSec--;
    if (sleepRemainingSec <= 0) {
      clearInterval(sleepIntervalId);
      sleepIntervalId = null;
      timerStepIndex = 0;
      timerText.textContent = 'Off';
      timerBtn.classList.remove('active');
      engine.fadeOutAndPause(4);
      setTimeout(updateUI, 300);
    } else {
      updateTimerDisplay();
    }
  }, 1000);
}

function updateTimerDisplay() {
  const mins = Math.floor(sleepRemainingSec / 60);
  const secs = sleepRemainingSec % 60;
  timerText.textContent = `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

// Event Listeners
playBtn.addEventListener('click', togglePlay);
prevBtn.addEventListener('click', () => selectStation(currentStationIndex - 1, true));
nextBtn.addEventListener('click', () => selectStation(currentStationIndex + 1, true));
volumeSlider.addEventListener('input', syncVolume);
timerBtn.addEventListener('click', cycleSleepTimer);

if (isDesktop) {
  pinBtn.addEventListener('click', async () => {
    const pinned = await window.widgetAPI.toggleAlwaysOnTop();
    pinBtn.setAttribute('aria-pressed', String(pinned));
  });

  minimizeBtn.addEventListener('click', () => window.widgetAPI.minimizeToTray());
  closeBtn.addEventListener('click', () => window.widgetAPI.closeWidget());

  window.widgetAPI.onTrayCommand((cmd) => {
    if (cmd === 'toggle-play') togglePlay();
    if (cmd === 'next-station') selectStation(currentStationIndex + 1, true);
  });
}

// Keyboard shortcuts
window.addEventListener('keydown', (e) => {
  if (e.target === volumeSlider && (e.key === 'ArrowLeft' || e.key === 'ArrowRight')) return;

  if (e.code === 'Space') {
    e.preventDefault();
    togglePlay();
  } else if (e.key === 'ArrowRight') {
    selectStation(currentStationIndex + 1, true);
  } else if (e.key === 'ArrowLeft') {
    selectStation(currentStationIndex - 1, true);
  } else if (e.key === 'ArrowUp') {
    e.preventDefault();
    volumeSlider.value = String(Math.min(100, Number(volumeSlider.value) + 5));
    syncVolume();
  } else if (e.key === 'ArrowDown') {
    e.preventDefault();
    volumeSlider.value = String(Math.max(0, Number(volumeSlider.value) - 5));
    syncVolume();
  }
});

// Restore saved preferences
const savedStation = localStorage.getItem('nimbus:station');
if (savedStation) {
  const foundIdx = STATIONS.findIndex((s) => s.id === savedStation);
  if (foundIdx >= 0) currentStationIndex = foundIdx;
}

const savedVol = localStorage.getItem('nimbus:volume');
if (savedVol !== null) {
  volumeSlider.value = savedVol;
}

syncVolume();
updateUI();
