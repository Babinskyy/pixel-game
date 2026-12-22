"use strict";

const { test } = require("node:test");
const assert = require("node:assert/strict");
const Village = require("../src/village.js");

function walk(state,dx,dy,seconds) {
  for (let i=0;i<60*seconds;i++) Village.step(state,{dx,dy},1/60);
}

// Pass on either side of the fountain or leave via the southern lamps.
function approach(state,name) {
  if (name==="Elara") {
    walk(state,1,0,2);
    walk(state,0,-1,1.3);
  } else if (name==="Hertma") {
    walk(state,-1,0,.94);
    walk(state,0,-1,1.725);
    walk(state,1,0,.55);
  } else {
    walk(state,0,1,1.275);
    walk(state,name==="Mira" ? 1 : -1,0,3.2);
  }
  assert.equal(state.near?.name,name);
  assert.equal(state.door,null);
}

test("Rozmowa wymaga podejścia do mieszkańca", () => {
  const state = Village.create();
  assert.equal(Village.talk(state),undefined);
  assert.equal(Village.answer(state,true),undefined);
  approach(state,"Pistores");
  walk(state,1,0,1.1);
  assert.equal(state.near,null);
  assert.equal(Village.talk(state),undefined);
});

test("Rozmowa i pauza wstrzymują ruch", () => {
  const state = Village.create();
  approach(state,"Mira");
  state.paused = true;
  const before = structuredClone(state.player);
  assert.equal(Village.talk(state),undefined);
  walk(state,-1,0,1);
  assert.deepEqual(state.player,before);
  state.paused = false;
  assert.equal(Village.talk(state).name,"Mira");
  const talking = structuredClone(state.player);
  walk(state,-1,0,3);
  assert.deepEqual(state.player,talking);
  assert.equal(Village.talk(state),undefined);
});

for (const [name,mission] of [["Pistores","runes"],["Mira","combat"],["Elara","herbs"]]) {
  test(name + " pozwala wrócić po odmowie i przyjąć właściwe zadanie", () => {
    const state = Village.create();
    approach(state,name);
    const npc = Village.talk(state);
    assert.equal(npc.name,name);
    assert.equal(Village.answer(state,false),undefined);
    assert.equal(state.phase,"play");
    assert.equal(state.reply,npc.declined);
    assert.equal(state.completed.size,0);
    Village.talk(state);
    assert.equal(Village.answer(state,true),mission);
    assert.equal(state.completed.size,0);
    Village.complete(state,mission);
    assert.equal(state.reply,npc.thanks);
    Village.talk(state);
    assert.equal(Village.answer(state,true),mission);
    Village.complete(state,mission);
    assert.equal(state.completed.size,1);
  });
}

test("Hertma czeka przy lecznicy i pozwala przyjąć dyżur po odmowie", () => {
  const state = Village.create();
  approach(state,"Hertma");
  const npc = Village.talk(state);
  assert.equal(npc.name,"Hertma");
  assert.equal(npc.role,"Lekarka");
  assert.equal(Village.answer(state,false),undefined);
  assert.equal(state.completed.size,0);
  Village.talk(state);
  assert.equal(Village.answer(state,true),"hospital");
  Village.complete(state,"hospital");
  assert.equal(state.reply,npc.thanks);
});

test("Walka, znaki, dyżur i zielnik są dostępne niezależnie", () => {
  const state = Village.create();
  approach(state,"Mira");
  Village.talk(state);
  Village.complete(state,Village.answer(state,true));
  walk(state,-1,0,6.4);
  assert.equal(state.near.name,"Pistores");
  assert.equal(state.reply,"");
  Village.talk(state);
  Village.complete(state,Village.answer(state,true));
  walk(state,1,0,2.25);
  walk(state,0,-1,3);
  walk(state,1,0,.6);
  assert.equal(state.near.name,"Hertma");
  Village.talk(state);
  Village.complete(state,Village.answer(state,true));
  walk(state,0,1,.1);
  walk(state,1,0,2.25);
  assert.equal(state.near.name,"Elara");
  assert.equal(Village.talk(state).role,"Zielarka");
  Village.complete(state,Village.answer(state,true));
  assert.deepEqual([...state.completed],["combat","runes","hospital","herbs"]);
  assert.equal(Village.create().completed.size,0);
});

test("Bohater zatrzymuje się przed piekarzem i ścianą piekarni", () => {
  const state = Village.create();
  approach(state,"Pistores");
  walk(state,0,-1,.22);
  walk(state,-1,0,1);
  assert.equal(state.near.name,"Pistores");
  assert.ok(state.player.x > state.near.x);
  walk(state,0,-1,3);
  const y = state.player.y;
  walk(state,0,-1,1);
  assert.equal(state.player.y,y);
  assert.equal(state.player.walk,0);
});

test("Początkowy kadr mieści wszystkich zleceniodawców razem ze znacznikami", () => {
  const {camera}=Village.create();
  const {width,height}=Village.outdoors;
  for (const npc of Village.residents) {
    assert.ok(npc.x-camera.x>=20 && npc.x-camera.x<=width-20,npc.name);
    assert.ok(npc.y-camera.y>=64 && npc.y-camera.y<=height-32,npc.name);
  }
});

