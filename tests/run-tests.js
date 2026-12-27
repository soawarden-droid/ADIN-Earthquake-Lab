"use strict";
/* Extracts the pure CORE from index.html and tests it against textbook values. */
const fs = require("fs"), path = require("path");
const html = fs.readFileSync(path.join(__dirname, "..", "index.html"), "utf8");
const core = html.split("// CORE-START")[1].split("// CORE-END")[0];
const C = {};
new Function(core + `
  this.energyJoules=energyJoules; this.magnitudeFromEnergy=magnitudeFromEnergy;
  this.tntTonnes=tntTonnes; this.seismicMoment=seismicMoment;
  this.magnitudeFromMoment=magnitudeFromMoment; this.momentFromFault=momentFromFault;
  this.amplitudeRatio=amplitudeRatio; this.energyRatio=energyRatio;
  this.equivalentCount=equivalentCount; this.magnitudeClass=magnitudeClass;
  this.depthClass=depthClass; this.hypocentralDistance=hypocentralDistance;
  this.waveTimes=waveTimes; this.distanceFromSP=distanceFromSP;
  this.spreadingRelative=spreadingRelative; this.richterLocalAt100km=richterLocalAt100km;
  this.amplitudeMmAt100km=amplitudeMmAt100km; this.LARGEST=LARGEST;
  this.FREQUENCY=FREQUENCY; this.MMI=MMI; this.bathLargestAftershock=bathLargestAftershock;
  this.omoriRelativeRate=omoriRelativeRate; this.fmtSci=fmtSci; this.fmtBig=fmtBig;
  this.tntWords=tntWords; this.makeQuiz=makeQuiz;
`).call(C);

let pass = 0, fail = 0;
function ok(cond, name){ if(cond){pass++;} else {fail++; console.log("FAIL:", name);} }
function near(a,b,tol,name){ ok(Math.abs(a-b) <= tol, name + " got " + a + " want " + b); }
function rel(a,b,r,name){ ok(Math.abs(a-b) <= Math.abs(b)*r, name + " got " + a + " want " + b); }

/* textbook energy anchors: log10 E = 1.5M + 4.8 */
rel(C.energyJoules(5), 2.0e12, 0.01, "M5 energy 2e12 J");
rel(C.energyJoules(6), 6.31e13, 0.01, "M6 energy 6.31e13 J");
rel(C.energyJoules(7), 2.0e15, 0.01, "M7 energy 2e15 J");
rel(C.energyJoules(9), 2.0e18, 0.01, "M9 energy 2e18 J");
rel(C.energyJoules(0), 63096, 0.01, "M0 energy 6.3e4 J");
for(let m=-1;m<=10;m+=0.5) near(C.magnitudeFromEnergy(C.energyJoules(m)), m, 1e-9, "energy roundtrip M"+m);
/* TNT: 1 tonne = 4.184e9 J */
rel(C.tntTonnes(6), 15080, 0.01, "M6 ~15,080 t TNT");
rel(C.tntTonnes(5), 477, 0.02, "M5 ~477 t TNT");
rel(C.tntTonnes(9), 4.77e8, 0.02, "M9 ~477 Mt TNT");
/* ratios */
near(C.amplitudeRatio(7,6), 10, 1e-9, "amplitude x10 per step");
near(C.energyRatio(7,6), 31.622776, 1e-5, "energy x31.62 per step");
near(C.energyRatio(7,5), 1000, 1e-6, "M7 = 1000x M5 energy");
near(C.energyRatio(6,6), 1, 1e-12, "same magnitude ratio 1");
rel(C.equivalentCount(9.5,6), Math.pow(10,5.25), 1e-9, "Chile 9.5 = 10^5.25 M6s");
rel(C.energyRatio(7.8,6.3), 177.8, 0.01, "7.8 vs 6.3 ~178x energy (page claim ~180)");
for(let a=3;a<=9;a++) for(let b=3;b<=9;b++)
  near(C.energyRatio(a,b)*C.energyRatio(b,a), 1, 1e-9, "ratio inverse "+a+"/"+b);
/* moment */
rel(C.seismicMoment(6), 1.26e18, 0.01, "M6 moment 1.26e18");
for(let m=0;m<=10;m+=0.7) near(C.magnitudeFromMoment(C.seismicMoment(m)), m, 1e-9, "moment roundtrip "+m);
near(C.magnitudeFromMoment(1e18), 5.9333, 0.001, "1e18 N·m = Mw5.93");
/* fault: 30GPa x 50x20km x 2m = 3e10*1e9*2=6e19 -> Mw 7.12 */
rel(C.momentFromFault(30,50,20,2), 6e19, 1e-9, "fault moment");
near(C.magnitudeFromMoment(C.momentFromFault(30,50,20,2)), 7.12, 0.01, "fault Mw ~7.12");
near(C.magnitudeFromMoment(C.momentFromFault(30,50,20,4)) -
     C.magnitudeFromMoment(C.momentFromFault(30,50,20,2)), 0.2007, 0.001, "double slip +0.2 Mw (page claim)");
