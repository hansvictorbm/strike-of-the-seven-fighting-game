// Strike Of The Seven (SOTS) — 2-Computer Peer-to-Peer Network (PeerJS / WebRTC)
// Used for "Play In Person -> VS Person (2 Computers)" so both players use WASD+JKL+UIOP on their own PC.

window.SOTS = window.SOTS || {};

window.SOTS.Net = (function () {
  let peer = null;
  let conn = null;
  let hostMode = false;
  let connected = false;
  let roomCode = '';

  let handlers = {
    onCode: null,
    onConnected: null,
    onData: null,
    onDisconnected: null,
    onError: null
  };

  function generateCode() {
    const num = Math.floor(1000 + Math.random() * 9000);
    return `SOTS-${num}`;
  }

  function cleanup() {
    connected = false;
    if (conn) {
      try { conn.close(); } catch (e) {}
      conn = null;
    }
    if (peer) {
      try { peer.destroy(); } catch (e) {}
      peer = null;
    }
    roomCode = '';
  }

  function bindConn(c) {
    conn = c;
    c.on('open', () => {
      connected = true;
      if (handlers.onConnected) handlers.onConnected(hostMode);
    });
    c.on('data', (data) => {
      if (handlers.onData) handlers.onData(data);
    });
    c.on('close', () => {
      connected = false;
      if (handlers.onDisconnected) handlers.onDisconnected();
    });
    c.on('error', (err) => {
      if (handlers.onError) handlers.onError(err?.message || 'Connection error');
    });
  }

  function hostRoom(cb) {
    cleanup();
    handlers = { ...handlers, ...cb };
    hostMode = true;
    roomCode = generateCode();

    if (typeof window.Peer === 'undefined') {
      if (handlers.onError) handlers.onError('PeerJS failed to load. Check internet connection.');
      return;
    }

    peer = new window.Peer(roomCode);
    peer.on('open', (id) => {
      roomCode = id;
      if (handlers.onCode) handlers.onCode(id);
    });
    peer.on('connection', (c) => {
      if (conn && connected) {
        c.close();
        return;
      }
      bindConn(c);
    });
    peer.on('error', (err) => {
      if (handlers.onError) handlers.onError(err?.message || 'Host error');
    });
  }

  function joinRoom(code, cb) {
    cleanup();
    handlers = { ...handlers, ...cb };
    hostMode = false;
    roomCode = (code || '').trim().toUpperCase();
    if (!roomCode.startsWith('SOTS-')) {
      roomCode = 'SOTS-' + roomCode.replace(/[^A-Z0-9]/g, '');
    }

    if (typeof window.Peer === 'undefined') {
      if (handlers.onError) handlers.onError('PeerJS failed to load. Check internet connection.');
      return;
    }

    peer = new window.Peer();
    peer.on('open', () => {
      const c = peer.connect(roomCode, { reliable: true });
      bindConn(c);
    });
    peer.on('error', (err) => {
      if (handlers.onError) handlers.onError(err?.message || 'Could not connect to room');
    });
  }

  function send(data) {
    if (conn && connected) {
      try { conn.send(data); } catch (e) {}
    }
  }

  return {
    hostRoom,
    joinRoom,
    send,
    disconnect: cleanup,
    isConnected: () => connected,
    isHost: () => hostMode,
    getRoomCode: () => roomCode
  };
})();
