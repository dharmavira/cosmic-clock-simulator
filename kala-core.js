/* Generated from model_spec.json — Cosmic Clock of Kala, V8.
 * Public model parameters only. No manuscript, private engineering data or external dependencies.
 * The received Surya Siddhanta mean-winding ratios are combined with the book's modern annual/lunar units.
 */
(function(root){
'use strict';
const spec={"version":"8","ledger":"Received Surya Siddhanta (uncorrected by bija)","source":"EFEO HIC Manual, 2023-06-08, p. 12, SurS column","year_days":365.25636,"sidereal_month_days":27.32166,"draconic_month_days":27.21222,"anomalistic_month_days":27.55455,"solar_winding":4320000,"inclination_deg":22.5,"lunar_inclination_deg":5.15,"ujjain_latitude_deg":23.18,"eclipse_gates_deg":[15.171,18.964],"planets":[{"name":"Mercury","radial_rank":0,"vertical_rank":2,"branch":0,"sign":1,"winding":17937060,"radius":0.389108},{"name":"Venus","radial_rank":1,"vertical_rank":1,"branch":1,"sign":1,"winding":7022376,"radius":0.723478},{"name":"Mars","radial_rank":2,"vertical_rank":3,"branch":2,"sign":-1,"winding":2296832,"radius":1.507839},{"name":"Jupiter","radial_rank":4,"vertical_rank":4,"branch":1,"sign":-1,"winding":364220,"radius":5.21425},{"name":"Saturn","radial_rank":5,"vertical_rank":5,"branch":1,"sign":-1,"winding":146568,"radius":9.530393}]};
const T=2*Math.PI,D=Math.PI/180,Y=spec.year_days,L=spec.sidereal_month_days,F=spec.draconic_month_days,N0=spec.solar_winding;
const rx=(p,a)=>[p[0],p[1]*Math.cos(a)-p[2]*Math.sin(a),p[1]*Math.sin(a)+p[2]*Math.cos(a)];
const rz=(p,a)=>[p[0]*Math.cos(a)-p[1]*Math.sin(a),p[0]*Math.sin(a)+p[1]*Math.cos(a),p[2]];
const v=a=>[Math.cos(a),Math.sin(a),0],wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
const params=(p,m)=>({r:m.endsWith('-R')?p.radius:2**(p.radial_rank-1.5),nu:m.startsWith('H1')?p.winding/N0:1+p.sign/(p.branch+6/(5*2**p.vertical_rank))});
function phases(n,model='H1-R',c=null){
 if(!['H0','H1','H0-R','H1-R'].includes(model))throw new Error('Unknown model');
 const t=n/Y,base=T*t,theta=base+(c?c.beta-Math.PI:0),chi=-T*(Y+1)*t+(c?c.chi:0);
 const solar=theta+Math.PI,l=T*(n/L+.5)+(c?c.beta-Math.PI:0),node=T*n*(1/L-1/F)+(c?c.beta+Math.PI:0),f=l-node;
 const a=spec.planets.map((p,i)=>{const {r,nu}=params(p,model),delta=T*(nu-1)*t+(c?c.a[i]-Math.PI:0);return theta+Math.atan2(r*Math.sin(delta),r*Math.cos(delta)-1)});
 const nd=Math.abs(((f/T+.25)%.5+.5)%.5-.25)*360;
 return {theta,chi,solar,l,node,f,a,nd};
}
function observer(n,c=null,model='H1-R'){
 const p=phases(n,model,c),moon=rz(rx(v(p.f),spec.lunar_inclination_deg*D),p.node);
 const ecl=[v(p.solar),moon,...p.a.map(v)],vectors=ecl.map(x=>rz(rx(x,spec.inclination_deg*D),p.chi));
 return {p:vectors,E:ecl.map(x=>wrap(Math.atan2(x[1],x[0])-p.solar)),solar:p.solar,chi:p.chi,ecl};
}
for(const p of spec.planets)Object.freeze(p);Object.freeze(spec.planets);Object.freeze(spec.eclipse_gates_deg);Object.freeze(spec);
const api=Object.freeze({spec,T,D,Y,L,F,N0,params,phases,observer});
if(typeof module==='object'&&module.exports)module.exports=api;else root.KalaCore=api;
})(typeof globalThis==='object'?globalThis:this);
