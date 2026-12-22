"use strict";

const {test}=require("node:test");
const assert=require("node:assert/strict");
const Night=require("../src/night.js");

function run(s,seconds,input={}) {
  for (let i=0;i<seconds*60;i++) Night.step(s,input,1/60);
}

function wave(n,random=()=>.5) {
  const s=Night.create(random);
  s.phase="rest";
  s.enemies=[];
  s.wave=n-1;
  Night.step(s,{skip:true},1/60);
  return s;
}

function alone(type="crawler") {
  const s=Night.create(()=>.5);
  s.enemies.length=1;
  Object.assign(s.enemies[0],{type,x:360,y:218,hp:100,maxHp:100,special:0});
  return s;
}

function activate(s,i) {
  const {x,y}=s.stones[i];
  Object.assign(s.player,{x,y});
  run(s,.82,{repair:true});
}

function danger(s) {
  s.hazards.push({x:s.player.x,y:s.player.y,timer:.01,radius:55});
  Night.step(s,{},1/60);
}

test("Kolejność fal i rosnąca siła demonów po piętnastej fali",()=>{
  const types=n=>wave(n).enemies.map(e=>e.type);
  assert.deepEqual(types(1),["crawler","crawler"]);
  assert.deepEqual(types(2),Array(4).fill("crawler"));
  assert.deepEqual(types(3),["crawler","crawler","crawler","maw"]);
  assert.equal(new Set(wave(4).enemies.map(e=>e.x+","+e.y)).size,6);
  assert.deepEqual(wave(5).enemies.map(e=>[e.boss,e.elite]),[[true,false]]);
  assert.deepEqual(wave(10).enemies.map(e=>[e.boss,e.elite]),[[true,true]]);
  assert.equal(wave(15).enemies.filter(e=>e.boss).length,2);
  assert.deepEqual([6,7,8,9,11,12].map(n=>types(n)[0]),["spitter","digger","howler","ripper","shadow","colossus"]);
  const a=wave(16),b=wave(151);
  assert.ok(a.enemies.length<b.enemies.length);
  assert.ok(a.enemies[1].hp<b.enemies[1].hp);
  assert.ok(a.enemies[1].speed<b.enemies[1].speed);
  assert.notDeepEqual(types(18),wave(18,()=>.9).enemies.map(e=>e.type));
});

test("Późniejsze Pełzacze wytrzymują Burzę, a przywołane rosną razem z nimi",()=>{
  const hp=n=>wave(n).enemies[1].maxHp;
  assert.deepEqual([1,2,3,4].map(hp),[2,2,2,2]);
  assert.ok(hp(9)>3);
  assert.ok(hp(31)-hp(21)>hp(21)-hp(11));
  const s=wave(16);
  const crawler=s.enemies[1];
  s.enemies=[crawler];
  crawler.freeze=3;
  activate(s,3);
  assert.equal(crawler.hp,crawler.maxHp-6);
  assert.ok(crawler.hp>0);
  Object.assign(crawler,{type:"howler",special:0,freeze:0});
  run(s,1.1);
  assert.equal(s.enemies.length,3);
  for (const e of s.enemies.slice(1)) {
    assert.ok(e.weak && e.hp>1 && e.hp<crawler.maxHp);
  }
});

test("Specjalne ataki odnawiają się szybciej, ale czas na reakcję pozostaje taki sam",()=>{
  function charge(n) {
    const s=wave(n);
    s.enemies.length=1;
    const e=s.enemies[0];
    Object.assign(e,{type:"maw",elite:false,x:100,y:218,special:1});
    run(s,.8);
    return s;
  }
  const early=charge(5), late=charge(30);
  assert.equal(early.enemies[0].mode,"hunt");
  assert.equal(late.enemies[0].mode,"warn");
  run(early,.3);
  assert.equal(early.enemies[0].warning,late.enemies[0].warning);
});

test("Burza kończąca falę pozostaje widoczna przed wyborem daru, także po pauzie",()=>{
  const s=Night.create(()=>.5);
  activate(s,3);
  assert.equal(s.phase,"cleared");
  assert.equal(s.stats.kills,2);
  assert.equal(s.effects.filter(f=>f.kind==="bolt").length,2);
  assert.equal(s.effects.filter(f=>f.kind==="death").length,2);
  assert.equal(s.options.length,0);
  assert.equal(Night.choose(s,0),false);
  const time=s.time, score=Night.score(s);
  run(s,.25,{attack:true,skip:true});
  const bolt=s.effects.find(f=>f.kind==="bolt");
  assert.ok(bolt.life>0 && bolt.life<bolt.duration);
  s.paused=true;
  const left=s.left;
  run(s,2);
  assert.equal(s.left,left);
  s.paused=false;
  run(s,.65);
  assert.equal(s.phase,"cleared");
  run(s,.15);
  assert.equal(s.phase,"choice");
  assert.equal(s.effects.length,0);
  assert.equal(s.options.length,3);
  assert.equal(s.time,time);
  assert.equal(Night.score(s),score);
});

