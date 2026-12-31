"""Usage from the root of the extracted Volume II archive: python3 engine/tests/independent.py"""
import json, subprocess as sp, sympy as S, mpmath as mm, math, csv, itertools as it
from pathlib import Path
from fractions import Fraction as Q
from collections import Counter
def node(s):
 return json.loads(sp.check_output(['node','-e','const K=require("./engine/kala-transmission");console.log(JSON.stringify('+s+'))']))
m=node('K.model')
html=Path('engine/index.html').read_text()
for f in ('kala-transmission.js','viewer.js'):
 html=html.replace('<script src="'+f+'"></script>','<script>\n'+Path('engine',f).read_text()+'\n</script>')
assert html==Path('engine/Kala_Volume_II.html').read_text()
Y=Q('365.25636')
g=m['geometry']
for i,r in enumerate(g['rings']):
 b=400000*2**i-250000; w=200000*2**i
 assert list(map(Q,[r[k] for k in ('inner','middle','outer','rho','pitch')]))==[b,b+w//2,b+w,b+250000,Q(5,2)*2**i]
assert [Q(g[x]) for x in ['pivot','axle','projection','a']]==[-250000,15750000,4,3]
assert list(map(Q,g['dials']))==[2,4,8]
R=[dict(day=1,annual=-Y),dict(daily=1,day=1,annual=1),dict(moon=Q('27.32166'),day=-1),dict(argument=Q('27.21222'),day=-1),dict(node=1,argument=1,moon=-1)]
for tag,d,drive in [('inner',5,'C'),('outer',20,'F'),('terminal',80,'C')]:
 def row(**kw):R.append({('annual' if k=='A' or tag=='terminal' and k=='C' else tag+'.'+k):v for k,v in kw.items()})
 row(p=3,X=-d-3);row(p=3,i=d,X=-d-3);row(C=3,i=d,X=-d-3)
 if tag=='terminal':continue
 row(q=3,F=-d-3);row(q=3,j=d,F=-d-3);row(H=3,j=d,F=-d-3)
 for n in '01':
  row(X=40,C=-60,**{'u'+n:20});row(F=40,C=-60,**{'v'+n:20});row(C=-2,**{'u'+n:1,'v'+n:1})
 row(feed=1,A=-1);row(feed=-1,**{drive:1})
names=sorted(set().union(*R))
def matrix(rows):return S.Matrix([[S.Rational(r.get(n,0)) for n in names] for r in rows])
A=matrix(R)
assert A==matrix(m['rows']) and A.shape==(36,35) and A.rank()==34
v,=A.nullspace();v/=v[names.index('annual')]
assert all(t==S.Rational(m['system']['rates'][n]) for t,n in zip(v,names))
print('Matched all rows, all normalized speeds, six rings, dials and embedded sources.')
print('Nullities with one row removed (one based):', [len(names)-A.copy().extract([i for i in range(36) if i!=j],range(35)).rank() for j in range(36)])
mm.mp.dps=60
def num(t):return mm.mpf(t.numerator)/t.denominator
rad=mm.pi/180
def xy(t,n,r):return r*mm.expj(2*mm.pi*t*num(n)/num(Y))-mm.expj(2*mm.pi*t/num(Y))
def pos(t,n,r):
 z=xy(t,n,r)
 return mm.arg(z)/rad,mm.im(mm.diff(lambda x:xy(x,n,r),t)/z)/rad
def fmt(v,d):return f'{float(v):.{d}f}'
# Transcribed Tables 5.1, 7.1 and 8.1
T=[('Mercury',0,'13/3','3/10','109.57691','21.40','10.86'),('Venus',1,'13/8','8/5','584.41018','40.42','12.60'),('Mars',2,'23/43','43/20','785.30117','76.51','26.04'),('Jupiter',4,'3/43','43/40','392.65059','125.89','10.08'),('Saturn',5,'3/83','83/80','378.95347','129.09','4.66')]
for (name,j,nu,s,days,dur,arc),p,e in zip(T,m['planets'],node('K.model.planets.map(K.events)')):
 n=Q(nu);s=Q(s);r=mm.sqrt(2**(2*j-3))
 assert p['name']==name and p['rank']==j and abs(p['r']-r)<2e-15
 assert n==Q(p['nu']) and 1/abs(n-1)==s==Q(p['s']) and s*Y==Q(p['days'])
 assert s.numerator==int(p['closure']) and s.denominator==p['order'] and Q(p['step'])==s%1
 assert fmt(num(s*Y),5)==days
 h=mm.findroot(lambda t:pos(t,n,r)[1],(0,num(s*Y)/2),solver='bisect',tol=1e-45,maxsteps=200)
 a=abs(mm.arg(xy(h,n,r)/xy(0,n,r))/rad)
 assert fmt(2*h,2)==dur and fmt(2*a,2)==arc
 assert max(abs(e['duration']-2*h),abs(e['excursion']-2*a))<1e-11
 print(name,'duration, arc',fmt(2*h,10),fmt(2*a,10))
assert math.lcm(*(Q(t[2]).denominator for t in T))==85656
pts=[list(map(float,line.split())) for line in Path('figures/mars.dat').read_text().splitlines()]
assert [x for x,y in pts]==list(range(-90,91))
err=max(abs(pos(d,Q(23,43),mm.sqrt(2))[0]-y) for d,y in pts)
print('Fig 8.1 max error in deg',float(err));assert err<1e-11
# Exact independent finite test with a proven cutoff: z < 1/(sqrt(2)-1) < 3.
sets=[]
for j,D in zip((1,0,2,4,5),(5,10,20,40,80)):
 vals=set()
 for i in range(3*D):
  z=Q(i,D);beta=z/(1+z)
  if i%D in (3,D-3) and beta**2*2**abs(2*j-3)<1:vals.add(beta)
 sets.append(vals)
assert list(map(len,sets))==[5,1,5,1,1]
good=set()
for b in it.product(*sets):
 for i,j,k,l in it.permutations(range(5),4):
  if i<k and b[i]>b[j] and b[k]>b[l] and (1-b[i])*(1-b[l])==(1-b[k])*(1-b[j]):
   good.add((b,(i,j,k,l),(1-b[i])/(1-b[j])))
assert len(good)==2 and {w for b,t,w in good}=={Q(1,2),Q(43,52)}
print('Appendix A',good)
L=Q(63,16);H=Q(19,5);Z=Q(84,1000);R=Q(16,1000);r2=L*L-H*H
for D,lim in [(5,Q(379,1000)),(20,Q(460,1000))]:
 assert r2*(H-Z)**2>lim**2*(H+L*(1+Q(3,D)))**2
print('Appendix B strict thresholds pass.')
if Path('export.csv').exists():
 rows=list(csv.reader(open('export.csv')))[1:]
 assert len(rows)==1830
 err=[0,0,0]
 for i,(day,name,lon,speed,x,y,z) in enumerate(rows):
  d=int(day);body,j,n=T[i%5][:3];assert name==body and d==i//5
  a,b=pos(d,Q(n),mm.sqrt(2**(2*j-3)))
  c=-2*mm.pi*d*(1+1/num(Y));u=mm.cos(rad*a);w=mm.sin(rad*a)*mm.cos(mm.pi/8)
  vec=[u*mm.cos(c)-w*mm.sin(c),u*mm.sin(c)+w*mm.cos(c),mm.sin(a*rad)*mm.sin(mm.pi/8)]
  err=[max(err[0],abs(math.remainder(float(lon)-float(a),360))),max(err[1],float(abs(b-float(speed)))),max(err[2],math.dist(vec,list(map(float,[x,y,z]))))]
 print('CSV: longitude deg, speed deg/day, vector max errors',err);assert max(err)<1e-10
print('PASS')

# Proposition 5.3. Express each difference as a polynomial in u=k-2 and t.
# Strict positivity follows from nonnegative coefficients, at least one positive.
u,t=S.symbols('u t',positive=True)
k=2+u; H=k+(k-1)*t
def positive(expr):
 c=S.Poly(expr,u,t).coeffs()
 assert all(a>=0 for a in c) and any(a>0 for a in c)
for x in [1+t,t]:
 positive(H-x)
for x in [1+t+H,t+H]:
 positive(x-H); positive(x-1)
positive(t);positive(H-1)
w=S.symbols('w')
assert S.solve(w/(1-w)-1,w)==[S.Rational(1,2)]
assert S.simplify(H.subs(t,1)-(2*k-1))==0
print('Proposition 5.3: all strict inequalities and unique weight verified.')
# Compare mean and projected Moon at a range of phases; the UI uses a finite difference.
for d,state in zip([0,1,7,17,80,-60],node('[0,1,7,17,80,-60].map(d=>[d-.001,d,d+.001].map(x=>K.state(x).moonLongitude))')):
 f=2*math.pi*d/27.21222+math.pi; i=math.radians(5.15)
 N=2*math.pi*(1/27.32166-1/27.21222)
 pred=N*d+math.atan2(math.cos(i)*math.sin(f),math.cos(f))
 assert abs(math.remainder(pred-state[1],2*math.pi))<1e-12
 speed=N+2*math.pi/27.21222*math.cos(i)/(1-(math.sin(i)*math.sin(f))**2)
 assert abs(math.remainder(state[2]-state[0],2*math.pi)/.002-speed)<1e-9
print('Lunar projection and centered differences passed.')
