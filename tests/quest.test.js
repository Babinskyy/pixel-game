"use strict";
const { test } = require("node:test");
const assert = require("node:assert/strict");
const Quest = require("../src/quest.js");

function play(state, seconds, input = {}) {
  const events = [];
  for (let frame = 0; frame < Math.round(60 * seconds); frame++) {
    const event = Quest.step(state,input,1/60);
    if (event) events.push(event);
  }
  return events;
}

test("Oczekiwanie na pierwszy ruch i pauza nie skracają dnia", () => {
  const state = Quest.create();
  play(state,10,{repair:true});
  assert.equal(state.left,Quest.duration);
  play(state,1,{dx:1});
  assert.ok(Math.abs(state.left - (Quest.duration-1)) < .001);
  state.paused = true;
  const before = structuredClone(state);
  play(state,20,{dy:-1});
  assert.deepEqual(state,before);
});

test("Kamień blokuje ruch, a przerwanie naprawy zeruje postęp", () => {
  const state = Quest.create();
  play(state,2,{dy:1});
  assert.equal(state.near,0);
  assert.ok(state.player.y < Quest.stones[0].y);
  play(state,.5,{repair:true});
  assert.ok(state.progress > 0);
  play(state,.1);
  assert.equal(state.progress,0);
  play(state,.5,{repair:true});
  play(state,.5,{dy:-1,repair:true});
  assert.equal(state.progress,0);
  assert.equal(state.near,-1);
  assert.ok(!state.fixed.some(Boolean));
});

test("Pięć znaków można połączyć z dowolnego wierzchołka w obu kierunkach", () => {
  assert.equal(Quest.stones.length,5);
  assert.equal(Quest.duration,35);
  assert.equal(Quest.repairTime,1.15);
  for (let first=0;first<5;first++) {
    for (const step of [2,-2]) {
      const state = Quest.create();
      play(state,.1,{dx:1});
      for (let k=0;k<5;k++) {
        const index = (first+k*step+10)%5;
        const stone = Quest.stones[index];
        state.player.x = stone.x;
        state.player.y = stone.y + (index===0 ? -20 : 20);
        assert.deepEqual(play(state,1.2,{repair:true}),["seal"]);
        assert.equal(state.last,index);
        assert.equal(state.phase,k===4 ? "attack" : "play");
      }
      assert.ok(state.fixed.every(Boolean));
    }
  }
});

test("Błąd po dwóch znakach nie zmienia kierunku ani nie ponawia próby za gracza", () => {
  const state = Quest.create();
  play(state,.1,{dx:1});
  const visit = i => {
    state.player.x = Quest.stones[i].x;
    state.player.y = Quest.stones[i].y+20;
    play(state,.1);
  };
  for (const i of [1,3]) {
    visit(i);
    assert.deepEqual(play(state,1.2,{repair:true}),["seal"]);
  }
  visit(2);
  assert.deepEqual(play(state,1,{repair:true}),[]);
  assert.ok(state.progress>0 && state.progress<1);
  assert.deepEqual(play(state,3,{repair:true}),["reject"]);
  assert.equal(state.progress,0);
  assert.equal(state.last,3);
  assert.deepEqual(state.fixed,[false,true,false,true,false]);
  play(state,.1);
  assert.deepEqual(play(state,1.2,{repair:true}),["reject"]);
  visit(4);
  assert.deepEqual(play(state,1.2,{repair:true}),["reject"]);
  state.player.x = Quest.stones[0].x;
  state.player.y = Quest.stones[0].y-20;
  assert.deepEqual(play(state,1.2,{repair:true}),["seal"]);
  assert.equal(state.last,0);
});

test("Po błędnym drugim znaku da się naprawić wszystkie znaki i odeprzeć demona", () => {
  const state = Quest.create();
  const seal = () => assert.deepEqual(play(state,1.3,{repair:true}),["seal"]);
  play(state,.82,{dy:1});
  seal();
  assert.deepEqual(play(state,2,{repair:true}),[]);
  play(state,.4,{dy:-1});
  play(state,1.94,{dx:-1});
  assert.deepEqual(play(state,1.3,{repair:true}),["reject"]);
  assert.deepEqual(state.fixed,[true,false,false,false,false]);
  play(state,.86,{dy:-1});
  play(state,.52,{dx:1});
  seal();
  play(state,.86,{dy:1});
  play(state,3.34,{dx:1});
  seal();
  play(state,3.86,{dx:-1});
  seal();
  play(state,3.34,{dx:1});
  play(state,.86,{dy:-1});
  seal();
  assert.equal(state.phase,"attack");
  assert.ok(state.left > 0);
  state.paused = true;
  assert.deepEqual(play(state,7),[]);
  state.paused = false;
  assert.deepEqual(play(state,7),["growl","repel","win"]);
  assert.equal(state.phase,"end");
});

test("Po upływie czasu nie można naprawić brakującego znaku", () => {
  const state = Quest.create();
  play(state,.82,{dy:1});
  play(state,1.2,{repair:true});
  assert.deepEqual(play(state,Quest.duration+7),["night","growl","breach","loss"]);
  assert.equal(state.left,0);
  assert.equal(state.phase,"end");
  const final = structuredClone(state);
  play(state,2,{dx:1,repair:true});
  assert.deepEqual(state,final);
  assert.deepEqual(Quest.create().fixed,[false,false,false,false,false]);
});