test("Po walce trzy różne dary, jeden wybór i pełne 10 sekund przerwy",()=>{
  const s=Night.create(()=>0);
  run(s,7,{attack:true});
  assert.equal(s.phase,"choice");
  assert.equal(s.stats.kills,2);
  assert.equal(s.stats.damage,4);
  assert.equal(new Set(s.options).size,3);
  const t=s.time;
  run(s,15,{skip:true});
  assert.equal(s.phase,"choice");
  assert.equal(Night.choose(s,3),false);
  assert.equal(Night.choose(s,0),true);
  assert.equal(Night.choose(s,1),false);
  assert.equal(s.levels.edge,1);
  run(s,9.9,{dx:1});
  assert.equal(s.phase,"rest");
  assert.equal(s.wave,1);
  assert.equal(s.time,t);
  assert.ok(s.player.x>320);
  run(s,.15);
  assert.equal(s.wave,2);
  assert.equal(s.phase,"play");
  assert.equal(s.levels.edge,1);
});

test("Boss nie pojawia się na bohaterze, nawet gdy ten czeka przy krawędzi",()=>{
  const s=wave(4,()=>0);
  s.phase="rest";
  s.enemies=[];
  Object.assign(s.player,{x:550,y:218});
  Night.step(s,{skip:true},1/60);
  const [boss]=s.enemies;
  assert.ok(boss.boss);
  assert.ok(Math.hypot(s.player.x-boss.x,s.player.y-boss.y)>=74);
});

test("Pauza zamraża czas, aktywację i walkę, trafienie przerywa ładowanie znaku",()=>{
  const s=alone();
  Object.assign(s.player,{x:320,y:302});
  run(s,.4,{repair:true});
  assert.ok(s.progress>0);
  s.paused=true;
  const before=JSON.stringify(s);
  run(s,2,{repair:true,attack:true});
  assert.equal(JSON.stringify(s),before);
  s.paused=false;
  s.hazards.push({x:320,y:302,radius:45,timer:.01});
  Night.step(s,{repair:true},1/60);
  assert.equal(s.progress,0);
  assert.equal(s.stats.signs,0);
});

test("Znaki mają osobne efekty i czas odnowienia, ukryta sekwencja zamyka krąg",()=>{
  const s=alone();
  const e=s.enemies[0];
  Object.assign(e,{x:320,y:270,mode:"recover",timer:30});
  s.player.hp=2;
  activate(s,0);
  assert.ok(e.burn>0 && e.hp<100);
  activate(s,0);
  assert.equal(s.stats.signs,1);
  activate(s,2);
  assert.equal(s.player.hp,3);
  activate(s,4);
  danger(s);
  assert.equal(s.player.hp,3);
  activate(s,1);
  assert.ok(e.freeze>2.9);
  const hp=e.hp;
  activate(s,3);
  assert.equal(s.stats.signs,5);
  assert.deepEqual(s.chain,[]);
  assert.ok(hp-e.hp>=43);
  const other=alone();
  other.enemies[0].freeze=20;
  for (const i of [0,1,2,3,4]) activate(other,i);
  assert.ok(other.enemies[0].hp>85);
  assert.deepEqual(other.chain,[4]);
});

test("Ostrze, podpalenie, szybkość, piąty cios i rozwój darów",()=>{
  const s=alone();
  s.levels={edge:2,hands:2,boots:2,bolt:1,flame:1};
  s.hits=4;
  Night.step(s,{attack:true,dx:1},1/60);
  assert.ok(s.stats.damage>4.3 && s.stats.damage<4.4);
  assert.ok(s.player.x>322);
  assert.ok(s.player.swing<.42);
  assert.ok(s.enemies[0].burn>2);
  s.phase="choice";
  s.options=["edge"];
  Night.choose(s,0);
  assert.equal(s.levels.edge,3);
});

test("Dwa uniki zużywają osobne ładunki i zostawiają lód",()=>{
  const s=alone();
  s.phase="choice";
  s.options=["roll"];
  Night.choose(s,0);
  s.phase="play";
  s.levels.frost=1;
  for (let i=0;i<2;i++) {
    Night.step(s,{dx:1,dodge:true},1/60);
    run(s,.23);
  }
  assert.ok(s.ice.length>5);
  assert.equal(s.player.charges,0);
  assert.equal(Night.step(s,{dodge:true},1/60).includes("dodge"),false);
  run(s,2);
  assert.equal(s.player.charges,2);
});

