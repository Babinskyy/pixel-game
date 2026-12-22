"use strict";

const Square = (() => {
  const {pixels, glow, box, shadow} = Art;
  const colors = {
    X:"#0b0c21", k:"#241d39", s:"#c47655", S:"#f1a569", W:"#ffd295",
    h:"#975137", H:"#d37732", y:"#ffbd52", Y:"#fff09e", b:"#573142",
    m:"#545471", M:"#9a9bb5", w:"#eee3d0", a:"#fff6e3", t:"#82f8dc",
    g:"#194247", G:"#24665a", l:"#56a668", r:"#87353d", R:"#d95445",
    d:"#1d2955", B:"#334e92", L:"#648fdc", c:"#a6dbff",
    p:"#af6ac5", P:"#ffb7ef", v:"#5a386f", f:"#b7e364",
  };
  const sprites = {
    warden: `
........XXXXXX
.....XXXwwMMMXXX
....XwwwwMMMMmmmX
...XwMMMmMMmmkmkX
...XwMMmmkmkkkmmX
..XwMmmkkSSskskkmX
..XMmksSWWWWssskmX
..XmmSWWSWWWWSsmmX
..XmSbbbsWWWbbbsMX
..XMsWWWWWWSWWssMX
..XsSWXXWWWsXXSssX
..XMsSXXWWWSXXsMmX
..XmMSSWWsWSSsMmX
...XwMMMMMMMMMMmX
...XmMMmbbbmMMmmX
..XrrmMMMMMMMmmrrX
.XRRrrmmMMMmmrrRRrX
XwwMMrRrmmmrrRRMMwmX
XMMmmXrrRyYyrrXmmmMX
XmmmkXMMmytymMXkkmmX
.XkkXwMMMmyMMMmkXkX
.XmmXMMmmmmmmmmbXmX
.XkmXmmMMMMmmmbmXkX
.XbbXbbbbbyYYybbXbX
.XbhXhhhhhyYyhhhXbX
..XXrXmmMMMMmmXrrX
..XRrXmmmmmmmmXrrX
..XRrXmmkkkkmmXrrX
.XRrrXkkXXXXkkXrrrX
.XRrXmmmX..XmmmXrrX
XRrrXbkkX..XmkbXrrX
XrrrXbkkX..XkkbXrrX
XrXrXhbbX..XbbhXrXX
XX.XXbbbX..XbbbXX
....XhbbX..XbhbX
...XhbbbX..XbbbhX
...XbbbkX..XkbbbX
...XXXXXX..XXXXXX`,
    herbalist: `
.......XXXXXX
.....XXyYyyHHXX
....XYyyHyHHHhhX
...XYYyHHHHHhhhbX
...XlGGGlGGGgffpX
..XyYyyHHHhhlPPYpX
.XYYyyyyyyyHHlPphhX
XyyyyHHHHHHHHHHhhhhX
.XXbhhhbbbbbbbbbbXX
..XhHhhsWWWWWshhhX
..XHhhsWWWWWWWhhbX
..XhhsWhhWWWhhWbhX
..XhhWWWWWWWWWWbhX
..XhbWWXkWWWXkWbhX
..XhbsWXXWWWXXWbhX
..XhhbSSWWWWWSsbhX
..XHhbsWWWsWWsbhhX
..XyhGgbSSSSbgGhbX
.XHhGlfflGGlflGGhX
.XyhGGlGGyYGGGgGhX
.XhbgggGGyyGggghbX
.XwwXpaaawwaapXwwX
.XawXvpawwwapvXwaX
.XwwXvvpwwapvvXwwX
.XMwXhhhyYyhhhXwMX
.XssXbbbyyybbbXssX
..XXGllGpppvGGlXX
...XlGlGpppvGlGGX
..XlGGlGpppvGlGGgX
..XlGGlGpppvGlGGgX
.XflGGlGpppvGlGGggX
.XGlfGlGvPvPGlGflgX
.XggGggGvvvvGggGggX
..XXXXXXbbbbXXXXX
....XhbX....XhbX
....XhbX....XhbX
...XyhhbX..XyhhbX
...XXXXXX..XXXXXX`,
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
    c.translate(Math.round(npc.x),Math.round(npc.y));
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
    const bob = npc.walk ? -Math.round(Math.abs(Math.sin(npc.walk*10)))
      : Math.sin(t*2.7+npc.x)>.55 ? 1 : 0;
    const rows = sprites[npc.sprite].trim().split("\n");
    if (npc.walk) {
      const stride=Math.sin(npc.walk*10);
      const boots=rows.splice(-4);
      for (const dir of [-1,1]) {
        const foot=boots.map(row=>dir<0 ? row.slice(0,10) : row.slice(10)).join("\n");
        pixels(c,colors,(dir<0 ? -10 : 0)+dir*stride,-4-Math.max(0,dir*stride*2),foot);
      }
    }
    pixels(c,colors,-10,bob-rows.length-(npc.walk ? 4 : 0),rows.join("\n"));
    if (npc.sprite==="warden") {
      box(c,colors.X,-11,-19,4,18);
      box(c,colors.M,-10,-19,1,16);
      box(c,colors.c,-9,-19,1,17);
      pixels(c,colors,-15,-24+bob,`
.....XyX
.....XbX
..XX.XbX.XX
..XyyyyyyyX
...XXytyXX
....XMcX`);
    }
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
    if (npc.sprite==="herbalist") {
      pixels(c,colors,-16,-20+bob,`
.........ff
..PP...lfG...l
.PYYp.XhhX..lf
..ppglX..XPlG
.flGGGX.PYyp
..lGlSsSlpplG
XyyyyyyyyyyyyX
XhhHhhHhhHhhhX
.XyHyyHyyHyhX
.XHyyHyyHyyhX
..XhhhhhhhhX
...XXXXXXXX`);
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
    c.translate(16-Math.round(npc.x),41-Math.round(npc.y));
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

  const map = document.querySelector("#market");
  const rooms = document.querySelectorAll(".rooms");
  const {width,height} = Village.outdoors;
  map.style.width = Village.width/width*100+"%";
  map.style.height = Village.height/height*100+"%";
  Landscape.load(map);

  // The browser scales the original backgrounds directly to the display.
  // Only sprites and effects go through the pixel-art canvas.
  function background(room) {
    map.hidden = !!room;
    rooms.forEach((image,i)=>{
      image.hidden = !room || i!==Math.floor(room.tile/2);
      if (!image.hidden) image.style.top = room.tile%2 ? "-100%" : "0";
    });
  }

  function interior(c,{room,player,time:t,door}) {
    if (room.tile===3 || room.tile===5) {
      glow(c,room.tile===3 ? 322 : 300,105,67,"#ff6c14",.26+.05*Math.sin(t*11));
    }
    if (!door) {
      c.save();
      c.translate(320,324);
      c.scale(1,-1);
      VillageArt.threshold(c,0,0,t);
      c.restore();
    }
    const [host]=room.people;
    if (host.y<=player.y) VillageArt.walker(c,host);
    Art.hero(c,player,t,false);
    if (host.y>player.y) VillageArt.walker(c,host);
  }

  function render(c,state) {
    c.clearRect(0,0,c.canvas.width,c.canvas.height);
    if (state.room) return interior(c,state);
    const {time:t,player,camera,people} = state;
    map.style.transform = "translate("+(-camera.x/Village.width*100)+"%,"+(-camera.y/Village.height*100)+"%)";
    const shade=c.createRadialGradient(width/2,height/2,width*.07,width/2,height/2,width*.58);
    shade.addColorStop(0,"#080f321a");
    shade.addColorStop(.65,"#050d3026");
    shade.addColorStop(1,"#04062285");
    c.fillStyle=shade;
    c.fillRect(0,0,width,height);
    c.save();
    c.translate(-camera.x,-camera.y);
    const visible = ({x,y})=>x>camera.x-70 && x<camera.x+width+70 && y>camera.y-32 && y<camera.y+height+80;
    for (const building of Village.buildings) {
      const [x,y]=building.chimney;
      if (visible({x,y})) VillageArt.smoke(c,x,y,t);
      if (visible(building) && building!==state.door) VillageArt.threshold(c,building.x,building.y-14,t);
    }
    const lamps=Village.lamps.filter(visible);
    for (const {x,y,dir} of lamps) {
      c.save();
      c.translate(x+dir*16,y);
      c.scale(1,.48);
      glow(c,0,0,58,"#ff8134",.41+.03*Math.sin(t*5+x));
      c.restore();
    }
    // Draw by foot position so the hero can pass behind people, lights and stonework.
    const actors=[player,...people,...lamps,Village.fountain].filter(visible);
    for (const a of actors.sort((a,b)=>a.y-b.y)) {
      if (a===player) Art.hero(c,player,t,false);
      else if (a===Village.fountain) {
        VillageArt.fountain(c,a,t);
        if (player.y<a.y && player.y>a.y-66 && Math.abs(player.x-a.x)<35) {
          c.globalAlpha=.72;
          Art.hero(c,player,t,false);
          c.globalAlpha=1;
        }
      }
      else if (a.dir) VillageArt.lamp(c,a,t);
      else if (a.mission) resident(c,a,t);
      else VillageArt.walker(c,a);
    }
    for (const npc of people) {
      if (npc.mission && npc!==state.near && visible(npc)) marker(c,npc,t,state.completed.has(npc.mission));
    }
    for (let i=0;i<130;i++) {
      const u=(t*.14+i*.618)%1;
      const x=(i*149)%Village.width+6*Math.sin(t+i);
      const y=(i*87)%Village.height-u*35;
      if (!visible({x,y})) continue;
      c.globalAlpha=Math.sin(Math.PI*u)*.85;
      box(c,"#ffdf89",x,y,1,1);
      glow(c,x,y,5,"#ff9126",.6);
    }
    c.restore();
  }

  return { render, portrait, background };
})();
