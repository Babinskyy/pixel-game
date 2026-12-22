"use strict";

const { test } = require("node:test");
const assert = require("node:assert/strict");
const Village = require("../src/village.js");

function walk(state,dx,dy,seconds) {
  for (let i=0;i<60*seconds;i++) Village.step(state,{dx,dy},1/60);
}

test("Rozmowa wymaga podejścia do mieszkańca", () => {
  const state = Village.create();
  assert.equal(Village.talk(state),undefined);
  assert.equal(Village.answer(state,true),undefined);
  walk(state,-1,0,1.1);
  assert.equal(state.near.name,"Pistores");
  walk(state,1,0,1.1);
  assert.equal(state.near,null);
  assert.equal(Village.talk(state),undefined);
});

test("Rozmowa i pauza wstrzymują ruch", () => {
  const state = Village.create();
  walk(state,1,0,1);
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

for (const [direction,name,mission] of [[-1,"Pistores","runes"],[1,"Mira","combat"]]) {
  test(name + " pozwala wrócić po odmowie i przyjąć właściwe zadanie", () => {
    const state = Village.create();
    walk(state,direction,0,1.1);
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

test("Hertma czeka na północy rynku i pozwala przyjąć dyżur po odmowie", () => {
  const state = Village.create();
  walk(state,0,-1,.4);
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

test("Walka, znaki i dyżur są dostępne niezależnie", () => {
  const state = Village.create();
  walk(state,1,0,1.1);
  Village.talk(state);
  Village.complete(state,Village.answer(state,true));
  walk(state,-1,0,2.2);
  assert.equal(state.reply,"");
  Village.talk(state);
  Village.complete(state,Village.answer(state,true));
  walk(state,1,0,1.1);
  walk(state,0,-1,.4);
  Village.talk(state);
  Village.complete(state,Village.answer(state,true));
  assert.deepEqual([...state.completed],["combat","runes","hospital"]);
  assert.equal(Village.create().completed.size,0);
});

test("Bohater zatrzymuje się przed mieszkańcem i przy granicy rynku", () => {
  const state = Village.create();
  walk(state,0,-1,.3);
  walk(state,-1,0,3);
  assert.equal(state.near.name,"Pistores");
  assert.ok(state.player.x > state.near.x);
  walk(state,0,-1,3);
  const y = state.player.y;
  walk(state,0,-1,1);
  assert.equal(state.player.y,y);
  assert.equal(state.player.walk,0);
});
