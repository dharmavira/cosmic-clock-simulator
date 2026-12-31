'use strict';
const assert=require('node:assert/strict'),K=require('../kala-transmission'),M=K.model;
const {readFileSync}=require('fs'),path=require('path'),crypto=require('crypto');
const wrap=x=>Math.atan2(Math.sin(x),Math.cos(x)),tau=2*Math.PI;
assert.deepEqual([M.system.rows,M.system.unknowns,M.system.rank],[36,35,34]);
console.log('Rows, shafts, rank:',M.system.rows,M.system.unknowns,M.system.rank);
let total=0,station=0,arc=0,repeated=0;
for(const [i,p] of M.planets.entries()){
 const e=K.events(p),d=p.days.num(),h=e.duration/2;
 const read=t=>K.state(t).planets[i];
 for(const x of [-h,h]){
   station=Math.max(station,Math.abs(read(x).speed));
   assert(read(x-.001).speed*read(x+.001).speed<0);
 }
 assert(read(0).speed<0 && read(d/2).speed>0);
 arc=Math.max(arc,Math.abs(wrap(read(-h).lambda-read(h).lambda)*360/tau-e.excursion));
 // Derived identity and all primitive annual returns.
 assert(p.step.eq(M.geometry.a.div(p.pitch)));
 for(let n=1;n<=p.order;n++){
   const t=p.s.mul(n),state=K.state(p.days.mul(n));
   assert.equal(t.frac().eq(0),n===p.order);
   assert(t.mul(p.beat).abs().eq(n));
   repeated=Math.max(repeated,Math.abs(wrap(state.planets[i].lambda-state.A-read(0).lambda)));
   total++;
 }
 console.log(p.name,p.output,String(p.nu),String(p.s),d.toFixed(5),e.duration.toFixed(5),e.excursion.toFixed(5));
}
assert(station<1e-10 && arc<1e-10 && repeated<1e-10);
console.log('Returns:',total,'max residual rad',repeated,'station deg/day',station,'excursion deg',arc);
const epoch=K.state(0);
assert.equal(epoch.A,0);assert.equal(epoch.node,0);assert.equal(epoch.chi,0);
function closeVector(v,x){assert(Math.hypot(v[0]-x,v[1],v[2])<1e-14)}
closeVector(epoch.sun,-1);closeVector(epoch.moon,-1);
for(const [i,point] of epoch.planets.entries()){
 const sign=i<2?-1:1;
 closeVector(point.vector,sign);
 assert.equal(point.angle,0);
 assert(Math.abs(wrap(point.lambda-(sign<0?Math.PI:0)))<1e-14);
}
assert.throws(()=>K.state(Infinity));
if(!process.argv[2]){console.log('Internal checks passed. Reference check omitted.');process.exit(0)}
const file=path.resolve(process.argv[2]),buf=readFileSync(file);
const hash=crypto.createHash('sha1').update('blob '+buf.length+'\0').update(buf).digest('hex');
assert.equal(hash,'07ecedf1ee743554e90c0126cbc894e673a3d9f3');
const ref=require(file);
console.log('V12 Git blob',hash);
let maxAngle=0,maxSky=0,maxRate=0,count=0;
for(const [i,p] of M.planets.entries()){
 const {r,nu}=ref.params(ref.spec.planets[i],'H0');assert.equal(ref.spec.planets[i].name,p.name);
 assert(Math.abs(p.r-r)<1e-13);maxRate=Math.max(maxRate,Math.abs(nu-p.nu.num()));
}
function check(d){
 const sky=K.state(d),baseline=ref.observer(d,null,'H0');
 for(const [j,v] of [sky.sun,sky.moon,...sky.planets.map(p=>p.vector)].entries())
  maxSky=Math.max(maxSky,Math.hypot(...v.map((x,k)=>x-baseline.p[j][k])));
 for(const [i,p] of sky.planets.entries())maxAngle=Math.max(maxAngle,Math.abs(wrap(p.lambda-Math.atan2(baseline.ecl[i+2][1],baseline.ecl[i+2][0]))));
 count++;
}
for(let j=-36524;j<=36524;j++)check(j);
for(const p of M.planets){
 for(let n=1;n<=p.order;n++)check(p.days.mul(n).num());
 for(const s of [-1,1])check(s*K.events(p).duration/2);
}
console.log({epochs:count,longitudeComparisons:5*count,skyVectors:7*count,maxRate,maxAngle,maxSky});
assert(maxRate<1e-13&&maxAngle<1e-10&&maxSky<1e-8);
console.log('PASS against frozen H0. Implementation parity only.');
