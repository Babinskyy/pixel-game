"use strict";

const VillageArt = (() => {
  const {pixels, box, line, glow, shadow} = Art;
  const palette = {
    X:"#090d21", k:"#241b33", b:"#573040", h:"#a35339", H:"#df8140",
    s:"#ce795c", S:"#ffb676", W:"#ffda99", w:"#fff4d8", m:"#cfc3bc",
    d:"#726486", r:"#8f293c", R:"#e7443b", y:"#ffbb44", Y:"#fff09e",
  };
  const tunic = `
......XXXXXXXX
....XXLLLLLLLLXX
...XLLCCCCCCCCCCX
...XLCCCCCCCCCCCDX
...XCCCCCCCCCCCDDX
..XLLLLLLLLCCCCDDX
..XCCCCCCCDDDDDDDX
..XDDhhhHHhhhbbXX
...XbhhSSWWWWSsX
...XbhhSWXWWWXWX
...XbhhSWXWWWXWX
...XbbhSWWSWWWSX
....XbbssSSSSsX
...XXDDDbbbbDXX
..XLLCCCyyCCCCDX
.XLLCCDDDyDDDDCDX
.XLCCXCCCCLCCXCDX
.XCCCXwCCCLCCXCDX
.XCCDXwCCCCCCXDDX
.XDDDXbbbyybbXDDX
.XWWsXhhbyybhXWsX
..XsXCLCCCLCCDXsX
...XCLCCCCCCCDXX
...XCLCCCCCCCDDXX
..XCLCCCCCCCCCDDX
..XCDDDDDDDDDDDDX
...XXXXXXXXXXXXXX`;
  const coats = [
    {L:"#eca5dd",C:"#954984",D:"#4b255b"},
    {L:"#95deb4",C:"#39868a",D:"#214061"},
    {L:"#f9ba63",C:"#c96837",D:"#753544"},
    {L:"#bac2ff",C:"#5e71ae",D:"#313865"},
  ].map(coat=>({...palette,...coat}));

  function walker(c,a) {
    const stride = Math.sin(a.walk*12);
    const bob = Math.round(Math.abs(stride)*2);
    c.save();
    c.translate(Math.round(a.x),Math.round(a.y));
    shadow(c,0,0,13,3);
    if (a.left) c.scale(-1,1);
    for (const dir of [-1,1]) {
      pixels(c,palette,dir*(4+stride*2)-3,-9-Math.max(0,dir*stride*3),`
XXXXXX
XkhhbX
XkhhbX
XkbbbX
XkbbbX
XkbbbXX
XkhhhbX
XkbbbbX
XXXXXXX`);
    }
    pixels(c,coats[a.coat],-10,-33-bob,tunic);
    if (a.coat%2===0) pixels(c,palette,-4,-17-bob,`
..XyX...XyX
.XHyyX.XHyX
.XyHyXXyHyX
XbbHHHHHbbbX
XHHHHHHHHhhX
.XhHhHhHhhX
..XhhhhhhX
...XXXXXX`);
    c.restore();
  }

  function lamp(c,{x,y,dir},t) {
    const light = .52+.06*Math.sin(t*5+x)+.035*Math.sin(t*12-y);
    c.save();
    c.translate(x,y);
    c.scale(dir,1);
    shadow(c,0,0,10,3);
    box(c,palette.X,-4,-55,8,56);
    box(c,"#513040",-3,-54,6,54);
    box(c,"#a96140",1,-51,2,50);
    line(c,palette.X,0,-36,14,-50,5);
    line(c,"#82433b",1,-36,15,-50,2);
    box(c,palette.X,-7,-52,32,7);
    box(c,"#69383a",-6,-51,30,5);
    box(c,"#d28a58",-6,-51,30,1);
    for (const h of [-51,-11,-6]) {
      box(c,palette.X,-5,h,10,4);
      box(c,palette.d,-4,h,8,1);
      box(c,palette.W,2,h+1,1,1);
    }
    pixels(c,palette,12,-46,`
......XX
......XX
.....XhhX
....XhyyhX
...XhyYYyhX
..XhHHHHHHhX
.XhyyyyyyyyhX
.XXXXXXXXXXXX
..XHYYYYYYHX
..XyYwwwwYyX
..XyYwwwwYyX
..XyYwwwwYyX
..XyYwwwwYyX
..XHYYYYYYHX
.XXhhhhhhhhXX
..XbHHHHHHbX
...XXXXXXXX
......X`);
    glow(c,19,-35,32,"#ff7218",light);
    glow(c,19,-35,13,"#ffac29",light);
    pixels(c,{X:"#10132b",g:"#193c41",G:"#33715d",l:"#78ad67",y:"#ffb453",w:"#fff096"},-13,-11,`
.........g
..yw....gG.....l
.wyyw...lG....gG.......wy
..yy....Gl...gG.......yyyw
...G.g..Gg...Gg...wy...yy
...g.Gl.gG..Gl...ywyw..G
.l.G.gGgGg..Gg.l..yy.g.G
.Glg..GlgGg.GGlG..G.lG.g.g
..GGg.gGgGg.GgGg.gG.Gg.GGl
g..gGgXgGgGgGgXg.GgGgXgGg
.ggXggggXgggXgXggXggXgXg
...XXXgXXXgXXXXXXXXXXXX
......XXXXXXXXXXXXX`);
    c.restore();
  }

  function smoke(c,x,y,t) {
    c.save();
    for (let i=0;i<10;i++) {
      const u = (t*.24+x*.13+i*.1)%1;
      const dx = Math.round(x+u*u*32+4*Math.sin(u*8+t));
      const dy = Math.round(y-68*u);
      const r = 3+Math.round(9*u);
      c.globalAlpha = .39*(1-u);
      box(c,"#c0bedb",dx-r,dy-r+2,r*2,r*2-4);
      box(c,"#b2b4d2",dx-r+2,dy-r,r*2-4,2);
      box(c,"#e3d8df",dx-r+2,dy+r-2,r*2-4,2);
    }
    c.restore();
  }

  function fountain(c,{x,y},t) {
    c.save();
    c.translate(x,y);
    shadow(c,0,3,64,24);
    // Stepped stone courses and shallow pool.
    function oval(color,cy,w,h) {
      for (let i=-h;i<=h;i++) {
        const r=Math.round(w*Math.sqrt(1-(i/(h+.5))**2));
        box(c,color,-r,cy+i,r*2,1);
      }
    }
    oval("#101431",2,59,23);
    oval("#3e4369",0,58,22);
    oval("#7779a1",-3,58,21);
    oval("#24274a",-5,56,20);
    oval("#535579",-8,55,20);
    for (let i=0;i<11;i++) {
      const a=i*Math.PI/10;
      const dx=Math.cos(a)*54, dy=Math.sin(a)*20;
      box(c,"#2c2844",dx,dy-12,2,9);
      box(c,"#8584a3",dx+2,dy-12,2,7);
    }
    oval("#161a3e",-12,57,21);
    oval("#989bc0",-14,57,21);
    oval("#676b95",-14,55,20);
    oval("#19294d",-14,49,17);
    oval("#12628a",-12,48,15);
    oval("#2088ab",-10,44,12);
    for (let i=0;i<44;i++) {
      const a=i*2.4, r=12+i*.68;
      box(c,i%3 ? "#49bcca" : "#7df6e3",r*Math.cos(a)+Math.sin(t*3+i)-2,-11+r*.32*Math.sin(a),2+i%4,1);
    }
    oval("#203050",-12,15,6);
    box(c,"#32355b",-10,-39,20,28);
    box(c,"#676c90",-7,-38,12,26);
    box(c,"#969fbc",-6,-36,3,22);
    oval("#202644",-33,21,8);
    oval("#5d668e",-36,23,9);
    oval("#acb9cc",-39,23,8);
    oval("#32acc1",-39,20,6);
    for (const dir of [-1,1]) {
      for (let i=0;i<26;i++) {
        const dx=dir*(21+Math.sqrt(i)*1.9);
        box(c,"#45bada",dx-2,-38+i,5,2);
        box(c,(i-Math.floor(t*28))%7 ? "#88f3f5" : "#ffffff",dx,-38+i,2,1);
      }
      for (let i=0;i<8;i++) {
        const u=(t*1.7+i*.125)%1;
        box(c,"#abfffb",dir*(30+(i%2 ? 10 : -10)*u),-11-6*Math.sin(u*Math.PI),2,2);
      }
    }
    glow(c,0,-52,42,"#18fdea",.4);
    pixels(c,{X:"#10344d",g:"#229eac",G:"#4ae5db",Y:"#f8ffe3",w:"#97fff9"},-8,-67+2*Math.sin(t*2),`
........X
.......XYX
......XwYGX
.....XwwYGGX
....XwwYYGGGX
...XwwYYYGGGGX
..XwwYYYwGGGGgX
.XwwYYYYwGGGgggX
XwwYYYYYwGGgggggX
XwYYYYYYwGggggggX
.XwYYYYYwGgggggX
.XGwYYYYwGgggggX
..XGwYYYwGggggX
..XGGwYYwGggggX
...XGGwYwGgggX
...XGGGwwGgggX
....XGGwwGggX
.....XGGwggX
......XGwggX
.......XwgX
........XX`);
    c.restore();
  }

  function threshold(c,x,y,t) {
    y+=Math.round(Math.sin(t*3)*2);
    glow(c,x,y,14,"#43ffee",.46);
    for (const d of [-1,1]) {
      line(c,"#0a1c31",x-2,y-2,x+d*6-2,y+3,4);
      line(c,"#96ffec",x-1,y-1,x+d*6-1,y+4,2);
    }
  }

  return {walker,lamp,smoke,fountain,threshold};
})();