test("Wampiryzm i eksplozje łańcuchowe zliczają demony i bossa tylko raz",()=>{
  const s=wave(5);
  s.levels={vampire:1,blast:2};
  s.player.hp=2;
  const boss=s.enemies[0];
  Object.assign(boss,{x:350,y:218,hp:1});
  for (let i=0;i<9;i++) s.enemies.push({...boss,x:395,boss:false});
  Night.step(s,{attack:true},1/60);
  assert.equal(s.stats.kills,10);
  assert.equal(s.stats.bosses,1);
  assert.equal(s.stats.damage,10);
  assert.equal(s.player.hp,3);
  assert.equal(s.phase,"cleared");
  const swing=s.player.swing;
  run(s,.1,{attack:true});
  assert.ok(s.player.swing>0 && s.player.swing<swing);
  run(s,1,{attack:true});
  assert.equal(s.player.swing,0);
  assert.equal(s.stats.kills,10);
  assert.equal(s.phase,"choice");
});

test("Duch atakuje, gniew przodków razi całą arenę, kamienna skóra chroni",()=>{
  const s=alone();
  s.phase="choice";
  s.options=["ghost"];
  Night.choose(s,0);
  s.phase="play";
  s.levels.wrath=1;
  s.levels.skin=4;
  danger(s);
  assert.equal(s.player.hp,4);
  run(s,.2);
  assert.equal(s.stats.damage,2);
  s.wrath=.01;
  Night.step(s,{},1/60);
  assert.equal(s.stats.damage,6);
});

test("Drugie życie działa raz, po śmierci nowa próba startuje bez darów",()=>{
  const s=alone();
  s.phase="choice";
  s.options=["heart"];
  Night.choose(s,0);
  s.phase="play";
  assert.equal(s.player.hp,5);
  s.levels.revive=1;
  s.player.hp=1;
  danger(s);
  assert.equal(s.player.hp,5);
  s.player.hp=1;
  s.player.hurt=0;
  danger(s);
  run(s,1.1);
  assert.equal(s.phase,"end");
  const fresh=Night.create();
  assert.equal(fresh.wave,1);
  assert.equal(fresh.player.hp,4);
  assert.deepEqual(fresh.levels,{});
  assert.equal(Night.score(fresh),0);
});

test("Rozpruwacz wybucha przed wyborem nagrody i może zabić po śmierci",()=>{
  const s=alone("ripper");
  s.enemies[0].hp=1;
  s.player.hp=1;
  Night.step(s,{attack:true},1/60);
  assert.equal(s.phase,"play");
  assert.equal(s.hazards.length,1);
  run(s,2);
  assert.equal(s.phase,"end");
});

test("Szarża, ostrzał, zakopanie, przywołanie, teleport i atak obszarowy",()=>{
  const maw=alone("maw");
  run(maw,.85);
  assert.equal(maw.enemies[0].mode,"rush");
  const spitter=alone("spitter");
  run(spitter,.7);
  assert.equal(spitter.shots.length,1);
  const digger=alone("digger");
  run(digger,.5,{attack:true});
  assert.equal(digger.enemies[0].mode,"buried");
  assert.equal(digger.stats.damage,1);
  const howler=alone("howler");
  run(howler,1.1);
  assert.equal(howler.enemies.length,3);
  const shadow=alone("shadow");
  run(shadow,.1);
  assert.ok(shadow.enemies[0].x<shadow.player.x);
  const colossus=alone("colossus");
  run(colossus,1.1);
  assert.equal(colossus.player.hp,3);
});

test("Wydarzenia zmieniają falę, szczeliny ostrzegają, odłamki leczą",()=>{
  const names=new Set();
  for (let i=0;i<6;i++) {
    const s=wave(6,()=>.5);
    s.phase="rest";
    s.enemies=[];
    let rolls=0;
    s.random=()=>++rolls===10 ? (i+.5)/6 : .1;
    Night.step(s,{skip:true},1/60);
    names.add(s.event);
    if (s.event==="swarm") assert.equal(s.enemies.filter(e=>e.weak).length,24);
  }
  assert.deepEqual(names,new Set(Object.keys(Night.events)));
  const s=alone();
  s.event="quake";
  run(s,1.1);
  assert.equal(s.hazards.length,1);
  s.event="stars";
  s.eventTimer=.01;
  run(s,.1);
  assert.equal(s.shards.length,1);
  const star=s.shards[0];
  s.player.hp=2;
  Object.assign(s.player,{x:star.x,y:star.y});
  run(s,.6);
  assert.equal(s.player.hp,3);
  assert.equal(s.shards.length,0);
});

test("Lokalny rekord zachowuje lepszy wynik i obsługuje zablokowany zapis",()=>{
  const store={getItem(key){return this[key]},setItem(key,value){this[key]=value}};
  const s=wave(10);
  const first=Night.record(s,store);
  assert.ok(first.score>0);
  assert.equal(first.previous,0);
  assert.equal(Night.record(wave(2),store).previous,first.score);
  assert.equal(Night.record(wave(15),store).previous,first.score);
  assert.equal(Night.record(s,{getItem(){throw Error()}}).saved,false);
});
