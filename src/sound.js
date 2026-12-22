"use strict";

const Sound = (() => {
  let ctx, output;
  let muted = false;

  function start() {
    if (!window.AudioContext || muted) return;
    if (!ctx) {
      ctx = new AudioContext();
      output = ctx.createGain();
      output.gain.value = .38;
      output.connect(ctx.destination);
    }
    if (ctx.state === "suspended") ctx.resume();
  }

  function tone(hz, end, len, volume, delay = 0, type = "sine") {
    const t = ctx.currentTime + delay;
    const oscillator = ctx.createOscillator(), envelope = ctx.createGain();
    oscillator.type = type;
    oscillator.frequency.setValueAtTime(hz,t);
    oscillator.frequency.exponentialRampToValueAtTime(end,t+len);
    envelope.gain.setValueAtTime(0,t);
    envelope.gain.linearRampToValueAtTime(volume,t+.035);
    envelope.gain.exponentialRampToValueAtTime(.0001,t+len);
    oscillator.connect(envelope).connect(output);
    oscillator.start(t);
    oscillator.stop(t+len);
  }

  function cue(event) {
    if (!ctx || muted) return;
    const bells = (notes, length) => notes.forEach((f,i) => {
      tone(f, f, length, .32, i*.12);
      tone(f*2.01, f*2, length*.6, .08, i*.12);
    });
    switch(event) {
      case "door": tone(155,65,.16,.28,0,"triangle"); bells([587,784],.36); break;
      case "vial1": bells([330],.45); break;
      case "vial2": bells([440],.45); break;
      case "vial3": bells([660],.45); break;
      case "talk": bells([392,494],.42); break;
      case "accept": bells([330,494,660],.78); break;
      case "dodge": tone(520,115,.21,.23,0,"triangle"); break;
      case "slash": tone(320,52,.16,.18,0,"triangle"); break;
      case "strike": tone(160,31,.23,.5); bells([880],.28); break;
      case "critical": tone(210,33,.32,.6); bells([660,990],.54); break;
      case "warn": tone(89,210,.67,.26,0,"triangle"); break;
      case "slam": tone(133,22,.75,.66,0,"triangle"); break;
      case "rush": tone(240,48,.48,.19,0,"sawtooth"); break;
      case "hurt": tone(118,39,.32,.28,0,"sawtooth"); break;
      case "reject": tone(233,73,.48,.35,0,"triangle"); break;
      case "seal": bells([440,660,880],1.7); break;
      case "night": tone(110,40,2,.48); break;
      case "growl":
        for (const f of [64,67,81]) tone(f,22,2.4,.29,0,"triangle");
        break;
      case "repel":
        tone(155,24,1.3,.9);
        bells([330,494,660,988,1320],2.7);
        break;
      case "breach":
        tone(180,25,2.5,.57,0,"triangle");
        tone(80,30,1.8,.4,.1,"sawtooth");
        break;
      case "win": bells([330,494,554,660],3); break;
      case "loss": bells([220,196,147,110],2); break;
    }
  }

  function toggle() {
    muted = !muted;
    if (muted && ctx) output.gain.value = 0;
    if (!muted) {
      start();
      if (ctx) output.gain.value = .38;
      cue("seal");
    }
    return muted;
  }
  return { start, cue, toggle, pause: () => ctx?.suspend() };
})();
