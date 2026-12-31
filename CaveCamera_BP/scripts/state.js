// Per-player runtime state (never persisted — rebuilt every reload).

const states = new Map();

export function getState(player) {
  const id = player.id;
  let s = states.get(id);
  if (!s) {
    s = {
      id,
      swingTicks: 0,
      lastUseTick: -100,
      menuOpen: false,
      viewTimer: undefined,
      active: null,
    };
    states.set(id, s);
  }
  return s;
}

export function peekState(id) {
  return states.get(id);
}

export function dropState(id) {
  states.delete(id);
}

export function allStates() {
  return states;
}
