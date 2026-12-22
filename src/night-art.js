"use strict";

const NightArt = (() => {
  const {box,line,glow,pixels}=Art;
  const tau=Math.PI*2;
  const ink="#0a0a22";
  const mint="#69ffdf";
  const masks={
    crawler:`
X...............X
XX.............XX
XrXX..XXXXX..XXrX
.XrXXxbrrrbxXXrX
..XxrXxxxxxXrxX
..XbxwwxxxwwxbX
.XrXxxyyxyyxxXrX
.XbxXxxxxxxxXxbX
XbxX.XwxxxwX.XxbX
XxX...XwxwX...XxX
XwX....XXX....XwX`,
    spitter:`
.......XXX
....XXXrrrXXX
...XrrrbbbbbX
..XrbbbbbbbbbX
.XrbbxxxxxxxbbX
.XbbbxyyxyyxxbX
.XbxbxxxxxxxxbX
.XbxXXrrrrrXXbX
..XxXrywwwyrXxX
..XxXrywwwwrXxX
.XbxXrywwwyrXxbX
XbbxxXrrrrrXxxbbX
XXxxxXXXXXXXxxxXX
..XXxX.....XxXX`,
    digger:`
.......XXX
......XwrbX
...XXXwrbbbXXX
..XrbXrbbbXxrbX
.XrbbxxxxxxxbbX
..XbxyyyxyyyxbX
...XxxxxxxxxxX
.XXXbXwxxxwXbXXX
XrbbbXXXXXXXbbbrX
XbxbbXXXXXXXbbxbX
XwXwXwX...XwXwXwX
X.X.X.......X.X.X`,
    howler:`
..XX.........XX
..XrX.......XrX
..XrbXXXXXXXbrX
..XrbbrbrbrbbbX
..XbbbbbbbbbbbX
..XxwyyxxxxyywxX
...XxxxwwwxxxX
...XxXwxxxwXxX
..XbxXxxxxxXxbX
..XbxXxxxxxXxbX
.XbbxXwxxxwXxbbX
.XbxxXXwwwXXxxbX
XbXxxbbXXXbbxxXbX
XX.XxxxxxxxxxX.XX
...XbxX...XxbX
...XXX.....XXX`,
    ripper:`
........X
....X..XyX..X
...XrXXryrXXrX
.X.XXbrrrrrbXX.X
XrXbbrryyyrrbbXrX
.XbbryywwwyyrbbX
..XbrywwwwwyrbX
.XbbryywwwyyrbbX
XrXbbrryyyrrbbXrX
.X.XbbrrrrrbbX.X
...XxxwwxwwxxX
..XxbxxxxxxxbxX
..XXXxX...XxXXX`,
    shadow:`
.......XXXX
......XrrrbX
.....XrbbbxbX
....XrbbxxxbX
...XrbxxxxxxbX
...XbxwyyxyywX
...XbxxxxxxxxX
..XrbbxxxxxxbX
.XrbbrbbbbbbbrX
XrbxxXbbbbXXxbrX
XbxxXxxxxxxxXxbX
XxXX.XbbxxxX.XXxX
XX..XbxxxxX....XX
...XbxxxXX
..XxxXXX
.XxXX`,
    colossus:`
.....XXXXXXX
.XX.XrbrbrbrX.XX
XrrXrbxxxxxbrXrrX
XbbXbxwwxwwxbXbbX
XbbXXxxxxxxxXXbbX
XrxbbXXwwwXXbbxrX
XbxXbbbXXXbbbXxbX
XxxXxbrbybrbxXxxX
XbbXxbbyyybbxXbbX
XrbXxbbbybbbxXbrX
XbbXxxxxxxxxxXbbX
XxxXXbbbXbbbXXxxX
XXX.XbxxXxxbX.XXX
...XbbxX.XxbbX
...XXXXX.XXXXX`,
  };
  const tints={
    crawler:["#ff6656","#8a3358"], spitter:["#ffa548","#a23740"],
    digger:["#d49962","#75514f"], howler:["#86edc1","#408487"],
    ripper:["#ff5a20","#c12052"], shadow:["#b097ff","#6651ae"],
    colossus:["#a8b9e5","#535584"],
  };

  function circle(c,pos,r,color,fill) {
    c.beginPath();
    c.arc(pos.x,pos.y,r,0,tau);
    if (fill) { c.fillStyle=fill; c.fill(); }
    c.strokeStyle=color;
    c.stroke();
  }

  function danger(c,e) {
    if (e.kind==="rush" || e.kind==="slam") return Arena.warning(c,e);
    const t=1-e.timer/(e.warning || e.duration);
    if (e.kind==="fire") {
      const dx=Math.cos(e.aim),dy=Math.sin(e.aim);
      line(c,"#ff6e4377",e.x,e.y,e.x+dx*200,e.y+dy*200);
      glow(c,e.x,e.y-12,9+12*t,"#ff6727",.9);
    } else {
      const r=e.radius || 32;
      const color=e.kind==="call" ? "#aaffdf" : "#ff765e";
      circle(c,e,r,color,color+"22");
      circle(c,e,r*t,color,color+"44");
      if (e.crack) {
        for (let i=0;i<8;i++) {
          const x=e.x-36+i*9;
          line(c,"#ff8241",x,e.y+6*(i%2),x+9,e.y+6*((i+1)%2),2);
        }
      }
    }
  }

  function enemy(c,e,time,opacity=1) {
    const {x,y,type}=e;
    if (e.mode==="buried") {
      Art.shadow(c,x,y,17,5);
      for (let i=0;i<7;i++) box(c,"#ba907b",x-14+i*4,y-Math.sin(i+time*16)*4,3,2);
      return;
    }
    const t=e.freeze ? 0 : time;
    const size=e.boss ? 3 : type==="colossus" ? 2 : e.weak ? 1 : type==="crawler" ? 1.25 : 1.5;
    const height=type==="maw" ? (e.boss ? 64 : 34) : masks[type].trim().split("\n").length*size;
    c.save();
    c.translate(Math.round(x),Math.round(y));
    if (type==="maw") {
      if (!e.boss) c.scale(.52,.52);
      Scene.beast(c,0,0,t,e.mode==="recover" ? 1 : 0,opacity);
    } else {
      c.globalAlpha=opacity;
      const [r,b]=tints[type];
      Art.shadow(c,0,0,8*size,3);
      glow(c,0,-height/2,height,r,.35);
      c.translate(0,Math.round(Math.sin(x+t*9)*1.5));
      c.scale(size,size);
      pixels(c,{X:ink,r,b,x:"#241534",w:"#fff6be",y:"#ffb933"},-8,-height/size,masks[type]);
    }
    c.restore();
    if (!e.hp) {
      glow(c,x,y-height/2,height+10,"#ffb366",opacity*.8);
      return;
    }
    if (e.burn) {
      for (let i=0;i<6;i++) {
        const rise=(time*2+i*.34)%1;
        box(c,i%2 ? "#ffcd48" : "#ff6530",x+i*4-10,y-rise*height,2,5);
      }
      glow(c,x,y-9,24,"#ff4718",.72);
    }
    if (e.freeze) circle(c,{x,y:y-height*.46},height*.57,"#c4faff","#4bcaff73");
    if (e.hurt) glow(c,x,y-height/2,24,"#fff8df",e.hurt*4);
    if (e.boss || e.hp<e.maxHp) {
      const w=e.boss ? 54 : 22;
      box(c,ink,x-w/2-1,y-height-7,w+2,5);
      box(c,e.elite ? "#ffbd59" : "#ff565a",x-w/2,y-height-6,Math.ceil(w*e.hp/e.maxHp),3);
    }
    if (e.elite) {
      for (let i=-1;i<=1;i++) box(c,"#ffe48e",x-2+i*6,y-height-14+Math.abs(i)*2,4,5);
    }
  }

  const glyphs=[
    "....a/....aa/...aaa/.a.aaaa/.aaaaaa/aaaawaaa/aaawwwaa/.aawwwa/..awwa",
    "...a/a..a..a/.a.a.a/..aaa/aaaaaaaa/..aaa/.a.a.a/a..a..a/...a",
    "...aa/...aa/...aa/aaaaaaaa/aaaaaaaa/...aa/...aa/...aa",
    "....aaa/...aaa/..aaa/.aaa/aaaaaaa/...aaa/..aaa/.aaa/.aa/a",
    "...aa/.aaaaaa/aaaaaaaa/a......a/a......a/.a....a/.aa..aa/..aaaa/...aa",
  ];
  function stone(c,r,s) {
    c.save();
    c.translate(r.x,r.y);
    Art.monolithBase(c,r.color,r.cooldown ? .14 : 1);
    if (r.cooldown) {
      box(c,ink,-8,9,17,3);
      box(c,r.color,-7,10,Math.floor(15*(1-r.cooldown/Night.recharge)),1);
    } else glow(c,0,0,17,r.color,.55+.13*Math.sin(s.time*4+r.i));
    c.scale(1.5,1.5);
    pixels(c,{a:r.cooldown ? "#8691ac" : r.color,w:"#fffebe"},-3,-4,glyphs[r.i].replaceAll("/","\n"));
    c.restore();
  }

  function veil(c,s) {
    const eclipse=s.event==="eclipse";
    if (!eclipse) {
      const g=c.createRadialGradient(s.player.x,s.player.y,44,s.player.x,s.player.y,162);
      g.addColorStop(0,"#aebbe600");
      g.addColorStop(1,"#b7c8e4ed");
      c.fillStyle=g;
      c.fillRect(0,0,640,360);
      return;
    }
    // A separate mask keeps cutouts around the runes from erasing the actors.
    const mask=shade.getContext("2d");
    box(mask,"#010114",0,0,640,360);
    mask.globalCompositeOperation="destination-out";
    for (const r of s.stones) {
      const g=mask.createRadialGradient(r.x,r.y,16,r.x,r.y,124);
      g.addColorStop(0,"#000");
      g.addColorStop(1,"#0000");
      mask.fillStyle=g;
      mask.fillRect(r.x-124,r.y-124,248,248);
    }
    mask.globalCompositeOperation="source-over";
    c.globalAlpha=.92;
    c.drawImage(shade,0,0);
    c.globalAlpha=1;
  }
  const shade=document.createElement("canvas");
  shade.width=640;
  shade.height=360;

  function render(c,s) {
    c.clearRect(0,0,640,360);
    const {player:p,time:t}=s;
    const blood=s.event==="blood";
    box(c,blood ? "#74002266" : "#0e073554",0,0,640,360);
    glow(c,332,56,86,blood ? "#ff172b" : "#b22dff",.45+.12*Math.sin(t*3));
    for (let i=0;i<63;i++) {
      const age=(i*.618+t*.25)%1;
      const x=(i*149)%640, y=302-age*260;
      c.globalAlpha=Math.sin(age*Math.PI);
      box(c,i%3 ? "#ffa2df" : "#ffcd79",x+5*Math.sin(t+i),y,1,2);
    }
    c.globalAlpha=1;
    for (const f of s.ice) circle(c,f,17,"#86ddff88","#52e5ff55");
    if (s.shield) circle(c,s.stones[4],65,"#ffeb91","#ffdc613d");
    for (let i=1;i<s.chain.length;i++) {
      const a=s.stones[s.chain[i-1]], b=s.stones[s.chain[i]];
      line(c,"#b8ffdf77",a.x,a.y,b.x,b.y);
    }
    for (const h of s.hazards) danger(c,h);
    for (const e of s.enemies) if (e.mode==="warn") danger(c,e);
    for (const f of s.effects) {
      if (f.kind==="death") enemy(c,f.enemy,t,(f.life/f.duration)**2);
    }
    const actors=[...s.stones,...s.enemies].sort((a,b)=>a.y-b.y);
    for (const a of actors) {
      if (a.type) enemy(c,a,t);
      else stone(c,a,s);
    }
    if (s.ghost) {
      const g=s.ghost;
      c.globalAlpha=.66;
      Art.hero(c,{...g,walk:t},t,false,false);
      c.globalAlpha=1;
      glow(c,g.x,g.y-18,30,mint,.8);
    }
    Arena.hero(c,s);
    for (const star of s.shards) {
      const y=star.y-Math.max(0,star.life-6.4)*420;
      glow(c,star.x,y,21,"#75fff9",.8);
      box(c,mint,star.x-5,y-1,11,3);
      box(c,"#fff",star.x-1,y-6,3,13);
    }
    for (const b of s.shots) {
      glow(c,b.x,b.y,18,"#ff5011",1);
      box(c,"#ff7635",b.x-5,b.y-5,10,10);
      box(c,"#fff699",b.x-3,b.y-3,6,6);
    }
    if (s.event==="fog" || s.event==="eclipse") veil(c,s);
    for (const f of s.effects) {
      const age=1-f.life/f.duration;
      c.globalAlpha=1-age;
      if (f.kind==="ring") circle(c,f,f.radius*age,f.color,f.color+"33");
      else if (f.kind==="death") Arena.sparks(c,f.enemy.x,f.enemy.y-9,age,"#ff7258",f.enemy.boss ? 40 : 14);
      else if (f.kind==="sparks") Arena.sparks(c,f.x,f.y-9,age,f.color,14);
      else {
        for (let y=f.y;y>0;y-=42) {
          line(c,"#f2e4ff",f.x,y,f.x-9,y-21,3);
          line(c,"#bc8aff",f.x-9,y-21,f.x,y-42,3);
        }
        glow(c,f.x,f.y,48,f.color,.8);
      }
    }
    c.globalAlpha=1;
    if (p.hurt>.6) box(c,"#ff193127",0,0,640,360);
  }
  return {render};
})();
