/* SaylientAI offscreen document — client tab audio capture.
 *
 * Receives a tabCapture stream ID from the service worker, opens the
 * tab's audio, routes it back to the speakers (tabCapture mutes the
 * tab otherwise, so the user would stop hearing the call), measures
 * the level for the panel meter, and records short self-contained
 * clips that are POSTed to the user-configured speech-to-text
 * endpoint. Transcript text comes back as JSON { "text": "…" }
 * (or { "transcript": "…" }) and is forwarded to the panel.
 *
 * Nothing is stored. If no endpoint is configured the service
 * worker never starts this document — there is no fake transcript.
 */

import { MESSAGE_TYPES } from '../../utils/messaging';


var SEGMENT_MS = 6000;
var LEVEL_INTERVAL_MS = 250;

let session: any = null;

function send(message: any) {
  try {
    chrome.runtime.sendMessage(message, function () {
      void chrome.runtime.lastError; // panel may be closed; ignore
    });
  } catch (e: any) { /* ignore */ }
}

function stopSession(notify: any) {
  if (!session) return;
  var current = session;
  session = null;
  if (current.segmentTimer) clearTimeout(current.segmentTimer);
  if (current.levelTimer) clearInterval(current.levelTimer);
  if (current.recorder && current.recorder.state !== 'inactive') {
    try { current.recorder.stop(); } catch (e: any) { /* ignore */ }
  }
  if (current.stream) {
    current.stream.getTracks().forEach(function (track: any) { track.stop(); });
  }
  if (current.audioCtx) {
    try { current.audioCtx.close(); } catch (e: any) { /* ignore */ }
  }
  if (notify) send({ type: MESSAGE_TYPES.clientAudioStatus, status: 'stopped' });
}

function postClip(blob: any, config: any) {
  var form = new FormData();
  form.append('audio', blob, 'clip.webm');
  if (config.language) form.append('language', config.language);
  const headers: Record<string, string> = {};
  if (config.key) headers.Authorization = 'Bearer ' + config.key;
  fetch(config.endpoint, { method: 'POST', headers: headers, body: form })
    .then(function (response: any) {
      if (!response.ok) {
        send({
          type: MESSAGE_TYPES.clientAudioStatus,
          status: 'error',
          message: 'Speech-to-text endpoint returned HTTP ' + response.status + '. Check the endpoint and key in Settings.',
        });
        return null;
      }
      return response.json().catch(function () { return null; });
    })
    .then(function (data) {
      if (!data) return;
      var text = typeof data.text === 'string' ? data.text
        : (typeof data.transcript === 'string' ? data.transcript : '');
      text = text.trim();
      if (text) send({ type: MESSAGE_TYPES.clientTranscript, text: text });
    })
    .catch(function () {
      send({
        type: MESSAGE_TYPES.clientAudioStatus,
        status: 'error',
        message: 'Could not reach the speech-to-text endpoint. Check the URL in Settings and your connection.',
      });
    });
}

/* Record in self-contained segments: each clip is a complete WebM
 * file (a MediaRecorder timeslice chunk after the first is not
 * independently decodable, so segments restart the recorder). */
function recordSegment(current: any) {
  if (session !== current) return;
  const chunks: Blob[] = [];
  let recorder: MediaRecorder;
  try {
    recorder = new MediaRecorder(current.stream, { mimeType: 'audio/webm;codecs=opus' });
  } catch (e: any) {
    try { recorder = new MediaRecorder(current.stream); } catch (e2) {
      send({
        type: MESSAGE_TYPES.clientAudioStatus,
        status: 'error',
        message: 'Audio recording is not supported in this browser context.',
      });
      return;
    }
  }
  current.recorder = recorder;
  recorder.ondataavailable = function (event: any) {
    if (event.data && event.data.size > 0) chunks.push(event.data);
  };
  recorder.onstop = function () {
    if (chunks.length > 0 && session === current) {
      postClip(new Blob(chunks, { type: recorder.mimeType || 'audio/webm' }), current.config);
    }
    if (session === current) recordSegment(current);
  };
  recorder.start();
  current.segmentTimer = setTimeout(function () {
    if (recorder.state !== 'inactive') {
      try { recorder.stop(); } catch (e: any) { /* ignore */ }
    }
  }, SEGMENT_MS);
}

function startSession(streamId: any, config: any) {
  stopSession(false);
  navigator.mediaDevices.getUserMedia({
    audio: {
      mandatory: {
        chromeMediaSource: 'tab',
        chromeMediaSourceId: streamId,
      },
    },
    video: false,
  } as MediaStreamConstraints).then(function (stream) {
    const current: any = {
      stream: stream,
      config: config,
      recorder: null,
      segmentTimer: null,
      levelTimer: null,
      audioCtx: null,
    };
    session = current;

    // Play the tab audio back so the user still hears the call,
    // and tap the same graph for the level meter.
    try {
      var Ctx = window.AudioContext || window.webkitAudioContext;
      current.audioCtx = new Ctx();
      var source = current.audioCtx.createMediaStreamSource(stream);
      source.connect(current.audioCtx.destination);
      var analyser = current.audioCtx.createAnalyser();
      analyser.fftSize = 512;
      source.connect(analyser);
      var data = new Uint8Array(analyser.frequencyBinCount);
      current.levelTimer = setInterval(function () {
        analyser.getByteTimeDomainData(data);
        var sum = 0;
        for (var i = 0; i < data.length; i++) {
          var v = (data[i] - 128) / 128;
          sum += v * v;
        }
        send({
          type: MESSAGE_TYPES.clientLevel,
          level: Math.min(1, Math.sqrt(sum / data.length) * 3.2),
        });
      }, LEVEL_INTERVAL_MS);
    } catch (e: any) { /* playback/meter best-effort; recording continues */ }

    stream.getAudioTracks().forEach(function (track: any) {
      track.addEventListener('ended', function () {
        if (session === current) {
          stopSession(false);
          send({ type: MESSAGE_TYPES.clientAudioStatus, status: 'ended' });
        }
      });
    });

    recordSegment(current);
    send({ type: MESSAGE_TYPES.clientAudioStatus, status: 'capturing' });
  }).catch(function (error) {
    send({
      type: MESSAGE_TYPES.clientAudioStatus,
      status: 'error',
      message: 'Could not open the call tab audio: ' + (error && error.message ? error.message : 'unknown error'),
    });
  });
}

chrome.runtime.onMessage.addListener(function (message) {
  if (!message || typeof message.type !== 'string') return;
  if (message.type === MESSAGE_TYPES.offscreenStart) {
    startSession(message.streamId, {
      endpoint: message.endpoint,
      key: message.key || '',
      language: message.language || '',
    });
  } else if (message.type === MESSAGE_TYPES.offscreenStop) {
    stopSession(true);
  }
});
