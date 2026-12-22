"use strict";

const { test } = require("node:test");
const assert = require("node:assert/strict");
const Combat = require("../src/combat.js");

const frame = 1/60;

function run(state, seconds, input = {}) {
  const events = [];
  for (let i=0; i<Math.round(seconds/frame); i++) {
    events.push(...Combat.step(state,input,frame));
  }
  return events;
}

function closeFight(kind = "slam") {
  const state = Combat.create();
  state.phase = "play";
  Object.assign(state.boss, {x: 340, y: 218, next:kind});
  Object.assign(state.player, {x: 280, y: 218});
  return state;
}

test("Walka czeka na pierwszą akcję i zatrzymuje się na pauzie", () => {
  const s = Combat.create();
  run(s,5);
  assert.equal(s.phase,"ready");
  assert.deepEqual(run(s,.1,{attack:true}),["slash"]);
  assert.equal(s.boss.hp,Combat.bossHealth);
  s.paused = true;
  const snapshot = structuredClone(s);
  run(s,3,{attack:true,dx:1,dodge:true});
  assert.deepEqual(s,snapshot);
});

test("Cios ma ograniczony zasięg i zadaje podwójne obrażenia po ataku demona", () => {
  const s = closeFight();
  assert.deepEqual(run(s,.3,{attack:true}),["strike","warn"]);
  assert.equal(s.boss.hp,Combat.bossHealth-1);
  assert.deepEqual(run(s,.8),["slam","hurt"]);
  assert.equal(s.player.hp,Combat.hearts-1);
  assert.deepEqual(run(s,.05,{attack:true}),["slash"]);
  run(s,.52,{dx:1});
  assert.deepEqual(run(s,.1,{attack:true}),["critical"]);
  assert.equal(s.boss.hp,Combat.bossHealth-3);
});

test("Unik tuż przed uderzeniem chroni także w zasięgu ataku, po czym wymaga odnowienia", () => {
  const s = closeFight();
  run(s,.85);
  assert.deepEqual(run(s,.3,{dodge:true,dx:1}),["dodge","slam"]);
  assert.equal(s.player.hp,Combat.hearts);
  assert.deepEqual(run(s,.4,{dodge:true}),[]);
  run(s,.5);
  assert.deepEqual(run(s,.1,{dodge:true}),["dodge"]);
});

test("Szarża trzyma wyznaczony kierunek, unik w bok ratuje bohatera", () => {
  const s = closeFight("rush");
  run(s,.8);
  const target = {...s.boss.target};
  run(s,.7,{dodge:true});
  assert.equal(s.player.hp,Combat.hearts);
  assert.equal(s.boss.mode,"recover");
  assert.equal(s.boss.x,target.x);
  assert.equal(s.boss.y,target.y);
  const still = closeFight("rush");
  assert.deepEqual(run(still,1.7),["warn","rush","hurt"]);
  assert.equal(still.player.hp,Combat.hearts-1);
});

test("Po utracie połowy zdrowia skraca się czas ostrzeżenia", () => {
  const calm = closeFight(), furious = closeFight();
  furious.boss.hp = Combat.bossHealth/2;
  run(calm,.8);
  run(furious,.8);
  assert.equal(calm.boss.mode,"warn");
  assert.equal(furious.boss.mode,"recover");
});

test("Walka od startu do zwycięstwa, bez modyfikacji zdrowia ani pozycji", () => {
  const s = Combat.create();
  const events = [];
  for (let i=0;i<60*30;i++) {
    const {boss:b,player:p} = s;
    const dodge = b.mode==="warn" && b.timer<.12;
    const chase = dodge || Math.hypot(b.x-p.x,b.y-p.y)>45;
    events.push(...Combat.step(s,{
      dx: chase ? Math.sign(b.x-p.x) : 0,
      dy: chase && Math.abs(b.y-p.y)>20 ? Math.sign(b.y-p.y) : 0,
      attack:true, dodge,
    },frame));
  }
  assert.equal(s.phase,"end");
  assert.equal(s.boss.hp,0);
  assert.ok(s.player.hp>0);
  assert.equal(events.filter(e=>e==="win").length,1);
});

test("Bierność kończy się porażką, nowa próba przywraca pełne zdrowie", () => {
  const s = Combat.create();
  run(s,.1,{dx:1});
  const events = run(s,20);
  assert.equal(s.phase,"end");
  assert.equal(s.player.hp,0);
  assert.equal(events.filter(e=>e==="loss").length,1);
  assert.deepEqual(run(s,2,{attack:true}),[]);
  assert.equal(Combat.create().player.hp,Combat.hearts);
});
