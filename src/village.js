"use strict";

const Village = (() => {
  const residents = [
    {
      name: "Pistores", role: "Piekarz", sprite: "baker", x: 484, y: 565,
      mission: "runes", title: "Ostatni krąg",
      request: "Moje dzieci zostały w chacie pod lasem. Naprawisz znaki przed domem, zanim zapadnie noc? Tylko Ty potrafisz to wykonać!",
      declined: "Obyśmy zdążyli przed nocą…",
      thanks: "Dzieci już śpią. Dzięki tobie są bezpieczne.",
    },
    {
      name: "Mira", role: "Strażniczka", sprite: "guard", x: 1123, y: 565,
      mission: "combat", title: "Kamienny krąg",
      request: "Żarłacz nocy zagnieździł się w ruinach za wsią. Muszę pilnować bramy. Weź moje runiczne ostrze. Zgładzisz demona?",
      declined: "Ostrzegę straże przy bramie.",
      thanks: "Szlak przez ruiny znów jest bezpieczny.",
    },
    {
      name: "Hertma", role: "Lekarka", sprite: "healer", x: 795, y: 287,
      mission: "hospital", title: "Nocny dyżur",
      request: "Przynieśli do szpitala dwóch rannych. Jeden ma złamaną rękę, drugiego ugryzł demon. Pomożesz mi, zanim jad zacznie działać?",
      declined: "Zajmę się nimi. Wróć, jeśli możesz.",
      thanks: "Obaj są już bezpieczni. Dziękuję za pomoc!",
    },
    {
      name: "Elara", role: "Zielarka", sprite: "herbalist", x: 1015, y: 318,
      mission: "herbs", title: "Zielnik Elary",
      request: "W lesie zakwitły trzy zioła, których brakuje w moim zielniku. Zbierzesz je dla mnie? Przyjrzyj się też liściom. Same kwiaty mogą cię zmylić.",
      declined: "Zaczekam tu z koszykiem.",
      thanks: "Dziękuję! Teraz mogę zasuszyć zioła i wkleić je do zielnika.",
    },
  ];

  const gared = {
    name: "Gared", role: "Ostatni strażnik", sprite: "warden", x: 900, y: 423,
    mission: "night", title: "Nieskończona noc",
    request: "Z mojej osady zostały ruiny. Tamtej nocy słońce nie wzeszło. Walczyliśmy godzinami, ale one wciąż wychodziły spod ziemi. Jeśli naprawdę jesteś tak dobry, jak mówią… pokaż mi, jak długo zdołasz przetrwać.",
    declined: "Zostanę przy fontannie. Wróć, gdy będziesz gotów.",
  };

  const width = 1672, height = 941;
  const outdoors = {width:720, height:405};
  const indoors = {width:640, height:360};
  const buildings = [
    {name:"Młyn", x:424, y:235, tile:0, chimney:[465,10],
      host:"Borys", line:"Słyszysz koło? Dziś mielimy aż do świtu."},
    {name:"Lecznica", x:851, y:235, tile:1, chimney:[917,22],
      host:"Ruta", line:"Szukasz Hertmy? Jest przed lecznicą."},
    {name:"Zagroda", x:1275, y:235, tile:2, chimney:[1347,17],
      host:"Jagoda", line:"Dynia już dojrzała. Jutro wiozę ją na targ."},
    {name:"Piekarnia", x:428, y:523, tile:3, chimney:[489,302],
      host:"Jarek", line:"Pistores czeka przed piekarnią."},
    {name:"Strażnica", x:1179, y:530, tile:4, chimney:[1215,305],
      host:"Dobrawa", line:"Mira trzyma wartę przed strażnicą."},
    {name:"Kuźnia", x:1395, y:521, tile:5, chimney:[1536,310],
      host:"Wit", line:"Ostrze Miry? Sam wykułem na nim każdą runę."},
    {name:"Gospoda", x:486, y:850, tile:6, chimney:[326,599],
      host:"Kalina", line:"Siadaj przy ogniu. Zaraz podam zalewajkę."},
    {name:"Stajnia", x:1039, y:846, tile:7, chimney:[1099,615],
      host:"Radek", line:"Konie są na pastwisku. Wrócą przed nocą."},
  ];
  const exit = {x:320,y:313};
  const fountain = {x:820,y:351};
  const lamps = [
    [644,551,1],[996,551,-1],[698,372,1],[942,372,-1],
    [325,287,1],[537,286,-1],[752,275,1],[964,278,-1],
    [1178,288,1],[1480,293,-1],[310,567,1],[533,574,-1],
    [1085,568,1],[1270,574,-1],[1572,576,-1],
    [384,879,1],[602,878,-1],[951,877,1],[1106,876,-1],
  ].map(([x,y,dir])=>({x,y,dir}));

  // Clear areas on the painted map, in world pixels at the character's feet.
  const streets = [
    [584,279,1050,609], [338,275,1555,309], [51,552,1607,599],
    [232,878,790,899], [775,864,899,900], [880,877,1492,899],
    [805,603,858,873], [612,158,652,278], [1066,137,1103,278],
    [1296,364,1312,553], [271,400,286,544],
  ];
  // Narrow, curved lanes between buildings. Each segment has a half-width.
  const lanes = [
    [335,292,225,344,23],[225,344,81,351,17],[81,351,17,416,16],
    [17,416,17,520,14],[17,520,62,576,16],[282,345,278,410,12],
    [282,345,335,291,14],[280,521,287,562,12],[198,342,274,277,11],
    [264,278,244,240,10],[248,243,187,243,8],
    [628,179,650,126,21],[650,126,704,100,16],
    [1086,165,1090,113,21],[1090,113,1160,71,16],
    [1540,292,1594,312,20],[1594,312,1639,380,19],
    [1639,380,1634,526,14],[1634,526,1584,581,17],
    [1304,385,1300,306,13],[1567,589,1493,652,20],
    [1493,652,1565,747,17],[1565,747,1563,827,14],[1563,827,1485,887,15],
    [141,578,184,652,20],[184,652,115,742,18],
    [115,742,116,808,16],[116,808,176,862,16],[176,862,249,887,14],
    [735,603,829,680,27],[931,603,834,683,27],
    [620,277,615,236,26],[1085,274,1085,221,31],
    [1207,883,1207,845,21],[1255,883,1255,845,21],[1296,883,1296,845,21],
  ];

  function onStreet(x,y) {
    if (streets.some(([l,t,r,b])=>x>=l && x<=r && y>=t && y<=b)) return true;
    if (buildings.some(b=>Math.abs(x-b.x)<=22 && y>=b.y-7 && y<=b.y+49)) return true;
    return lanes.some(([ax,ay,bx,by,r])=>{
      const dx=bx-ax, dy=by-ay;
      const u=Math.max(0,Math.min(1,((x-ax)*dx+(y-ay)*dy)/(dx*dx+dy*dy)));
      return (x-ax-u*dx)**2+(y-ay-u*dy)**2 <= r*r;
    });
  }

  function canWalk(x,y,room) {
    if (room) return x>=112 && x<=527 && y>=185 && (y<=306 || (Math.abs(x-exit.x)<=23 && y<=327));
    if (x<15 || x>width-15) return false;
    if (((x-fountain.x)/65)**2+((y-fountain.y)/33)**2<1) return false;
    if (lamps.some(l=>((x-l.x)/13)**2+((y-l.y)/8)**2<1)) return false;
    return onStreet(x,y);
  }

  function walker(sprite,speed,route,details={}) {
    const [x,y] = route[0];
    return {sprite,speed,route,x,y,walk:0,left:false,wait:0,next:1,...details};
  }

  function local(name,coat,line,route) {
    return walker("villager",29,route,{name,coat,line});
  }

  function create() {
    const people = [
      ...residents.map(n=>walker(n.sprite,16,[[n.x,n.y],[n.x+8,n.y],[n.x-8,n.y]],n)),
      local("Malina",0,"W młynie przy wodospadzie mielą już żyto.",[[379,294],[345,304],[264,324]]),
      local("Bruno",1,"W gospodzie na południu czeka gorąca zupa.",[[1415,576],[1540,576],[1540,599]]),
      local("Iwo",2,"Najlepsze jabłka kupisz pod pasiastym dachem.",[[169,578],[263,578],[88,578]]),
      local("Pola",3,"Elara czeka na północny wschód od fontanny.",[[1340,302],[1250,302],[1077,302]]),
      local("Tola",0,"Ktoś znowu otworzył boksy w stajni!",[[1080,892],[825,892],[825,725]]),
    ];
    const state = {
      player: {x:820,y:464,walk:0,facing:"down"}, people,
      camera: {x:0,y:0}, room:null, door:null,
      phase: "play", time: 0, paused: false, near: null,
      reply: "", replyUntil: 0, completed: new Set(),
    };
    focus(state);
    return state;
  }

  function patrol(actor,p,dt) {
    if (actor.wait>0 || Math.hypot(actor.x-p.x,actor.y-p.y)<57) {
      actor.wait=Math.max(0,actor.wait-dt);
      actor.walk=0;
      return;
    }
    const [x,y]=actor.route[actor.next];
    const dx=x-actor.x, dy=y-actor.y;
    const dist=Math.hypot(dx,dy);
    if (dist<=actor.speed*dt) {
      actor.x=x;
      actor.y=y;
      actor.wait=actor.mission ? 2 : 1.3;
      actor.walk=0;
      if (actor.next===actor.route.length-1) actor.reverse=true;
      if (actor.next===0) actor.reverse=false;
      actor.next+=actor.reverse ? -1 : 1;
    } else {
      actor.x+=dx*actor.speed*dt/dist;
      actor.y+=dy*actor.speed*dt/dist;
      actor.walk+=dt;
      if (dx) actor.left=dx<0;
    }
  }

  function focus(state) {
    const {player:p,camera,room} = state;
    camera.x = room ? 0 : Math.max(0,Math.min(width-outdoors.width,Math.round(p.x)-outdoors.width/2));
    camera.y = room ? 0 : Math.max(0,Math.min(height-outdoors.height,Math.round(p.y)-outdoors.height*.6));
    state.door = room ? (Math.abs(p.x-exit.x)<=38 && p.y>=281 ? exit : null)
      : buildings.find(b=>Math.abs(p.x-b.x)<=32 && p.y>=b.y-8 && p.y<=b.y+36) || null;
    let candidate = null, range = 54;
    for (const npc of room?.people || state.people) {
      if (state.door) break;
      const distance = Math.hypot(npc.x-p.x,(npc.y-p.y)*1.15);
      if (distance<=range) {
        candidate = npc;
        range = distance;
      }
    }
    if (state.near!==candidate || state.time>=state.replyUntil) state.reply="";
    state.near=candidate;
  }

  function useDoor(state) {
    if (state.paused || state.phase!=="play" || !state.door) return false;
    const {room,door}=state;
    if (room) {
      state.room=null;
      state.player={x:room.x,y:room.y+19,walk:0,facing:"down"};
    } else {
      const host=local(door.host,door.tile%4,door.line,[[210,204],[428,204]]);
      state.room={...door,people:[host]};
      state.player={x:exit.x,y:264,walk:0,facing:"up"};
    }
    focus(state);
    return true;
  }

  function step(state,{dx=0,dy=0},dt) {
    if (state.paused || state.phase === "talk") return;
    state.time += dt;
    const p = state.player;
    const people=state.room?.people || state.people;
    for (const actor of people) patrol(actor,p,dt);
    const {x,y} = p;
    if (dx || dy) {
      const speed = 96*dt/Math.hypot(dx,dy);
      const free = (x,y)=>canWalk(x,y,state.room) &&
        people.every(n=>((x-n.x)/(n.mission ? 23 : 15))**2+((y-n.y)/(n.mission ? 15 : 8))**2>=1);
      p.facing = dx ? (dx>0 ? "right" : "left") : (dy>0 ? "down" : "up");
      if (free(x+dx*speed,y)) p.x += dx*speed;
      if (free(p.x,y+dy*speed)) p.y += dy*speed;
    }
    p.walk = x===p.x && y===p.y ? 0 : p.walk+dt;
    focus(state);
  }

  function talk(state) {
    if (state.paused || !state.near || state.phase !== "play") return;
    if (state.near.line) {
      state.reply=state.near.line;
      state.replyUntil=state.time+3;
      return;
    }
    state.phase = "talk";
    state.reply = "";
    state.player.walk = 0;
    state.player.facing = state.player.x < state.near.x ? "right" : "left";
    return state.near;
  }

  function answer(state,accept) {
    if (state.phase !== "talk") return;
    state.phase = "play";
    if (accept) return state.near.mission;
    state.reply = state.completed.has(state.near.mission) ? "" : state.near.declined;
    state.replyUntil = state.time+2;
  }

  function complete(state,mission) {
    if (state.near?.mission === mission) {
      state.reply = state.near.thanks || "";
      state.replyUntil = state.time+3;
    }
    if (state.completed.has(mission) || !residents.some(n=>n.mission===mission)) return;
    state.completed.add(mission);
    if (state.completed.size===residents.length) {
      const {x,y}=gared;
      state.people.push(walker(gared.sprite,16,[[x,y],[x+17,y],[x-8,y]],gared));
    }
  }

  return { create, residents, buildings, lamps, fountain, width, height, outdoors, indoors, canWalk, step, useDoor, talk, answer, complete };
})();

if (typeof module !== "undefined") module.exports = Village;
