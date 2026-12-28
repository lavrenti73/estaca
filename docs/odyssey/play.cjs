// whole games by taps: node play.cjs screen games
const { chromium } = require("playwright"); const SC={ipad:[1180,820],phone:[390,844],tall:[820,1180],side:[844,390]};
const [n,games]=process.argv.slice(2);
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:SC[n][0],height:SC[n][1]},hasTouch:true});p.on("pageerror",e=>console.log("ERR",n,e.message));p.on("console",m=>m.type()=="error"&&console.log("CON",m.text()));
await p.goto("file:///tmp/ody/w/mock.html");await p.evaluate(()=>{demo.remove();SCENE.lasts=1;SHORT_SCENE.lasts=1;HOMECOMING.waits=300});
await p.locator("#odyssey").click();await p.locator("#goAshore").click();
const res=[];const said=new Set();
for(let i=0;i<+games;i++){let taps=0;
 for(let t=0;t<120;t++){
  const s=await p.evaluate(()=>{const g=page.game;const o={over:g.over,hand:!!g.hand,pile:!byId("pile").disabled,ship:!byId("ship").disabled,adv:byId("advice").hidden?null:byId("advice").textContent,m:g.hand?demoMove(g):null,saved:g.princessesSaved,left:g.kindsToCome.length};
    const a=byId("advice").getBoundingClientRect(),q=byId("goal").getBoundingClientRect();o.out=q.left<0||q.right>innerWidth||a.left<0||a.right>innerWidth;return o});
  if(s.adv)said.add(s.adv);if(s.out)console.log("OUTSIDE");
  if(s.over){res.push(s.saved+":"+s.left+" taps "+taps);break}
  taps++;
  if(!s.hand){await p.locator(s.pile?"#pile":"#ship").click({timeout:5000});}
  else if(!s.m){await p.locator("#ship").click({timeout:5000});}
  else if(s.m.stows||s.m.swaps){await p.locator("#ship").click({timeout:5000});}
  else{for(let k=0;k<s.m.turns;k++){await p.locator("#hand").click({timeout:5000});taps++}
   for(let k=0;k<2;k++){const sel=`#map .square[data-row="${s.m.row}"][data-column="${s.m.column}"]`;
    const seen=await p.evaluate(sel=>{const e=document.querySelector(sel).getBoundingClientRect();const x=e.left+e.width/2,y=e.top+e.height/2;return document.elementFromPoint(x,y)?.closest(".square")?[x,y]:null},sel);
    if(seen)await p.mouse.click(...seen);else{const why=()=>p.evaluate(sel=>{const e=document.querySelector(sel).getBoundingClientRect();const x=e.left+e.width/2,y=e.top+e.height/2;const o=document.elementFromPoint(x,y);return o?(o.id||o.closest("[id]")?.id)+"":"off screen "+[x|0,y|0]},sel);
      const w1=await why();await p.locator("#all").click();await p.waitForTimeout(250);const w2=await p.evaluate(sel=>{const e=document.querySelector(sel).getBoundingClientRect();const x=e.left+e.width/2,y=e.top+e.height/2;const o=document.elementFromPoint(x,y);return o?.closest(".square")?[x,y]:(o?.closest("[id]")?.id??"off")},sel);
      const isAll=await p.evaluate(()=>byId("all").classList.contains("needed"));console.log(n,"hidden:",w1,"-> after All:",Array.isArray(w2)?"free":w2);
      if(Array.isArray(w2))await p.mouse.click(...w2);else await p.evaluate(m=>page.game.choose(m.row,m.column)||page.draw(),s.m);}
    await p.waitForTimeout(80);}
   await p.waitForTimeout(500);}
  if(i===0&&taps===9)await p.screenshot({path:`p-${n}.png`});
 }
 await p.waitForSelector("#home[open]",{timeout:15000});await p.waitForTimeout(400);if(i===0)await p.screenshot({path:`h-${n}.png`});await p.locator("#sailAgain").click();await p.waitForTimeout(300);
 if(await p.evaluate(()=>page.game.laid!==0||page.game.pile.left!==24||document.querySelector("dialog[open]")))console.log("not a fresh game");
}
console.log(n,res.join(" | "));console.log([...said].join("\n"));await b.close()})();