/* classes + depth */
ok(C.magnitudeClass(1.5).name==="Micro","class micro");
ok(C.magnitudeClass(3.9).name==="Minor","class minor");
ok(C.magnitudeClass(4.5).name==="Light","class light");
ok(C.magnitudeClass(5.5).name==="Moderate","class moderate");
ok(C.magnitudeClass(6.3).name==="Strong","class strong");
ok(C.magnitudeClass(7.8).name==="Major","class major");
ok(C.magnitudeClass(9.5).name==="Great","class great");
ok(C.depthClass(10).name==="Shallow","depth shallow");
ok(C.depthClass(69.9).name==="Shallow","depth 69.9 shallow");
ok(C.depthClass(70).name==="Intermediate","depth 70 intermediate");
ok(C.depthClass(300).name==="Intermediate","depth 300 intermediate");
ok(C.depthClass(301).name==="Deep","depth deep");
near(C.hypocentralDistance(30,40), 50, 1e-9, "3-4-5 hypocentral");
near(C.hypocentralDistance(0,400), 400, 1e-9, "overhead deep = depth");
/* waves */
let t = C.waveTimes(120); near(t.p,20,1e-9,"P 120km=20s"); near(t.s,120/3.5,1e-9,"S 120km");
near(t.gap, 120/3.5-20, 1e-9, "gap 120km ~14.3s");
near(C.distanceFromSP(t.gap), 120, 1e-9, "SP inverse 120");
near(C.distanceFromSP(10), 84, 0.01, "10s gap = 84km (~8km/s rule)");
for(const d of [0,10,50,240,1000]) near(C.distanceFromSP(C.waveTimes(d).gap), d, 1e-6, "wave roundtrip "+d);
near(C.waveTimes(240).gap, 28.57, 0.01, "240km gap ~28.6s (quiz)");
/* spreading */
near(C.spreadingRelative(10),1,1e-12,"spreading at 10km =1");
near(C.spreadingRelative(100),0.01,1e-12,"spreading 100km = 1/100");
near(C.spreadingRelative(400),0.000625,1e-12,"spreading 400km");
ok(C.spreadingRelative(5)===4,"spreading 5km =4x");
/* Richter reference */
near(C.richterLocalAt100km(1),3,1e-12,"1mm at 100km = M3 by definition");
near(C.amplitudeMmAt100km(3),1,1e-12,"M3 = 1mm");
near(C.amplitudeMmAt100km(6),1000,1e-9,"M6 = 1000mm at 100km reference");
for(let m=0;m<=9;m++) near(C.richterLocalAt100km(C.amplitudeMmAt100km(m)),m,1e-9,"richter roundtrip "+m);
/* largest table integrity */
ok(C.LARGEST.length===10,"10 largest");
ok(C.LARGEST[0].m===9.5 && /Chile/.test(C.LARGEST[0].where),"Chile 9.5 first");
for(let i=1;i<C.LARGEST.length;i++) ok(C.LARGEST[i].m<=C.LARGEST[i-1].m,"largest sorted "+i);
ok(C.LARGEST.filter(q=>q.m>=9).length===5,"five M9+ in record (page claim)");
ok(C.LARGEST.some(q=>q.m===8.8 && /2025/.test(q.when)),"2025 Kamchatka present");
/* frequency */
ok(C.FREQUENCY[0].perYear===1 && C.FREQUENCY[1].perYear===15,"USGS 1 great, 15 major");
for(let i=1;i<C.FREQUENCY.length;i++) ok(C.FREQUENCY[i].perYear>C.FREQUENCY[i-1].perYear,"frequency grows "+i);
/* MMI */
ok(C.MMI.length===12,"12 MMI levels");
ok(C.MMI[0][0]==="I" && C.MMI[11][0]==="XII","MMI I..XII");
/* aftershocks */
near(C.bathLargestAftershock(7.8),6.6,1e-9,"Bath 7.8->6.6");
near(C.omoriRelativeRate(1),1,1e-12,"Omori day1 =1");
ok(C.omoriRelativeRate(7)<C.omoriRelativeRate(2),"Omori falls");
near(C.omoriRelativeRate(7),1.1/7.1,1e-9,"Omori day7 ~15.5%");
ok(C.omoriRelativeRate(30)<0.05,"Omori day30 under 5%");
/* formatting */
ok(C.fmtSci(6.31e13)==="6.31 × 10¹³","fmtSci superscript");
ok(C.fmtBig(15080)==="15,080","fmtBig thousands");
ok(/kilotonnes/.test(C.tntWords(6)),"M6 TNT words kilotonnes");
ok(/megatonnes/.test(C.tntWords(9)),"M9 TNT words megatonnes");
ok(/kg of TNT/.test(C.tntWords(3)),"M3 TNT words kg");
/* quiz integrity: right index valid, recomputed anchors */
const quiz = C.makeQuiz();
ok(quiz.length===8,"8 quiz questions");
quiz.forEach((q,i)=>{ ok(q.right>=0&&q.right<q.opts.length,"quiz "+i+" right in range");
  ok(q.opts.length===3 && new Set(q.opts).size===3,"quiz "+i+" 3 distinct opts");
  ok(q.why.length>20,"quiz "+i+" explanation"); });
ok(/32 times/.test(quiz[0].opts[quiz[0].right]),"quiz energy answer");
ok(/1,000/.test(quiz[2].opts[quiz[2].right]),"quiz 1000 M5s answer");
ok(/240 km/.test(quiz[3].opts[quiz[3].right]),"quiz distance answer");
ok(/M9\.5/.test(quiz[5].opts[quiz[5].right]),"quiz record answer");
ok(/M6\.6/.test(quiz[7].opts[quiz[7].right]),"quiz Bath answer");

console.log(pass + "/" + (pass+fail) + " tests passed");
process.exit(fail ? 1 : 0);
