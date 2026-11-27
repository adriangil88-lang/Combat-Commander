# Genera build/rulesdb.js desde el PDF del reglamento: extrae cada página en 3 columnas, trocea por número de regla y comprime (gzip+base64)
import re,json,gzip,base64,subprocess
P='/mnt/user-data/attachments/6e4159d3-2620-519a-81ae-913dacabbbd2/d34f0a99-bgg26765.pdf'
def col(pg,x0,x1):
    return subprocess.run(['pdftotext','-f',str(pg),'-l',str(pg),'-x',str(x0),'-y','0','-W',str(x1-x0),'-H','792',P,'-'],capture_output=True,text=True).stdout
lines=[]
for pg in range(1,25):
    for x0,x1 in ((0,205),(205,407),(407,612)):
        for ln in col(pg,x0,x1).split('\n'):
            if re.search(r'ComBAT Commander|© 2007 GMT|^\f',ln):continue
            lines.append(ln)
        lines.append('')
open('/tmp/rules_cols.txt','w').write('\n'.join(lines))
pat=re.compile(r'^((?:[OAETF]\d{1,3}|\d{1,2})(?:\.\d+)*)(?:\.|\s|—|–|-)(?=\s*\S)')
ents=[];cur=None
for ln in lines:
    s=ln.strip();m=pat.match(s)
    if m and not re.match(r'^\d{1,2}\s*$',s) and not re.match(r'^\d+\.{3,}',s) and not re.match(r'^\d{1,2}\s+(of|the|and|a|to|in|or|is|are|hex|VP|VPs|Turn|units?)\b',s):
        cur={'id':m.group(1),'t':s};ents.append(cur);continue
    if cur is not None and s: cur['t']+=' '+s
def key(e):
    i=e['id'];m=re.match(r'([OAETF]?)(\d+)(.*)',i)
    g='NOAETF'.index(m.group(1) or 'N');return (g,int(m.group(2)),[int(x) for x in re.findall(r'\d+',m.group(3))])
def clean(s): return re.sub(r'\s+',' ',s).strip()
ents=[e for e in ents if '....' not in e['t'] and len(e['t'])>8]
ents.sort(key=key)
out=[[e['id'],clean(e['t'])] for e in ents]
raw=json.dumps(out,ensure_ascii=False,separators=(',',':')).encode()
z=base64.b64encode(gzip.compress(raw,9)).decode()
open('/home/claude/cce/build/rulesdb.js','w').write('const RULESZ="'+z+'";\n')
print(len(out),len(raw),len(z))
