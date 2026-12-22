"use strict";

const Hospital = (() => {
  const stages = [
    { title:"Złamane przedramię", seconds:16 },
    { title:"Kieł demona", seconds:22 },
    { title:"Odtrutka", seconds:22 },
  ];
  const placements = [284,186,380,284];
  const spots = [238,305,372];
  const tolerance = 24;
  const maxErrors = 3;
  const noteTime = .75;
  const rounds = [3,5];

  function create(stage = 0) {
    return {
      stage, phase:"ready", countdown:3, time:0, paused:false, won:false,
      left:stages[stage].seconds, errors:0, flash:0, finish:0,
      placed:0, cursor:stage===0 ? 135 : 305, direction:1,
      pull:0, danger:0, clean:spots.map(()=>0),
      round:0, recipe:[], index:0, reveal:0, drops:[],
    };
  }

  function target(s) {
    if (s.stage === 0) return placements[s.placed];
    return 305 + 84*Math.sin(s.time*1.45);
  }

  function mistake(s) {
    s.flash = .55;
    s.errors++;
    if (s.errors >= maxErrors) {
      s.phase = "end";
      return "loss";
    }
    return "reject";
  }

  function finish(s) {
    s.phase = "cleared";
    s.finish = 1.45;
    return "seal";
  }

  function bandage(s,input,dt) {
    s.cursor += s.direction*(145+18*s.placed)*dt;
    if (s.cursor>=432 || s.cursor<=135) {
      s.cursor = Math.max(135,Math.min(432,s.cursor));
      s.direction *= -1;
    }
    if (!input.space || s.flash>0) return;
    if (Math.abs(s.cursor-target(s))>tolerance) return mistake(s);
    s.placed++;
    return s.placed === placements.length ? finish(s) : "accept";
  }

  function fang(s,input,dt) {
    s.cursor = Math.max(183,Math.min(427,s.cursor+(input.dx || 0)*170*dt));
    if (s.pull<1) {
      if (!input.repair || s.flash>0) {
        s.danger = 0;
      } else if (Math.abs(s.cursor-target(s))<=tolerance) {
        s.danger = 0;
        s.pull = Math.min(1,s.pull+dt/4);
        if (s.pull===1) return "accept";
      } else {
        s.danger += dt;
        if (s.danger>=.55) {
          s.danger = 0;
          return mistake(s);
        }
      }
      return;
    }
    if (!input.repair) return;
    const i = spots.findIndex((x,k)=>Math.abs(x-s.cursor)<=tolerance && s.clean[k]<1);
    if (i===-1) return;
    s.clean[i] = Math.min(1,s.clean[i]+dt/.65);
    if (s.clean[i]===1) return s.clean.every(v=>v===1) ? finish(s) : "accept";
  }

  function showRecipe(s) {
    s.index = 0;
    s.drops = [];
    s.reveal = rounds[s.round]*noteTime + .45;
  }

  function newRecipe(s) {
    // Include each ingredient at least once before shuffling.
    s.recipe = [1,2,3];
    while (s.recipe.length<rounds[s.round]) s.recipe.push(1+Math.floor(Math.random()*3));
    for (let i=s.recipe.length-1;i>0;i--) {
      const j = Math.floor(Math.random()*(i+1));
      [s.recipe[i],s.recipe[j]] = [s.recipe[j],s.recipe[i]];
    }
    showRecipe(s);
  }

  function note(s) {
    const elapsed = s.recipe.length*noteTime-s.reveal;
    if (elapsed<0 || !s.reveal || elapsed%noteTime>.56) return 0;
    return s.recipe[Math.floor(elapsed/noteTime)];
  }

  function brew(s,input,dt) {
    if (s.reveal>0) {
      const before = note(s);
      s.reveal = Math.max(0,s.reveal-dt);
      const n = note(s);
      if (n && before!==n) return "vial"+n;
      return;
    }
    if (!input.vial) return;
    if (input.vial!==s.recipe[s.index]) {
      showRecipe(s);
      return mistake(s);
    }
    s.drops.push({vial:input.vial, at:s.time});
    s.index++;
    if (s.index===s.recipe.length) {
      if (s.round===rounds.length-1) return finish(s);
      s.round++;
      newRecipe(s);
      return "accept";
    }
    return "vial"+input.vial;
  }

  function step(s,input,dt) {
    if (s.paused || s.phase==="end") return;
    if (s.phase==="ready") {
      s.countdown -= dt;
      if (s.countdown > 1e-9) return;
      s.countdown = 0;
      s.phase = "play";
      if (s.stage===2) newRecipe(s);
      return "talk";
    }
    s.time += dt;
    s.flash = Math.max(0,s.flash-dt);
    if (s.phase==="cleared") {
      s.finish -= dt;
      if (s.finish<=0) {
        if (s.stage===stages.length-1) {
          s.phase = "end";
          s.won = true;
          return "win";
        }
        Object.assign(s,create(s.stage+1));
      }
      return;
    }
    s.left = Math.max(0,s.left-dt);
    if (!s.left) {
      s.phase = "end";
      return "loss";
    }
    if (s.stage===0) return bandage(s,input,dt);
    if (s.stage===1) return fang(s,input,dt);
    return brew(s,input,dt);
  }

  function hint(s) {
    if (s.phase==="cleared") return ["Ręka usztywniona","Rana oczyszczona","Odtrutka gotowa"][s.stage];
    if (s.flash) return ["Poza polem! Spróbuj ponownie.","Za mocno! Puść E i wyrównaj chwyt.","Zła fiolka! Zapamiętaj kolejność jeszcze raz."][s.stage];
    if (s.stage===0) return s.placed===0
      ? "Zatrzymaj znacznik w zielonym polu, aby ułożyć szynę."
      : "Traf w zielone pole, aby założyć opaskę " + s.placed + " z 3.";
    if (s.stage===1) {
      if (s.pull===1) return "Przytrzymaj E nad każdą fioletową plamą, aby oczyścić ranę.";
      if (s.danger>0) return "Puść E! Wróć do zielonego pola.";
      return "Prowadź znacznik klawiszami A i D. Trzymaj E tylko w zielonym polu.";
    }
    if (s.phase==="ready") return "Zapamiętaj błyski fiolek i powtórz je klawiszami 1, 2 i 3.";
    const series = "Seria "+(s.round+1)+" z "+rounds.length+" • ";
    if (s.reveal) return series+(note(s) ? "Zapamiętaj • Fiolka " + note(s) : "Zapamiętaj kolejność błysków…");
    return series+"Teraz Ty! Powtórz kolejność fiolek.";
  }

  return { stages, placements, spots, tolerance, rounds, maxErrors, create, step, hint, note, target };
})();

if (typeof module !== "undefined") module.exports = Hospital;
