"use strict";

const Arena = (() => {
  const { glow, box, line } = Art;
  const tau = 2*Math.PI;
  const mint = "#60ffec";
  const fire = "#ff472a";
  const clamp = x => Math.max(0,Math.min(x,1));

  function sparks(c,x,y,age,color,n) {
    c.save();
    c.globalAlpha = 1-age;
    for (let i=0;i<n;i++) {
      const a = i*2.4;
      const r = (9+i%9*5)*age;
      const dx = Math.cos(a)*r, dy = Math.sin(a)*r-age*12;
      line(c,i%3 ? color : "#fffcdb",x+dx,y+dy,x+dx*1.22,y+dy*1.22,2);
    }
    c.restore();
  }

  function warning(c,b) {
    const warn = b.mode === "warn";
    const slam = b.kind === "slam";
    if (!warn && !b.impact) return;
    const t = warn ? 1-b.timer/b.warning : 1-b.impact/.35;
    c.save();
    c.globalAlpha = warn ? 1 : 1-t;
    c.translate(b.x,b.y);
    c.lineWidth = 1.5;
    c.strokeStyle = warn ? "#ff7252" : "#ffd59b";
    c.fillStyle = warn ? "#e91a293d" : "#ff592a7a";
    if (slam) {
      c.beginPath();
      c.arc(0,0,Combat.slamRadius,0,tau);
      c.fill();
      c.stroke();
      c.beginPath();
      c.arc(0,0,Combat.slamRadius*t,0,tau);
      c.fill();
      c.stroke();
      for (let i=0;i<24;i++) {
        const a = i*tau/24;
        const x = Math.cos(a)*Combat.slamRadius, y = Math.sin(a)*Combat.slamRadius;
        line(c,"#ffbe77",x,y,x*.94,y*.94,2);
        if (!warn) glow(c,x*t,y*t,19,fire,.8);
      }
    } else {
      const dx = b.target.x-b.x, dy = b.target.y-b.y;
      const length = Math.hypot(dx,dy), r = Combat.rushRadius;
      c.rotate(Math.atan2(dy,dx));
      c.beginPath();
      c.roundRect(-r,-r,length+r*2,r*2,r);
      c.fill();
      c.stroke();
      c.fillRect(0,-r,length*t,r*2);
      for (let x=10;x<length;x+=22) {
        line(c,"#ffb37c",x,-8,x+8,0,2);
        line(c,"#ffb37c",x,8,x+8,0,2);
      }
    }
    c.restore();
  }

  function blade(c,p) {
    const elapsed = (p.swingDuration || Combat.swingCooldown)-p.swing;
    const swinging = p.swing > 0 && elapsed < Combat.swingTime;
    const side = p.facing === "right" ? 1 : -1;
    const progress = elapsed/Combat.swingTime;
    const angle = swinging ? p.aim+side*(progress-.5)*3 : side === 1 ? -.78 : Math.PI+.78;
    c.save();
    c.translate(p.x+side*7,p.y-14);
    if (swinging) {
      for (let i=0;i<48;i++) {
        const a = angle-side*i*.035;
        const x = Math.cos(a), y = Math.sin(a);
        const r = Combat.reach-17;
        c.globalAlpha = (1-i/48)*.8;
        line(c,mint,x*(r-10),y*(r-10),x*r,y*r,2);
        box(c,"#eaffff",x*r,y*r,2,2);
      }
      c.globalAlpha = 1;
    }
    c.rotate(angle);
    const length = swinging ? 41 : 26;
    glow(c,length*.7,0,20,mint,.32);
    box(c,"#0b1124",-5,-2,length+5,5);
    box(c,"#976248",-4,-1,10,3);
    box(c,"#ffcc6e",5,-5,2,11);
    box(c,"#fff9b8",4,-1,4,3);
    box(c,"#21869e",7,-2,length-7,5);
    box(c,mint,7,0,length-6,2);
    box(c,"#edffff",7,-1,length-5);
    for (let i=10;i<length-2;i+=5) box(c,"#24678d",i,0);
    c.restore();
  }

  function hero(c,state) {
    const p = state.player;
    c.save();
    if (p.roll) {
      for (let i=1;i<=5;i++) {
        const x = p.x-6*i*Math.cos(p.escape), y = p.y-6*i*Math.sin(p.escape);
        glow(c,x,y-14,18,mint,.19);
        box(c,mint,x,y-i*3,2,2);
      }
      c.globalAlpha = .6;
    }
    if (!p.hp) c.globalAlpha = clamp(1-state.ending);
    else if (p.hurt && Math.floor(p.hurt*15)%2) c.globalAlpha = .52;
    Art.hero(c,p,state.time,false,false);
    if (p.hp && !p.roll) blade(c,p);
    c.restore();
    if (p.hurt > .52) sparks(c,p.x,p.y-17,(.85-p.hurt)/.33,fire,20);
    if (!p.hp && state.ending<1) sparks(c,p.x,p.y-17,state.ending,mint,32);
  }

  function demon(c,state) {
    const b = state.boss;
    const staggered = b.mode === "recover";
    const fade = b.hp ? 1 : clamp(1-state.ending*1.5);
    if (fade) {
      const crouch = staggered ? 1 : b.mode === "warn" ? -1 : 0;
      Scene.beast(c,b.x,b.y,state.time,crouch,fade);
      if (Combat.furious(b)) glow(c,b.x,b.y-23,57,fire,.35*fade);
    }
    if (!b.hp && state.ending<1) {
      sparks(c,b.x,b.y-24,state.ending,mint,68);
      glow(c,b.x,b.y-24,85,mint,1-state.ending);
    }
    if (b.hurt) {
      const t = 1-b.hurt/.26;
      glow(c,b.x,b.y-18,44,"#a5fff6",1-t);
      sparks(c,b.x,b.y-18,t,b.critical ? "#ffca62" : mint,28);
    }
    if (staggered && b.hp) {
      for (let i=0;i<3;i++) {
        const a = tau*i/3+state.time*5;
        const x = b.x+Math.cos(a)*19, y = b.y-57+Math.sin(a)*4;
        glow(c,x,y,8,"#ffcd57",.7);
        box(c,"#fff695",x-2,y,5,1);
        box(c,"#fff695",x,y-2,1,5);
      }
    }
  }

  function render(c,state) {
    c.clearRect(0,0,640,360);
    const { boss, player, time } = state;
    const enraged = Combat.furious(boss) && boss.hp;
    glow(c,336,53,80,fire,(enraged ? .42 : .2)+.04*Math.sin(time*4));
    for (let i=1;i<48;i++) {
      const t = (time*.22+i*.618)%1;
      c.globalAlpha = Math.sin(Math.PI*t)*.72;
      const x = (i*149)%640 + 5*Math.sin(i+time);
      const y = (i*103)%260+65-42*t;
      box(c,i%3 ? "#ff935a" : "#ffe097",x,y,1,2);
      glow(c,x,y,6,fire,.5);
    }
    c.globalAlpha = 1;
    if (state.phase==="play") warning(c,boss);
    if (boss.y<=player.y) demon(c,state);
    hero(c,state);
    if (boss.y>player.y) demon(c,state);
    if (player.hurt>.6) {
      c.globalAlpha = (player.hurt-.6)*.68;
      box(c,"#ff1931",0,0,640,360);
      c.globalAlpha = 1;
    }
  }

  return { render, hero, warning, sparks };
})();
