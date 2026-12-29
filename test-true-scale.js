const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict');
const html=fs.readFileSync(__dirname+'/true-scale.html','utf8'),js=html.match(/<script>\n([\s\S]+)<\/script>/)[1],K=require('./kala-core.js');
const nodes=new Map(), buttons=['cosmos','sphere','rings','heights','plan','section','sky','dhruva','satyaloka'].map(view=>({dataset:{view},setAttribute(){}}));
const ctx=new Proxy({measureText:s=>({width:s.length*6}),createRadialGradient:()=>({addColorStop(){}})}, {get:(o,p)=>p in o?o[p]:(()=>{}),set:(o,p,v)=>(o[p]=v,true)});
const factory=id=>({id,style:{},value:({day:'0',speed:'.0416666666667',model:'H1-R',reading:'trial',offset:'0',zoom:'0'})[id]||'',checked:!['rays'].includes(id),getContext:()=>ctx,getBoundingClientRect:()=>({width:1100,height:800}),setAttribute(){},addEventListener(){},setPointerCapture(){},width:0,height:0});
const doc={getElementById(id){if(!nodes.has(id))nodes.set(id,factory(id));return nodes.get(id)},querySelectorAll:()=>buttons,activeElement:null};
const env={KalaCore:K,document:doc,devicePixelRatio:1,location:{search:''},URLSearchParams,ResizeObserver:class{observe(){}},requestAnimationFrame(){},console};
vm.createContext(env);vm.runInContext(js,env);
const r=vm.runInContext(`(()=>{
 let maxRadius=0,maxDirection=0,maxTrial=0,maxNormal=0,observerError=0,projectionError=0,valid=0,invalid=0;
 for(let n of [-36525,-1725,-365.25636,0,123.456,789.125,36525])for(let m of ['H0','H1','H0-R','H1-R']){
  const d=state(n,m);for(let i=0;i<names.length;i++){
   maxRadius=Math.max(maxRadius,Math.abs(norm(d.projected[i])-RC));maxDirection=Math.max(maxDirection,norm(sub(unit(d.projected[i]),d.directions[i])));if(d.trial[i])maxTrial=Math.max(maxTrial,norm(sub(unit(d.trial[i]),d.directions[i])));
   const dir=horizontal(sightPoint(d,i),[0,0,0]).dir;observerError=Math.max(observerError,norm(sub(dir,d.directions[i])));
   if(i!==1)maxNormal=Math.max(maxNormal,Math.abs(dot(d.directions[i],d.Q([0,0,1]))));
   for(const H of [3.8,233.8]){const p=sightPoint(d,i),r=upperPoint(p,H);if(p[2]<H){valid++;projectionError=Math.max(projectionError,Math.abs(r[0]*(H-p[2])/H-p[0]),Math.abs(r[1]*(H-p[2])/H-p[1]));}else{if(r!==null)throw Error('Invalid upper projection');invalid++;}}
  }
 }
 return {maxRadius,maxDirection,maxTrial,maxNormal,observerError,projectionError,valid,invalid,dhruva:heightLedger.find(a=>a[0]==='Dhruva')[1],R:RC,theta:eps/D};
})()`,env);
for(let k of ['maxRadius','maxDirection','maxTrial','maxNormal','observerError','projectionError'])assert(r[k]<1e-10,k);
assert(r.invalid>0);assert(r.valid>0);
console.log('Geometry checks',r);
for(const view of buttons.map(b=>b.dataset.view)){vm.runInContext(`setView('${view}');setTime(789.125);render();`,env);assert(nodes.get('counter').textContent==='789.125');console.log(view,nodes.get('status').textContent);}
const sky=nodes.get('readouts');vm.runInContext("setView('sky');render()",env);console.log(sky.innerHTML);
const result=vm.runInContext("(()=>{const d=state(789.125,'H1-R');return [0,1,4,5,6].map(i=>horizontal(sightPoint(d,i),zero).alt)})()",env);
const expected=[-46.03,53.91,33.53,55.67,11.23];for(let i=0;i<5;i++)assert(Math.abs(result[i]-expected[i])<.02);
console.log('V12 night sample altitudes',result);
vm.runInContext("document.getElementById('offset').value='0.01';render()",env);
const shifted=vm.runInContext("horizontal(sightPoint(state(789.125,'H1-R'),0),observerPoint()).alt",env);assert(Math.abs(shifted-result[0])>1e-5);
console.log('Offset alters sightline:',shifted);
console.log('All tests passed');
const axial=vm.runInContext(`(()=>{
 const central=axialReadings(zero);if(central.length!==5||central.some(a=>a.separation!==0||norm(sub(a.screen,[0,0,RC]))>1e-12))throw Error('central axial coincidence failed');
 let maxSphere=0,maxRay=0;
 for(const off of [.0001,.01,.1,1,3]){
  const O=mul(up,off),aa=axialReadings(O);
  for(const a of aa){
   maxSphere=Math.max(maxSphere,Math.abs(norm(a.screen)-RC));
   maxRay=Math.max(maxRay,norm(sub(unit(sub(a.screen,O)),a.dir)));
   const angle=Math.atan2(O[0],a.h-O[2])/D;
   const dhruvaAngle=Math.atan2(O[0],3.8-O[2])/D;
   if(Math.abs(a.separation-Math.abs(angle-dhruvaAngle))>1e-10)throw Error('axial parallax formula failed');
  }
  if(!(aa[4].separation>aa[1].separation&&aa[1].separation>0))throw Error('axial order failed');
 }
 return {central:central.map(a=>[a.name,a.separation]),maxSphere,maxRay};
})()`,env);
assert(axial.maxSphere<1e-10);assert(axial.maxRay<1e-10);console.log('Axial ray checks',axial);
vm.runInContext("document.getElementById('axialRays').checked=true;setView('cosmos');render();setView('sky');render()",env);
console.log('Axial overlay and displaced horizon render checks passed.');
const radial=vm.runInContext('({edges:[...edges],regions:radialRegions.map(r=>[...r]),RL,RC,RB})',env);
assert.deepEqual(JSON.parse(JSON.stringify(radial.edges)),[.05,.15,.35,.55,.95,1.35,2.15,2.95,4.55,6.15,9.35,12.55,18.95,25.35]);
assert.deepEqual(JSON.parse(JSON.stringify(radial.regions)),[[0,25.35],[25.35,125],[125,248.3]]);
assert.equal(radial.RL,radial.RC);
assert.equal(radial.regions[2][1],radial.RB);
console.log('Radial partition and unchanged ring widths verified',radial);
