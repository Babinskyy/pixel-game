"use strict";

const Infirmary = (() => {
  const {box,glow,line,shadow} = Art;
  const dark = "#171129", gold = "#ffc574", mint = "#65ffdc";
  const flaskColors = ["","#ff4365","#54ff83","#52beff"];
  const flaskX = n => 180+(n-1)*140;

  function polygon(c,color,points) {
    c.fillStyle = color;
    c.beginPath();
    for (const [x,y] of points) c.lineTo(x,y);
    c.closePath();
    c.fill();
  }

  function oval(c,x,y,rx,ry,color) {
    c.fillStyle = color;
    c.beginPath();
    c.ellipse(x,y,rx,ry,0,0,Math.PI*2);
    c.fill();
  }

  // Local origin is the grip between the thumb and forefinger.
  function hand(c,x,y,side=1) {
    c.save();
    c.translate(Math.round(x),Math.round(y));
    c.scale(side,1);
    polygon(c,dark,[[0,1],[9,-7],[26,-4],[46,12],[69,32],[215,155],[30,155],[19,61],[-7,43],[-13,26]]);
    polygon(c,"#61363b",[[2,2],[9,-4],[24,-1],[49,21],[59,42],[29,64],[-5,41],[-10,27]]);
    polygon(c,"#995338",[[4,4],[12,-2],[24,1],[45,20],[46,39],[25,51],[-2,36]]);
    for (let i=0;i<4;i++) {
      const fx = i*8, fy = i*6;
      line(c,"#51283a",fx,fy+2,fx+9,fy-6,13);
      line(c,"#b46a42",fx+1,fy+2,fx+10,fy-4,9);
      line(c,"#e79b61",fx+2,fy+1,fx+9,fy-4,4);
      box(c,"#ffd188",fx+7,fy-3,4,2);
    }
    polygon(c,"#482339",[[-9,30],[-5,9],[4,2],[13,3],[16,12],[9,21],[18,33],[14,42],[2,39]]);
    polygon(c,"#bd6e47",[[-8,28],[-4,10],[4,5],[12,6],[12,12],[5,21],[14,33],[8,37],[-2,34]]);
    line(c,"#ffb96c",-5,13,3,6,4);
    line(c,"#824336",15,34,32,28,2);
    polygon(c,"#172340",[[13,58],[56,25],[195,147],[49,165]]);
    polygon(c,"#28516a",[[21,61],[56,31],[191,146],[129,156]]);
    polygon(c,"#337983",[[28,61],[56,38],[81,58],[57,54],[70,72]]);
    for (const [offset,color,size] of [[0,dark,10],[1,"#965236",7],[2,gold,3],[12,dark,6],[13,"#e99e51",3]]) {
      line(c,color,12+offset,53+offset,52+offset,21+offset,size);
    }
    box(c,dark,32,36,13,13);
    box(c,gold,34,38,9,9);
    box(c,"#00ac99",36,40,5,5);
    box(c,"#b8ffef",36,40,3,2);
    c.restore();
  }

  function gauge(c,s,lo,hi) {
    const target = Hospital.target(s), x = s.cursor, r = Hospital.tolerance;
    box(c,dark,lo-4,109,hi-lo+8,19);
    box(c,"#af804e",lo-2,111,hi-lo+4,15);
    box(c,"#35263b",lo,113,hi-lo,11);
    for (let i=lo+6;i<hi;i+=9) box(c,"#846379",i,116,1,5);
    box(c,"#138278",target-r,113,2*r,11);
    box(c,mint,target-r,113,2*r,2);
    box(c,mint,target-r,122,2*r,2);
    for (const edge of [target-r,target+r]) box(c,mint,edge,111,2,15);
    const color = s.flash || s.danger ? "#ff6559" : "#ffeb9c";
    glow(c,x,118,20,color,.5);
    box(c,dark,x-3,104,7,29);
    box(c,color,x-1,105,3,26);
    for (let i=0;i<6;i++) box(c,color,x-6+i,100+i,13-i*2);
  }

  function splint(c,s) {
    const x = 138+(s.placed ? 0 : Math.round((s.cursor-284)*.25));
    const y = s.placed ? 193 : 207;
    shadow(c,x+144,y+16,152,13);
    box(c,dark,x-2,y-2,296,22);
    box(c,"#864131",x,y,292,18);
    box(c,"#d48141",x,y,292,13);
    box(c,"#ffbd68",x+1,y,290,3);
    for (let i=0;i<23;i++) {
      box(c,i%2 ? "#a75331" : "#f09f55",x+7+i*12,y+4+(i*7)%9,7+i%9,2);
    }
    for (const edge of [x+8,x+282]) {
      box(c,dark,edge-3,y+5,7,7);
      box(c,gold,edge-2,y+5,5,5);
    }
    for (let i=1;i<s.placed;i++) {
      const sx = Hospital.placements[i];
      const top = 149+(sx-180)*.05, height = 104-(sx-180)*.14;
      for (let j=-20;j<=20;j++) {
        const offset = Math.round(j*.16);
        box(c,"#796581",sx+j,top+offset,1,height+2);
        box(c,j%6 ? "#d9c6b0" : "#b29e9f",sx+j,top+offset+1,1,height-12);
        box(c,j%5 ? "#fff0ce" : "#e6d4bb",sx+j,top+offset+6,1,24);
      }
      for (let j=1;j<5;j++) line(c,"#ad9390",sx-20,top+j*height/5,sx+20,top+j*height/5-7,2);
      box(c,"#fff4d8",sx-14,top+32,27,6);
      box(c,"#dfcdb9",sx-4,top+27,8,16);
    }
    if (s.placed===0) {
      hand(c,x+15,y+9,-1);
      hand(c,x+275,y+9);
    } else {
      hand(c,129,230,-1);
      const handX = s.placed===4 ? 492 : s.cursor;
      const handY = s.placed===4 ? 264 : 234;
      box(c,"#d9c9b9",handX-27,handY-9,33,27);
      oval(c,handX-8,handY+4,24,17,"#9f8490");
      for (const r of [22,18,14,10,6]) {
        oval(c,handX-8,handY,r,r*.7,"#ffecd3");
        oval(c,handX-8,handY,r-2,r*.7-2,"#b49e9f");
      }
      hand(c,handX+3,handY+4);
    }
    if (s.phase!=="cleared") gauge(c,s,135,432);
  }

  function extraction(c,s) {
    const {cursor,pull} = s;
    hand(c,115,233,-1);
    for (const [i,x] of Hospital.spots.entries()) {
      if (s.clean[i]===1) continue;
      const y = i===1 ? 198 : 193;
      glow(c,x,y,36,"#9c15ef",.44);
      const r = 1-s.clean[i]*.85;
      for (let j=0;j<7;j++) {
        const dx = Math.cos(j*2.7)*j*3, dy = Math.sin(j*2.7)*j*2;
        line(c,"#893358",x,y,x+dx*r,y+dy*r,2);
      }
      oval(c,x,y,11*r,7*r,"#622042");
      oval(c,x,y-1,8*r,4*r,"#351531");
      box(c,"#ef6bfd",x-3,y-3,4,3);
      if (pull===1 && Math.abs(cursor-x)<=Hospital.tolerance) {
        glow(c,x,y,23,mint,.32);
        box(c,dark,x-18,161,36,6);
        box(c,mint,x-17,162,34*s.clean[i],4);
      }
    }
    if (pull<1) {
      const y = Math.round(196-pull*47);
      c.save();
      c.translate(305,y);
      polygon(c,dark,[[-17,-25],[-13,-31],[11,-33],[18,-25],[13,1],[0,17],[-2,-3]]);
      polygon(c,"#9c7aa3",[[-14,-24],[-10,-29],[10,-30],[15,-24],[9,0],[1,11],[0,-4]]);
      polygon(c,"#ffde9e",[[-14,-24],[0,-29],[9,-26],[4,-6],[1,7],[-2,-8]]);
      line(c,"#fff4d8",-10,-23,0,-12,3);
      c.restore();
      const hx = 390+(cursor-305)*.42, hy = y+74;
      for (const dir of [-1,1]) {
        const ax = 305+dir*13, ay = y-16-dir*6;
        for (const [width,color] of [[8,dark],[6,"#657195"],[3,"#d7efff"]]) {
          line(c,color,ax,ay,ax+10,ay+20,width);
          line(c,color,ax+10,ay+20,hx,hy+dir*9,width);
        }
      }
      hand(c,hx,hy);
      gauge(c,s,183,427);
      box(c,dark,249,258,112,9);
      box(c,s.danger ? "#ff8352" : mint,251,260,108*pull,5);
    } else {
      const x = s.phase==="cleared" ? 435 : cursor;
      line(c,dark,x,199,x+60,250,10);
      line(c,"#e3ac69",x+1,199,x+61,250,6);
      oval(c,x,201,14,11,"#92798c");
      oval(c,x,198,13,10,"#fff0d6");
      glow(c,x,198,26,mint,.52);
      hand(c,x+47,241);
    }
  }

  function brew(c,s) {
    const lit = Hospital.note(s);
    const last = s.drops.at(-1);
    for (let n=1;n<=3;n++) {
      const x = flaskX(n), on = lit===n || (last?.vial===n && s.time-last.at<.3);
      if (on) {
        glow(c,x,194,88,flaskColors[n],.86);
        glow(c,x,190,49,"#fff8cc",.65);
        for (let i=0;i<12;i++) {
          const a = i*Math.PI/6;
          line(c,"#ffe9a4",x+Math.cos(a)*57,189+Math.sin(a)*67,x+Math.cos(a)*64,189+Math.sin(a)*75,2);
        }
      }
      const size = on ? 17 : 13;
      box(c,on ? "#ffdf85" : "#c3955e",x-size,192-size,2*size,2*size);
      box(c,on ? "#ffea98" : dark,x-size+2,194-size,2*size-4,2*size-4);
      c.font = (on ? "40" : "32")+"px Jersey, monospace";
      c.textAlign = "center";
      c.fillStyle = on ? dark : "#ffe5af";
      c.fillText(n,x,201);
    }
    const count = Hospital.rounds[s.round];
    for (let i=0;i<count;i++) {
      const x = 320+(i-(count-1)/2)*21;
      const color = i<s.index ? mint : "#876464";
      box(c,dark,x-7,91,14,14);
      box(c,color,x-5,93,10,10);
      if (i>=s.index) box(c,dark,x-3,95,6,6);
    }
    if (last) {
      const color = s.phase==="cleared" ? mint : flaskColors[last.vial];
      oval(c,319,293,46,13,color+"a0");
      glow(c,319,290,60,color,.45);
      for (const drop of s.drops) {
        const t = (s.time-drop.at)*2;
        if (t>1) continue;
        const x = flaskX(drop.vial)*(1-t)+319*t, y = 220+t*70-50*Math.sin(t*Math.PI);
        glow(c,x,y,24,flaskColors[drop.vial],.82);
        oval(c,x,y,5,6,"#fff3cc");
      }
    }
    const reach = last ? Math.max(0,1-(s.time-last.at)*2) : 0;
    hand(c,140,302,-1);
    hand(c,475-90*reach,295-36*reach);
  }

  function render(c,s) {
    c.clearRect(0,0,640,360);
    glow(c,418,79,67,"#ff8b21",.21+.04*Math.sin(s.time*6));
    if (s.stage===0) splint(c,s);
    if (s.stage===1) extraction(c,s);
    if (s.stage===2) brew(c,s);
    if (s.flash) box(c,"rgba(255,47,18,"+s.flash*.4+")",0,0,640,360);
  }
  return { render };
})();
