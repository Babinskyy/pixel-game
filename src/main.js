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
    night: {
      create: () => Night.create(), render: NightArt.render,
      label: "Nieskończona noc. Przetrwaj fale demonów i aktywuj kamienie klawiszem E.",
    },
    hospital: {
      create: Hospital.create, render: Infirmary.render,
      label: "Szpital. Pomóż Hertmie w trzech zabiegach.",
    },
    herbs: {
      create: Herbs.create, render: Scene.renderHerbs,
      label: "Leśna polana. Rozpoznaj i zbierz trzy zioła dla Elary.",
    },
  };
  let state, place;
  const hearts = [];
  let prev = performance.now();

  Art.icons($("#book").getContext("2d"), $("#sun").getContext("2d"));

  function clearInput() {
    keys.clear();
    pressed.clear();
  }

  function missionWon() {
    if (state.phase !== "end" || place==="night") return false;
    if (place === "herbs") return state.collected === Herbs.targets.length;
    if (place === "hospital") return state.won;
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
    $("#report").hidden = true;
    if (villageMenu) {
      $("#chapter").textContent = "ZIELONE KRAINY";
      $("#heading").textContent = "Pauza";
      $("#description").textContent = village.room
        ? "Podejdź do schodów na dole i naciśnij E, żeby wyjść na zewnątrz."
        : "Naciśnij E, żeby porozmawiać lub wejść do budynku. Zadań szukaj przy piekarni, lecznicy i strażnicy. Elara czeka na północny wschód od fontanny.";
    } else if (place === "night") {
      $("#chapter").textContent = "NIESKOŃCZONA NOC";
      $("#heading").textContent = paused ? "Pauza" : "Poległeś • Fala "+state.wave;
      const gifts = Object.entries(state.levels).map(([id,n])=>Night.gifts[id][0]+" ×"+n);
      $("#description").textContent = paused
        ? "Przytrzymaj spację, by atakować. Shift pozwala wykonać unik. Podczas walki przytrzymaj E przy kamieniu. Trafienie przerywa aktywację. "+
          (gifts.length ? "Twoje dary to "+gifts.join(", ")+". " : "")+"Powrót do wioski zakończy próbę."
        : "";
      if (!paused) NightUI.summary(state);
    } else if (place === "herbs") {
      $("#chapter").textContent = "ZIELNIK ELARY";
      $("#heading").textContent = paused ? "Pauza" : "Zielnik uzupełniony";
      $("#description").textContent = paused
        ? "Porównaj kwiaty i liście z opisem Elary. Podejdź do rośliny, żeby obejrzeć ją z bliska. Naciśnij E, żeby ją zebrać."
        : "W koszyku leżą złotnica, modry dzwonek i różanka. Elara czeka na rynku z otwartym zielnikiem.";
    } else if (place === "hospital") {
      $("#chapter").textContent = "SZPITAL • NOCNY DYŻUR";
      $("#heading").textContent = paused ? "Pauza" : won ? "Ranni ocaleni" : "Zabieg przerwany";
      const help = [
        "Naciśnij spację, gdy znacznik jest w zielonym polu. Najpierw ułóż szynę, potem załóż trzy opaski.",
        "Klawiszami A i D prowadź znacznik za zielonym polem. W polu trzymaj E. Po wyjęciu kła przesuwaj wacik i przytrzymaj E nad każdą plamą.",
        "Zapamiętaj kolejność błysków i odtwórz ją klawiszami 1, 2 i 3. Pierwsza seria ma trzy błyski, druga pięć.",
      ];
      const reason = state.left>0 ? "Trzy błędy." : "Czas minął.";
      $("#description").textContent = paused ? help[state.stage] : won
        ? "Odtrutka zadziałała. Hertma czuwa przy łóżkach, a obaj pacjenci spokojnie śpią."
        : reason+" Hertma przejęła opiekę nad rannymi. Możesz powtórzyć ten etap.";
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
    $("#restart").textContent = place==="night" ? "Zagraj ponownie" : place==="hospital" ? "Powtórz etap" : paused ? "Powtórz zadanie" : "Spróbuj ponownie";
    $(paused ? "#resume" : won ? "#home" : "#restart").focus();
  }

  function pause() {
    if (state.phase === "end" || state.phase==="choice") return;
    state.paused = !state.paused;
    if (state.paused) Sound.pause();
    else Sound.start();
    prev = performance.now();
    modal();
  }

  function setView() {
    const outside = place==="village" && !village.room;
    const view = outside ? Village.outdoors : Village.indoors;
    if (c.canvas.width!==view.width) {
      c.canvas.width=view.width;
      c.canvas.height=view.height;
    }
    if (place==="village") Square.background(village.room);
  }

  function start(destination,stage=0) {
    place = destination;
    village.phase = "play";
    village.paused = false;
    state = places[place].create(stage);
    setView();
    $("main").dataset.place = place;
    $("main").classList.remove("attack","talking");
    $("#conversation").hidden = $("#greeting").hidden = true;
    $("#sample").hidden = $("#gifts").hidden = $("#nightHint").hidden = true;
    $("#patient").hidden = $("#alchemy").hidden = true;
    $("#clockLabel").textContent = place==="hospital" ? "Czas" : "Do nocy";
    $("h1").textContent = place === "village" ? "Zielone Krainy" : "Ostatni krąg";
    $("#objective").textContent = place === "village" ? "Zadania mieszkańców" : "Napraw znaki ochronne";
    if (place === "night") $("h1").textContent = "Nieskończona noc";
    if (place === "village" && village.completed.size===Village.residents.length) {
      $("#objective").textContent = "Gared czeka przy fontannie";
    }
    if (place === "herbs") {
      $("h1").textContent = "Zielnik Elary";
      $("#objective").textContent = "Zebrane zioła";
    }
    c.canvas.setAttribute("aria-label",places[place].label);
    $("#hint").hidden = $("#signal").hidden = $("#instruction").hidden = true;
    clearInput();
    prev = performance.now();
    modal();
    updateHud();
  }

  function interact() {
    if (Village.useDoor(village)) {
      clearInput();
      setView();
      Sound.cue("door");
      villageHud();
      return;
    }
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

  function chooseGift(index) {
    if (!Night.choose(state,index)) return;
    $("#gifts").hidden=true;
    $("#hud").inert=false;
    clearInput();
    Sound.start();
    Sound.cue("accept");
    prev=performance.now();
    updateHud();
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
  $("#restart").onclick = () => start(place,state.stage);
  $("#accept").onclick = () => respond(true);
  $("#decline").onclick = () => respond(false);
  window.addEventListener("keydown", e => {
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    if (state.phase==="choice") {
      if (e.code==="Space") e.preventDefault();
      if (!e.repeat && /^(Digit|Numpad)[123]$/.test(e.code)) chooseGift(Number(e.code.at(-1))-1);
      if (!e.repeat && e.code==="KeyM") audio();
      return;
    }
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
        interact();
      }
      return;
    }
    const combatKey = (place === "combat" || place==="night") && ["Space","ShiftLeft","ShiftRight"].includes(e.code);
    if (place==="night" && state.phase==="rest" && !state.paused && e.code==="Enter" && !e.repeat) {
      pressed.add("Enter");
      e.preventDefault();
      return;
    }
    const hospitalKey = place === "hospital" && (e.code==="Space" || /^(Digit|Numpad)[123]$/.test(e.code));
    const pickKey = place === "herbs" && e.code === "KeyE";
    if ((combatKey || hospitalKey) && (state.paused || state.phase === "end")) return;
    if (controls.has(e.code) || combatKey || hospitalKey) {
      e.preventDefault();
      if (!state.paused && state.phase !== "end" && !e.repeat) {
        Sound.start();
        keys.add(e.code);
        if (combatKey || hospitalKey || pickKey) pressed.add(e.code);
      }
    } else if (!e.repeat) {
      if (e.code === "Escape") pause();
      if (e.code === "KeyM") audio();
    }
  });
  window.addEventListener("keyup", e => keys.delete(e.code));
  function loseFocus() {
    clearInput();
    if (!state.paused && ["play","attack","finish","cleared","rest"].includes(state.phase)) pause();
  }
  window.addEventListener("blur", loseFocus);
  document.addEventListener("visibilitychange", () => { if (document.hidden) loseFocus() });

  function villageHud() {
    const {near:npc,room,door,camera,player} = village;
    const title = room ? room.name : "Zielone Krainy";
    if ($("h1").textContent !== title) $("h1").textContent = title;
    const action = door ? (room ? "Wyjdź" : "Wejdź") : npc ? "Rozmowa" : room ? "Wyjście przy schodach" : "Rozmowa / drzwi";
    const control = $("#speak span");
    if (control.textContent !== action) control.textContent = action;
    const greeting = $("#greeting");
    greeting.hidden = (!npc && !door) || village.phase === "talk";
    if (greeting.hidden) return;
    const text = door ? (room ? "E • Wyjdź na zewnątrz" : "E • Wejdź — " + door.name)
      : village.reply || "E • Porozmawiaj — " + npc.name;
    if (greeting.textContent !== text) greeting.textContent = text;
    const target = npc || door;
    const x = target.x-camera.x;
    const y = Math.min(target.y,player.y)-camera.y-49;
    greeting.style.left = Math.max(23,Math.min(77,x/c.canvas.width*100)) + "%";
    greeting.style.top = Math.max(22,y/c.canvas.height*100) + "%";
  }

  function combatHud() {
    const { player:p, boss:b } = state;
    const max=p.maxHp || Combat.hearts;
    while (hearts.length<max) hearts.push($("#hearts").appendChild(document.createElement("span")));
    while (hearts.length>max) hearts.pop().remove();
    hearts.forEach((heart,i) => heart.classList.toggle("empty",i>=p.hp));
    $("#hearts").setAttribute("aria-label", "Twoje zdrowie " + p.hp + "/" + max);
    $("#roll .meter div").style.transform = "scaleX(" + (1-p.cooldown/Combat.rollCooldown) + ")";
    if (place==="night") return NightUI.hud(state);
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

  function clockHud(duration,warning=10) {
    const left = Math.ceil(state.left);
    const clock = "0:" + String(left).padStart(2,"0");
    if ($("#time").textContent !== clock) $("#time").textContent = clock;
    $("#clock").classList.toggle("urgent",left<=warning);
    $("#track div").style.transform = "scaleX(" + state.left/duration + ")";
  }

  function hospitalHud() {
    const s = state, stage = Hospital.stages[s.stage];
    $("#patient").hidden = s.stage===2;
    $("#alchemy").hidden = s.stage!==2;
    const updates = {
      h1: "Nocny dyżur",
      "#objective": stage.title,
      "#score": (s.stage+1)+"/"+Hospital.stages.length,
      "#mistakes": s.phase==="ready" ? "Start za " + Math.ceil(s.countdown) + " s"
        : "Błędy " + s.errors + "/" + Hospital.maxErrors,
      "#guide": Hospital.hint(s),
    };
    for (const [selector,text] of Object.entries(updates)) {
      const el = $(selector);
      if (el.textContent!==text) el.textContent = text;
    }
    $("#procedure").classList.toggle("error",s.flash>0 || s.danger>0);
    $("#procedure").classList.toggle("success",s.phase==="cleared");
    const keyHints = [
      "<kbd>Spacja</kbd> Zatrzymaj znacznik",
      "<kbd>A</kbd><kbd>D</kbd> Ruch<i></i><kbd>E</kbd> Przytrzymaj",
      "<kbd>1</kbd><kbd>2</kbd><kbd>3</kbd> Wybierz fiolkę",
    ];
    const controls = keyHints[s.stage];
    if ($("#medicalKeys").innerHTML!==controls) $("#medicalKeys").innerHTML = controls;
    clockHud(stage.seconds,5);
  }

  function herbsHud() {
    const {near,player,collected,mistake} = state;
    const target = Herbs.targets[collected];
    const score = collected + "/" + Herbs.targets.length;
    if ($("#score").textContent !== score) {
      $("#score").textContent = score;
      $("#species").textContent = target ? "Szukaj • " + target.name : "Koszyk pełny";
      $("#clue").textContent = target?.clue || "";
    }
    const sample = $("#sample");
    sample.hidden = !near;
    if (!near) return;
    Scene.specimen($("#sample canvas").getContext("2d"),near);
    sample.style.left = Math.max(16,Math.min(84,near.x/6.4)) + "%";
    sample.style.top = Math.max(108,Math.min(near.y,player.y)-45)/3.6 + "%";
    sample.classList.toggle("error",!!mistake);
    const message = mistake || "E • Zbierz";
    if ($("#sample span").textContent !== message) $("#sample span").textContent = message;
  }

  function updateHud() {
    if (place === "herbs") return herbsHud();
    if (place === "hospital") return hospitalHud();
    if (place === "combat" || place==="night") return combatHud();
    if (place === "village") {
      const score = state.completed.size + "/" + Village.residents.length;
      if ($("#score").textContent !== score) $("#score").textContent = score;
      return villageHud();
    }
    const score = state.fixed.filter(Boolean).length + "/" + Quest.stones.length;
    if ($("#score").textContent !== score) $("#score").textContent = score;
    clockHud(Quest.duration);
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
    if (!state.paused && state.phase !== "end" && state.phase!=="choice") {
      const input = {
        dx: held("KeyD","ArrowRight") - held("KeyA","ArrowLeft"),
        dy: held("KeyS","ArrowDown") - held("KeyW","ArrowUp"),
        repair: keys.has("KeyE"),
        attack: keys.has("Space") || pressed.has("Space"),
        dodge: pressed.has("ShiftLeft") || pressed.has("ShiftRight"),
        skip: pressed.has("Enter"),
      };
      if (place==="hospital") {
        input.space = pressed.has("Space");
        input.vial = [1,2,3].find(n=>pressed.has("Digit"+n) || pressed.has("Numpad"+n));
      }
      if (place==="herbs") input.pick = pressed.has("KeyE");
      while (elapsed>0) {
        const dt = Math.min(elapsed, 1/60);
        if (place === "village") {
          Village.step(state,input,dt);
        } else if (place === "combat" || place==="night") {
          const fight = place==="night" ? Night : Combat;
          fight.step(state,input,dt).forEach(Sound.cue);
          input.dodge = false;
          input.skip = false;
          pressed.clear();
        } else if (place === "hospital") {
          const event = Hospital.step(state,input,dt);
          if (event) Sound.cue(event);
          input.space = false;
          input.vial = undefined;
          pressed.clear();
        } else {
          const event = place === "herbs" ? Herbs.step(state,input,dt) : Quest.step(state,input,dt);
          if (event) Sound.cue(event);
          input.pick = false;
          pressed.clear();
        }
        elapsed -= dt;
      }
      places[place].render(c,state);
      updateHud();
      if (state.phase==="choice") {
        clearInput();
        NightUI.offer(state,chooseGift);
      }
      if (state.phase === "end") {
        if (missionWon()) Village.complete(village,place);
        modal();
      }
    }
    requestAnimationFrame(frame);
  }
  const shortcuts = { "#walka":"combat", "#znaki":"runes", "#szpital":"hospital", "#ziola":"herbs" };
  const openLevel = () => start(shortcuts[location.hash] || "village");
  window.addEventListener("hashchange",openLevel);
  openLevel();
  requestAnimationFrame(frame);
})();