test("Kamera podąża za bohaterem i zatrzymuje się na brzegach mapy", () => {
  const state = Village.create();
  const start = {...state.camera};
  walk(state,1,1,.4);
  assert.ok(state.camera.x>start.x && state.camera.y>start.y);
  assert.equal(Math.round(state.player.x)-state.camera.x,Village.outdoors.width/2);
  assert.ok(Village.width*Village.height>=3*Village.outdoors.width*Village.outdoors.height);
  const {width,height}=Village.outdoors;
  for (const [x,y,left,top] of [[17,450,0,450-height*.6],[1635,436,Village.width-width,436-height*.6],
    [700,100,700-width/2,0],[1400,887,Village.width-width,Village.height-height]]) {
    assert.ok(Village.canWalk(x,y));
    Object.assign(state.player,{x,y});
    Village.step(state,{},0);
    assert.deepEqual(state.camera,{x:left,y:top});
  }
});

test("Z rynku da się dojść do wszystkich wejść i na pomost", () => {
  const {player} = Village.create();
  const queue = [[player.x,player.y]];
  const seen = new Set();
  const step = 6;
  for (let i=0;i<queue.length;i++) {
    const [x,y] = queue[i];
    for (const [dx,dy] of [[0,step],[0,-step],[step,0],[-step,0]]) {
      const key = (y+dy)*Village.width+x+dx;
      if (seen.has(key)) continue;
      seen.add(key);
      if (Village.canWalk(x+dx,y+dy)) queue.push([x+dx,y+dy]);
    }
  }
  for (const target of [...Village.buildings,{name:"Pomost",x:195,y:243}]) {
    assert.ok(queue.some(([x,y])=>Math.hypot(x-target.x,y-target.y)<10),target.name);
  }
  for (const {x,y} of [...Village.lamps,Village.fountain,{x:148,y:180}]) {
    assert.equal(Village.canWalk(x,y),false);
  }
});

test("Każde wnętrze ma gospodarza i wyjście pod właściwe drzwi", () => {
  const state = Village.create();
  Village.complete(state,"combat");
  assert.equal(Village.useDoor(state),false);
  for (const building of Village.buildings) {
    Object.assign(state.player,{x:building.x,y:building.y+25});
    Village.step(state,{},0);
    assert.equal(state.door,building);
    assert.equal(state.near,null);
    state.paused=true;
    assert.equal(Village.useDoor(state),false);
    state.paused=false;
    assert.ok(Village.useDoor(state));
    assert.equal(state.room.name,building.name);
    assert.deepEqual(state.camera,{x:0,y:0});
    assert.equal(Village.useDoor(state),false);
    walk(state,-1,-1,.87);
    assert.equal(state.near.name,building.host);
    Village.talk(state);
    assert.equal(state.reply,building.line);
    assert.equal(state.phase,"play");
    walk(state,1,1,.87);
    walk(state,0,1,.8);
    assert.ok(Village.useDoor(state));
    assert.equal(state.room,null);
    assert.equal(state.player.x,building.x);
    assert.ok(state.player.y>building.y);
    assert.ok(Village.canWalk(state.player.x,state.player.y));
    assert.equal(state.door,building);
    assert.equal(state.reply,"");
    assert.deepEqual([...state.completed],["combat"]);
  }
});

test("Zleceniodawcy spacerują przy swoich budynkach i nie blokują drzwi", () => {
  const state=Village.create();
  const places={Pistores:"Piekarnia", Mira:"Strażnica", Hertma:"Lecznica"};
  for (const [name,place] of Object.entries(places)) {
    const npc=state.people.find(person=>person.name===name);
    const building=Village.buildings.find(b=>b.name===place);
    for (const [x,y] of npc.route) {
      assert.ok(Math.hypot(x-building.x,y-building.y)<100);
      assert.ok(Math.abs(x-building.x)>32);
    }
  }
});

test("Mieszkańcy poruszają się po drogach i zatrzymują podczas rozmowy i pauzy", () => {
  const state=Village.create();
  const actors=state.people;
  const start=actors.map(a=>[a.x,a.y]);
  walk(state,0,0,.4);
  actors.forEach((a,i)=>assert.notDeepEqual([a.x,a.y],start[i]));
  for (let i=0;i<60*48;i++) {
    Village.step(state,{},1/60);
    if (i%6===0) for (const a of actors) assert.ok(Village.canWalk(a.x,a.y),a.name || a.sprite);
  }
  approach(state,"Hertma");
  assert.equal(Village.talk(state).name,"Hertma");
  const frozen=structuredClone(actors);
  walk(state,0,1,1);
  assert.deepEqual(actors,frozen);
  Village.answer(state,false);
  state.paused=true;
  walk(state,0,1,1);
  assert.deepEqual(actors,frozen);
  assert.notEqual(Village.create().people[0],state.people[0]);
});

test("Gared przybywa tylko raz po czterech różnych zadaniach i oferuje powtarzalną próbę", () => {
  for (const last of Village.residents) {
    const s=Village.create();
    const guards=()=>s.people.filter(n=>n.name==="Gared");
    for (const npc of Village.residents) {
      if (npc===last) continue;
      Village.complete(s,npc.mission);
      Village.complete(s,npc.mission);
    }
    assert.equal(guards().length,0);
    Village.complete(s,last.mission);
    Village.complete(s,last.mission);
    assert.equal(guards().length,1);
    walk(s,1,0,.8);
    walk(s,0,-1,.3);
    assert.equal(Village.talk(s).name,"Gared");
    Village.answer(s,false);
    assert.equal(Village.talk(s).title,"Nieskończona noc");
    assert.equal(Village.answer(s,true),"night");
    Village.complete(s,"night");
    assert.equal(s.completed.size,4);
    assert.equal(Village.talk(s).name,"Gared");
    assert.equal(Village.answer(s,true),"night");
  }
});
