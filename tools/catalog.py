import sys,re,html,json; sys.path.insert(0,'/home/claude/cce/tools'); from vdec import *
import glob
XF=['/home/claude/cce/mod/buildFile.xml']+sorted(glob.glob('/home/claude/cce/xp/*/buildFile.xml'))
s=''.join(open(f,encoding='utf-8').read() for f in XF)
protos={}
for m in re.finditer(r'<VASSAL.build.module.PrototypeDefinition[^>]*name="([^"]*)"[^>]*>(.*?)</VASSAL.build.module.PrototypeDefinition>',s,re.S):
  protos[m.group(1)]=html.unescape(m.group(2)).strip()
def expand(traits,depth=0):
  out=[]
  for t,st in traits:
    if t.startswith('prototype;') and depth<6:
      nm=t.split(';')[1]
      if nm in protos:
        try: out+= [(x,y,nm) for x,y,_ in expand([(a,b) for a,b in decode_piece(protos[nm])],depth+1)]
        except Exception: pass
      out.append((t,st,None))
    else: out.append((t,st,None))
  return [(a,b,c) for a,b,c in out]
cat=[]
NAT={'Par':'P','Ger':'G','Sov':'S','US':'U','Brit':'B','Italy':'I','French':'F'}
for m in re.finditer(r'<VASSAL.build.widget.PieceSlot[^>]*entryName="([^"]*)"[^>]*>(.*?)</VASSAL.build.widget.PieceSlot>',s,re.S):
  nm=m.group(1); b=html.unescape(m.group(2)).strip()
  try: tr=decode_piece(b)
  except Exception: continue
  ex=expand(tr)
  names=[t[0] for t in ex]
  protos_used=[t.split(';')[1] for t in names if t.startswith('prototype;')]
  base=[p for p in protos_used if p.startswith('Base ')]
  if not base: continue
  bp=base[0]; parts=bp.split()
  nat=NAT.get(parts[1]); 
  if not nat: continue
  d=dict(name=nm,nat=nat)
  imgs=[]
  for t,st,_ in ex:
    if t.startswith('emb2;'):
      f=t.split(';')
      im=f[16] if len(f)>16 else ''
      imgs.append(im)
  d['imgs']=imgs
  props={};brk={}
  for t,st,_ in ex:
    if t.startswith('PROP;'):
      f=t.split(';'); key=f[1]
      try: props[key]=int(st)
      except: props[key]=st
      mm=re.search(r':66\\?,130:I\\?,(-?\d+)',t)
      if mm: brk[key]=int(mm.group(1))
  d['props']=props; d['brk']=brk
  d['protos']=protos_used
  if any(c['nat']==d['nat'] and c['name']==d['name'] for c in cat): continue
  cat.append(d)
json.dump(cat,open('/home/claude/cce/build/catalog_raw.json','w'),indent=0)
for d in cat: print(d['nat'],d['name'],d['props'],d['brk'],[p for p in d['protos'] if p.startswith(('Box','Command','Wpn -','Range ','SmokeOrd','Ord','Ldr','Sqd','HalfS','Hero','Team','Break Radio','Base'))],[i for i in d['imgs'] if i][:3])
