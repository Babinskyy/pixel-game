"use strict";

const Combat = (() => {
  const hearts = 4;
  const bossHealth = 20;
  const reach = 69;
  const slamRadius = 84;
  const rushRadius = 30;
  const rollTime = .22;
  const rollCooldown = 1.15;
  const swingTime = .26;
  const swingCooldown = .52;

  function create() {
    return {
      level: 2, phase: "ready", paused: false, time: 0, ending: 0,
      player: {
        x: 208, y: 238, facing: "right", walk: 0, hp: hearts,
        roll: 0, cooldown: 0, swing: 0, aim: 0, hurt: 0,
      },
      boss: {
        x: 425, y: 194, hp: bossHealth, mode: "hunt", next: "slam",
        timer: 0, hurt: 0,
      },
    };
  }

  const distance = (a,b) => Math.hypot(a.x-b.x,a.y-b.y);
  const tick = (timer,dt) => Math.max(0,timer-dt);
  const furious = b => b.hp <= bossHealth/2;

  // Project movement and charge targets onto the same playable ellipse.
  function bound(x,y) {
    const scale = Math.max(1, Math.hypot((x-320)/232,(y-218)/97));
    return { x: 320+(x-320)/scale, y: 218+(y-218)/scale };
  }

  function move(actor,angle,length) {
    Object.assign(actor,bound(actor.x + Math.cos(angle)*length, actor.y + Math.sin(angle)*length));
  }

  function escapeAngle(b,toward) {
    if (b.kind !== "rush" || !["warn","rush"].includes(b.mode)) return toward + Math.PI;
    return Math.atan2(b.target.y-b.start.y,b.target.x-b.start.x) + Math.PI/2;
  }

  function hero(p,b,{ dx=0, dy=0, dodge, attack },dt,cues) {
    p.cooldown = tick(p.cooldown,dt);
    p.hurt = tick(p.hurt,dt);
    p.swing = tick(p.swing,dt);
    const toward = Math.atan2(b.y-p.y,b.x-p.x);
    const direction = Math.atan2(dy,dx);
    if (dodge && !p.cooldown) {
      p.roll = rollTime;
      p.cooldown = rollCooldown;
      p.escape = dx || dy ? direction : escapeAngle(b,toward);
      p.swing = 0;
      cues.push("dodge");
    }
    if (p.roll > 0) {
      move(p,p.escape,320*Math.min(dt,p.roll));
      p.roll = tick(p.roll,dt);
      p.walk = 0;
      return;
    }
    if (dx || dy) {
      move(p,direction,112*dt);
      p.walk += dt;
    } else p.walk = 0;
    p.facing = p.x < b.x ? "right" : "left";
    if (!attack || p.swing > 0) return;
    p.swing = swingCooldown;
    p.aim = Math.atan2(b.y-p.y,b.x-p.x);
    if (distance(p,b) > reach) {
      cues.push("slash");
      return;
    }
    const critical = b.mode === "recover";
    b.hp = Math.max(0,b.hp-(critical ? 2 : 1));
    b.hurt = .26;
    b.critical = critical;
    cues.push(critical ? "critical" : "strike");
  }

  function wound(p,b,cues) {
    if (p.roll || p.hurt) return;
    p.hp--;
    p.hurt = .85;
    move(p,Math.atan2(p.y-b.y,p.x-b.x),26);
    cues.push("hurt");
  }

  function recover(b) {
    b.mode = "recover";
    b.timer = furious(b) ? 1 : 1.35;
    b.next = b.kind === "slam" ? "rush" : "slam";
  }

  function demon(b,p,dt,cues) {
    const angle = Math.atan2(p.y-b.y,p.x-b.x);
    b.timer = tick(b.timer,dt);
    if (b.mode === "hunt") {
      if (b.next === "slam" && distance(b,p) > 61) {
        move(b,angle,(furious(b) ? 106 : 82)*dt);
        return;
      }
      b.mode = "warn";
      b.kind = b.next;
      b.timer = b.warning = furious(b) ? .68 : .95;
      if (b.kind === "rush") {
        // Lock the line at wind-up, so a sidestep really does avoid the charge.
        b.start = {x:b.x, y:b.y};
        b.target = bound(p.x + Math.cos(angle)*82,p.y + Math.sin(angle)*82);
      }
      cues.push("warn");
    } else if (b.mode === "warn" && !b.timer) {
      b.impact = .35;
      if (b.kind === "slam") {
        cues.push("slam");
        if (distance(p,b) <= slamRadius) wound(p,b,cues);
        recover(b);
      } else {
        b.mode = "rush";
        b.timer = b.travel = Math.max(.18,distance(b,b.target)/540);
        cues.push("rush");
      }
    } else if (b.mode === "rush") {
      const t = 1-b.timer/b.travel;
      b.x = b.start.x + t*(b.target.x-b.start.x);
      b.y = b.start.y + t*(b.target.y-b.start.y);
      if (distance(b,p) <= rushRadius) wound(p,b,cues);
      if (!b.timer) recover(b);
    } else if (b.mode === "recover" && !b.timer) {
      b.mode = "hunt";
    }
  }

  function step(state,input,dt) {
    const cues = [];
    if (state.paused || state.phase === "end") return cues;
    state.time += dt;
    const { player:p, boss:b } = state;
    if (state.phase === "ready") {
      if (!input.dx && !input.dy && !input.attack && !input.dodge) return cues;
      state.phase = "play";
    }
    b.hurt = tick(b.hurt,dt);
    b.impact = tick(b.impact || 0,dt);
    if (state.phase === "finish") {
      state.ending += dt;
      if (state.ending >= 1.5) {
        state.phase = "end";
        cues.push(b.hp ? "loss" : "win");
      }
      return cues;
    }
    hero(p,b,input,dt,cues);
    if (b.hp) demon(b,p,dt,cues);
    if (!b.hp || !p.hp) {
      state.phase = "finish";
      p.walk = p.swing = p.hurt = 0;
      cues.push(b.hp ? "night" : "repel");
    } else if (!p.roll && b.mode !== "rush" && distance(p,b)<32) {
      // Keep both silhouettes legible, including when backed against the rim.
      const angle = Math.atan2(p.y-b.y,p.x-b.x);
      move(p,angle,32-distance(p,b));
      if (b.mode !== "warn") move(b,angle+Math.PI,Math.max(0,32-distance(p,b)));
    }
    return cues;
  }

  return { create, step, bound, move, furious, hearts, bossHealth, reach, slamRadius, rushRadius,
    rollTime, rollCooldown, swingTime, swingCooldown };
})();

if (typeof module !== "undefined") module.exports = Combat;
