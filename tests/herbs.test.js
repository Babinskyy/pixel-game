"use strict";

const { test } = require("node:test");
const assert = require("node:assert/strict");
const Herbs = require("../src/herbs.js");

const tick = (state,input) => Herbs.step(state,input,1/60);
const pick = state => tick(state,{pick:true});

function approach(state,plant) {
  const p = state.player;
  for (let i=0;i<200 && state.near!==plant;i++) {
    tick(state,{dx:plant.x-p.x,dy:plant.y-p.y});
  }
  assert.equal(state.near,plant);
}

test("Każda z sześciu kęp jest dostępna, a samo podejście nie zbiera rośliny", () => {
  const state = Herbs.create();
  assert.equal(pick(state),undefined);
  assert.equal(state.collected,0);
  assert.equal(new Set(state.plants.map(p=>p.x+","+p.y)).size,6);
  for (const plant of state.plants) {
    approach(state,plant);
    tick(state,{});
    assert.equal(state.collected,0);
    Object.assign(state.player,{x:320,y:210});
    tick(state,{});
    assert.equal(state.near,null);
  }
});

test("Przy złym kolorze kwiatów wskazówka znika po odejściu, a zioło zostaje", () => {
  const state = Herbs.create();
  const [first] = Herbs.targets;
  const wrong = state.plants.find(p=>p.flower!==first.flower);
  approach(state,wrong);
  assert.equal(pick(state),"reject");
  assert.match(state.mistake,/kwiaty/);
  assert.equal(state.plants.length,6);
  assert.equal(state.collected,0);
  Object.assign(state.player,{x:320,y:210});
  tick(state,{});
  assert.equal(state.mistake,"");
});

test("Trzy właściwe zioła kończą zadanie, pomyłka nie odbiera wcześniejszych zbiorów", () => {
  const state = Herbs.create();
  for (const [i,target] of Herbs.targets.entries()) {
    const pair = state.plants.filter(p=>p.flower===target.flower);
    assert.equal(pair.length,2);
    const wrong = pair.find(p=>p.broad!==target.broad);
    const correct = pair.find(p=>p.broad===target.broad);
    Object.assign(state.player,{x:320,y:210});
    approach(state,wrong);
    assert.equal(pick(state),"reject");
    assert.match(state.mistake,/Liście/);
    assert.equal(state.collected,i);
    assert.ok(state.plants.includes(wrong));

    Object.assign(state.player,{x:320,y:210});
    approach(state,correct);
    assert.equal(pick(state),i===2 ? "win" : "seal");
    assert.equal(state.collected,i+1);
    assert.ok(!state.plants.includes(correct));
    assert.equal(state.near,null);
    assert.equal(pick(state),undefined);
  }
  assert.equal(state.phase,"end");
  const end = structuredClone(state);
  tick(state,{dx:1,pick:true});
  assert.deepEqual(state,end);
  assert.equal(Herbs.create().collected,0);
});

test("Pauza zatrzymuje ruch i zbieranie ziół", () => {
  const state = Herbs.create();
  const [first] = Herbs.targets;
  approach(state,state.plants.find(p=>p.flower===first.flower && p.broad===first.broad));
  state.paused = true;
  const before = structuredClone(state);
  tick(state,{dy:1,pick:true});
  assert.deepEqual(state,before);
  state.paused = false;
  assert.equal(pick(state),"seal");
});
