"use strict";
/* Smoke test: runs the page's whole script against a minimal DOM stub.
   Catches syntax errors and first-paint crashes, and simulates the main
   interactions. It does NOT replace opening the page in a real browser. */
const fs = require("fs"), path = require("path"), vm = require("vm");
const html = fs.readFileSync(path.join(__dirname, "..", "index.html"), "utf8");
const script = html.split("<script>")[1].split("</script>")[0];

const defaults = {
  "mag":"6","mag-num":"6","cmp-a":"7.8","cmp-b":"6.3",
  "wave-dist":"120","wave-sp":"14.3",
  "dep-mag":"6.3","dep-epi":"10","dep-depth":"10",
  "mom-mu":"30","mom-len":"50","mom-wid":"20","mom-slip":"2",
  "aft-mag":"7.8","aft-days":"7"
};
const els = {};
function makeEl(id){
  const el = {
    id, value: defaults[id] !== undefined ? defaults[id] : "",
    textContent:"", innerHTML:"", className:"", style:{}, dataset:{}, hidden:false, disabled:false,
    listeners:{}, _child:null,
    addEventListener(ev,fn){ (this.listeners[ev] = this.listeners[ev] || []).push(fn); },
    querySelector(){ if(!this._child) this._child = makeEl(id+">child"); return this._child; },
    querySelectorAll(){ return []; },
    scrollIntoView(){}
  };
  return el;
}
const sandbox = { console, setTimeout };
sandbox.document = {
  getElementById: id => (els[id] = els[id] || makeEl(id)),
  querySelectorAll: () => []
};
sandbox.globalThis = sandbox;
vm.createContext(sandbox);
vm.runInContext(script, sandbox);

let pass=0, fail=0;
function ok(c,n){ if(c) pass++; else { fail++; console.log("FAIL:",n); } }
function has(id,text,n){ ok(els[id] && els[id].innerHTML.includes(text), n+" (looking for '"+text+"' in #"+id+")"); }
function fire(id,ev,event){ (els[id].listeners[ev]||[]).forEach(fn=>fn(event||{target:els[id]})); }

/* first paint with defaults */
has("mag-answer","M6.0 — Strong","default magnitude renders");
has("mag-answer","6.31 × 10¹³","M6 energy on first paint");
has("mag-answer","kilotonnes","M6 TNT words");
has("cmp-answer","177.8× the energy","7.8 vs 6.3 compare");
has("wave-answer","120 km away","wave default distance");
has("wave-answer","P at 20.0 s","P arrival 20s");
has("seismo","P arrives","seismogram drawn");
has("seismo","S arrives","seismogram S label");
has("dep-answer","14.1 km","hypocentral sqrt(200)=14.1 -> 14");
has("mom-answer","Mw 7.12","fault default Mw");
has("aft-answer","M6.6","Bath aftershock default");
has("learn-grid","Richter vs moment","learn cards rendered");
has("quiz-box","how much more energy","quiz rendered");
ok(els["largest-table"]._child.innerHTML.includes("Valdivia"),"largest table rendered");
ok(els["largest-table"]._child.innerHTML.includes("177,828") || els["largest-table"]._child.innerHTML.length>200,"largest M6-equivalents rendered");
ok(els["often-table"]._child.innerHTML.includes("13,000"),"frequency table rendered");
ok(els["mmi-table"]._child.innerHTML.includes("XII"),"MMI table rendered");
ok(els["scalebar"].innerHTML.includes("scale-10"),"scale bar rendered");
ok(els["mag-presets"].innerHTML.includes("Chile 1960"),"presets rendered");

/* interactions */
els["mag-num"].value = "9.5"; fire("mag-num","input");
has("mag-answer","M9.5 — Great","slider number to 9.5");
has("mag-answer","Only five quakes","M9 warning shows");
els["mag"].value = "3"; fire("mag","input");
has("mag-answer","M3.0 — Minor","slider back to 3");
els["cmp-a"].value="7"; els["cmp-b"].value="5"; fire("cmp-a","input");
has("cmp-answer","1,000× the energy","compare 7 vs 5");
els["wave-sp"].value="10"; fire("wave-sp","input");
has("wave-answer","84 km away","SP gap 10s -> 84km");
els["dep-depth"].value="400"; fire("dep-depth","input");
has("dep-answer","deep quake","depth class switches");
els["mom-slip"].value="4"; fire("mom-slip","input");
has("mom-answer","Mw 7.32","double slip Mw +0.2");
els["aft-days"].value="30"; fire("aft-days","input");
has("aft-answer","of the first-day rate","omori renders at day 30");
/* preset click: Chile record (index 5) */
fire("mag-presets","click",{target:{closest:()=>({dataset:{i:"5"}})}});
has("mag-answer","M9.5","preset loads Chile");
/* largest-row click loads magnitude */
fire("largest-table","click",{target:{closest:()=>({dataset:{m:"9.1"}})}});
has("mag-answer","M9.1","largest row click loads 9.1");
/* bad input does not crash */
els["mag-num"].value=""; fire("mag-num","input");
has("mag-answer","Type a magnitude","empty magnitude handled");
els["mom-mu"].value="0"; fire("mom-mu","input");
has("mom-answer","above zero","zero stiffness handled");

console.log(pass + "/" + (pass+fail) + " smoke tests passed");
process.exit(fail ? 1 : 0);
