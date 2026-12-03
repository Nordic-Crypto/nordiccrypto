/**
 * screenshare-kit.js — view-only screen sharing for a support chat (WebRTC, no dependencies).
 *
 * The CLIENT (customer) shares their screen; the AGENT (bank employee) only watches.
 * Nothing in this module lets the agent click or type on the client's device.
 *
 * Signalling (offer / answer / ICE) is NOT done by a third-party server.
 * The host application passes messages through its own authenticated chat channel:
 *   - give the module a `sendSignal(msg)` function that delivers `msg` to the other side
 *     of the same chat conversation (e.g. over the existing chat WebSocket);
 *   - call `handleSignal(msg)` when such a message arrives.
 * Every message is a small JSON object with `type` starting with "ss/" and a `sid`
 * (share session id). Messages are not shown in the chat history.
 *
 * Video/audio go peer-to-peer, encrypted by WebRTC (DTLS-SRTP). For networks that
 * block direct connections, configure TURN servers in `iceServers` (production: own coturn).
 *
 * Usage (client side):
 *   const client = createScreenShareClient({ sendSignal, onRequest, onStateChange });
 *   chat.onSignal(msg => client.handleSignal(msg));
 *   // onRequest(): show a consent dialog; on the user's click call client.accept() or client.decline()
 *
 * Usage (agent side):
 *   const agent = createScreenShareAgent({ sendSignal, onStream, onStateChange });
 *   chat.onSignal(msg => agent.handleSignal(msg));
 *   agent.requestShare();               // sends a request into the conversation
 *   // onStream(stream): videoEl.srcObject = stream
 */

export const SS_PROTOCOL_VERSION = 1;

const DEFAULT_ICE = [
  { urls: 'stun:stun.l.google.com:19302' },
  { urls: 'stun:stun.cloudflare.com:3478' }
];

/** Ask the browser to pre-select "Entire screen" (Chrome/Edge); others ignore unknown keys. */
const PICKER_OPTIONS = {
  video: { frameRate: 30, displaySurface: 'monitor' },
  audio: false, // keep audio off by default (privacy); host app may enable it
  monitorTypeSurfaces: 'include',
  selfBrowserSurface: 'exclude',
  surfaceSwitching: 'include'
};

/** True on phones/tablets: their browsers expose getDisplayMedia but always refuse. */
export function isMobileDevice() {
  if (typeof navigator === 'undefined') return false;
  if (navigator.userAgentData && navigator.userAgentData.mobile) return true;
  if (/Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent || '')) return true;
  return navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1; // iPadOS
}

/** Can this browser share its screen? (desktop Chrome, Edge, Firefox, Safari) */
export function isScreenShareSupported() {
  return !isMobileDevice() &&
    typeof navigator !== 'undefined' &&
    !!(navigator.mediaDevices && navigator.mediaDevices.getDisplayMedia);
}

const newSid = () =>
  (typeof crypto !== 'undefined' && crypto.randomUUID)
    ? crypto.randomUUID()
    : 'ss-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 10);

const surfaceOf = (stream) => {
  const t = stream && stream.getVideoTracks()[0];
  return (t && t.getSettings && t.getSettings().displaySurface) || 'unknown';
};

/** Shared helper: RTCPeerConnection with trickle ICE and a candidate queue. */
function makePeer(iceServers, sendSignal, sidRef, onIceState) {
  const pc = new RTCPeerConnection({ iceServers });
  const queue = [];
  pc.onicecandidate = (e) => {
    if (e.candidate) sendSignal({ type: 'ss/ice', sid: sidRef(), candidate: e.candidate.toJSON() });
  };
  pc.oniceconnectionstatechange = () => onIceState(pc.iceConnectionState);
  return {
    pc,
    async addCandidate(c) {
      if (!pc.remoteDescription) { queue.push(c); return; }
      try { await pc.addIceCandidate(c); } catch (_) { /* ignore late/invalid candidates */ }
    },
    async flush() {
      while (queue.length) {
        try { await pc.addIceCandidate(queue.shift()); } catch (_) {}
      }
    }
  };
}

