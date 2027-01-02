/* SaylientAI side panel — Call Analyzer mode.
 *
 * Two listening sources:
 *  1. My microphone — Web Speech API (webkitSpeechRecognition),
 *     continuous with interim results, auto-restart, language
 *     selector, WebAudio level meter. Works with no key. Note:
 *     Chrome's speech service sends mic audio to Google to become
 *     text; SaylientAI stores no audio and generates suggestions
 *     locally (lib/call-engine.js, no network).
 *  2. Client tab audio — chrome.tabCapture + an offscreen document
 *     capture the call tab (Meet / Zoom web / WhatsApp Web). Turning
 *     that audio into text needs a speech-to-text endpoint + key,
 *     configured in Settings. Without one, this mode says so
 *     honestly and never fakes a transcript.
 *
 * Real-time suggestions: every completed sentence is redacted
 * (lib/redact.js) and run through the local engine; the "Say this"
 * card updates immediately. Nothing is auto-sent or spoken.
 * Everything stops when the panel closes or the mode switches away.
 */

import { analyzeSentence } from '../../../lib/call-engine';
import { redactText } from '../../../lib/redact';
import { MESSAGE_TYPES, PANEL_EVENTS, PORT_NAMES } from '../../../utils/messaging';
import { STORAGE_KEYS } from '../../../utils/storage';

