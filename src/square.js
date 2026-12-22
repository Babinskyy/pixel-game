"use strict";

const Square = (() => {
  const {pixels, glow, box, shadow} = Art;
  const colors = {
    X:"#0b0c21", k:"#241d39", s:"#c47655", S:"#f1a569", W:"#ffd295",
    h:"#975137", H:"#d37732", y:"#ffbd52", Y:"#fff09e", b:"#573142",
    m:"#545471", M:"#9a9bb5", w:"#eee3d0", a:"#fff6e3", t:"#82f8dc",
    g:"#194247", G:"#24665a", l:"#56a668", r:"#87353d", R:"#d95445",
    d:"#1d2955", B:"#334e92", L:"#648fdc", c:"#a6dbff",
  };
  const sprites = {
    healer: `
.......XXXXXX
.....XXttllllXX
....XtlGGGGGGGlX
...XtlGGgggggGGlX
..XtlGGwwwwwwwGGlX
..XlGwaaaaaaaawGlX
.XlGwwbbhbbhhbbwGX
.XGGwbhsWWsWWshwGX
.XGwbhsWWWWWWWhwGX
.XGwbsshhWWWbhswGX
.XGwhSWWWWWWWWWwGX
.XGwhSWXkWWWXkWwGX
.XGwbsWXXWWWXXSwGX
.XGwhbSSWWWWWSswGX
.XgwbhssWWsWWsbwGX
.XgwbhhbsSSSbhhwGX
.XggwbhhwbbwhhwgGX
..XGGwwhbwwbhwwGlX
.XlGGGwwyttywwGGlX
.XlGGgwMwyYwwgGGGlX
XllGGXwaMwwMwXGGlGX
XlGGgXwaawMwwXGGggX
XGGggXwaawMwwXggggX
XwMwMXbhhyyhbXwMMwX
XaaawXbbbyybbXwwwwX
.XssXGwwaaawwGXssX
..XXlGwaaaawwGlXX
..XlGGwawwwwMGGlX
..XlGgwawwwMMgGgX
.XlGGgwawwMMMgGGgX
.XlGGgwwMMwMMgGGgX
.XGGggMMMMMMMgGggX
.XgggggggggggggggX
..XXXbbXXXXXXbbXX
....XbbhX..XhbbX
....XbbbX..XbbbX
...XhbbbX..XbbbhX
...XXXXXX..XXXXXX`,
    baker: `
.......XXXXXXXX
.....XXaaaaaawwXX
....XawwwwwwwwwMwX
...XawwwwMwwwwwMMX
...XwwMMwwwwwMMMMX
....XMMMMMMMMMMmX
....XwwwwwwwwwwMX
...XwMMmbSSSSSssX
...XwMMbSWWWWWWsX
...XMMbSWbbWWWbbX
...XwmXsWWWWWWWWX
...XsSbsWWXXWWWXX
...XsWbsWWXXWWWXX
....XMMsSSWWSSWSX
....XwwMMMSSSSsMX
....XwMwwwwwwwwwX
...XGXMwMMbbbMMMX
..XlGlXMwwwwwwMXGX
..XllGmXMMwwMMXGGlX
.XllGgwMXMMMMXwXGGlX
.XlGGXwwaXXXXwwXGggX
.XGGgXwaawwwwwMXgggX
.XMMMXwawwMMwwMXMMMX
.XwwMXwawwwwwwMXMwwX
.XSWsXwwwwMwwMMXSWsX
.XSSsXhhhbhyhbhXssbX
..XbXXbbbbyybbbXXbX
....XwawwwwwwwMX
....XwwwwwwwwMMX
....XMMwwwwMMMMX
...XGGgMMMMMMgggX
...XgggXXXXXXgggX
....XbbhX..XhbbX
....XbbbX..XbbbX
....XhbbX..XhbbX
...XbhhhX..XbhhhX
...XXXXXX..XXXXXX`,
    guard: `
........XXXXX
.......XyyHHhX
......XYyHHhhX
.....XXhhhhhXXX
....XyyYYYYyyyhX
...XyYYYyHHHHHhhX
..XyYyyHHhhHHHHhX
..XYyyHHhSHhHhhhX
..XyyHhsWSSWhhbhX
..XyhhSWWWWWWhbbX
..XhhSWbbWWWbbhbX
..XhsWWWWWWWWWsXX
..XhsWXkWWWXkWsSX
..XhsWXXWWWXXWsSX
..XhsSWWWWWWWshX
..XhhbSSWWSSshhX
..XhXLLbbSSbbLLXX
..XhXBBLLLBLLBBdX
..XyhXddBLyBdddLLX
.XMwyhXMMYyYMMXcMMX
.XwMXhhXMwMwMMXMMmX
.XMMXyXXmMwwMmXmmmX
.XmmXyhXMMwMmmXbbkX
.XbbXXyXMMMMmmXbbhX
.XhbXbhhhyYhhbXbbbX
.XbbXbbbbYYbbbXXkkX
.XXXLBdMmmmmMdBLdX
...XLBdMMmmmmdBBdX
...XLBdmmmkmmmdBdX
..XLBBkXXkkXXXdBBdX
..XBBdXbmX.XmbXdBdX
..XBddXbbX.XbbXddBX
..XddXhbbX.XbbhXddX
..XdkXhbbX.XbbhXkdX
..XX.XbbbX.XbbbX.XX
....XhhbbX.XhhbbX
....XbbbkX.XbbbkX
....XXXXX..XXXXX`,
  };

  function resident(c,npc,t) {
    c.save();
    c.translate(npc.x,npc.y);
    shadow(c,0,0,15,4);
    if (npc.sprite==="guard") {
      c.scale(-1,1);
      box(c,"#0e1020",-13,-40,3,41);
      box(c,"#ba794c",-12,-40,1,39);
      pixels(c,colors,-15,-49,`
...X
..XcX
..XcX
.XcwMX
.XcwMX
XcwwMmX
XcwwMmX
.XwMmX
..XMX
.XyyyX
..XhX`);
    }
    const bob = Math.sin(t*2.7+npc.x)>.55 ? 1 : 0;
    pixels(c,colors,-10,-sprites[npc.sprite].trim().split("\n").length+bob,sprites[npc.sprite]);
    if (npc.sprite==="baker") {
      pixels(c,colors,-11,-16+bob,`
....XXXXXX
..XXyyYyyyXX
.XyyHYYHYYHyX
XyYyHyyHyyHyHX
XHHyyyyyyyHHhX
.XhhHHHHHHhhX
..XSSsbbbbXX
...XXX`);
    }
    if (npc.sprite==="healer") {
      glow(c,-7,-13,15,"#10ebcd",.46);
      pixels(c,colors,-12,-21+bob,`
...XyyX
...XbbX
...XccX
..XcwwcX
.XcwaawcX
XcctttttcX
XctwtttGlX
XctttllGlX
.XllllllX
..XssSsX
...XXXX`);
    }
    c.restore();
  }

  function portrait(c,npc) {
    c.clearRect(0,0,32,32);
    glow(c,16,15,22,npc.sprite==="guard" ? "#487bd5" : "#51a783",.44);
    c.save();
    c.translate(16-npc.x,41-npc.y);
    resident(c,npc,0);
    c.restore();
  }

  function marker(c,npc,t,done) {
    const y = Math.round(npc.y-54 + 1.5*Math.sin(t*3+npc.x));
    glow(c,npc.x,y,13,done ? "#20ffd1" : "#ffaa16",.46);
    pixels(c,colors,npc.x-7,y-8,done ? `
............XX
...........XttX
..........XtttX
.........XtttX
..XX....XtttX
.XttX..XtttX
.XtttXXtttX
..XttttttX
...XttttX
....XttX
.....XX` : `
.....XXXXX
....XYYyyyX
....XYyyHyX
....XYyyHyX
....XYyyHyX
....XyyyHHX
.....XyyHX
.....XyyHX
.....XyHHX
......XXX
.....XXXX
.....XYYyX
.....XyyHX
......XXX`);
  }

  function render(c,state) {
    c.clearRect(0,0,640,360);
    const t = state.time;
    for (const [x,y] of [[209,103],[366,76],[399,83],[202,300],[428,302],[568,113]]) {
      glow(c,x,y,32,"#ff8b21",.26+.06*Math.sin(t*5+x));
    }
    for (let i=0;i<32;i++) {
      const spark = i<12;
      const u = (t*(spark ? .64 : .1)+i*.618)%1;
      const x = spark ? 568+Math.sin(i*42+u*3)*9 : (i*149)%640 + 5*Math.sin(t+i);
      const y = spark ? 114-u*38 : 143+(i*87)%200-u*40;
      c.globalAlpha = Math.sin(Math.PI*u)*.8;
      box(c,"#ffdd83",x,y,1,spark ? 2 : 1);
      glow(c,x,y,5,"#ff9126",.6);
    }
    c.globalAlpha = 1;
    const p = state.player;
    for (const npc of Village.residents) if (npc.y<=p.y) resident(c,npc,t);
    Art.hero(c,p,t,false);
    for (const npc of Village.residents) {
      if (npc.y>p.y) resident(c,npc,t);
      if (npc!==state.near) marker(c,npc,t,state.completed.has(npc.mission));
    }
  }

  return { render, portrait };
})();