/* ======================================================================== */
/*  CLIENT (customer): receives a request, asks for consent, shares screen   */
/* ======================================================================== */
export function createScreenShareClient(opts) {
  const {
    sendSignal,
    iceServers = DEFAULT_ICE,
    pickerOptions = PICKER_OPTIONS,
    onRequest = () => {},       // (info: { sid, agentName, reason }) => show consent UI
    onStateChange = () => {},   // (state) => update UI
    onSurfaceChange = () => {}, // ('monitor' | 'window' | 'browser' | 'unknown')
    onError = () => {}          // (error)
  } = opts;
  if (typeof sendSignal !== 'function') throw new Error('sendSignal is required');

  // idle | requested | connecting | sharing | ended | unsupported
  let state = 'idle';
  let sid = null;
  let stream = null;
  let peer = null;

  const setState = (s) => { if (state !== s) { state = s; onStateChange(s); } };

  function cleanup() {
    if (stream) stream.getTracks().forEach((t) => t.stop());
    stream = null;
    if (peer) { try { peer.pc.close(); } catch (_) {} }
    peer = null;
  }

  async function startPeer() {
    peer = makePeer(iceServers, sendSignal, () => sid, (ice) => {
      if (ice === 'connected' || ice === 'completed') setState('sharing');
      if (ice === 'failed') { onError(new Error('ice-failed')); }
    });
    stream.getTracks().forEach((t) => peer.pc.addTrack(t, stream));
    const offer = await peer.pc.createOffer();
    await peer.pc.setLocalDescription(offer);
    sendSignal({ type: 'ss/offer', sid, v: SS_PROTOCOL_VERSION, sdp: peer.pc.localDescription.toJSON(), surface: surfaceOf(stream) });
  }

  function watchTrack(track) {
    // User pressed "Stop sharing" in the browser's own bar
    track.addEventListener('ended', () => { if (stream && stream.getVideoTracks()[0] === track) api.stop(); });
  }

  const api = {
    get state() { return state; },
    get sessionId() { return sid; },
    get stream() { return stream; },
    isSupported: isScreenShareSupported,

    /** Feed every incoming "ss/..." message from the chat channel here. */
    async handleSignal(msg) {
      if (!msg || typeof msg.type !== 'string' || !msg.type.startsWith('ss/')) return;
      switch (msg.type) {
        case 'ss/request':
          if (state === 'connecting' || state === 'sharing') {
            sendSignal({ type: 'ss/busy', sid: msg.sid });
            return;
          }
          sid = msg.sid;
          if (!isScreenShareSupported()) {
            setState('unsupported');
            sendSignal({ type: 'ss/unsupported', sid, reason: isMobileDevice() ? 'mobile' : 'browser' });
            onRequest({ sid, agentName: msg.agentName || '', reason: msg.reason || '', supported: false });
            return;
          }
          setState('requested');
          onRequest({ sid, agentName: msg.agentName || '', reason: msg.reason || '', supported: true });
          return;
        case 'ss/answer':
          if (msg.sid !== sid || !peer) return;
          await peer.pc.setRemoteDescription(msg.sdp);
          await peer.flush();
          return;
        case 'ss/ice':
          if (msg.sid !== sid || !peer) return;
          await peer.addCandidate(msg.candidate);
          return;
        case 'ss/cancel':
        case 'ss/stop':
          if (msg.sid !== sid) return;
          cleanup();
          setState('ended');
          return;
      }
    },

    /** Call ONLY from a user click (browsers require it). Opens the screen picker. */
    async accept() {
      if (state !== 'requested' || !sid) return false;
      try {
        stream = await navigator.mediaDevices.getDisplayMedia(pickerOptions);
      } catch (e) {
        // User closed the picker — stay in "requested" so they can try again
        onError(e);
        return false;
      }
      setState('connecting');
      watchTrack(stream.getVideoTracks()[0]);
      onSurfaceChange(surfaceOf(stream));
      try { await startPeer(); }
      catch (e) { onError(e); api.stop(); return false; }
      return true;
    },

    decline() {
      if (!sid) return;
      sendSignal({ type: 'ss/decline', sid });
      sid = null;
      setState('idle');
    },

    /** Swap a window/tab share for the entire screen without reconnecting (user click). */
    async switchSource() {
      if (!peer || !stream) return false;
      let next;
      try { next = await navigator.mediaDevices.getDisplayMedia(pickerOptions); } catch (_) { return false; }
      const track = next.getVideoTracks()[0];
      const sender = peer.pc.getSenders().find((s) => s.track && s.track.kind === 'video');
      if (!sender) { next.getTracks().forEach((t) => t.stop()); return false; }
      await sender.replaceTrack(track);
      const old = stream;
      stream = next;
      old.getTracks().forEach((t) => t.stop());
      watchTrack(track);
      const surface = surfaceOf(stream);
      onSurfaceChange(surface);
      sendSignal({ type: 'ss/surface', sid, surface });
      return true;
    },

    stop() {
      if (sid && (state === 'connecting' || state === 'sharing')) sendSignal({ type: 'ss/stop', sid });
      cleanup();
      if (state !== 'idle') setState('ended');
    }
  };
  // Tell the agent when the customer closes or leaves the page while sharing
  if (typeof window !== 'undefined') {
    window.addEventListener('pagehide', () => { if (state === 'connecting' || state === 'sharing') api.stop(); });
  }
  return api;
}

