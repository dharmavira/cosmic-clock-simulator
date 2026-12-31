'use strict';
const $=id=>document.getElementById(id),K=KalaTransmission,M=K.model,G=M.geometry,P=M.planets,Y=Number(M.inputs.year);
const tau=2*Math.PI,deg=tau/360,colors=['#c4bacf','#f7d6aa','#ff916d','#efb073','#c1b47f','#ffce63','#c0e7ff'],gold='#edc77f',sea='#87d9c9',muted='#aac0ca',faint='#375260';
let day=Y*.137,chosen=2,mode=0,playing=false,stopAt=null,then=performance.now();
const names=P.map(p=>p.name).concat('Sun','Moon'),fmt=x=>x.toFixed(2),degrees=x=>((x/deg%360+360)%360).toFixed(2).replace(/^360\.00$/,'0.00')+'°';
$('status').textContent='✓  '+M.system.rows+' constraints  ·  rank '+M.system.rank+'  ·  '+(M.system.unknowns-M.system.rank)+' input';
const xy=(r,a)=>[r*Math.sin(a),r*Math.cos(a)].map((v,i)=>[300,275][i]-v);
const line=(a,b,c=faint,w=1,d='')=>'<line x1="'+a[0]+'" y1="'+a[1]+'" x2="'+b[0]+'" y2="'+b[1]+'" stroke="'+c+'" stroke-width="'+w+'" stroke-dasharray="'+d+'"/>';
const text=(x,y,t,c=muted,n=13,anchor='middle')=>'<text x="'+x+'" y="'+y+'" text-anchor="'+anchor+'" fill="'+c+'" font-size="'+n+'" font-family="system-ui">'+t+'</text>';
const circle=(p,r,fill,stroke='none',w=1)=>'<circle cx="'+p[0]+'" cy="'+p[1]+'" r="'+r+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width="'+w+'"/>';
const center=[300,275],path=(points,color,width)=>'<polyline fill="none" stroke="'+color+'" stroke-width="'+width+'" points="'+points.map(p=>p.join(',')).join(' ')+'"/>';
let base='<defs><radialGradient id="glow"><stop stop-color="#193f50"/><stop offset="1" stop-color="#0b202c"/></radialGradient></defs>'+circle(center,244,'url(#glow)',faint);
for(let i=0;i<280;i++)base+=circle(xy(228*Math.sqrt((i*.314159)%1),i*2.39996),i%9===0?1:.46,i%5?'#4d6a7a':'#7a95a2');
for(let i=0;i<360;i++){
 const a=i*deg,major=i%30===0;
 if(major)base+=line(xy(33,a),xy(228,a),'#294858')+text(...[xy(260,a)[0],xy(260,a)[1]+5],i+'°',gold,14);
 base+=line(xy(243,a),xy(major?226:i%5?239:233,a),i%5?'#527383':gold,major?1.6:1);
}
base+=circle(center,229,'none',faint)+circle(center,247,'none','#917749')+circle(center,33,'#0b2330',faint);
const tracks=[93,118,143,168,193,219,67];
function dial(s,angles){
 let out=base;
 for(let i=0;i<7;i++)out+=circle(center,tracks[i],'none',i===chosen?colors[i]:faint,i===chosen?1.4:.8);
 for(let i of [5,6,0,1,2,3,4]){
  const a=angles[i],c=colors[i],p=xy(tracks[i],a);
  if(i===chosen||i===5)out+=line(xy(33,a),xy(228,a),c,i===chosen?1.6:1,i===5?'3 4':'');
  out+=circle(p,i===5?12:11,'#081923',c,1.5)+text(p[0],p[1]+4,['Me','V','Ma','J','S','☉','☾'][i],c,i===5||i===6?16:11);
  if(i===chosen)out+=circle(p,15,'none',c)+circle(xy(243,a),3,c);
 }
 return out+text(300,280,'O',gold,16);
}
function geom(s){
 const p=P[chosen],z=s.planets[chosen],k=202/(p.r+1),sun=xy(-k,s.A),point=xy(k*Math.hypot(z.x,z.y),z.lambda);
 let out=base+circle(center,k,'none',gold)+circle(sun,k*p.r,'none',sea,1.2);
 out+=line(center,sun,gold,2)+line(sun,point,sea,2)+line(center,xy(229,z.lambda),colors[chosen],1.6,'5 4');
 out+=circle(center,4,'white')+circle(sun,6,gold)+circle(point,7,colors[chosen],'white');
 return out+text(300,531,'r = '+p.r.toFixed(6)+'    ·    ν = '+p.nu+' turns / year',sea,15);
}
let curve;
function graph(){
 const p=P[chosen],e=K.events(p),cycle=p.days.num(),mid=Math.round(day/cycle)*cycle;
 const span=Math.min(cycle*.48,Math.max(1.1*e.duration,Math.abs(day-mid)*1.06));
 const width=Math.max(span,Math.abs(day-mid)*1.03);
 const key=[chosen,mid,width].join(',');
 const x=d=>308+235*d/width;
 if(!curve||curve.key!==key){
  const samples=[];let prev=0;
  for(let i=0;i<=240;i++){
   const d=width*(i-120)/120,ang=K.state(mid+d).planets[chosen].lambda/deg;
   prev=i?ang+360*Math.round((prev-ang)/360):ang;samples.push([d,prev]);
  }
  const zero=samples[120][1],val=samples.map(v=>[v[0],v[1]-zero]),limit=Math.max(...val.map(v=>Math.abs(v[1])))*1.1;
  const y=v=>270-166*v/limit;
  let out=text(300,44,p.name+'  ·  apparent motion',colors[chosen],21);
  out+=text(300,70,'Change in longitude from the center of the loop',muted,14);
  const h=e.duration/2;
  out+='<rect x="'+x(-h)+'" y="98" width="'+(x(h)-x(-h))+'" height="344" fill="#392e34"/>';
  for(const f of [-1,-.5,0,.5,1])out+=line([73,y(limit*f)],[543,y(limit*f)])+text(64,y(limit*f)+5,(limit*f).toFixed(1)+'°',muted,13,'end');
  for(const f of [-1,0,1])out+=text(x(width*f),469,fmt(mid+width*f),muted,13);
  for(const d of [-h,h])out+=line([x(d),98],[x(d),442],'#ffad89',1,'4 4');
  out+=path(val.map(([d,v])=>[x(d),y(v)]),sea,2.5)+text(308,117,'RETROGRADE','#ffb298',12)+text(308,507,'Model day',gold,15);
  curve={key,out,y,zero,val};
 }
 const at=day-mid,v=K.state(day).planets[chosen].lambda/deg-curve.zero,near=curve.val[Math.round(120*(1+at/width))][1];
 return curve.out+line([x(at),98],[x(at),442],gold,1)+circle([x(at),curve.y(v+360*Math.round((near-v)/360))],6,gold);
}
const tabs=[...document.querySelectorAll('nav button')];
tabs.forEach((b,i)=>b.onclick=()=>{mode=i;draw()});
$('bodies').innerHTML=names.map((n,i)=>{const tag=i<5?'button':'div';return '<'+tag+' class="row '+(i>=5?'aux':'')+'"><span><i class="dot" style="background:'+colors[i]+'"></i>'+n+'</span><span></span><span></span></'+tag+'>'}).join('');
const rows=[...$('bodies').children];rows.slice(0,5).forEach((b,i)=>b.onclick=()=>{chosen=i;stopAt=null;draw()});
const LIMIT=10000000;
const inRange=d=>Number.isFinite(d)&&Math.abs(d)<=LIMIT;
const displayDay=d=>Math.abs(d)<.000001 && d!==0 ? String(d) : String(Number(d.toFixed(6)));
function loopLimits(p){
 const mid=Math.round(day/p.days.num())*p.days.num(),h=.88*K.events(p).duration;
 return [mid-h,mid+h];
}
function draw(){
 const s=K.state(day),angles=s.planets.map(v=>v.lambda).concat(s.A+Math.PI,s.moonLongitude);
 const p=P[chosen],v=s.planets[chosen],e=K.events(p);
 tabs.forEach((b,i)=>b.classList.toggle('active',i===mode));
 $('diagram').innerHTML=mode===0?dial(s,angles):mode===1?geom(s):graph();
 $('caption').textContent=['Ecliptic longitude increases counterclockwise. Track spacing is schematic.','White observer · gold solar reference · teal planet circle · dashed sightline.','The vertical lines mark the two stations. Longitude is unwrapped locally.'][mode];
 $('diagram').setAttribute('aria-label',tabs[mode].textContent+' for '+p.name);
 const s0=K.state(day-.001),s1=K.state(day+.001),diff=s1.moonLongitude-s0.moonLongitude;
 const speeds=s.planets.map(z=>z.speed).concat(360/Y,Math.atan2(Math.sin(diff),Math.cos(diff))/deg/.002);
 rows.forEach((b,i)=>{b.classList.toggle('on',i===chosen);b.children[1].textContent=degrees(angles[i]);b.children[2].textContent=(speeds[i]>0?'+':'')+speeds[i].toFixed(3);b.children[2].style.color=speeds[i]<0?'#ffae90':sea});
 $('focusName').textContent=p.name;
 $('sense').textContent=Math.abs(v.speed)<1e-7?'Stationary':v.speed<0?'Retrograde':'Direct';
 $('sense').style.color=v.speed<0?'#ffae90':sea;
 $('metrics').innerHTML=[['Shaft · '+p.output,String(p.nu)+' / yr'],['Synodic interval',fmt(p.days.num())+' d'],['Retrograde span',fmt(e.excursion)+'°'],['Duration',fmt(e.duration)+' d']].map(([a,b])=>'<div><small>'+a+'</small><b>'+b+'</b></div>').join('');
 if(document.activeElement!==$('day'))$('day').value=displayDay(day);
 $('next').disabled=!inRange(day+p.days.num());
 $('previous').disabled=!inRange(day-p.days.num());
 $('back').disabled=!inRange(day-1);
 $('forward').disabled=!inRange(day+1);
 $('loop').disabled=!loopLimits(p).every(inRange);
 $('scrub').value=(day/Y-Math.floor(day/Y))*100000;
}
function run(v){playing=v;then=performance.now();$('play').textContent=playing?'Ⅱ Pause':'▶ Play'}
function seek(d){
 run(false);stopAt=null;
 const reject=message=>{
  $('day').value=displayDay(day);
  $('notice').textContent=message+' The previous day is unchanged.';
  $('scrub').value=(day/Y-Math.floor(day/Y))*100000;
  return false;
 };
 if(!inRange(d))return reject('Enter a day between −10,000,000 and +10,000,000.');
 try{ K.state(d); }catch(err){
  if(err.message!=='Exponent outside range')throw err;
  return reject('The exponent is outside the supported range.');
 }
 $('notice').textContent='';day=d;draw();return true;
}
$('day').onchange=()=>{
 const d=$('day').valueAsNumber;
 $('day').blur();seek(d);
};
$('day').onfocus=()=>run(false);
$('play').onclick=()=>{$('notice').textContent='';stopAt=null;run(!playing)};
$('scrub').oninput=()=>seek(Y*(Math.floor(day/Y)+Math.min(.99999999,Number($('scrub').value)/100000)));
$('zero').onclick=()=>seek(0);$('back').onclick=()=>seek(day-1);$('forward').onclick=()=>seek(day+1);
$('previous').onclick=()=>seek(day-P[chosen].days.num());$('next').onclick=()=>seek(day+P[chosen].days.num());
$('loop').onclick=()=>{
 const p=P[chosen],e=K.events(p),[start,end]=loopLimits(p);
 if(!inRange(end)||!seek(start))return;
 mode=2;draw();stopAt=end;$('speed').value=e.duration<35?'1':'5';run(true);
};
$('speed').onchange=()=>stopAt=null;
function frame(now){
 if(playing&&now-then>=32){
  const target=day+Math.min(.25,(now-then)/1000)*Number($('speed').value);then=now;
  if(stopAt!==null&&target>=stopAt)seek(stopAt);
  else if(Math.abs(target)>=LIMIT){
   seek(Math.sign(target)*LIMIT);$('notice').textContent='Playback reached the day limit.';
  }else{day=target;draw()}
 }
 requestAnimationFrame(frame);
}
function table(headers,rows){return '<div class="scroll"><table><tr>'+headers.map(h=>'<th>'+h+'</th>').join('')+'</tr>'+rows.map(r=>'<tr>'+r.map(v=>'<td>'+v+'</td>').join('')+'</tr>').join('')+'</table></div>'}
$('proof').innerHTML='<h3>1. Construct the radial scale</h3><p>Begin with the central breadth of 100,000 yojanas, count half of it radially and add the first ocean. Double successive island widths and give each ocean the same width as its island. The unique fixed point of the boundary dilation is '+Number(G.pivot.num()).toLocaleString('en-US')+' yojanas.</p>'+
 table(['Island','Inner edge','Midline','Shifted midline','Pitch units'],G.rings.map((r,i)=>[['Plakṣa','Śālmali','Kuśa','Krauñca','Śāka','Puṣkara'][i],...[r.inner,r.middle,r.middle.minus(G.pivot)].map(a=>a.num().toLocaleString('en-US')),r.pitch]))+
 '<h3>2. Register the dials</h3><p>The last midline divided by the short axle gives '+G.projection+'. Adopt this ratio as the projection slope. In units of 200,000 yojanas, the projected Sun, Moon and stellar dials are '+G.dials.join(', ')+'. The assumed solar–lunar arithmetic mean gives a = '+G.a+'. The last five shifted midlines supply the planetary pitches in height order.</p>'+
 '<h3>3. Solve the contacts</h3><div class="equation">a(p − X) = DX &nbsp; · &nbsp; a(q − F) = DF <br>2C = X + F &nbsp; (from equal side gears)</div><p>The solver includes both return idlers and opposed pinion pairs. It enumerates the annual connections using the assumed direct transfer of one relative rolling motion between cells and the required inner or outer direction. The equal gears impose the midpoint. With two identical cells at these pitches and positive differential weights, direct transfer also requires that symmetry. The textual axle lengths alone do not determine it.</p>'+
 table(['Module','Base D','Annual port','Outputs'],M.modules.map(m=>[m.tag,m.D,m.drive,m.picks.join(' · ')]))+
 '<h3>4. Read the sky</h3><div class="equation">λ = arg [r exp(iνΘ) − exp(iΘ)]</div><p>The radius r comes from the assigned shifted inner edge divided by the geometric mean of the Venus and Mars edges. The angular rate ν is the solved shaft speed. The epoch, planetary order, vacant rank and paired grouping are frozen model choices. The lunar periods and year are supplied time standards. The dial shows projected lunar longitude. Its speed uses a centered difference over ±0.001 day.</p>';
