"use strict";

const Herbs = (() => {
  const clearing = typeof module !== "undefined" ? require("./clearing.js") : Clearing;
  const targets = [
    {name:"Złotnica", flower:"gold", broad:true, clue:"Jeden złoty kwiat i szerokie liście"},
    {name:"Modry dzwonek", flower:"blue", broad:false, clue:"Dwa błękitne dzwonki i wąskie liście"},
    {name:"Różanka", flower:"pink", broad:true, clue:"Trzy różowe kwiaty i szerokie liście"},
  ];

  function create() {
    // Each species has a lookalike with the same flowers but different leaves.
    const spots = [[172,170],[414,162],[540,222],[416,285],[227,287],[98,225]];
    const plants = [];
    for (const {flower,broad} of targets) {
      for (const leaves of [broad,!broad]) {
        const [[x,y]] = spots.splice(Math.floor(Math.random()*spots.length),1);
        plants.push({x,y,flower,broad:leaves});
      }
    }
    return {
      player: {x:320,y:210,facing:"down",walk:0},
      phase:"play", paused:false, time:0, plants, collected:0, near:null, mistake:"",
    };
  }

  function step(state,{dx=0,dy=0,pick=false},dt) {
    if (state.paused || state.phase==="end") return;
    state.time += dt;
    const {player,plants} = state;
    clearing.move(player,dx,dy,dt,plants);
    const near = plants.find(p=>Math.hypot(p.x-player.x,(p.y-player.y)*1.2)<=43) || null;
    if (state.near!==near) state.mistake = "";
    state.near = near;
    if (!near || !pick) return;

    const target = targets[state.collected];
    if (near.flower!==target.flower || near.broad!==target.broad) {
      state.mistake = near.flower!==target.flower ? "Sprawdź kwiaty" :
        near.broad ? "Liście są za szerokie" : "Liście są za wąskie";
      return "reject";
    }
    plants.splice(plants.indexOf(near),1);
    state.near = null;
    state.collected++;
    if (state.collected===targets.length) {
      state.phase = "end";
      return "win";
    }
    return "seal";
  }

  return {create,step,targets};
})();

if (typeof module !== "undefined") module.exports = Herbs;
