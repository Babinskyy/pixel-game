"use strict";

const Village = (() => {
  const residents = [
    {
      name: "Pistores", role: "Piekarz", sprite: "baker", x: 192, y: 223,
      mission: "runes", title: "Ostatni krąg",
      request: "Moje dzieci zostały w chacie pod lasem. Naprawisz znaki przed domem, zanim zapadnie noc? Tylko Ty potrafisz to wykonać!",
      declined: "Obyśmy zdążyli przed nocą…",
      thanks: "Dzieci już śpią. Dzięki tobie są bezpieczne.",
    },
    {
      name: "Mira", role: "Strażniczka", sprite: "guard", x: 448, y: 223,
      mission: "combat", title: "Kamienny krąg",
      request: "Żarłacz nocy zagnieździł się w ruinach za wsią. Muszę pilnować bramy. Weź moje runiczne ostrze. Zgładzisz demona?",
      declined: "Ostrzegę straże przy bramie.",
      thanks: "Szlak przez ruiny znów jest bezpieczny.",
    },
    {
      name: "Hertma", role: "Lekarka", sprite: "healer", x: 320, y: 182,
      mission: "hospital", title: "Nocny dyżur",
      request: "Przynieśli do szpitala dwóch rannych. Jeden ma złamaną rękę, drugiego ugryzł demon. Pomożesz mi, zanim jad zacznie działać?",
      declined: "Zajmę się nimi. Wróć, jeśli możesz.",
      thanks: "Obaj są już bezpieczni. Dziękuję za pomoc!",
    },
  ];

  function create() {
    return {
      player: { x: 320, y: 251, walk: 0, facing: "down" },
      phase: "play", time: 0, paused: false, near: null,
      reply: "", replyUntil: 0, completed: new Set(),
    };
  }

  function canWalk(x,y) {
    if (y<160 || y>320 || x<92 || x>545) return false;
    // Foreground stalls, lamp posts and fences narrow the path to the south.
    if (y>262 && Math.abs(x-320)>Math.max(92,220-(y-262)*4)) return false;
    return residents.every(n => ((x-n.x)/23)**2 + ((y-n.y)/15)**2 >= 1);
  }

  function nearest(player) {
    let candidate = null, range = 54;
    for (const npc of residents) {
      const distance = Math.hypot(npc.x-player.x,(npc.y-player.y)*1.15);
      if (distance<=range) {
        candidate = npc;
        range = distance;
      }
    }
    return candidate;
  }

  function step(state,{dx=0,dy=0},dt) {
    if (state.paused || state.phase === "talk") return;
    state.time += dt;
    const p = state.player;
    const {x,y} = p;
    if (dx || dy) {
      const speed = 96*dt/Math.hypot(dx,dy);
      p.facing = dx ? (dx>0 ? "right" : "left") : (dy>0 ? "down" : "up");
      if (canWalk(x+dx*speed,y)) p.x += dx*speed;
      if (canWalk(p.x,y+dy*speed)) p.y += dy*speed;
    }
    p.walk = x===p.x && y===p.y ? 0 : p.walk+dt;
    const npc = nearest(p);
    if (state.near !== npc || state.time>=state.replyUntil) state.reply = "";
    state.near = npc;
  }

  function talk(state) {
    if (state.paused || !state.near || state.phase !== "play") return;
    state.phase = "talk";
    state.reply = "";
    state.player.walk = 0;
    state.player.facing = state.player.x < state.near.x ? "right" : "left";
    return state.near;
  }

  function answer(state,accept) {
    if (state.phase !== "talk") return;
    state.phase = "play";
    if (accept) return state.near.mission;
    state.reply = state.completed.has(state.near.mission) ? "" : state.near.declined;
    state.replyUntil = state.time+2;
  }

  function complete(state,mission) {
    state.completed.add(mission);
    if (state.near?.mission === mission) {
      state.reply = state.near.thanks;
      state.replyUntil = state.time+3;
    }
  }

  return { create, residents, step, talk, answer, complete };
})();

if (typeof module !== "undefined") module.exports = Village;
