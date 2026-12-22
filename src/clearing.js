"use strict";

const Clearing = (() => {
  function canWalk(x,y,obstacles) {
    // The top edge follows the fence and the cottage steps.
    if (y < 139 || ((x - 320) / 265) ** 2 + ((y - 217) / 102) ** 2 > 1) return false;
    return obstacles.every(s => ((x - s.x) / 19) ** 2 + ((y - s.y) / 12) ** 2 >= 1);
  }

  function move(p, dx, dy, dt, obstacles) {
    if (!dx && !dy) {
      p.walk = 0;
      return;
    }
    const speed = 83 * dt / Math.hypot(dx, dy);
    p.facing = dx ? (dx > 0 ? "right" : "left") : (dy > 0 ? "down" : "up");
    const { x, y } = p;
    if (canWalk(x + dx * speed, y, obstacles)) p.x += dx * speed;
    if (canWalk(p.x, y + dy * speed, obstacles)) p.y += dy * speed;
    p.walk = x === p.x && y === p.y ? 0 : p.walk + dt;
  }

  return { move };
})();

if (typeof module !== "undefined") module.exports = Clearing;
