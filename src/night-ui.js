"use strict";

const NightUI = (() => {
  const $ = selector=>document.querySelector(selector);
  const rarity=["Zwykły","Rzadki","Epicki","Legendarny"];
  const colors=["#e6e9ff","#70cbff","#da99ff","#ffcf61"];
  const icons={
    edge:"........aa/.......awa/......awa/.....awa/....awa/a..awa/.aawa/..aa/.a..a/a....a",
    boots:"...aaaa/...aaaa/...aaaa/...aaaa/...aaaa/..aaaaa/.aaaaaa/aaaaaaa/wwwww.w",
    hands:"....a.a/..a.a.a.a/..a.a.a.a/..a.a.a.a/a.aaaaaaa/aaaaaaaaa/.aaaaaaa/..aaaaa/..wwwww",
    heart:".aaa..aaa/awaaaaaawa/aaaaaaaaaa/aaaaaaaaaa/.aaaaaaaa/..aaaaaa/...aaaa/....aa",
    skin:"....aa/..aawwaa/aaaawwaaaa/aaaawwaaaa/aaaawwaaaa/.aaawwaaa/.aaawwaaa/..aawwaa/...awwa/....aa",
    vampire:"....aa/...aaaa/..aaaaaa/..aaaaaa/.aaaaaaaa/.aaaaaawa/.aaaaaawa/..aaaawa/...aaaa",
    roll:"a....a/aa...aa/.aa...aa/..aa...aa/...aa...aa/..aa...aa/.aa...aa/aa...aa/a....a",
    flame:".....a/.....aa/....aaa/..a.aaaa/..aaaaaa/.aaaawaaa/.aaawwwaa/.aaawwwaa/..aawwaa/...aaaa",
    frost:"....aa/.a..aa..a/..a.aa.a/...aaaa/aaaawwaaaa/aaaawwaaaa/...aaaa/..a.aa.a/.a..aa..a/....aa",
    blast:"a...a....a/.a..a...a/..a...aa/...aaaa/..aawwaa/aaawwwwaaa/...awwa/..aaaaaa/.a..a...a/a...a....a",
    bolt:".....aaaa/....aaaa/...aaaa/..aaaa/.aaaaaaaa/....aaaa/...aaaa/..aaa/.aa/a",
    wrath:"....aa/.a..aa..a/..aaaaaa/..aawwaa/aaawwwwaaa/aaawwwwaaa/..aawwaa/..aaaaaa/.a..aa..a/....aa",
    revive:"....aa/..aaaaaa/.aa....aa/.a..ww..a/aa.wwww.aa/aa.wwww.aa/.a..ww..a/.aa....aa/..aaaaaa/....aa",
    ghost:"...aaaa/..aaaaaa/.aaaaaaaa/.aa.aa.aa/.aa.aa.aa/.aaaaaaaa/aaaaaaaaaa/aaaaaaaaaa/aa.aaaa.aa/a...aa...a",
  };
  function clock(t) {
    return Math.floor(t/60)+":"+String(Math.floor(t%60)).padStart(2,"0");
  }
  function text(selector,value) {
    const node=$(selector);
    if (node.textContent!==value) node.textContent=value;
  }
  function hud(s) {
    const rest=s.phase==="rest";
    if (rest) {
      text("#objective","Następna fala za");
      text("#score",Math.ceil(s.left)+" s");
    } else if (s.phase==="cleared" || s.phase==="choice") {
      text("#objective","Fala "+s.wave+" ukończona");
      text("#score","");
    } else {
      const [boss,second]=s.enemies.filter(e=>e.boss);
      const label=second ? "Bossowie" : boss ? (boss.elite ? "Elita • " : "")+Night.species[boss.type].name : "Demony";
      text("#objective","Fala "+s.wave+" • "+label);
      text("#score",boss && !second ? Math.ceil(boss.hp)+"/"+boss.maxHp : String(s.enemies.length));
    }
    text("#charges",s.levels.roll ? String(s.player.charges)+"/2" : "");
    text("#nightClock",clock(s.time)+"  •  "+Night.score(s)+" pkt"+
      (rest ? "\nEnter • Zacznij falę" : s.event ? "\n"+Night.events[s.event] : ""));
    const hint=$("#nightHint");
    hint.hidden=!s.near;
    if (s.near) {
      const r=s.near;
      text("#nightHint","E • "+r.name+(s.progress ? " "+Math.floor(s.progress*100)+"%" : " • Przytrzymaj"));
      hint.style.left=r.x/6.4+"%";
      hint.style.top=(Math.min(r.y,s.player.y)-43)/3.6+"%";
      hint.style.color=r.color;
    }
  }

  function offer(s,select) {
    text("#cleared","✦ FALA "+s.wave+" UKOŃCZONA ✦");
    const cards=$("#cards");
    cards.replaceChildren();
    s.options.forEach((id,i)=>{
      const [name,tier,description]=Night.gifts[id];
      const card=document.createElement("button");
      card.className="gift frame";
      card.style.setProperty("--tint",colors[tier]);
      card.innerHTML='<canvas width="16" height="16" aria-hidden="true"></canvas><strong></strong><span></span><small></small><kbd></kbd>';
      const ctx=card.querySelector("canvas").getContext("2d");
      Art.pixels(ctx,{a:colors[tier],w:"#ffffff"},3,3,icons[id].replaceAll("/","\n"));
      card.querySelector("strong").textContent=name;
      card.querySelector("span").textContent=description;
      card.querySelector("small").textContent=rarity[tier].toUpperCase()+" • POZ. "+((s.levels[id] || 0)+1);
      card.querySelector("kbd").textContent=i+1;
      card.onclick=()=>select(i);
      cards.appendChild(card);
    });
    $("#gifts").hidden=false;
    $("#hud").inert=true;
    cards.firstChild.focus();
  }

  function summary(s) {
    const report=$("#report");
    report.replaceChildren();
    report.hidden=false;
    const {score,previous,saved}=Night.record(s);
    const row=(name,value,style="")=>{
      const div=document.createElement("div");
      div.className=style;
      div.textContent=name;
      if (value!==undefined) {
        const points=document.createElement("b");
        points.textContent=value.toLocaleString("pl-PL");
        div.append(points);
      }
      report.append(div);
    };
    if (!saved) row("Zapis rekordu niedostępny",undefined,"best");
    else if (score>previous) row("★ NOWY REKORD ★",undefined,"best");
    row("Czas przetrwania",clock(s.time));
    row("Zabite demony",s.stats.kills);
    row("Pokonani bossowie",s.stats.bosses);
    row("Zadane obrażenia",Math.round(s.stats.damage));
    row("Aktywowane znaki",s.stats.signs);
    row("WYNIK",score,"total");
    if (saved) row("Poprzedni rekord",previous);
  }

  return {hud,offer,summary};
})();