export function initCall(): void {
  const STT_ENDPOINT_KEY = STORAGE_KEYS.sttEndpoint;
  const STT_KEY_KEY = STORAGE_KEYS.sttKey;
  const LANG_KEY = STORAGE_KEYS.callLanguage;
  var MAX_TRANSCRIPT_LINES = 200;
  var MAX_HISTORY = 12;

  function $(id: string): any { return document.getElementById(id); }
  const els: Record<string, any> = {};
  ['callTimer', 'sourceMicBtn', 'sourceTabBtn', 'tabSourceNote', 'callLanguage',
   'callStartBtn', 'callStartLabel', 'levelMeter', 'callStatus', 'callAlert',
   'sayCard', 'sayBadge', 'sayMeta', 'sayScenario', 'sayStrategy', 'sayHeard',
   'sayText', 'sayWhy', 'sayCopyBtn', 'sayCopyNote', 'transcript',
   'transcriptEmpty', 'transcriptInterim', 'transcriptCopyBtn',
   'transcriptClearBtn', 'historyCard', 'suggestionHistory', 'modeLiveDot',
   'sttEndpointInput', 'sttKeyInput', 'saveSttBtn', 'sttSavedNote',
   'settingsDetails'].forEach(function (id: string) { els[id] = $(id); });

  const state: any = {
    source: 'mic',           // 'mic' | 'tab'
    listening: false,
    recognition: null,
    recognitionWanted: false,
    restartTimer: null,
    micStream: null,
    audioCtx: null,
    analyser: null,
    levelRaf: null,
    startedAt: null,
    timerInterval: null,
    tone: 'professional',
    current: null,           // { heard, result }
    history: [],
    transcriptLines: [],     // { who, text, at }
    sttConfigured: false,
  };

  /* ---------- small helpers ---------- */

  function setStatus(message: any) { els.callStatus.textContent = message; }
  function showAlert(message: any) {
    els.callAlert.textContent = message;
    els.callAlert.hidden = false;
  }
  function hideAlert() { els.callAlert.hidden = true; els.callAlert.textContent = ''; }

  function copyText(text: any) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      return navigator.clipboard.writeText(text).then(function () { return true; }, function () { return false; });
    }
    return Promise.resolve(false);
  }

  function formatClock(ms: any) {
    var total = Math.floor(ms / 1000);
    var m = Math.floor(total / 60);
    var s = total % 60;
    return (m < 10 ? '0' : '') + m + ':' + (s < 10 ? '0' : '') + s;
  }

  function sendRuntime(message: any) {
    return new Promise(function (resolve) {
      try {
        chrome.runtime.sendMessage(message, function (response: any) {
          if (chrome.runtime.lastError) resolve(null);
          else resolve(response || null);
        });
      } catch (e: any) { resolve(null); }
    });
  }

  /* ---------- transcript + suggestions ---------- */

  function addTranscriptLine(who: any, text: any) {
    var line = { who: who, text: text, at: Date.now() };
    state.transcriptLines.push(line);
    if (state.transcriptLines.length > MAX_TRANSCRIPT_LINES) state.transcriptLines.shift();

    if (els.transcriptEmpty) els.transcriptEmpty.hidden = true;
    var row = document.createElement('div');
    row.className = 't-line';
    var whoEl = document.createElement('span');
    whoEl.className = 't-who ' + who;
    whoEl.textContent = who === 'client' ? 'Client' : 'You';
    var body = document.createElement('div');
    var textEl = document.createElement('span');
    textEl.className = 't-text';
    textEl.textContent = text;
    var timeEl = document.createElement('span');
    timeEl.className = 't-time';
    timeEl.textContent = '  ' + new Date(line.at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
    body.appendChild(textEl);
    body.appendChild(timeEl);
    row.appendChild(whoEl);
    row.appendChild(body);
    els.transcript.appendChild(row);
    while (els.transcript.children.length > MAX_TRANSCRIPT_LINES + 1) {
      els.transcript.removeChild(els.transcript.children[1]);
    }
    els.transcript.scrollTop = els.transcript.scrollHeight;
    els.transcriptCopyBtn.disabled = false;
    els.transcriptClearBtn.disabled = false;
  }

  function renderSay() {
    if (!state.current) return;
    var result = state.current.result;
    els.sayBadge.hidden = !state.listening;
    els.sayMeta.hidden = false;
    els.sayScenario.textContent = result.scenarioLabel;
    els.sayStrategy.textContent = result.strategyLabel;
    els.sayHeard.hidden = false;
    els.sayHeard.textContent = state.current.heard;
    els.sayText.textContent = result.replies[state.tone];
    els.sayText.classList.remove('is-fresh');
    void els.sayText.offsetWidth; // restart the entrance animation
    els.sayText.classList.add('is-fresh');
    els.sayWhy.hidden = false;
    els.sayWhy.textContent = result.why;
    els.sayCopyBtn.disabled = false;
    els.sayCopyNote.textContent = '';
  }

  function renderHistory() {
    while (els.suggestionHistory.firstChild) {
      els.suggestionHistory.removeChild(els.suggestionHistory.firstChild);
    }
    els.historyCard.hidden = state.history.length === 0;
    state.history.forEach(function (item: any) {
      var card = document.createElement('article');
      card.className = 'history-item';
      var meta = document.createElement('div');
      meta.className = 'h-meta';
      var chip = document.createElement('span');
      chip.className = 'chip chip-scenario';
      chip.textContent = item.result.scenarioLabel;
      meta.appendChild(chip);
      var heard = document.createElement('p');
      heard.className = 'h-heard';
      heard.textContent = item.heard;
      var reply = document.createElement('p');
      reply.className = 'h-reply';
      reply.textContent = item.result.replies[state.tone];
      card.appendChild(meta);
      card.appendChild(heard);
      card.appendChild(reply);
      els.suggestionHistory.appendChild(card);
    });
  }

  /* One completed sentence -> transcript line + real-time suggestion.
   * This is the heart of the feature: the suggestion appears the
   * moment the sentence completes, even if transcription is rough. */
  function handleFinalSentence(who: any, rawText: any) {
    var text = String(rawText || '').trim();
    if (!text) return;
    addTranscriptLine(who, text);
    if (state.current) {
      state.history.unshift(state.current);
      state.history = state.history.slice(0, MAX_HISTORY);
      renderHistory();
    }
    // Redact before analysis so private details never reach any
    // later network step; the local engine itself uses no network.
    var result = analyzeSentence(redactText(text));
    state.current = { heard: text, result: result };
    renderSay();
  }

  function setInterim(text: any) {
    if (text) {
      els.transcriptInterim.hidden = false;
      els.transcriptInterim.textContent = text;
    } else {
      els.transcriptInterim.hidden = true;
      els.transcriptInterim.textContent = '';
    }
  }

  /* ---------- level meter ---------- */

  function setLevel(level: any) {
    var bars = els.levelMeter.children;
    var lit = Math.round(Math.max(0, Math.min(1, level)) * bars.length);
    for (var i = 0; i < bars.length; i++) {
      var height = i < lit ? 35 + (i / bars.length) * 65 : 20;
      bars[i].style.height = height + '%';
      bars[i].classList.toggle('hot', i < lit && i >= bars.length - 2);
    }
  }

  function startLevelMeter(stream: any) {
    try {
      var Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      state.audioCtx = new Ctx();
      var source = state.audioCtx.createMediaStreamSource(stream);
      state.analyser = state.audioCtx.createAnalyser();
      state.analyser.fftSize = 512;
      source.connect(state.analyser);
      var data = new Uint8Array(state.analyser.frequencyBinCount);
      var tick = function () {
        if (!state.analyser) return;
        state.analyser.getByteTimeDomainData(data);
        var sum = 0;
        for (var i = 0; i < data.length; i++) {
          var v = (data[i] - 128) / 128;
          sum += v * v;
        }
        setLevel(Math.min(1, Math.sqrt(sum / data.length) * 3.2));
        state.levelRaf = requestAnimationFrame(tick);
      };
      tick();
    } catch (e: any) { /* meter is decorative; transcription continues */ }
  }

  function stopLevelMeter() {
    if (state.levelRaf) cancelAnimationFrame(state.levelRaf);
    state.levelRaf = null;
    state.analyser = null;
    if (state.audioCtx) {
      try { state.audioCtx.close(); } catch (e: any) { /* ignore */ }
      state.audioCtx = null;
    }
    setLevel(0);
  }

  /* ---------- session timer / listening UI ---------- */

  function setListeningUi(listening: any) {
    state.listening = listening;
    els.callStartBtn.classList.toggle('is-listening', listening);
    els.callStartLabel.textContent = listening ? 'Stop listening' : 'Start listening';
    els.callTimer.classList.toggle('is-live', listening);
    els.modeLiveDot.hidden = !listening;
    els.sayBadge.hidden = !(listening && state.current);
    if (listening) {
      state.startedAt = Date.now();
      els.callTimer.textContent = '00:00';
      state.timerInterval = setInterval(function () {
        els.callTimer.textContent = formatClock(Date.now() - state.startedAt);
      }, 500);
    } else {
      if (state.timerInterval) clearInterval(state.timerInterval);
      state.timerInterval = null;
      setInterim('');
      setLevel(0);
    }
  }

  /* ---------- microphone (Web Speech API) ---------- */

  function recognitionCtor() {
    return window.SpeechRecognition || window.webkitSpeechRecognition || null;
  }

  function startRecognition() {
    var Ctor = recognitionCtor();
    if (!Ctor) {
      showAlert('Live transcription is not supported in this browser. SaylientAI Call Analyzer needs Google Chrome, which provides the built-in speech service.');
      return false;
    }
    var recognition = new Ctor();
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.maxAlternatives = 1;
    recognition.lang = els.callLanguage.value;
    state.recognition = recognition;

    recognition.onresult = function (event: any) {
      var interim = '';
      for (var i = event.resultIndex; i < event.results.length; i++) {
        var result = event.results[i];
        var transcript = result[0] ? result[0].transcript : '';
        if (result.isFinal) {
          handleFinalSentence('you', transcript);
        } else {
          interim += transcript;
        }
      }
      setInterim(interim.trim());
    };
    recognition.onerror = function (event: any) {
      if (event.error === 'not-allowed' || event.error === 'service-not-allowed') {
        state.recognitionWanted = false;
        showAlert('Microphone permission was denied. Allow microphone access for SaylientAI in Chrome (site settings / extension permissions), then press Start listening again.');
        stopAll('Microphone permission denied.');
      } else if (event.error === 'audio-capture') {
        state.recognitionWanted = false;
        showAlert('No microphone was found. Connect a microphone, check Chrome\'s microphone setting, then try again.');
        stopAll('No microphone found.');
      } else if (event.error === 'network') {
        showAlert('Chrome\'s speech service could not be reached (network). Check your internet connection — microphone transcription needs it.');
      }
      // 'no-speech' / 'aborted' are normal; onend auto-restarts.
    };
    recognition.onend = function () {
      if (state.recognitionWanted) {
        // Chrome stops recognition periodically; restart seamlessly.
        state.restartTimer = setTimeout(function () {
          if (!state.recognitionWanted) return;
          try { recognition.start(); } catch (e: any) { /* already running */ }
        }, 250);
      }
    };
    try {
      recognition.start();
      return true;
    } catch (e: any) {
      showAlert('Could not start transcription: ' + (e && e.message ? e.message : 'unknown error'));
      return false;
    }
  }

  function startMic() {
    hideAlert();
    if (!recognitionCtor()) {
      showAlert('Live transcription is not supported in this browser. SaylientAI Call Analyzer needs Google Chrome, which provides the built-in speech service.');
      return;
    }
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      showAlert('Microphone access is not available in this browser context.');
      return;
    }
    setStatus('Asking for microphone permission…');
    navigator.mediaDevices.getUserMedia({ audio: true }).then(function (stream) {
      state.micStream = stream;
      startLevelMeter(stream);
      state.recognitionWanted = true;
      if (startRecognition()) {
        setListeningUi(true);
        setStatus('Listening to your microphone in ' + els.callLanguage.options[els.callLanguage.selectedIndex].text + '. Speak, and suggestions will appear as each sentence completes.');
      } else {
        stopMicTracks();
      }
    }).catch(function (error) {
      if (error && (error.name === 'NotAllowedError' || error.name === 'SecurityError')) {
        showAlert('Microphone permission was denied. Allow microphone access for SaylientAI in Chrome, then press Start listening again.');
        setStatus('Microphone permission denied.');
      } else if (error && error.name === 'NotFoundError') {
        showAlert('No microphone was found on this device.');
        setStatus('No microphone found.');
      } else {
        showAlert('Could not open the microphone: ' + (error && error.message ? error.message : 'unknown error'));
        setStatus('Microphone unavailable.');
      }
    });
  }

  function stopMicTracks() {
    if (state.micStream) {
      state.micStream.getTracks().forEach(function (track: any) { track.stop(); });
      state.micStream = null;
    }
    stopLevelMeter();
  }

  function stopMic() {
    state.recognitionWanted = false;
    if (state.restartTimer) clearTimeout(state.restartTimer);
    state.restartTimer = null;
    if (state.recognition) {
      try { state.recognition.stop(); } catch (e: any) { /* ignore */ }
      state.recognition = null;
    }
    stopMicTracks();
  }

  /* ---------- client tab audio (tabCapture + offscreen) ---------- */

  function startTabCapture() {
    hideAlert();
    if (!state.sttConfigured) {
      showAlert('Client-side transcription needs setup first: add your Saylient backend speech-to-text endpoint (…/v1/transcribe, Whisper — no key needed) in Settings below. Until then, only your microphone can be transcribed — SaylientAI will not fake the client\'s words.');
      els.settingsDetails.open = true;
      setStatus('Speech-to-text endpoint not configured yet.');
      return;
    }
    var tabId = (window as any).SaylientPanel ? (window as any).SaylientPanel.getTabId() : null;
    if (typeof tabId !== 'number') {
      showAlert('Open the call tab (Google Meet, Zoom web or WhatsApp Web), then open SaylientAI on that tab and press Start listening.');
      return;
    }
    setStatus('Capturing this tab\'s audio…');
    sendRuntime({
      type: MESSAGE_TYPES.tabCaptureStart,
      tabId: tabId,
      language: els.callLanguage.value,
    }).then(function (res: any) {
      if (res && res.ok) {
        setListeningUi(true);
        setStatus('Listening to the client tab. Their sentences will appear in the transcript with a reply suggestion for each.');
      } else {
        var reason = res && res.reason ? res.reason : 'unknown';
        if (reason === 'not-configured') {
          showAlert('Speech-to-text endpoint is not configured. Add it in Settings below, then try again.');
          els.settingsDetails.open = true;
        } else if (reason === 'not-invoked') {
          showAlert('Chrome needs you to invoke SaylientAI on the call tab first: click the SaylientAI toolbar icon (or press Ctrl+Shift+S) while the call tab is active, then press Start listening.');
        } else {
          showAlert('Could not capture this tab\'s audio (' + reason + '). Make sure the call is in this tab and try again.');
        }
        setStatus('Tab capture did not start.');
      }
    });
  }

  function stopTabCapture() {
    sendRuntime({ type: MESSAGE_TYPES.tabCaptureStop });
  }

  /* ---------- start / stop ---------- */

  function start() {
    if (state.listening) return;
    if (state.source === 'mic') startMic();
    else startTabCapture();
  }

  function stopAll(statusMessage?: any) {
    stopMic();
    stopTabCapture();
    if (state.listening) setListeningUi(false);
    if (statusMessage) setStatus(statusMessage);
  }

  /* ---------- settings (STT endpoint/key) ---------- */

  function refreshSttState() {
    try {
      chrome.storage.local.get([STT_ENDPOINT_KEY, STT_KEY_KEY], function (stored: any) {
        var endpoint = stored && stored[STT_ENDPOINT_KEY] ? String(stored[STT_ENDPOINT_KEY]) : '';
        state.sttConfigured = !!endpoint;
        els.sttEndpointInput.value = endpoint;
        els.sttKeyInput.value = stored && stored[STT_KEY_KEY] ? String(stored[STT_KEY_KEY]) : '';
        els.tabSourceNote.textContent = state.sttConfigured
          ? 'Speech-to-text configured'
          : 'Needs speech-to-text setup';
      });
    } catch (e: any) {
      state.sttConfigured = false;
    }
  }

  function saveStt() {
    var endpoint = els.sttEndpointInput.value.trim();
    var key = els.sttKeyInput.value.trim();
    if (endpoint) {
      var url;
      try { url = new URL(endpoint); } catch (e: any) {
        els.sttSavedNote.textContent = 'Enter a valid endpoint URL.';
        return;
      }
      var isLocal = url.hostname === 'localhost' || url.hostname === '127.0.0.1';
      if (url.protocol !== 'https:' && !isLocal) {
        els.sttSavedNote.textContent = 'For your security the endpoint must use HTTPS (http is allowed only for localhost during development).';
        return;
      }
      // Ask for host permission for exactly this origin, at save time.
      try {
        chrome.permissions.request({ origins: [url.origin + '/*'] }, function () {
          void chrome.runtime.lastError; // denial is reported at capture time
        });
      } catch (e: any) { /* permissions API unavailable outside extension */ }
    }
    try {
      const toSet: Record<string, any> = {};
      toSet[STT_ENDPOINT_KEY] = endpoint;
      toSet[STT_KEY_KEY] = key;
      chrome.storage.local.set(toSet, function () {
        els.sttSavedNote.textContent = endpoint
          ? 'Saved. Client tab audio can now be transcribed through this endpoint.'
          : 'Saved. No endpoint set — client tab transcription stays off.';
        refreshSttState();
      });
    } catch (e: any) {
      els.sttSavedNote.textContent = 'Could not save (storage unavailable in this context).';
    }
  }

  /* ---------- wiring ---------- */

  function setSource(source: any) {
    if (state.listening) stopAll('Source changed — press Start listening when ready.');
    state.source = source;
    var isMic = source === 'mic';
    els.sourceMicBtn.classList.toggle('is-active', isMic);
    els.sourceTabBtn.classList.toggle('is-active', !isMic);
    els.sourceMicBtn.setAttribute('aria-pressed', String(isMic));
    els.sourceTabBtn.setAttribute('aria-pressed', String(!isMic));
    hideAlert();
    setStatus(isMic
      ? 'Ready. Press Start listening when the call begins.'
      : (state.sttConfigured
        ? 'Ready. Press Start listening to capture the client from this tab.'
        : 'Client tab audio needs a speech-to-text endpoint in Settings first.'));
  }

  function init() {
    refreshSttState();
    try {
      chrome.storage.local.get([LANG_KEY], function (stored: any) {
        if (stored && stored[LANG_KEY]) els.callLanguage.value = stored[LANG_KEY];
      });
    } catch (e: any) { /* ignore */ }

    if (!recognitionCtor()) {
      setStatus('Note: microphone transcription needs Google Chrome (built-in speech service).');
    }

    els.sourceMicBtn.addEventListener('click', function () { setSource('mic'); });
    els.sourceTabBtn.addEventListener('click', function () { setSource('tab'); });
    els.callStartBtn.addEventListener('click', function () {
      if (state.listening) stopAll('Stopped. Nothing is being listened to now.');
      else start();
    });
    els.callLanguage.addEventListener('change', function () {
      try {
        const toSet: Record<string, any> = {};
        toSet[LANG_KEY] = els.callLanguage.value;
        chrome.storage.local.set(toSet);
      } catch (e: any) { /* ignore */ }
      if (state.listening && state.source === 'mic') {
        stopMic();
        startMic();
      }
    });

    document.querySelectorAll('.call-tone').forEach(function (btn) {
      btn.addEventListener('click', function () {
        state.tone = btn.getAttribute('data-call-tone');
        document.querySelectorAll('.call-tone').forEach(function (b: any) {
          b.setAttribute('aria-pressed', String(b === btn));
        });
        renderSay();
        renderHistory();
      });
    });

    els.sayCopyBtn.addEventListener('click', function () {
      if (!state.current) return;
      copyText(state.current.result.replies[state.tone]).then(function (ok) {
        els.sayCopyNote.textContent = ok ? 'Copied.' : 'Copy failed — select the text manually.';
      });
    });

    els.transcriptCopyBtn.addEventListener('click', function () {
      var text = state.transcriptLines.map(function (line: any) {
        return (line.who === 'client' ? 'Client: ' : 'You: ') + line.text;
      }).join('\n');
      copyText(text).then(function (ok) {
        setStatus(ok ? 'Transcript copied.' : 'Copy failed.');
      });
    });

    els.transcriptClearBtn.addEventListener('click', function () {
      state.transcriptLines = [];
      state.history = [];
      state.current = null;
      while (els.transcript.children.length > 1) {
        els.transcript.removeChild(els.transcript.lastChild);
      }
      if (els.transcriptEmpty) els.transcriptEmpty.hidden = false;
      els.transcriptCopyBtn.disabled = true;
      els.transcriptClearBtn.disabled = true;
      els.sayMeta.hidden = true;
      els.sayHeard.hidden = true;
      els.sayWhy.hidden = true;
      els.sayBadge.hidden = true;
      els.sayCopyBtn.disabled = true;
      els.sayText.textContent = 'When a sentence is heard, a polite reply you can say out loud will appear here in real time.';
      renderHistory();
      setStatus('Transcript cleared from this panel.');
    });

    els.saveSttBtn.addEventListener('click', saveStt);

    // Stop everything when leaving Call mode or closing the panel.
    document.addEventListener(PANEL_EVENTS.mode, function (event: any) {
      if (event.detail && event.detail.mode !== 'call' && state.listening) {
        stopAll('Stopped — you left Call mode. Nothing is being listened to.');
      }
    });
    document.addEventListener(PANEL_EVENTS.locked, function () {
      if (state.listening) stopAll('Stopped — panel locked.');
    });
    window.addEventListener('pagehide', function () { stopAll(); });
    window.addEventListener('beforeunload', function () { stopAll(); });

    // Client transcript + level + status from the offscreen document.
    try {
      chrome.runtime.onMessage.addListener(function (message) {
        if (!message || typeof message.type !== 'string') return;
        if (message.type === MESSAGE_TYPES.clientTranscript && state.listening && state.source === 'tab') {
          handleFinalSentence('client', message.text);
        } else if (message.type === MESSAGE_TYPES.clientLevel && state.listening && state.source === 'tab') {
          setLevel(Number(message.level) || 0);
        } else if (message.type === MESSAGE_TYPES.clientAudioStatus) {
          if (message.status === 'error') {
            showAlert(message.message || 'Client audio transcription hit an error.');
          } else if (message.status === 'ended' && state.listening && state.source === 'tab') {
            stopAll('The call tab audio ended. Press Start listening to capture again.');
          }
        }
      });
    } catch (e: any) { /* outside extension context */ }

    // Panel-lifetime port: if the panel closes, the service worker
    // stops tab capture even if pagehide messages are lost.
    try {
      chrome.runtime.connect({ name: PORT_NAMES.panelLife });
    } catch (e: any) { /* ignore */ }
  }

  /* Test/preview hook: feeds a completed sentence through exactly
   * the same path as live transcription. Used by the screenshot
   * harness; it cannot start listening or bypass the login gate. */
  (window as any).SaylientCall = {
    feedFinal: function (who: any, text: any) { handleFinalSentence(who === 'client' ? 'client' : 'you', text); },
    setInterim: setInterim,
    setListeningUi: setListeningUi,
    setLevel: setLevel,
    isListening: function () { return state.listening; },
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
}
