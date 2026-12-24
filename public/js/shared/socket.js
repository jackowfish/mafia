export function connect({ handshake, onReady, onChange, onError, onOffline, onKicked }) {
  // Requests in one polling session can reach different replicas, which refuse them.
  const socket = io({
    transports: ["websocket", "polling"], tryAllTransports: true,
    reconnectionDelayMax: 2000, timeout: 8000, autoConnect: false,
  });
  const life = new AbortController();
  const watch = handshake.event === "watch";
  let previous = null;
  let pending = null;
  let ready = false;

  function join() {
    socket.emit(handshake.event, handshake.payload(), reply => {
      if (reply.error) return onError(reply.error);
      ready = true;
      onReady(reply);
      if (watch && pending) update(null);
    });
  }

  function update(secret) {
    if (!ready || !pending) return;
    const state = pending;
    pending = null;
    onChange(state, secret, previous);
    previous = state;
  }

  socket.on("connect", join);
  socket.on("disconnect", () => {
    ready = false;
    previous = pending = null;
    onOffline();
  });
  socket.on("connect_error", onOffline);
  socket.on("state", state => {
    pending = state;
    if (watch) update(null);
  });
  if (!watch) {
    socket.on("private", update);
    socket.on("kicked", onKicked);
  }

  function wake() {
    if (document.hidden) return;
    if (!socket.connected) return socket.connect();
    const id = socket.id;
    socket.timeout(2500).emit("hi", {}, err => {
      if (err && socket.id === id && !life.signal.aborted) socket.disconnect().connect();
    });
  }

  for (const event of ["pageshow", "online", "focus", "visibilitychange"]) {
    window.addEventListener(event, wake, { signal: life.signal });
  }
  socket.connect();
  return {
    rejoin: join,
    async send(event, payload = {}) {
      if (!ready) return false;
      try {
        const reply = await socket.timeout(8000).emitWithAck(event, payload);
        if (reply.error) alert(reply.error);
        return !!reply.ok;
      } catch {
        if (!life.signal.aborted) alert("Lost connection. Check the table and try again.");
        return false;
      }
    },
    close() {
      life.abort();
      socket.off();
      socket.disconnect();
    },
  };
}
