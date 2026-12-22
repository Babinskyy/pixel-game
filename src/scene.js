"use strict";

const Scene = (() => {
  const { box, line, glow, shadow, pixels } = Art;
  const { ring, stones } = Quest;
  const clamp = x => Math.max(0, Math.min(1, x));
  const tau = Math.PI * 2;
  const noise = i => Math.abs(Math.sin(i * 819.11) * 9843) % 1;
  // When the star closes, the ward expands past the stones to shelter the cottage.
  const point = (a, rise) => [
    ring.x + (ring.rx + 14*rise)*Math.cos(a),
    ring.y + ring.ry*Math.sin(a) - 53*rise*(1-Math.sin(a)),
  ];

  function forest(c, state, dark) {
    const t = state.time;
    c.fillStyle = `rgba(5, 6, 43, ${dark * .64})`;
    c.fillRect(0,0,640,360);
    for (const [x,y] of [[274,95],[371,95],[323,52]]) {
      // Cut through the blue overlay to keep the lit panes and wooden frames visible.
      c.globalCompositeOperation = "destination-out";
      box(c,"#000000dd", x-7,y-7,14,14);
      c.globalCompositeOperation = "source-over";
      glow(c, x,y, 38, "#ff6d13", .13 + .13 * dark + .03 * Math.sin(t * 3 + x));
    }
    glow(c, 320,138,52,"#ff6d13",.13);
    for (let i=0; i<10; i++) {
      const p = (t * .25 + i/10) % 1;
      c.globalAlpha = .12 * (1-p);
      const x = 381 + p*13 + 2*Math.sin(6*p + t);
      box(c, "#bbc5df", x, 9-p*20, 4+i%4, 3);
    }
    for (let i=1; i<=64; i++) {
      const x = noise(i) * 640 + 9 * Math.sin(t*.57 + i);
      const y = 93 + noise(111+i)*210 + 5*Math.cos(t*.85 + i);
      c.globalAlpha = clamp(.33 + .59*Math.sin(i*53 + t*(.8+noise(i))));
      glow(c, x,y,5,"#ffab25", .58);
      box(c, "#ffe490", x,y, i%4 ? 1 : 2, 1);
    }
    c.globalAlpha = 1;
  }

  function star(c,state,won) {
    for (let i=0;i<stones.length;i++) {
      if (!state.fixed[i]) continue;
      const a = stones[i];
      for (let j=i+1;j<stones.length;j++) {
        if (!state.fixed[j] || !Quest.diagonal(i,j)) continue;
        const b = stones[j];
        line(c,"#13e7da55",a.x-1,a.y-1,b.x-1,b.y-1,3);
        line(c,won ? "#b6fffb" : "#6affed",a.x,a.y,b.x,b.y);
        for (let k=0;k<24;k++) {
          const t = (k + (state.time*2)%1)/24;
          glow(c,a.x+(b.x-a.x)*t,a.y+(b.y-a.y)*t,10,"#14fbd7",won ? .44 : .24);
        }
      }
    }
  }

  function ward(c, state, won) {
    const t = state.time, scene = state.scene;
    const rise = won ? clamp(scene*.86) : 0;
    star(c,state,won);
    const pulse = won ? clamp(1 - Math.abs(scene - 3.4) * 2) : 0;
    const energy = won ? .6 + .3*Math.sin(t*5) : .15;
    for (let i=0; i<800; i++) {
      const a = i * tau / 800;
      const [x,y] = point(a,rise);
      if (y < 137 && (!won || Math.abs(x-ring.x)<100)) continue;
      const depth = y < 137 ? .42 * clamp((Math.abs(x-ring.x)-100)/60) : 1;
      if (!won && i%18>9) continue;
      c.globalAlpha = depth * (won ? .9 : .27);
      box(c, won ? "#99fff8" : "#6ce9e5", x,y, 2, 1);
      if (i%10 === 0) {
        glow(c, x,y, 12, "#1df5e5", energy);
        box(c, "#bbfff9", x, y-1, 1, 3);
      }
      if (!won || !scene) continue;
      // The glowing edge rises from the ground in front of the house.
      const h = Math.round(rise*(29 + 4*Math.sin(9*a + 4*t) + pulse*23));
      c.globalAlpha = depth * (.075 + .09 * pulse);
      box(c, "#12fce3", x, y-h, 2, h);
      c.globalAlpha = depth * .7;
      box(c, "#86fff4", x,y-h, 2);
      if (i%6 === 0) {
        const dy = h * ((t*.7 + noise(i))%1);
        box(c, "#baffff", x,y-dy, 1,4);
        glow(c,x,y-h,12,"#1ff8fe",.44);
      }
    }
    c.globalAlpha = 1;
  }

  const demonColors = {
    X: "#060617", k: "#110d26", b: "#231733", V: "#392144", v: "#603054",
    a: "#ad3a50", R: "#ff342b", f: "#ff7641", W: "#ffe193", w: "#fffabc",
  };
  const mask = `
...........XXXXX.......XXXXX
.........XXavbbbXXXXXXXbbbvaXX
........XavVbbkbbbVVVbbbkbbVvaX
.......XavVbbkbbVVvvvVVbbkbbVvaX
.......XvVbbkbbVVvaRavVVbbkbbVvX
......XvVbbXkkbVVvafaVbbkkXbbVvX
......XvVbXXkkkbVvavaVbkkkXXbVvX
.....XvVbXkbbkkkbVvavVbkkkbbkXbVvX
.....XvVXkkVvbkkkbVaVbkkkbvVkkXVvX
.....XvXkkbvavbkkkbVbkkkbvavbkkXvX
.....XXXkbvXaavbkkkVkkkbvaaXvbkXXX
.......XbVXXRffRXXXXXXXRffRXXVbX
.......XbVXXRfwwfRXXXRfwwfRXXVbX
........XbVkXRffWRXkXRWffRXkVbX
........XkbVbXXRRXkbkXRRXXbVbkX
.........XkbvVkXXkbVbkXXkVvbkX
.........XbkbvVbkkbVbkkbVvbkbX
..........XbkXvbbkXXXkbbvXkbX
..........XbkXWXXXXRXXXXWXkbX
...........XbXWfWfWfWfWfWXbX
...........XkXfRRRRRRRRRfXkX
............XXfWfRRRRRfWfXX
.............XbXWfWfWfWXbX
..............XbXXXXXXXbX
...............XXbvvvbXX
.................XbvbX
..................XXX`;

  function beast(c,x,y,t,fury,fade) {
    c.save();
    c.globalAlpha = fade;
    c.translate(Math.round(x),Math.round(y));
    shadow(c,0,1,44,10);
    glow(c,0,-19,76,"#fa1323",.39);
    for (let i=0;i<60;i++) {
      const p = (noise(i)+t*.65)%1;
      box(c, i%3 ? "#eb3035" : "#ff9638", (noise(99+i)-.5)*95, 4-p*57, 1, i%4+1);
    }
    c.translate(0, Math.round(2*Math.sin(t*6) + fury*6));
    pixels(c,demonColors,-15,-24,`
..XXXXXXXXXXXXXXXXXXXXXXXXXXX
.XkbVvbkkkkkkkkkkkkkkkbvVbkX
.XkkbVvVbkkkkkkkkkkkbVvVbkkX
..XkkbbvVbbkXkRkXkbbVvbbkkX
..XXkXkbbaVbkXRXkbVabbkXkXX
..XbkXkkkbvVbXfXbVvbkkkXkbX
..XVbXkkXkkbVaRaVbkkXkkXbVX
.XbVkbkkbbkkkXRXkkkbbkkbkVbX
.XbkbXkXbVbbkXRXkbbVbXkXbkbX
XkbkXXkkbbvVbXRXbVvbbkkXXkbkX
XbkkXXXkkkbbVaRaVbbkkkXXXkkbX
XbkkX..XbkkkbXRXbkkkbX..XkkbX
XkkkX..XbbVbkXRXkbVbbX..XkkkX
XkkkX...XbbVaXRXaVbbX...XkkkX
XbkXX...XXkkbXRXbkkXX...XXkbX
XkkkX..XbkXXkXRXkXXkbX..XkkkX
.XkkkXXbkkXXXkXkXXXkkbXXkkkX
.XXkkkkkkX..XXXXX..XkkkkkkXX
..XbbkkXX...........XXkkbbX
.XbVkkX...............XkkVbX
.XbkkkX...............XkkkbX
XbkkkXX...............XXkkkbX
XvXvXX.................XXvXvX`);
    for (const side of [-1,1]) {
      c.save();
      c.scale(side,1);
      // A hunched shoulder, high elbow and three dragging claws.
      const swing = Math.round(Math.sin(t*8) * 3 * side);
      const arm = (color,w) => {
        const d = Math.floor(w/2);
        line(c,color,-d,-23-d,24-d,-31-d,w);
        line(c,color,24-d,-31-d,41-d,-21-d+swing,w);
        line(c,color,41-d,-21-d+swing,36-d,-3-d,w);
      };
      arm("#060617",16);
      arm("#271733",12);
      arm("#110d26",9);
      line(c,"#a63851",20,-38,37,-29+swing,2);
      for (let i=0;i<3;i++) {
        const sx=30+5*i;
        line(c,"#090619",sx,-6,sx+2,1+i,5);
        line(c,"#090619",sx+2,1+i,sx-1,6+i,3);
        line(c,"#fa845d",sx+1,3+i,sx-1,7+i);
        const tx=19+i*7;
        line(c,"#070617",tx,-34+i*2,tx+9,-48+i*4,3);
        line(c,"#97344b",tx+2,-35+i*2,tx+11,-50+i*4);
      }
      // Taper the curling horns to a single pixel.
      for (let i=0;i<25;i++) {
        const w = Math.ceil(10 - .37*i);
        const hx = Math.round(10 + 16*Math.sin(i/11));
        const hy = -39-i;
        box(c,"#080616",hx,hy,w,3);
        box(c,i%5 ? "#74314f" : "#be4551",hx+w-2,hy,2);
        box(c,"#fa6745",hx+w-1,hy);
      }
      c.restore();
    }
    pixels(c,demonColors,-19,-44,mask);
    for (const dx of [-5,5]) glow(c,dx,-31,10,"#ff3516",.84);
    c.restore();
  }

  function attack(c,state,won) {
    const t = state.scene;
    if (t <= 1.4) return;
    const [x,y] = point(state.attackSide === 1 ? .99 : Math.PI-.99,won ? 1 : 0);
    const rush = clamp((t-2.8)/.6) ** 2;
    const hit = clamp((t-3.4)/.8);
    const travel = 1-rush + (won ? hit*.55 : -hit*.75);
    const u = x + state.attackSide*travel*56;
    const v = y + 22 + travel*Math.min(54,320-y) - Math.sin(Math.PI * rush)*14;
    const fade = clamp((t-1.4)*1.6) * (won ? 1-clamp(t-3.8) : 1);
    if (fade>0) beast(c,u,v,t,rush,fade);
    if (t < 3.4) return;
    const color = won ? "#37ffee" : "#ff3920";
    glow(c, x,y-12,100,color, .65*(1-hit));
    for (let i=1;i<=88;i++) {
      const a = i*43;
      const r = (t-3.4)*(28+noise(i)*89);
      c.globalAlpha = clamp(1-(t-3.4)*.68);
      box(c,i%3 ? color : "#fffbd7", x+Math.cos(a)*r, y-12+Math.sin(a)*r-.34*r,2,2);
    }
    c.globalAlpha = 1;
    if (!won) {
      c.globalAlpha = hit*.28;
      box(c,"#8a0011",0,0,640,360);
      c.globalAlpha = 1;
    }
  }

  function magic(c,state) {
    const charging = state.progress > 0;
    const age = state.time - state.sealedAt;
    if (!charging && (state.last < 0 || age > .7)) return;
    const stone = stones[charging ? state.near : state.last];
    const p = state.player;
    const startX = p.x + (p.facing === "left" ? -11 : 11);
    for (let i=0; i<24; i++) {
      const a = i*tau/24;
      const u = (state.time*1.6 + noise(i)) % 1;
      const r = charging ? 5*Math.sin(Math.PI*u) : age*(20+noise(i)*32);
      const x = stone.x + r*Math.cos(a) + (charging ? (startX-stone.x)*(1-u) : 0);
      const y = stone.y-16 + r*Math.sin(a) + (charging ? (p.y-stone.y)*(1-u) : -age*15);
      c.globalAlpha = charging ? .8 : clamp(1-age/.7);
      box(c,"#aefff5",x,y,1,2);
      glow(c,x,y,5,"#20eede",.53);
    }
    c.globalAlpha = 1;
  }

  function render(c,state) {
    c.clearRect(0,0,640,360);
    const won = state.fixed.every(Boolean);
    const dark = .48*(1-state.left/Quest.duration) + clamp(state.scene*.75);
    forest(c,state,Math.min(1,dark));
    ward(c,state,won);
    const p = state.player;
    for (const [i,s] of stones.entries()) {
      if (s.y<=p.y) Art.stone(c,s,i,state);
    }
    Art.hero(c,p,state.time,state.progress>0);
    for (const [i,s] of stones.entries()) {
      if (s.y>p.y) Art.stone(c,s,i,state);
    }
    magic(c,state);
    attack(c,state,won);
  }

  const leaves = {
    X:"#0b1c29", g:"#145444", G:"#258550", l:"#70ce57", L:"#c8f374",
  };
  const broadLeaves = `
..XXXXX...........XXXXX
.XLLllGX.........XlLLLGX
.XllLllGX.......XllLllGX
.XGlGLllGX.....XllLlGlGX
.XGllGLlGX.....XlLGlllGX
..XGGlGLGX.....XLGllGGX
...XgGGGLGX...XLGGGggX
....XXXgglGX.XlggXXX
.XXXXXX..XlGGlX..XXXXXX
XLLllllXX.XGlX.XXllllLLX
XGGlGllLGlXGlXlGLllGlGGX
.XGGllllGLllllLGllllGGX
..XXgGGGggXGGXggGGGgXX
....XXXXX.XggX.XXXXX`;
  const thinLeaves = `
......X.........X
.....XLX.......XLX
.....XlX.......XlX
.X...XGlX.....XlGX...X
.XLX..XlX.....XlX..XLX
..XlX.XGlX...XlGX.XlX
..XGlX.XlX...XlX.XlGX
...XGlXXGlX.XlGXXlGX
....XGlXXlX.XlXXlGX
.XXX.XGlXlGXGlXlGX.XXX
..XLlXXGlXlGlXlGXXlLX
...XGlllGGlGlGGlllGX
.....XXggGGlGGggXX
.......XXXgggXXX`;
  const flowers = {
    gold: {
      color:"#ffc337", colors:{X:"#60212b",L:"#fffac0",l:"#ffdb40",g:"#f79613",G:"#a64515"},
      heads:[[0,-26]], radius:6, shape:`
.....XXX
..XX.XLX.XX
.XLLXLlLXLLX
.XLlllLlllLX
..XllgggllX
XXllgGGGgllXX
XLllgGGGglllX
XXllgGGGgllXX
..XllgggllX
.XllglllgllX
.XlgXlllXglX
..XX.XgX.XX
.....XXX`,
    },
    blue: {
      color:"#55bcff", colors:{X:"#222664",L:"#e4ffff",l:"#59e7ff",g:"#3983ef",G:"#4352c7"},
      heads:[[-6,-23],[5,-28]], radius:4, shape:`
...XXX
..XllgX
.XLllggX
.XLllgGX
.XlllggX
XLllggggX
XLlLgglgX
XlXllgXlX
.X.XgX.X
....X`,
    },
    pink: {
      color:"#ff669f", colors:{X:"#602045",L:"#ffe7f3",l:"#ff7cb2",g:"#e73e83",G:"#ffdf65"},
      heads:[[-8,-21],[1,-28],[8,-20]], radius:4, shape:`
...XXX
..XLllX
XXLlllXXX
XLllGgllX
XllGGGllX
.XglGggX
.XllgllX
.XlgXglX
..XX.XX`,
    },
  };

  function plant(c,p,t,selected) {
    const {color,colors,heads,shape,radius} = flowers[p.flower];
    const sway = Math.round(Math.sin(t*2+p.x));
    c.save();
    c.translate(p.x,p.y);
    shadow(c,0,0,14,4);
    glow(c,0,-18,27,color,selected ? .6 : .24);
    for (const [x,y] of heads) {
      line(c,leaves.X,-1,-1,x+sway-1,y,3);
      line(c,leaves.l,0,-1,x+sway,y);
    }
    pixels(c,leaves,-12,-14,p.broad ? broadLeaves : thinLeaves);
    for (const [x,y] of heads) pixels(c,colors,x+sway-radius,y-radius,shape);
    c.restore();
  }

  function renderHerbs(c,state) {
    c.clearRect(0,0,640,360);
    forest(c,state,.16);
    const {plants,player,near,time} = state;
    for (const p of plants) if (p.y<=player.y) plant(c,p,time,p===near);
    Art.hero(c,player,time,false);
    for (const p of plants) if (p.y>player.y) plant(c,p,time,p===near);
  }

  function specimen(c,p) {
    c.clearRect(0,0,32,36);
    plant(c,{...p,x:16,y:34},0,false);
  }

  return { render, beast, renderHerbs, specimen };
})();
