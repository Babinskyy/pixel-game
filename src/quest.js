"use strict";

const Quest = (() => {
  const duration = 35;
  const repairTime = 1.15;
  const ring = { x: 320, y: 218, rx: 200, ry: 84 };
  // Number the vertices around the ellipse, starting at the bottom of the path.
  const stones = Array.from({length: 5}, (_,i) => {
    const angle = Math.PI/2 + i * 2*Math.PI/5;
    return {
      x: Math.round(ring.x + ring.rx*Math.cos(angle)),
      y: Math.round(ring.y + ring.ry*Math.sin(angle)),
    };
  });

  function diagonal(a,b) {
    const gap = Math.abs(a-b);
    return gap === 2 || gap === stones.length-2;
  }

  function create() {
    return {
      player: { x: 320, y: 209, facing: "down", walk: 0 },
      phase: "ready", paused: false, left: duration, time: 0, scene: 0,
      fixed: stones.map(() => false), progress: 0, near: -1, last: -1, sealedAt: -1,
      rejectedAt: null, waitForRelease: false,
      attackSide: 1,
    };
  }

  function canWalk(x, y) {
    // The top edge follows the fence and the cottage steps.
    if (y < 139 || ((x - 320) / 265) ** 2 + ((y - 217) / 102) ** 2 > 1) return false;
    return stones.every(s => ((x - s.x) / 19) ** 2 + ((y - s.y) / 12) ** 2 >= 1);
  }

  function nearest(state) {
    const { x, y } = state.player;
    return stones.findIndex((s, i) => !state.fixed[i] && Math.hypot(s.x - x, (s.y - y) * 1.2) <= 43);
  }

  function move(p, dx, dy, dt) {
    const speed = 83 * dt / Math.hypot(dx, dy);
    p.facing = dx ? (dx > 0 ? "right" : "left") : (dy > 0 ? "down" : "up");
    const { x, y } = p;
    if (canWalk(x + dx * speed, y)) p.x += dx * speed;
    if (canWalk(p.x, y + dy * speed)) p.y += dy * speed;
    p.walk = x === p.x && y === p.y ? 0 : p.walk + dt;
  }

  function night(state) {
    state.phase = "attack";
    state.attackSide = state.player.x > 320 ? -1 : 1;
    state.near = -1;
    state.progress = 0;
    state.player.walk = 0;
  }

  // The host advances the simulation in small steps and plays the returned cues once.
  function step(state, { dx = 0, dy = 0, repair = false }, dt) {
    if (state.paused || state.phase === "end") return;
    state.time += dt;
    if (state.phase === "attack") {
      const before = state.scene;
      state.scene += dt;
      if (state.scene >= 6) {
        state.phase = "end";
        return state.fixed.every(Boolean) ? "win" : "loss";
      }
      if (before < 1.4 && state.scene >= 1.4) return "growl";
      if (before < 3.4 && state.scene >= 3.4) return state.fixed.every(Boolean) ? "repel" : "breach";
      return;
    }
    const p = state.player;
    if (state.phase === "ready") {
      if (!dx && !dy) return;
      state.phase = "play";
    }
    state.left = Math.max(0, state.left - dt);
    if (state.left === 0) {
      night(state);
      return "night";
    }
    if (dx || dy) move(p, dx, dy, dt);
    else p.walk = 0;

    const i = nearest(state);
    if (i !== state.near) state.rejectedAt = null;
    if (i !== state.near || !repair) {
      state.progress = 0;
      state.waitForRelease = false;
    }
    state.near = i;
    if (i === -1 || !repair || state.waitForRelease) return;
    state.rejectedAt = null;
    state.progress = Math.min(1, state.progress + dt / repairTime);
    if (state.progress < 1) return;
    state.progress = 0;
    // Both diagonals are valid for the second vertex. Afterwards one leads
    // back to a lit stone, which nearest() already excludes.
    if (state.last !== -1 && !diagonal(state.last,i)) {
      state.rejectedAt = state.time;
      state.waitForRelease = true;
      return "reject";
    }
    state.fixed[i] = true;
    state.last = i;
    state.sealedAt = state.time;
    state.near = -1;
    if (state.fixed.every(Boolean)) night(state);
    return "seal";
  }

  return { create, step, stones, ring, diagonal, duration, repairTime };
})();

if (typeof module !== "undefined") module.exports = Quest;
