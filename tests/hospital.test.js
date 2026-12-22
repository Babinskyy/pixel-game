"use strict";

const {test} = require("node:test");
const assert = require("node:assert/strict");
const Hospital = require("../src/hospital.js");

const dt = 1/60;
const tap = (s,input) => Hospital.step(s,input,dt);
const start = s => assert.deepEqual(play(s,3),["talk"]);

function play(s,seconds,input={}) {
  const events = [];
  for (let i=0;i<Math.round(seconds/dt);i++) {
    const event = tap(s,input);
    if (event) events.push(event);
  }
  return events;
}

test("Pauza zatrzymuje odliczanie, a spacja go nie skraca", () => {
  const s = Hospital.create();
  play(s,1,{space:true});
  assert.equal(s.phase,"ready");
  s.paused = true;
  const before = structuredClone(s);
  play(s,4);
  assert.deepEqual(s,before);
  s.paused = false;
  assert.deepEqual(play(s,2),["talk"]);
  assert.equal(s.phase,"play");
  assert.equal(s.errors,0);
});

test("Każdy zabieg startuje sam z pełnym limitem czasu, zamarza na pauzie i przegrywa po upływie czasu", () => {
  for (let stage=0;stage<3;stage++) {
    const s = Hospital.create(stage);
    start(s);
    assert.equal(s.phase,"play");
    assert.equal(s.left,Hospital.stages[stage].seconds);
    play(s,1);
    s.paused = true;
    const before = structuredClone(s);
    play(s,3,{space:true,repair:true,vial:1,dx:1});
    assert.deepEqual(s,before);
    s.paused = false;
    const events = play(s,s.left+1);
    assert.equal(s.phase,"end");
    assert.equal(s.won,false);
    assert.equal(s.left,0);
    assert.equal(events.filter(x=>x==="loss").length,1);
    assert.deepEqual(play(s,2,{space:true}),[]);
  }
});

test("Trzy chybione próby założenia szyny kończą zabieg", () => {
  const s = Hospital.create();
  start(s);
  for (let i=1;i<=3;i++) {
    while (s.flash || Math.abs(s.cursor-Hospital.target(s))<30) tap(s,{});
    assert.equal(tap(s,{space:true}),i===3 ? "loss" : "reject");
    assert.equal(s.errors,i);
  }
  assert.equal(s.placed,0);
  assert.equal(s.phase,"end");
});

test("Przy wyjmowaniu kła puszczenie E przerywa ryzyko, szarpanie kończy próbę", () => {
  const s = Hospital.create(1);
  start(s);
  play(s,.5,{repair:true});
  assert.ok(s.pull>0 && s.danger>0);
  const progress = s.pull;
  play(s,.8);
  assert.equal(s.danger,0);
  assert.equal(s.errors,0);
  assert.equal(s.pull,progress);
  play(s,10,{repair:true,dx:-1});
  assert.equal(s.errors,3);
  assert.equal(s.phase,"end");
  const retry = Hospital.create(s.stage);
  assert.equal(retry.stage,1);
  assert.equal(retry.phase,"ready");
  assert.equal(retry.pull,0);
  assert.equal(retry.errors,0);
  start(retry);
  assert.equal(retry.phase,"play");
});

test("Zła fiolka ponownie pokazuje tę samą serię, trzecia pomyłka kończy próbę", () => {
  const s = Hospital.create(2);
  start(s);
  const pattern = [...s.recipe];
  for (let i=1;i<=3;i++) {
    play(s,3);
    tap(s,{vial:pattern[0]});
    assert.equal(s.index,1);
    tap(s,{vial:pattern[1]%3+1});
    assert.deepEqual(s.recipe,pattern);
    assert.equal(s.index,0);
    assert.equal(s.errors,i);
  }
  assert.equal(s.phase,"end");
  assert.equal(s.won,false);
});

test("Cały dyżur wymaga szyny, trzech opasek, wyjęcia kła, oczyszczenia i dwóch serii fiolek", () => {
  const s = Hospital.create();
  start(s);
  for (let i=0;i<16*60 && s.phase==="play";i++) {
    tap(s,{space:Math.abs(s.cursor-Hospital.target(s))<4});
  }
  assert.equal(s.placed,4);
  assert.equal(s.phase,"cleared");
  play(s,1.5);
  assert.equal(s.stage,1);
  assert.equal(s.won,false);
  start(s);
  for (let i=0;i<6*60 && s.pull<1;i++) {
    tap(s,{dx:Math.sign(Hospital.target(s)-s.cursor),repair:true});
  }
  assert.equal(s.pull,1);
  assert.equal(s.phase,"play");
  for (const x of Hospital.spots) {
    for (let i=0;i<100 && Math.abs(s.cursor-x)>3;i++) tap(s,{dx:Math.sign(x-s.cursor)});
    play(s,.7,{repair:true});
  }
  assert.deepEqual(s.clean,[1,1,1]);
  play(s,1.5);
  assert.equal(s.stage,2);
  assert.equal(s.won,false);
  start(s);
  for (const length of [3,5]) {
    const notes = play(s,5,{vial:0}).filter(e=>e.startsWith("vial"));
    assert.equal(notes.length,length);
    for (const note of notes) tap(s,{vial:Number(note.at(-1))});
  }
  assert.equal(s.phase,"cleared");
  assert.deepEqual(play(s,2),["win"]);
  assert.equal(s.won,true);
  assert.equal(s.phase,"end");
});
