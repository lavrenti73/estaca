const { chromium } = require("playwright");
const SC={ipad:[1180,820],phone:[390,844],tall:[820,1180],side:[844,390]};
const kinds=(process.argv[2]||"who,shore,start,ship,out,circe,win,lose").split(",");const screens=(process.argv[3]||"ipad,phone,side,tall").split(",");
(async()=>{const b=await chromium.launch();await Promise.all(screens.map(async n=>{for(const k of kinds){const p=await b.newPage({viewport:{width:SC[n][0],height:SC[n][1]},hasTouch:true});p.on("pageerror",e=>console.log("ERR",n,k,e.message));p.on("console",m=>m.type()=="error"&&console.log("CON",n,k,m.text()));
await p.goto("file:///tmp/ody/w/mock.html");await p.waitForTimeout(300);
const c=q=>p.locator(q).click({timeout:4000}).catch(e=>console.log("FAIL",n,k,q,e.message.split("\n")[0]));
if(k!=="who"){await c("#odyssey");if(k!=="shore")await c("#goAshore");}
if(["ship","out","circe","win","lose"].includes(k)){await p.evaluate(k=>demoTo(k),k);}
await p.waitForTimeout({win:9500,lose:3800,out:3500,circe:7000}[k]||900);await p.screenshot({path:`s-${n}-${k}.png`});await p.close()}}));await b.close()})();
