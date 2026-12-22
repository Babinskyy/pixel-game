"use strict";

(() => {
  const $ = selector => document.querySelector(selector);
  const c = $("main > canvas").getContext("2d");
  const controls = new Set(["KeyW","KeyS","KeyD","KeyA","ArrowUp","ArrowLeft","ArrowRight","ArrowDown","KeyE"]);
  const keys = new Set();
  const pressed = new Set();
  const village = Village.create();
  const places = {
    village: {
      create: () => village, render: Square.render,
      label: "Zielone Krainy. Podejdź do mieszkańca oznaczonego wykrzyknikiem i naciśnij E.",
    },
    runes: {
      create: Quest.create, render: Scene.render,
      label: "Leśna polana. Napraw pięć znaków przed zmrokiem.",
    },
    combat: {
      create: Combat.create, render: Arena.render,
      label: "Kamienny krąg. Pokonaj demona runicznym ostrzem.",
    },
  };
  let state, place;
  const hearts = Array.from({length:Combat.hearts}, () => $("#hearts").appendChild(document.createElement("span")));
  let prev = performance.now();

  Art.icons($("#book").getContext("2d"), $("#sun").getContext("2d"));

  function clearInput() {
    keys.clear();
    pressed.clear();
  }

  function missionWon() {
    if (state.phase !== "end") return false;
    return place === "combat" ? state.boss.hp === 0 : state.fixed.every(Boolean);
  }

  function modal() {
    const paused = state.paused;
    $("#overlay").hidden = !paused && state.phase !== "end";
    $("#hud").inert = !$("#overlay").hidden;
    if ($("#overlay").hidden) {
      document.activeElement.blur();
      return;
    }
    clearInput();
    const villageMenu = place === "village";
    const won = missionWon();
    $("#resume").hidden = !paused;
    $("#restart").hidden = villageMenu || won;
    $("#home").hidden = villageMenu;
    if (villageMenu) {
      $("#chapter").textContent = "ZIELONE KRAINY";
      $("#heading").textContent = "Pauza";
      $("#description").textContent = "Podejdź do mieszkańca z wykrzyknikiem i naciśnij E. Zadania możesz wykonać w dowolnej kolejności.";
    } else if (place === "combat") {
      $("#chapter").textContent = "KAMIENNY KRĄG";
      $("#heading").textContent = paused ? "Pauza" : won ? "Demon zgładzony" : "Żarłacz zwyciężył";
      $("#description").textContent = paused
        ? "Podejdź i przytrzymaj spację, aby ciąć ostrzem. Shift pozwala uniknąć ataku. Gdy demon jest ogłuszony, ciosy zadają podwójne obrażenia."
        : won ? "Żarłacz rozsypał się w popiół. Zza drzew dobiega pierwszy śpiew ptaków."
        : "Unikaj czerwonych pól. Naciśnij Shift tuż przed uderzeniem i kontratakuj, gdy demon jest ogłuszony.";
    } else {
      $("#chapter").textContent = "PIERWSZA NOC";
      $("#heading").textContent = paused ? "Pauza" : won ? "Krąg wytrzymał" : "Krąg pękł";
      $("#description").textContent = paused
        ? "Napraw pięć znaków przed zmrokiem. Podejdź do kamienia i przytrzymaj E."
        : won ? "Znaki rozbłysły i demon uciekł w las. Pistores i jego dzieci są bezpieczni."
        : "Demon przedarł się przez lukę. Napraw wszystkie pięć znaków przed nocą.";
    }
    $("#restart").textContent = paused ? "Powtórz zadanie" : "Spróbuj ponownie";
    $(paused ? "#resume" : won ? "#home" : "#restart").focus();
  }

  function pause() {
    if (state.phase === "end") return;
    state.paused = !state.paused;
    if (state.paused) Sound.pause();
    else Sound.start();
    prev = performance.now();
    modal();
  }

  function start(destination) {
    place = destination;
    village.phase = "play";
    village.paused = false;
    state = places[place].create();
    $("main").dataset.place = place;
    $("main").classList.remove("attack","talking");
    $("#conversation").hidden = $("#greeting").hidden = true;
    $("h1").textContent = place === "village" ? "Zielone Krainy" : "Ostatni krąg";
    $("#objective").textContent = place === "village" ? "Zadania mieszkańców" : "Napraw znaki ochronne";
    c.canvas.setAttribute("aria-label",places[place].label);
    $("#hint").hidden = $("#signal").hidden = $("#instruction").hidden = true;
    clearInput();
    prev = performance.now();
    modal();
    updateHud();
  }

  function talk() {
    const npc = Village.talk(village);
    if (!npc) return;
    clearInput();
    const done = village.completed.has(npc.mission);
    $("#resident").textContent = npc.name;
    $("#role").textContent = npc.role;
    $("#mission").textContent = npc.title;
    $("#request").textContent = done ? npc.thanks : npc.request;
    $("#accept").textContent = done ? "Powtórz zadanie" : "Przyjmij zadanie";
    $("#decline").textContent = done ? "Pożegnaj się" : "Odrzuć";
    Square.portrait($("#portrait").getContext("2d"),npc);
    $("main").classList.add("talking");
    $("#conversation").hidden = false;
    $("#hud").inert = true;
    $("#accept").focus();
    Sound.cue("talk");
  }

  function respond(accept) {
    const mission = Village.answer(village,accept);
    if (mission) Sound.cue("accept");
    start(mission || "village");
  }

  function audio() {
    const muted = Sound.toggle();
    const label = muted ? "Włącz dźwięk" : "Wycisz dźwięk";
    $("#audio").title = label + " (M)";
    $("#audio").setAttribute("aria-label",label);
    $("#audio").classList.toggle("muted", muted);
    if (state.paused) Sound.pause();
  }

  $("#audio").onclick = audio;
  $("#pause").onclick = $("#resume").onclick = pause;
  $("#home").onclick = () => start("village");
  $("#restart").onclick = () => start(place);
  $("#accept").onclick = () => respond(true);
  $("#decline").onclick = () => respond(false);
  window.addEventListener("keydown", e => {
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    if (state.phase === "talk") {
      if (e.code === "Escape") respond(false);
      if (!e.repeat && ["ArrowLeft","ArrowRight","KeyA","KeyD"].includes(e.code)) {
        e.preventDefault();
        $(e.code === "KeyA" || e.code === "ArrowLeft" ? "#accept" : "#decline").focus();
      }
      return;
    }
    if (place === "village" && e.code === "KeyE") {
      if (!e.repeat && !state.paused) {
        Sound.start();
        talk();
      }
      return;
    }
    const combatKey = place === "combat" && ["Space","ShiftLeft","ShiftRight"].includes(e.code);
    if (combatKey && (state.paused || state.phase === "end")) return;
    if (controls.has(e.code) || combatKey) {
      e.preventDefault();
      if (!state.paused && state.phase !== "end" && !e.repeat) {
        Sound.start();
        keys.add(e.code);
        if (combatKey) pressed.add(e.code);
      }
    } else if (!e.repeat) {
      if (e.code === "Escape") pause();
      if (e.code === "KeyM") audio();
    }
  });
  window.addEventListener("keyup", e => keys.delete(e.code));
  function loseFocus() {
    clearInput();
    if (!state.paused && ["play","attack","finish"].includes(state.phase)) pause();
  }
  window.addEventListener("blur", loseFocus);
  document.addEventListener("visibilitychange", () => { if (document.hidden) loseFocus() });

  function villageHud() {
    const npc = village.near;
    const greeting = $("#greeting");
    greeting.hidden = !npc || village.phase === "talk";
    if (greeting.hidden) return;
    const text = village.reply || "E • Porozmawiaj — " + npc.name;
    if (greeting.textContent !== text) greeting.textContent = text;
    greeting.style.left = npc.x/6.4 + "%";
    greeting.style.top = (Math.min(npc.y,village.player.y)-46)/3.6 + "%";
  }

  function combatHud() {
    const { player:p, boss:b } = state;
    hearts.forEach((heart,i) => heart.classList.toggle("empty",i>=p.hp));
    $("#hearts").setAttribute("aria-label", "Twoje zdrowie " + p.hp + "/" + Combat.hearts);
    $("#roll .meter div").style.transform = "scaleX(" + (1-p.cooldown/Combat.rollCooldown) + ")";
    $("#boss .meter div").style.transform = "scaleX(" + b.hp/Combat.bossHealth + ")";
    $("#boss").classList.toggle("enraged",Combat.furious(b));
    const health = b.hp + "/" + Combat.bossHealth;
    if ($("#health").textContent !== health) $("#health").textContent = health;
    $("#instruction").hidden = state.phase !== "ready";
    const signal = $("#signal");
    const critical = b.mode === "recover";
    signal.hidden = state.phase !== "play" || !(critical || b.mode === "warn");
    if (!signal.hidden) {
      const message = critical ? "Obrażenia x2" : b.kind === "slam" ? "Uderzenie!" : "Szarża!";
      if (signal.textContent !== message) signal.textContent = message;
      signal.classList.toggle("critical",critical);
      signal.style.left = b.x/6.4 + "%";
      signal.style.top = Math.max(65,b.y-71)/3.6 + "%";
    }
  }

  function updateHud() {
    if (place === "combat") return combatHud();
    if (place === "village") {
      const score = state.completed.size + "/" + Village.residents.length;
      if ($("#score").textContent !== score) $("#score").textContent = score;
      return villageHud();
    }
    const left = Math.ceil(state.left);
    const score = state.fixed.filter(Boolean).length + "/" + Quest.stones.length;
    const clock = "0:" + String(left).padStart(2,"0");
    if ($("#score").textContent !== score) $("#score").textContent = score;
    if ($("#time").textContent !== clock) $("#time").textContent = clock;
    $("#clock").classList.toggle("urgent",left <= 10);
    $("#track div").style.transform = "scaleX(" + state.left / Quest.duration + ")";
    $("main").classList.toggle("attack",state.phase === "attack" || state.phase === "end");
    $("#hint").hidden = state.near === -1;
    if (state.near !== -1) {
      const stone = Quest.stones[state.near];
      $("#hint").classList.toggle("rejected", state.waitForRelease ||
        (state.rejectedAt !== null && state.time-state.rejectedAt < 1.15));
      $("#hint").style.left = stone.x / 6.4 + "%";
      $("#hint").style.top = (Math.min(stone.y, state.player.y)-46)/3.6 + "%";
      $("#charge").style.width = state.progress * 100 + "%";
    }
  }

  const held = (a,b) => keys.has(a) || keys.has(b);
  function frame(now) {
    let elapsed = Math.min(.25, (now-prev)/1000);
    prev = now;
    if (!state.paused && state.phase !== "end") {
      const input = {
        dx: held("KeyD","ArrowRight") - held("KeyA","ArrowLeft"),
        dy: held("KeyS","ArrowDown") - held("KeyW","ArrowUp"),
        repair: keys.has("KeyE"),
        attack: keys.has("Space") || pressed.has("Space"),
        dodge: pressed.has("ShiftLeft") || pressed.has("ShiftRight"),
      };
      while (elapsed>0) {
        const dt = Math.min(elapsed, 1/60);
        if (place === "village") {
          Village.step(state,input,dt);
        } else if (place === "combat") {
          Combat.step(state,input,dt).forEach(Sound.cue);
          input.dodge = false;
          pressed.clear();
        } else {
          const event = Quest.step(state,input,dt);
          if (event) Sound.cue(event);
        }
        elapsed -= dt;
      }
      places[place].render(c,state);
      updateHud();
      if (state.phase === "end") {
        if (missionWon()) Village.complete(village,place);
        modal();
      }
    }
    requestAnimationFrame(frame);
  }
  const openLevel = () => start(location.hash === "#walka" ? "combat" : location.hash === "#znaki" ? "runes" : "village");
  window.addEventListener("hashchange",openLevel);
  openLevel();
  requestAnimationFrame(frame);
})();
