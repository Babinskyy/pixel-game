"use strict";

const Art = (() => {
  // Integer coordinates keep edges sharp even when a sprite is moving.
  function box(c, color, x, y, w = 1, h = 1) {
    c.fillStyle = color;
    c.fillRect(Math.round(x), Math.round(y), w, h);
  }
  function line(c, color, x0, y0, x1, y1, width = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      box(c, color, x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, width, width);
    }
  }
  function glow(c, x, y, radius, color, alpha = 1) {
    c.save();
    c.globalCompositeOperation = "lighter";
    c.globalAlpha *= alpha;
    const g = c.createRadialGradient(x, y, 0, x, y, radius);
    g.addColorStop(0, color);
    g.addColorStop(1, color + "00");
    c.fillStyle = g;
    c.fillRect(x - radius, y - radius, radius * 2, radius * 2);
    c.restore();
  }
  function shadow(c, x, y, w, h) {
    c.fillStyle = "#03081a99";
    c.beginPath();
    c.ellipse(x, y, w, h, 0, 0, Math.PI * 2);
    c.fill();
  }
  function pixels(c, palette, x, y, data) {
    data.trim().split("\n").forEach((row, j) => {
      [...row.trim()].forEach((key, i) => {
        if (palette[key]) box(c, palette[key], x + i, y + j);
      });
    });
  }

  const ink = "#0b0b1d", gold = "#ffc560";
  const cloth = {
    X: ink, r: "#641b39", R: "#ac263e", f: "#e0453f", F: "#ff7853",
    W: "#ffc78a", s: "#d97f51", b: "#824336", B: "#4b2530", k: "#221836",
    a: "#494061", A: "#8e879d", t: "#75fff0", y: gold, w: "#fffed9",
  };
  const hood = `
.........XXXXXXXX
.......XXFFFFfffXX
......XFFfffRRRRrfX
.....XFffRRRRRRRrrX
....XFffRRRRRRRrrrX
...XFffRRRRRRRRRrrrX
...XffRRRRfffffRRrrX
..XffRRRffRRRRRffRrX
..XfRRRfrrXXXXXXrfrX
..XfRRrrXXkbssbbXXrX
..XRRrrXksWWWWWsbsXX
..XRRrrXbWWXWWWWXWX
..XRRrrXsWWXWWWWXWX
..XrRrrXbsWkWWsWkWX
...XrrrXXbsWWWWssX
....XrrrXXBbbbbBX
.....XrRffRRRRRfX
....XfffRRRRRffrX
...XfRRRrrrRRrrrX`;
  const back = `
........XXXXXXXX
......XXFfffffffXX
.....XFFfffRRRRRrrX
....XFffRRRRRRRRRrX
....XffRRRRRRRRRrrX
...XffRRRRRRRRRRRrrX
...XffRRRRRRRRRRRrrX
..XffRRRRRRRRRRRRrrX
..XffRRRRRRRRRRRrrrX
..XfRRRRRRRRRRRRrrrX
..XfRRRRRRRRRRRRrrrX
..XRRRRRRRRRRRRrrrrX
..XRRRRRRRRRRRrrrrrX
..XrRRRRRRRRRrrrrrrX
...XrrRRRRRrrrrrrrX
....XrrrrrrrrrrrrX
....XrRffRRRRRffrX
...XfffRRRRffffrrX
...XfRRRrrrRRrrrX`;
  const coat = `
....XfRRRrrryWrrrX
...XfRrrBXaAyyakbkX
...XRRbbaXkaAbkbXbbX
..XfRrbbBXkkbskkXBBX
..XfRrBBkXkbskaaXaaX
.XfRrXaaAXbskaakXbbX
.XfRrXbssXbbyybbXbbX
.XRRrXbbbXBBWyBBXXX
XfRrrrXXXkakbkakkX
XRRrRRrXkakkbkkkaX
XrrrRrXkakkkbkkkaX
XrXrrXkkkXXXkXXXXX
XX.XX.XXX...X`;
  const cape = `
....XffRRRrrrRRfrX
...XfRRRfRRRRRrRrrX
...XfRRRfRRRRRrRrrX
..XffRrRRRffRRrRrrrX
..XfRRrRRRyyRRrrRrrX
.XfRRrRRRyRRyRrrRrrX
.XfRrrRRyRyyRyRrRrrX
.XfRrRRRRyRRyRRrrRrX
XfRRrRRRRRyyRRRrrRrX
XfRrrRRRrRyRRRrrrRrX
XRRrRRRrrRRRRrrRrrrX
XrrrrRrrrRRRrrrXrrX
XrXXrrrXrrrXXrX.XX
XX..XXX.XXX..X`;
  function hero(c, p, time, repairing, lantern = true) {
    const stride = Math.sin(p.walk * 17);
    const bob = p.walk ? -Math.round(Math.abs(stride) * 2) : Math.round(Math.sin(time * 3) * .65);
    c.save();
    c.translate(Math.round(p.x), Math.round(p.y));
    shadow(c, 0, 0, 14, 4);
    if (p.facing === "left") c.scale(-1, 1);
    for (const dir of [-1, 1]) {
      const dx = p.facing === "right" || p.facing === "left" ? 2 * stride * dir : 0;
      pixels(c, cloth, -2 + 4 * dir + dx, -9 - Math.round(Math.max(0, dir * stride) * 3), `
XXXXXX
XakkBX
XakkBX
XbbsbX
XBBBbX
XbBBBXX
XbbbbsX
XBBBBBX
XXXXXXX`);
    }
    c.translate(0, bob);
    // Fluttering ends of the scarf, behind the shoulders.
    for (let i = 0; i < 13; i++) {
      const y = -20 + i * .29 + Math.sin(i * .45 - time * 5) * 1.4;
      box(c, ink, -6 - i, y, 2, 5);
      box(c, "#bd293e", -6 - i, y + 1, 2, 3);
      box(c, "#ff6842", -6 - i, y + 1, 2);
    }
    const away = p.facing === "up";
    pixels(c, cloth, -11, -20, away ? cape : coat);
    pixels(c, cloth, -11, -37, away ? back : hood);
    if (!lantern) {
      c.restore();
      return;
    }
    c.translate(10, -14 + (repairing ? -5 : Math.round(stride)));
    pixels(c, cloth, -2, 0, `
..XXX
.XyXbX
.XbXbX
XyyyyyX
XXWyWXX
XywwwyX
XywwwyX
XywwwyX
XXWyyXX
XbbbybX
.XXXXX`);
    glow(c, 1, 6, 24, repairing ? "#0dfddd" : "#fc7915", .38);
    glow(c, 1, 6, 9, "#ff9d26", .68);
    c.restore();
  }

  const rock = {
    X: "#091329", d: "#172342", D: "#283655", m: "#405476", l: "#667da0",
    L: "#95afc0", a: "#7998aa", b: "#354165", g: "#367275", G: "#6cac83",
  };
  const monolith = `
.........XXXXXX
.......XXLLLLLLXX
......XLLlllalmlaX
.....XLlaaaalmmlmaX
....XLlammmmmmmdmmlX
....XalmlllllmldDmmX
....XalmmdDdddDdDmmX
....XamDddddddddDDmX
....XamDddddddddDmmX
....XlmDddddddddDDmX
....XlmDddddddddDmmX
....XamDddddddddDDdX
....XlDDddddddddDXDX
....XlmDddddddddXmmX
....XamDddddddddDDmX
....XlmDddddddddDmmX
....XamDddddddddDDmX
....XamDddddddddDDmX
....XlmDddddddddDmDX
....XlmDddddddddDmmX
....XalmmdDdddDdDmmX
...XXalmlllllmllmDDXX
...XGlammmmmmmmmmmDDX
..XGGgmDDmDddddDmmDDXX
..XlgGGgmmmmmlmlmDDdDX
.XLLlaaGGgmlllmmmmmmDDX
.XalmllmmmmmmmmmmDmmDbX
.XmmDDmDmDDDDDDDDdddddX
XXdgGGgDdddXXdddgGGdddXX
XlGgmgGdmDDmXXDglgGmDDdX
XmmDDddXXXdddXdDmDDdddXX
.XXXXXX...XXXXXXXXXXXX`;
  const runes = [
    [[0,-6],[0,6],null,[-5,-4],[0,1],[5,-4],null,[-4,2],[0,6],[4,2]],
    [[0,-6],[5,0],[0,6],[-5,0],[0,-6],null,[0,-1],[0,1]],
    [[0,6],[0,-6],null,[-5,0],[0,-6],[5,0],null,[-4,4],[0,0],[4,4]],
    [[-4,-6],[4,6],null,[4,-6],[-4,6],null,[-4,-6],[4,-6],null,[-4,6],[4,6]],
    [[-4,-6],[-4,6],null,[-4,0],[4,-6],[4,6],[-4,0]],
  ];

  function monolithBase(c, color, power) {
    shadow(c, 0, 0, 20, 6);
    glow(c, 0, -9, 39, color, power * .46);
    pixels(c, rock, -12, -30, monolith);
    c.translate(-1, -17);
  }

  function stone(c, s, i, state) {
    const fixed = state.fixed[i], near = state.near === i;
    const t = state.time, power = fixed ? 1 : near ? .45 + state.progress * .55 : .22 + .09 * Math.sin(t * 3 + i);
    c.save();
    c.translate(s.x, s.y);
    monolithBase(c, "#0cdac0", power);
    const shape = runes[i];
    for (let k = 1; k < shape.length; k++) {
      if (!shape[k] || !shape[k-1]) continue;
      line(c, fixed ? "#baffff" : "#40e4d7", ...shape[k-1], ...shape[k], 2);
    }
    if (!fixed) {
      line(c, ink, 8, -4, 1, 1, 2);
      line(c, ink, 1, 1, -7, 0, 2);
    }
    if (near && state.rejectedAt !== null && t-state.rejectedAt<.85) {
      glow(c, 1, 1, 27, "#ff3215", 1-(t-state.rejectedAt));
    } else {
      glow(c, 1, 1, 16, "#14fbe4", power);
    }
    if (!fixed && !near && state.phase !== "attack") {
      const y = Math.round(-24 + 1.5 * Math.sin(t * 3 + i));
      glow(c, 1, y, 11, "#ffab28", .42);
      pixels(c, { X: ink, y: gold, w: "#fff3b1", b: "#b86b2e" }, -4, y - 6, `
.....X
....XwX
...XwywX
..XwyXyyX
.XwyX.XyyX
XwyX...XybX
.XyyX.XybX
..XyyXybX
...XyybX
....XbX
.....X`);
    }
    c.restore();
  }

  function icons(book, sun) {
    pixels(book, { X: ink, r:"#7c2933", R:"#e54132", b:"#703935", B:"#a35a35", y:gold,
      w:"#fff1b1", d:"#b68152", l:"#efd096", m:"#e4b574", t:"#5bfff4" }, 1, 1, `
...................XXXXXX
.................XXwyyybyX
..............XXXwwllmyybyX
...........XXXwwwllmmmbybyX
........XXXwwwllmmmmddyXbyX
.....XXXwwwllmmmdddyXXbXbyX
...XXwwwllmmdddyXXXrRRXbbyX
..XyylmmmdyyXXXbbXrRRrXbbyX
..XyyydyXXbbbbbbbXrRRrXbbyX
..XbByyBBBBBBBbbbXrRRrXbbyX
..XbBXyBBBBBBByyyXrRrrXbbyX
..XbBXyBBBBByybbbXrrXrXbbyX
..XbBXyBByyybbbbyXrXbXXBbyX
..XbBXyyybbbbbbbyXXbbbbBbyX
..XbBXyBbbbbbbbywybbbbbBbyX
..XbBXyBbbbbbbbywybbbbbBbyX
..XbBXyBbbbbbbyytyybbbbBbyX
..XbBXyBbbbbyyttttyybbbBbyX
..XbBXyBbbbbbbyytyybbbbBbyX
..XbBXyBbbbbbbbywybbbbyyyyX
..XbBXyBbbbbbbbywybbyywwyX
..XbBXyBbbbbbbbbybyywwyXX
..XbBXyBbbbbbbbbyywwyXX
..XbBXyBbbbbbbyywwyXX
..XybXyBbbbbyywwyXX
...XyXyBbbyywwyXX
....XXyByywwyXX
......XywwyXX
.......XXXX`);
    pixels(sun, { a: "#ef8044", y: gold, w: "#fff1a8", b: "#a95037" }, 0, 1, `
............y
............y
.....y......y......y
......y...........y
.......a...aaa...a
.........ayyywwa
..a.....aywwwwwya.....a
...aa..aywwwwwwwya..aa
.......ywwwwwwwwwy
......aywwwwwwwwwya
......ayyyyyyyyyyya
..yyyyyyyyyyyyyyyyyyyyy
...aaaaaaaaaaaaaaaaaaa
........bbbbbbbb
.....aaaaaaaaaaaaaa
.........aaaaaa
...........bb`);
  }

  return { box, line, glow, shadow, hero, stone, monolithBase, icons, pixels };
})();
