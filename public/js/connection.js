import { loadSeat, saveSeat } from "./seats.js";

const PROBE_MS = 2500;

export const session = {
  roomId: null,
  memberId: null,
  isHost: false,
  name: "",
  state: null,  // the public state of the room
  secret: null, // the private state of this member
};

let socket = null;
let handlers = {};

export const memberById = (id) => session.state?.members.find((m) => m.id === id) || null;
export const nameOf = (id) => memberById(id)?.name || "someone";

export function send(event, payload = {}) {
  socket?.emit(event, payload, (r) => { if (r?.error) alert(r.error); });
}

function join() {
  const { roomId, name } = session;
  const from = socket;
  const { memberId, seatToken, hostToken } = loadSeat(roomId);
  from.emit("join", { roomId, name, memberId, seatToken, hostToken }, (seat) => {
    if (from !== socket) return;
    if (seat.error) {
      if (!session.memberId) handlers.onRefused(seat.error);
      return;
    }
    const isFirst = !session.memberId;
    session.memberId = seat.memberId;
    session.isHost = seat.isHost;
    saveSeat(roomId, { memberId: seat.memberId, seatToken: seat.seatToken, name });
    handlers.onOnline();
    if (isFirst) handlers.onSeated();
  });
}

export function connect(roomId, name, callbacks) {
  disconnect();
  handlers = callbacks;
  Object.assign(session, { roomId, name });
  socket = io({ reconnectionDelayMax: 2000, timeout: 8000 });
  socket.on("connect", join);
  socket.on("disconnect", () => handlers.onOffline());
  socket.on("kicked", () => handlers.onKicked());
  socket.on("state", (state) => { session.state = state; handlers.onChange(); });
  socket.on("private", (secret) => { session.secret = secret; handlers.onChange(); });
}

export function disconnect() {
  const old = socket;
  socket = null;
  old?.off();
  old?.disconnect();
  Object.assign(session, { roomId: null, memberId: null, isHost: false, state: null, secret: null });
}

export function leaveSeat() {
  socket?.emit("leave", {});
}

export function rename(name) {
  session.name = name;
  saveSeat(session.roomId, { name });
  join();
}

// A phone that wakes up can have a dead socket that still says it is connected.
// The probe finds it, and a new connection joins the room again.
function wakeUp() {
  if (!socket) return;
  if (!socket.connected) {
    handlers.onOffline();
    socket.connect();
    return;
  }
  const probed = socket;
  probed.timeout(PROBE_MS).emit("hi", {}, (err) => {
    if (probed !== socket) return;
    if (!err) return join();
    handlers.onOffline();
    probed.disconnect().connect();
  });
}

document.addEventListener("visibilitychange", () => { if (!document.hidden) wakeUp(); });
for (const event of ["pageshow", "online", "focus"]) window.addEventListener(event, wakeUp);