/* ======================================================================== */
/*  AGENT (bank employee): requests a share and watches — view only          */
/* ======================================================================== */
export function createScreenShareAgent(opts) {
  const {
    sendSignal,
    iceServers = DEFAULT_ICE,
    agentName = '',
    onStream = () => {},        // (MediaStream) => videoEl.srcObject = stream
    onStateChange = () => {},   // (state, detail?) => update UI
    onSurfaceChange = () => {}, // ('monitor' | 'window' | 'browser' | 'unknown')
    connectTimeoutMs = 20000
  } = opts;
  if (typeof sendSignal !== 'function') throw new Error('sendSignal is required');

  // idle | requesting | connecting | viewing | declined | unsupported | failed | ended
  let state = 'idle';
  let sid = null;
  let peer = null;
  let timer = null;

  const setState = (s, detail) => { state = s; onStateChange(s, detail); };

  function cleanup() {
    clearTimeout(timer);
    if (peer) { try { peer.pc.close(); } catch (_) {} }
    peer = null;
  }

  const api = {
    get state() { return state; },
    get sessionId() { return sid; },

    /** Send a share request into the conversation. `reason` is shown to the customer. */
    requestShare(reason) {
      cleanup();
      sid = newSid();
      sendSignal({ type: 'ss/request', sid, v: SS_PROTOCOL_VERSION, agentName, reason: reason || '' });
      setState('requesting');
      return sid;
    },

    /** Withdraw a pending request. */
    cancel() {
      if (sid && state === 'requesting') sendSignal({ type: 'ss/cancel', sid });
      cleanup();
      sid = null;
      setState('idle');
    },

    async handleSignal(msg) {
      if (!msg || typeof msg.type !== 'string' || !msg.type.startsWith('ss/')) return;
      if (msg.sid !== sid) return; // stale or foreign session
      switch (msg.type) {
        case 'ss/decline':     cleanup(); setState('declined'); return;
        case 'ss/busy':        cleanup(); setState('declined', 'busy'); return;
        case 'ss/unsupported': cleanup(); setState('unsupported', msg.reason || ''); return;
        case 'ss/offer': {
          cleanup();
          setState('connecting');
          peer = makePeer(iceServers, sendSignal, () => sid, (ice) => {
            if (ice === 'connected' || ice === 'completed') { clearTimeout(timer); setState('viewing'); }
            if (ice === 'failed') { setState('failed', 'network'); }
          });
          peer.pc.ontrack = (e) => onStream(e.streams[0] || new MediaStream([e.track]));
          if (msg.surface) onSurfaceChange(msg.surface);
          await peer.pc.setRemoteDescription(msg.sdp);
          await peer.flush();
          const answer = await peer.pc.createAnswer();
          await peer.pc.setLocalDescription(answer);
          sendSignal({ type: 'ss/answer', sid, sdp: peer.pc.localDescription.toJSON() });
          timer = setTimeout(() => { if (state === 'connecting') setState('failed', 'timeout'); }, connectTimeoutMs);
          return;
        }
        case 'ss/ice':
          if (peer) await peer.addCandidate(msg.candidate);
          return;
        case 'ss/surface':
          onSurfaceChange(msg.surface);
          return;
        case 'ss/stop':
          cleanup();
          setState('ended');
          return;
      }
    },

    /** End the session from the agent side. */
    stop() {
      if (sid && state !== 'idle' && state !== 'ended') sendSignal({ type: 'ss/stop', sid });
      cleanup();
      setState('ended');
    }
  };
  return api;
}
