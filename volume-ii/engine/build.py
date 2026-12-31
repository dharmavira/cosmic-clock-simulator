from pathlib import Path
p=Path(__file__).resolve().parent
s=(p/'index.html').read_text()
for f in ['kala-transmission.js','viewer.js']:
    s=s.replace('<script src="'+f+'"></script>','<script>\n'+(p/f).read_text()+'\n</script>')
(p/'Kala_Volume_II.html').write_text(s)
