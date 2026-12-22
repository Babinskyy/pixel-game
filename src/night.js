"use strict";

const Night = (() => {
  const combat = typeof module !== "undefined" ? require("./combat.js") : Combat;
  const quest = typeof module !== "undefined" ? require("./quest.js") : Quest;
  const tau = Math.PI*2;
  const distance = (a,b) => Math.hypot(a.x-b.x,a.y-b.y);
  const angle = (a,b) => Math.atan2(b.y-a.y,b.x-a.x);
  const tick = (value,dt) => Math.max(0,value-dt);
  const restTime = 10;
  const clearTime = 1;
  const runeTime = .8;
  const recharge = 18;
  const signs = [
    {name:"Ogień", color:"#ff773c"}, {name:"Lód", color:"#69ddff"},
    {name:"Życie", color:"#83ff7d"}, {name:"Burza", color:"#cc8aff"},
    {name:"Ochrona", color:"#ffe581"},
  ];
  const events = {
    blood:"Krwawy księżyc", fog:"Gęsta mgła", eclipse:"Zaćmienie",
    quake:"Trzęsienie ziemi", swarm:"Rój", stars:"Deszcz gwiazd",
  };
  const species = {
    crawler: {name:"Pełzacz", hp:2, speed:59, first:1},
    maw: {name:"Żarłacz nocy", hp:6, speed:44, first:3},
    spitter: {name:"Plujec", hp:3, speed:36, first:6},
    digger: {name:"Grzebacz", hp:4, speed:45, first:7},
    howler: {name:"Wyjec", hp:5, speed:35, first:8},
    ripper: {name:"Rozpruwacz", hp:3, speed:57, first:9},
    shadow: {name:"Cień", hp:4, speed:62, first:11},
    colossus: {name:"Kolos", hp:12, speed:26, first:12},
  };
  const gifts = {
    edge: ["Ostre ostrze",0,"+15% obrażeń ostrza."],
    boots: ["Lekkie buty",0,"+10% szybkości ruchu.",8],
    hands: ["Sprawne dłonie",0,"+15% szybkości ataku.",12],
    heart: ["Dar życia",1,"+1 serce do zdrowia i jego limitu.",6],
    skin: ["Kamienna skóra",1,"+15% szans na uniknięcie obrażeń.",4],
    vampire: ["Wampiryzm",1,"Co 10 zabójstw odzyskujesz serce za każdy poziom daru."],
    roll: ["Podwójny unik",1,"Możesz wykonać dwa uniki z rzędu.",1],
    flame: ["Ogniste ostrze",2,"Cios podpala wrogów na 3 s. Kolejne poziomy wzmacniają ogień."],
    frost: ["Lodowy ślad",2,"Unik zostawia lód spowalniający wrogów na 2 s. +1 s za kolejny poziom.",6],
    blast: ["Runiczna eksplozja",2,"Zabity demon rani pobliskich wrogów. +1 obrażenie co poziom."],
    bolt: ["Błyskawica",2,"Co piąty celny cios razi piorunem do 3 wrogów. +3 obrażenia co poziom."],
    wrath: ["Gniew przodków",3,"Co 10 s fala energii rani wszystkie demony. +4 obrażenia co poziom."],
    revive: ["Drugie życie",3,"Raz w tej próbie wrócisz do walki z pełnym zdrowiem.",1],
    ghost: ["Widmowy wojownik",3,"Duch ściga i atakuje demony. +2 obrażenia co poziom."],
  };

  function drawGifts(s) {
    const pool = Object.keys(gifts).filter(id=> (s.levels[id] || 0)<(gifts[id][3] ?? Infinity));
    const weight = id => [10,6,3,1][gifts[id][1]];
    return Array.from({length:3},()=>{
      let roll = s.random()*pool.reduce((sum,id)=>sum+weight(id),0);
      const index = pool.findIndex(id=>(roll-=weight(id))<0);
      return pool.splice(index,1)[0];
    });
  }

  function choose(s,index) {
    if (s.phase!=="choice" || s.paused || !s.options[index]) return false;
    const id = s.options[index];
    const p = s.player;
    s.levels[id] = (s.levels[id] || 0)+1;
    if (id==="heart") { p.maxHp++; p.hp++; }
    if (id==="ghost" && !s.ghost) s.ghost = {x:p.x,y:p.y,wait:0};
    if (id==="roll") p.charges++;
    s.phase = "rest";
    s.left = restTime;
    s.options = [];
    return true;
  }

  function create(random=Math.random) {
    const player = {...combat.create().player,x:320,y:218,maxHp:combat.hearts,charges:1};
    const state = {
      random, player, phase:"play", paused:false, time:0, wave:0, levels:{}, options:[],
      stats:{kills:0,bosses:0,damage:0,signs:0}, hits:0, drained:0, wrath:10,
      stones:quest.stones.map((pos,i)=>({...pos,...signs[i],i,cooldown:0})),
      chain:[], near:null, progress:0, shield:0, enemies:[], shots:[], hazards:[],
      effects:[], ice:[], shards:[], ending:0,
    };
    nextWave(state);
    return state;
  }

  function waveHealth(base,wave,weak) {
    const scaled = base*(1+(wave-1)*.052);
    // Give small demons a larger relative boost without turning bosses into long slogs.
    const late = Math.max(0,wave-4);
    const bonus = Math.sqrt(base/2)*late*(.2+.009*late);
    return Math.round((scaled+bonus)*(weak ? .5 : 1));
  }

  function spawn(s,type,pos,boss=false,elite=false,weak=false) {
    const base = species[type];
    const health = boss ? (elite ? 32 : 17) : base.hp;
    const hp = waveHealth(health,s.wave,weak);
    s.enemies.push({
      ...pos,type,boss,elite,hp,maxHp:hp,weak,
      speed:base.speed*(1+Math.min(1.2,(s.wave-1)*.025))*(weak ? .75 : 1),
      mode:"hunt",timer:0,hurt:0,freeze:0,burn:0,slow:0,special:1+s.random()*1.5,
      summons:0,
    });
  }

  function roster(wave,random) {
    if (wave%5===0) {
      const duo = wave%15===0;
      return (duo ? ["maw","colossus"] : [wave%10===0 ? "colossus" : "maw"])
        .map(type=>({type,boss:true,elite:wave>=10}));
    }
    const group = {
      1:["crawler","crawler"],
      2:Array(4).fill("crawler"),
      3:["crawler","crawler","crawler","maw"],
      4:["maw",...Array(5).fill("crawler")],
    }[wave];
    if (group) return group.map(type=>({type}));
    const types = Object.keys(species).filter(type=>species[type].first<=wave);
    const count = Math.min(42,5+Math.floor(wave*.55));
    const enemies = Array.from({length:count},()=>({type:types[Math.floor(random()*types.length)]}));
    if (wave<15) enemies[0].type=types.at(-1);
    enemies[1].type="crawler";
    return enemies;
  }

  function nextWave(s) {
    s.wave++;
    // Only the cooldown speeds up. Telegraphs and counterattack windows stay intact.
    s.specialRate = 1+Math.min(.5,Math.max(0,s.wave-5)*.02);
    s.phase = "play";
    s.left = 0;
    s.event = null;
    s.eventTimer = 1;
    const group = roster(s.wave,s.random);
    if (s.wave>=6 && s.wave%5 && s.random()<.36) {
      const names = Object.keys(events);
      s.event = names[Math.floor(s.random()*names.length)];
      if (s.event==="swarm") {
        for (let i=0;i<24;i++) group.push({type:"crawler",weak:true});
      }
    }
    // Distribute arrivals around the rim, leaving a gap near the player.
    const offset = s.random()*tau;
    const rim = a=>({x:320+230*Math.cos(a),y:218+96*Math.sin(a)});
    group.forEach(({type,boss,elite,weak},i)=>{
      const a = offset+i*tau/group.length;
      let pos = rim(a);
      if (distance(pos,s.player)<74) {
        // For an even pack the opposite point is already occupied.
        pos = rim(a+Math.PI+(group.length%2 ? 0 : Math.PI/group.length));
      }
      spawn(s,type,pos,boss,elite,weak);
    });
  }

  function effect(s,kind,pos,radius,color,duration=.42) {
    s.effects.push({kind,x:pos.x,y:pos.y,radius,color,life:duration,duration});
  }

  function hit(s,e,damage) {
    if (!e.hp || e.mode==="buried") return;
    const lost = Math.min(e.hp,damage);
    s.stats.damage += lost;
    e.hp = Math.max(0,e.hp-lost);
    if (e.hp<1e-8) e.hp=0;
    if (damage>=1) e.hurt = .16;
  }

  function wound(s,origin,cues) {
    const p = s.player;
    if (!p.hp || p.roll || p.hurt || (s.shield && distance(p,s.stones[4])<=65)) return;
    if (s.levels.skin && s.random()<.15*s.levels.skin) {
      effect(s,"ring",p,21,"#ccdaef");
      p.hurt=.35;
      return;
    }
    p.hp--;
    p.hurt=.85;
    s.progress=0;
    combat.move(p,angle(origin,p),15);
    cues.push("hurt");
    if (!p.hp && s.levels.revive && !s.revived) {
      p.hp=p.maxHp;
      s.revived=true;
      effect(s,"ring",p,130,"#ffe480",.8);
      cues.push("repel");
    }
  }

  function heal(s,n) {
    const p=s.player;
    if (!p.hp) return;
    p.hp=Math.min(p.maxHp,p.hp+n);
    effect(s,"ring",p,30,"#8cff86");
  }

  function deaths(s) {
    // Resolve chain reactions before allowing survivors to take their turn.
    let dead;
    while ((dead=s.enemies.find(e=>!e.hp))) {
      s.enemies.splice(s.enemies.indexOf(dead),1);
      s.stats.kills++;
      if (dead.boss) s.stats.bosses++;
      s.effects.push({kind:"death",enemy:dead,life:.5,duration:.5});
      if (dead.type==="ripper") {
        s.hazards.push({x:dead.x,y:dead.y,radius:55,timer:.62,duration:.62});
      }
      if (s.levels.vampire && ++s.drained>=10) {
        s.drained=0;
        heal(s,s.levels.vampire);
      }
      if (s.levels.blast) {
        effect(s,"ring",dead,60,"#ef9cff");
        for (const e of s.enemies) if (distance(dead,e)<=60) hit(s,e,s.levels.blast);
      }
    }
  }

  function lightning(s,damage,count) {
    const targets=s.enemies.filter(e=>e.hp && e.mode!=="buried");
    while (count-- && targets.length) {
      const [e]=targets.splice(Math.floor(s.random()*targets.length),1);
      effect(s,"bolt",e,24,"#e4caff");
      hit(s,e,damage);
    }
  }

  function pulse(s,damage,color) {
    effect(s,"ring",s.player,470,color,.8);
    for (const e of s.enemies) {
      if (e.mode==="buried") e.mode="hunt";
      hit(s,e,damage);
    }
  }

  function activate(s,stone,cues) {
    const i=stone.i;
    stone.cooldown=recharge;
    s.stats.signs++;
    effect(s,"ring",stone,130,stone.color);
    cues.push("seal");
    if (i===0) {
      for (const e of s.enemies) if (distance(stone,e)<=130) e.burn=5;
    } else if (i===1) {
      for (const e of s.enemies) e.freeze=3;
    } else if (i===2) heal(s,1);
    else if (i===3) lightning(s,6,4);
    else s.shield=6;
    if (s.chain.includes(i) || (s.chain.length && !quest.diagonal(s.chain.at(-1),i))) s.chain=[];
    s.chain.push(i);
    if (s.chain.length===s.stones.length) {
      pulse(s,35+s.wave*2,"#fff4aa");
      s.chain=[];
      cues.push("repel");
    }
  }

  function channel(s,input,dt,cues) {
    const stone=s.stones.find(r=>!r.cooldown && distance(r,s.player)<=40);
    if (stone!==s.near || !input.repair || s.player.roll) s.progress=0;
    s.near=stone;
    if (!stone || !input.repair || s.player.roll) return;
    s.progress+=dt/runeTime;
    if (s.progress>=1) {
      activate(s,stone,cues);
      s.near=null;
      s.progress=0;
    }
  }

  function closest(s,pos) {
    let target, best=Infinity;
    for (const e of s.enemies) {
      if (!e.hp || e.mode==="buried") continue;
      const d=distance(pos,e);
      if (d<best) { target=e; best=d; }
    }
    return target;
  }

  function hero(s,{dx=0,dy=0,dodge,attack},dt,cues) {
    const {player:p,levels:l}=s;
    p.hurt=tick(p.hurt,dt);
    p.swing=tick(p.swing,dt);
    if (p.cooldown) {
      p.cooldown=tick(p.cooldown,dt);
      if (!p.cooldown && ++p.charges<(l.roll ? 2 : 1)) p.cooldown=combat.rollCooldown;
    }
    const target=closest(s,p);
    if (dodge && p.charges && !p.roll) {
      p.roll=combat.rollTime;
      p.charges--;
      if (!p.cooldown) p.cooldown=combat.rollCooldown;
      p.escape=dx || dy ? Math.atan2(dy,dx) : target ? angle(target,p) : Math.PI;
      if (!dx && !dy && target?.kind==="rush" && ["warn","rush"].includes(target.mode)) {
        p.escape=angle(target,target.target)+Math.PI/2;
      }
      p.swing=0;
      cues.push("dodge");
    }
    if (p.roll) {
      if (l.frost && (!s.ice.length || distance(p,s.ice.at(-1))>=9)) {
        s.ice.push({x:p.x,y:p.y,life:l.frost+1});
      }
      combat.move(p,p.escape,320*Math.min(dt,p.roll));
      p.roll=tick(p.roll,dt);
      p.walk=0;
      return;
    }
    if (dx || dy) {
      combat.move(p,Math.atan2(dy,dx),112*(1+.1*(l.boots || 0))*dt);
      p.walk+=dt;
      if (dx) p.facing=dx>0 ? "right" : "left";
    } else p.walk=0;
    if (!attack || p.swing || !target) return;
    p.facing=p.x<target.x ? "right" : "left";
    p.aim=angle(p,target);
    p.swing=p.swingDuration=combat.swingCooldown/(1+.15*(l.hands || 0));
    let landed=false;
    for (const e of s.enemies) {
      if (!e.hp || e.mode==="buried" || distance(p,e)>combat.reach || Math.cos(angle(p,e)-p.aim)<0) continue;
      hit(s,e,(1+.15*(l.edge || 0))*(e.mode==="recover" && e.boss ? 2 : 1));
      if (e.type==="crawler" && e.mode==="hunt") combat.move(e,angle(p,e),10);
      if (l.flame) e.burn=Math.max(e.burn,3);
      landed=true;
    }
    if (landed && ++s.hits%5===0 && l.bolt) lightning(s,l.bolt*3,3);
    cues.push(landed ? "strike" : "slash");
  }

  function powers(s,dt) {
    if (s.levels.wrath && (s.wrath-=dt)<=0) {
      pulse(s,4*s.levels.wrath,"#ffcf68");
      s.wrath=10;
    }
    const g=s.ghost;
    if (!g) return;
    g.wait=tick(g.wait,dt);
    const target=closest(s,g);
    if (!target) return;
    if (distance(g,target)>39) combat.move(g,angle(g,target),154*dt);
    else if (!g.wait) {
      hit(s,target,2*s.levels.ghost);
      effect(s,"sparks",target,22,"#94faff");
      g.wait=.82;
    }
  }

  function warn(e,kind,seconds,radius) {
    e.mode="warn";
    e.kind=kind;
    e.timer=e.warning=seconds;
    e.radius=radius;
  }

  function fire(s,e) {
    for (const spread of e.elite ? [-.35,0,.35] : [0]) {
      s.shots.push({x:e.x,y:e.y,a:e.aim+spread,life:3.5});
    }
  }

  function hunt(s,e,dt,cues) {
    const p=s.player;
    const d=distance(e,p), a=angle(e,p);
    const speed=e.speed*(s.event==="blood" ? 1.4 : 1)*(e.slow ? .4 : 1);
    e.special=tick(e.special,dt*s.specialRate);
    if (e.type==="maw" && !e.special) {
      warn(e,"rush",e.elite ? .55 : .8,combat.rushRadius);
      e.target=combat.bound(p.x+75*Math.cos(a),p.y+75*Math.sin(a));
      cues.push("warn");
    } else if (e.type==="colossus" && (d<65 || (e.elite && !e.special))) {
      warn(e,"slam",e.elite ? .75 : 1,combat.slamRadius);
      e.aim=a;
      cues.push("warn");
    } else if (e.type==="spitter" && d<200 && !e.special) {
      warn(e,"fire",.65);
      e.aim=a;
    } else if (e.type==="spitter" && d<160) {
      if (d<105) combat.move(e,a+Math.PI,speed*dt);
    } else if (e.type==="digger" && !e.special) {
      e.mode="buried";
      e.timer=1.1;
    } else if (e.type==="shadow" && !e.special) {
      effect(s,"sparks",e,24,"#b697ff");
      Object.assign(e,combat.bound(p.x+(p.facing==="right" ? -32 : 32),p.y));
      warn(e,"bite",.6,49);
      e.special=3;
    } else if (e.type==="howler" && e.summons<2 && !e.special) {
      warn(e,"call",1);
    } else if (d<23) {
      warn(e,"bite",e.weak ? .55 : .4,34);
    } else combat.move(e,a,speed*dt);
  }

  // Keep packs readable without displacing a wind-up or a locked charge.
  function separate(s,e,dt) {
    for (const other of s.enemies) {
      if (other===e || other.mode==="buried") continue;
      const gap=e.boss || other.boss ? 43 : 18;
      const d=distance(other,e);
      if (d<gap) combat.move(e,angle(other,e),Math.min(gap-d,30*dt));
    }
  }

  function demon(s,e,dt,cues) {
    e.hurt=tick(e.hurt,dt);
    if (e.freeze) {
      e.freeze=tick(e.freeze,dt);
      return;
    }
    e.slow=s.ice.some(p=>distance(p,e)<23);
    e.timer=tick(e.timer,dt);
    if (e.mode==="hunt") {
      separate(s,e,dt);
      return hunt(s,e,dt,cues);
    }
    if (e.mode==="buried") {
      if (distance(e,s.player)>10) combat.move(e,angle(e,s.player),143*dt);
      if (!e.timer) {
        warn(e,"bite",.58,47);
        e.special=2.5;
      }
    } else if (e.mode==="warn" && !e.timer) {
      if (e.kind==="rush") {
        e.mode="rush";
        e.special=e.elite ? 1 : 2;
        cues.push("rush");
        return;
      }
      if (e.kind==="fire") {
        fire(s,e);
        e.special=1.25;
      } else if (e.kind==="call") {
        for (const side of [-1,1]) spawn(s,"crawler",combat.bound(e.x+side*22,e.y),false,false,true);
        e.summons++;
        e.special=4;
        cues.push("growl");
      } else {
        effect(s,"ring",e,e.radius,"#ff703e");
        if (distance(e,s.player)<=e.radius) wound(s,e,cues);
        if (e.kind==="slam") {
          if (e.elite) fire(s,e);
          e.special=1.8;
          cues.push("slam");
        }
      }
      e.mode="recover";
      e.timer=e.boss ? 1.2 : .68;
    } else if (e.mode==="rush") {
      const remaining=distance(e,e.target);
      combat.move(e,angle(e,e.target),Math.min(remaining,460*dt));
      if (distance(e,s.player)<=e.radius) wound(s,e,cues);
      if (remaining<=460*dt) { e.mode="recover"; e.timer=1.25; }
    } else if (e.mode==="recover" && !e.timer) e.mode="hunt";
  }

  function hazards(s,dt,cues) {
    if ((s.event==="quake" || s.event==="stars") && (s.eventTimer-=dt)<=0) {
      const a=s.random()*tau, r=Math.sqrt(s.random());
      const pos={x:320+212*r*Math.cos(a),y:218+90*r*Math.sin(a)};
      if (s.event==="quake") {
        const {x,y}=s.random()<.5 ? s.player : pos;
        s.hazards.push({x,y,radius:47,timer:1,duration:1,crack:true});
        s.eventTimer=1.6;
      } else {
        s.shards.push({...pos,life:7});
        s.eventTimer=2.4;
      }
    }
    s.shards=s.shards.filter(star=>{
      star.life-=dt;
      if (star.life<6.4 && distance(star,s.player)<24) {
        heal(s,1);
        lightning(s,3,2);
        cues.push("seal");
        return false;
      }
      return star.life>0;
    });
    s.shots=s.shots.filter(shot=>{
      shot.x+=Math.cos(shot.a)*142*dt;
      shot.y+=Math.sin(shot.a)*142*dt;
      if (distance(shot,s.player)<14) { wound(s,shot,cues); return false; }
      return (shot.life-=dt)>0;
    });
    s.hazards=s.hazards.filter(h=>{
      if ((h.timer-=dt)>0) return true;
      if (distance(h,s.player)<=h.radius) wound(s,h,cues);
      effect(s,"ring",h,h.radius,"#ff4924");
      cues.push("slam");
      return false;
    });
  }

  function step(s,input,dt) {
    const cues=[];
    if (s.paused || s.phase==="end" || s.phase==="choice") return cues;
    // Let the last hit play out, including the longest pulse (0.8 s).
    // No new attacks, score changes or survival time during the transition.
    const animationDt=s.phase==="cleared" ? dt*.8 : dt;
    s.effects=s.effects.filter(f=>(f.life-=animationDt)>0);
    if (s.phase==="cleared") {
      hero(s,{},animationDt,cues);
      if ((s.left-=dt)<=0) {
        s.phase="choice";
        s.options=drawGifts(s);
        cues.push("win");
      }
      return cues;
    }
    if (s.phase==="finish") {
      if ((s.ending+=dt)>=1) {
        s.phase="end";
        cues.push("loss");
      }
      return cues;
    }
    s.ice=s.ice.filter(f=>(f.life-=dt)>0);
    s.shield=tick(s.shield,dt);
    for (const r of s.stones) r.cooldown=tick(r.cooldown,dt);
    hero(s,input,dt,cues);
    if (s.phase==="rest") {
      if ((s.left-=dt)<=0 || input.skip) {
        nextWave(s);
        cues.push("night");
      }
      return cues;
    }
    s.time+=dt;
    channel(s,input,dt,cues);
    powers(s,dt);
    for (const e of s.enemies) {
      if (e.burn) {
        hit(s,e,Math.min(dt,e.burn)*(s.levels.flame || 1));
        e.burn=tick(e.burn,dt);
      }
    }
    hazards(s,dt,cues);
    deaths(s);
    for (const e of s.enemies) demon(s,e,dt,cues);
    if (!s.player.hp) {
      s.phase="finish";
      s.player.hurt=s.player.swing=s.player.walk=0;
      cues.push("night");
    } else if (!s.enemies.length && !s.hazards.length) {
      s.phase="cleared";
      s.left=clearTime;
      s.shots=[];
      s.shards=[];
      s.near=null;
      s.progress=0;
    }
    return cues;
  }

  function score(s) {
    const cleared = s.wave-(["cleared","choice","rest"].includes(s.phase) ? 0 : 1);
    return cleared*500+s.stats.kills*50+s.stats.bosses*500+Math.round(s.stats.damage)*5+s.stats.signs*75;
  }

  function record(s,storage) {
    const result={score:score(s),previous:0,saved:false};
    try {
      const store=storage || window.localStorage;
      const key="ostatni-krag.night.best";
      const best=Number(store.getItem(key));
      if (Number.isSafeInteger(best) && best>0) result.previous=best;
      if (result.score>result.previous) store.setItem(key,String(result.score));
      result.saved=true;
    } catch {
      // Some browsers disable storage for local files or private windows.
    }
    return result;
  }

  return {create,step,choose,score,record,restTime,recharge,events,gifts,species};
})();

if (typeof module !== "undefined") module.exports = Night;
