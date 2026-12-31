"""Run from the extracted Overleaf root with Playwright Chromium installed."""
from playwright.sync_api import sync_playwright
from pathlib import Path
import json,csv,os,math
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.getenv('CHROME_BIN'),args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
 t=b.new_page()
 errors=[]
 t.on('pageerror',lambda e:errors.append(str(e)))
 t.goto(Path('engine/Kala_Volume_II.html').resolve().as_uri())
 print(t.locator('#status').inner_text())
 t.locator('#zero').click()
 for summary in t.locator('summary').all():summary.click()
 for sel in ['json','csv']:
  with t.expect_download(timeout=5000) as dl:t.locator('#'+sel).click()
  if sel=='json':
   obj=json.loads(dl.value.path().read_text())
   assert len(obj['rows'])==36
   import subprocess
   assert obj==json.loads(subprocess.check_output(['node','-e','console.log(JSON.stringify(require("./engine/kala-transmission").model))']))
  else:
   data=list(csv.reader(dl.value.path().open()))[1:]
   assert len(data)==1830
   print('Export',len(data),'rows. Mars from epoch')
   for r in data:
    if r[1]=='Mars' and int(r[0]) in [0,10,20,30,38,39,50]:print(r[0],round(math.remainder(float(r[2]),360),5),round(float(r[3]),5))
   Path('export.csv').write_bytes(dl.value.path().read_bytes())
 print('Mars +1 return')
 t.locator('#next').click()
 assert t.evaluate("rows[2].children[1].textContent==='54.00°' && xy(143,K.state(day).planets[2].lambda)[0]<300")
 print('Mars advanced counterclockwise by 54 degrees.')
 for i in range(5):
  t.locator('#zero').click(); t.locator('#bodies button').nth(i).click()
  for tab in t.locator('nav button').all():tab.click()
  t.locator('nav button').first.click()
  result=t.evaluate('''()=>{const list=[];for(let j=1;j<=P[chosen].order;j++){document.getElementById("next").click();list.push(day)}return [P[chosen].name,list.length,day,day-P[chosen].closure.num()*Y,rows[chosen].children[1].textContent]}''')
  print(result)
  assert result[1]==[10,5,20,40,80][i] and abs(result[3])<1e-8
  assert result[4]==('180.00°' if i<2 else '0.00°')
 def enter(value):
  t.locator('#day').fill(str(value));t.locator('#day').press('Enter')
 for direction,button in [(1,'#next'),(-1,'#previous')]:
  for distance in [0,1,100]:
   x=direction*(10000000-distance);enter(x)
   assert t.evaluate('day')==x and t.locator(button).is_disabled()
   rev='#previous' if direction>0 else '#next'
   assert t.locator(rev).is_enabled()
   t.locator(rev).click()
   assert t.evaluate('Math.abs(day-('+str(x)+')+('+str(direction)+')*P[chosen].days.num())<1e-8')
 enter(10000000)
 prior=t.locator('#diagram').inner_html()
 for invalid in ['1e-101','-1e-101','10000001','-10000001','']:
  enter(invalid)
  assert t.evaluate('day')==10000000 and t.locator('#day').input_value()=='10000000'
  assert t.locator('#notice').inner_text() and t.locator('#diagram').inner_html()==prior
 enter(0)
 assert t.evaluate('day')==0 and not t.locator('#notice').inner_text()
 t.locator('#loop').click()
 t.wait_for_timeout(300)
 assert t.evaluate('playing && mode===2')
 t.locator('#play').click()
 t.set_viewport_size(dict(width=390,height=844))
 assert t.evaluate('document.documentElement.scrollWidth<=390')
 print('Range, exponent, recovery, playback and mobile layout passed.')
 print('Exceptions',errors);assert not errors
 b.close()
