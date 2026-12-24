const key = (roomId) => `mafia:${roomId}`;

export function loadSeat(roomId) {
  try {
    return JSON.parse(localStorage.getItem(key(roomId))) || {};
  } catch {
    return {};
  }
}

export function saveSeat(roomId, changes) {
  localStorage.setItem(key(roomId), JSON.stringify({ ...loadSeat(roomId), ...changes }));
}

export function forgetSeat(roomId) {
  localStorage.setItem(key(roomId), JSON.stringify({ name: loadSeat(roomId).name }));
}