$('periods').innerHTML=table(['Body','ν','Return (yr)','Annual step','Returns to close','Years','Reverse (d)','Arc (°)'],P.map(p=>[p.name,p.nu,p.s,p.step,p.order,p.closure,fmt(K.events(p).duration),fmt(K.events(p).excursion)]))+'<p>The interval is one turn of the planet relative to the annual shaft. Annual step is the forward fractional turn. Closure requires both phases to return. These are ideal H0 predictions.</p>';
$('eqs').innerHTML=table(['Row','Coefficients × shaft, sum = 0'],M.rows.map((r,i)=>[i+1,Object.entries(r).map(([n,b])=>b+' × '+n).join(' + ').replaceAll('+ -','− ')]));
function save(body,name,type){let a=document.createElement('a');a.href=URL.createObjectURL(new Blob([body],{type}));a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000)}
$('json').onclick=()=>save(JSON.stringify(M,null,2),'kala-ledger.json','application/json');
$('csv').onclick=()=>{let lines=['day,body,longitude_deg,speed_deg_day,transported_x,transported_y,transported_z'];for(let i=0;i<366;i++){let s=K.state(day+i);for(let p of s.planets)lines.push([s.day,p.name,(p.lambda/deg+360)%360,p.speed,...p.vector].join(','))}save(lines.join('\n'),'kala-positions.csv','text/csv')};
draw();requestAnimationFrame(frame);
