// Volume II • independent construction v1.0 • H0 circular model
// No reference engine, ephemeris or planet-rate table is read.
(function(root){
'use strict';
const requireThat=(ok,msg)=>{if(!ok)throw Error(msg)};
const gcd=(a,b)=>b?gcd(b,a%b):a<0n?-a:a;
class Q{
 constructor(n,d=1n){
  n=BigInt(n);d=BigInt(d);requireThat(d!==0n,'Zero denominator');
  const g=(d<0n?-1n:1n)*gcd(n,d);this.n=n/g;this.d=d/g;Object.freeze(this);
 }
 plus(b){b=q(b);return new Q(this.n*b.d+b.n*this.d,this.d*b.d)}
 neg(){return new Q(-this.n,this.d)}
 minus(b){return this.plus(q(b).neg())}
 mul(b){b=q(b);return new Q(this.n*b.n,this.d*b.d)}
 div(b){b=q(b);return new Q(this.n*b.d,this.d*b.n)}
 abs(){return this.n<0n?this.neg():this}
 eq(b){return !this.minus(b).n}
 frac(){return new Q((this.n%this.d+this.d)%this.d,this.d)}
 num(){return Number(this.n)/Number(this.d)}
 toString(){return String(this.n)+(this.d===1n?'':'/'+this.d)}
 toJSON(){return this.toString()}
}
function q(v){
 if(v instanceof Q)return v;
 const m=String(v).match(/^(-?)(\d+)(?:\.(\d+))?(?:e([+-]?\d+))?$/i);
 requireThat(m,'Invalid rational input');
 const e=Number(m[4]||0)-(m[3]||'').length;
 requireThat(Math.abs(e)<=100,'Exponent outside range');
 return new Q(BigInt(m[1]+m[2]+(m[3]||''))*10n**BigInt(Math.max(0,e)),10n**BigInt(Math.max(0,-e)));
}
const freeze=o=>{if(o && typeof o==='object'&&!Object.isFrozen(o)){Object.values(o).forEach(freeze);Object.freeze(o)}return o};
const inputs=freeze({
 // yojanas. The lunar level uses the adopted additive reading.
 centralBreadth:100000, firstOcean:100000, growth:2, islandCount:6,
 shortAxle:3937500, sunHeight:100000, moonIncrement:100000, step:200000,
 year:'365.25636',sidereal:'27.32166',draconic:'27.21222',tilt:22.5,lunarTilt:5.15,
 // Horizontal reconstruction in radial order, observer midway between Venus and Mars.
 order:['Mercury','Venus','Mars',null,'Jupiter','Saturn'],
 vertical:['Venus','Mercury','Mars','Jupiter','Saturn'],
 sideTeeth:40,pinionTeeth:20
});
function geometry(){
 const I=inputs, rings=[]; let edge=q(I.centralBreadth).div(2).plus(I.firstOcean),width=q(I.firstOcean);
 for(let i=0;i<I.islandCount;i++){
  width=width.mul(I.growth);rings.push({inner:edge,outer:edge.plus(width),middle:edge.plus(width.div(2))});
  edge=edge.plus(width.mul(2));
 }
 const pivot=rings[0].inner.mul(2).minus(rings[1].inner);
 for(const r of rings){r.rho=r.inner.minus(pivot);r.pitch=r.middle.minus(pivot).div(I.step)}
 const axle=rings.at(-1).middle,projection=axle.div(I.shortAxle);
 const dials=[I.sunHeight,I.sunHeight+I.moonIncrement,I.sunHeight+I.moonIncrement+I.step].map(h=>projection.mul(h).div(I.step));
 dials.forEach((d,i)=>requireThat(d.mul(I.step).eq(rings[i].rho),'Projection mismatch'));
 const a=dials[0].plus(dials[1]).div(2);
 const scale=Math.sqrt(rings[1].rho.mul(rings[2].rho).num());
 const levels=I.vertical.map((name,i)=>{
  const rank=I.order.indexOf(name);
  return {name,level:i+1,rank,inside:rings[rank].rho.mul(rings[rank].rho).minus(rings[1].rho.mul(rings[2].rho)).n<0n,r:rings[rank].rho.num()/scale,pitch:rings[i+1].pitch};
 });
 return {rings,pivot,axle,projection,dials,a,levels,scale};
}
// Homogeneous velocity rows. Exact Gauss-Jordan reduction with a unit drive.
function solve(rows,drive){
 const names=Array.from(new Set(rows.flatMap(r=>Object.keys(r))));
 const N=names.length;
 const matrix=rows.map(r=>names.map(n=>q(r[n]??0)).concat(q(0)));
 matrix.push(names.map(n=>q(+(n===drive))).concat(q(1)));
 let i=0;
 for(let j=0;j<N;j++){
  const pivot=matrix.findIndex((r,k)=>k>=i&&r[j].n!==0n);
  if(pivot<0)continue;
  [matrix[i],matrix[pivot]]=[matrix[pivot],matrix[i]];
  const lead=matrix[i][j];matrix[i]=matrix[i].map(x=>x.div(lead));
  for(let k=0;k<matrix.length;k++)if(k!==i&&matrix[k][j].n){
   const f=matrix[k][j];matrix[k]=matrix[k].map((x,l)=>x.minus(f.mul(matrix[i][l])));
  }
  i++;
 }
 requireThat(i===N && matrix.slice(i).every(r=>!r[N].n),'No unique driven solution');
 const rates=Object.fromEntries(names.map((n,k)=>[n,matrix[k][N]]));
 for(const row of rows)requireThat(Object.entries(row).reduce((v,[n,b])=>v.plus(rates[n].mul(b)),q(0)).eq(0),'Nonzero mesh residual');
 requireThat(rates[drive].eq(1),'Drive normalization');
 // A nonzero solution survived and adding one row gave full rank.
 return {rates,unknowns:N,rank:i-1,rows:rows.length};
}
function cell(rows,D,a,x,c,p,j){
 rows.push({[p]:a,[x]:D.plus(a).neg()});
 for(const z of [p,c])rows.push({[z]:a,[j]:D,[x]:D.plus(a).neg()});
}
function moduleRows(D,a,pair){
 const rows=[];cell(rows,D,a,'X','C','p','i');
 if(pair){
  cell(rows,D,a,'F','H','q','j');
  const S=inputs.sideTeeth,T=inputs.pinionTeeth;
  for(let k=0;k<2;k++){
   const u='u'+k,v='v'+k;
   rows.push({X:S,[u]:T,C:-S-T},{F:S,[v]:T,C:-S-T},{[u]:1,[v]:1,C:-2});
  }
 }
 return rows;
}
// Topology constraint: one cross-cell output transfers a local relative spin
// directly. Both outputs must be on the required side of the annual drive.
function route(rows,levels){
 const v=solve(rows,'X').rates,pair=levels.length===2;
 const ports=pair?['X','C','F','H']:['X','C'];
 const native=[v.C.minus(v.X).abs()];if(pair)native.push(v.H.minus(v.F).abs());
 const matches=[];
 for(const drive of ports)for(const out of ports){
  if(drive===out)continue;
  if(pair&&'XC'.includes(drive)==='XC'.includes(out))continue;
  if(!native.some(n=>n.eq(v[out].minus(v[drive]).abs())))continue;
  for(const extra of (pair?ports.filter(n=>n!==drive&&n!==out):[null])){
   const picks=pair?[out,extra]:[out];
   if(picks.every((p,i)=>v[p].minus(v[drive]).n*(levels[i].inside?1n:-1n)>0n))matches.push({drive,picks});
  }
 }
 requireThat(matches.length===1,'Ambiguous port registration');return matches[0];
}
function construct(){
 const g=geometry(),I=inputs,Y=q(I.year);
 const rows=[{day:1,annual:Y.neg()},{daily:1,day:1,annual:1},
 {moon:I.sidereal,day:-1},{argument:I.draconic,day:-1},{node:1,argument:1,moon:-1}];
 const modules=[],planets=[];
 for(let i=0;i<g.levels.length;i+=2){
  const group=g.levels.slice(i,i+2),pair=group.length===2, D=group[0].pitch;
  if(pair)requireThat(group[1].pitch.eq(D.mul(2)),'Non-dyadic pair');
  const local=moduleRows(D,g.a,pair),routing=route(local,group),tag=['inner','outer','terminal'][i/2];
  const key=k=>!pair&&k===routing.drive?'annual':tag+'.'+k;
  for(const row of local)rows.push(Object.fromEntries(Object.entries(row).map(([k,v])=>[key(k),v])));
  const feed=pair?key('feed'):'annual';
  if(pair)rows.push({[feed]:1,annual:-1});
  if(pair)rows.push({[key(routing.drive)]:1,[feed]:-1});
  modules.push({tag,D,...routing});
  group.forEach((l,k)=>planets.push({...l,output:key(routing.picks[k]),module:tag}));
 }
 const system=solve(rows,'annual');
 for(const p of planets){
  const nu=system.rates[p.output],beat=nu.minus(1),s=q(1).div(beat.abs()),step=s.frac();
  Object.assign(p,{nu,beat,s,step,order:Number(step.d),closure:s.mul(step.d),days:s.mul(Y)});
 }
 planets.sort((p,b)=>p.rank-b.rank);
 return freeze({inputs:I,geometry:g,modules,planets,system,rows});
}
const model=construct(),tau=Math.PI*2,rad=Math.PI/180;
const {cos,sin,atan2}=Math;
function rx([x,y,z],a){return [x,cos(a)*y-sin(a)*z,sin(a)*y+cos(a)*z]}
function rz([x,y,z],a){return [cos(a)*x-sin(a)*y,sin(a)*x+cos(a)*y,z]}
function state(day){
 const t=q(day).div(inputs.year);
 const phase=v=>tau*t.mul(v).frac().num();
 const A=phase(model.system.rates.annual),chi=phase(model.system.rates.daily);
 const carry=v=>rz(rx(v,inputs.tilt*rad),chi);
 const sun=[-cos(A),-sin(A),0],node=phase(model.system.rates.node);
 const l=phase(model.system.rates.argument)+Math.PI;
 const moon=rz(rx([cos(l),sin(l),0],inputs.lunarTilt*rad),node);
 const planets=model.planets.map(p=>{
  const angle=phase(p.nu),r=p.r,n=p.nu.num();
  const x=r*cos(angle)-cos(A),y=r*sin(angle)-sin(A),length=Math.hypot(x,y);
  const v=[x/length,y/length,0],delta=angle-A;
  const speed=(1+n*r*r-r*(1+n)*cos(delta))/(length*length)*360/Number(inputs.year);
  return {name:p.name,x,y,angle,lambda:atan2(y,x),speed,vector:carry(v)};
 });
 return {day:Number(q(day).num()),A,chi,sun:carry(sun),moon:carry(moon),moonLongitude:atan2(moon[1],moon[0]),node,planets};
}
function events(p){
 const n=p.nu.num(),r=p.r;
 const c=(1+n*r*r)/(r*(1+n));
 if(!(c<1))return null;
 const half=Math.acos(c),a=Math.atan2(r*sin(half),r*cos(half)-1);
 const excursion=2*Math.abs((p.beat.n>0n?a-Math.PI:-a)+half/Math.abs(n-1))/rad;
 return {half,duration:p.days.num()*half/Math.PI,excursion};
}
const api=freeze({model,state,events});
if(typeof module==='object'&&module.exports)module.exports=api;else root.KalaTransmission=api;
})(globalThis);
