import re,json,os,sys
sys.path.insert(0,'/home/claude/cce/tools')
from ocrparse import page_of,norm
LV=re.compile(r'^(Elite|Line|Green|Conscript|Crack|Fanatic|Attack|Defend|Recon|first|last|simultaneous)',re.I)
HEAD=re.compile(r'OBJECTIVES? CHITS|OBJECTIVE CONTROL|SET ?UP|POSTURE|TROOP QUALITY|YEAR ?MARKER|VP MARKER|VICTORY POINT MARKER|TIME TRACK|TIME / SUDDEN',re.I)
LEFTH=('SETUP','POSTURE','TROOPQUALITY','YEARMARKER')
def parse(txt):
    t=norm(txt)
    t=re.split(r'SPECIAL RULES',t,flags=re.I)[0]
    d={'q':{},'posture':{},'chits':{},'control':{},'setup':{}}
    # year / vp
    mq=re.search(r'"?(19\d\d)"?\s*space\s*"?(\d{1,2})"?\s*space\s*(?:\(?(Axis|Allied|Allies)\s*side)?',t,re.I)
    if mq:
        d['year']=int(mq.group(1));v=int(mq.group(2));sd=(mq.group(3) or '').lower();d['vp']=v if (sd=='axis' or v==0) else -v
    else:
        m=re.search(r'YEAR ?MARKER:?\s*[^\d]{0,8}(19\d\d)',t,re.I);d['year']=int(m.group(1)) if m else None
        m=re.search(r'(?:VICTORY POINT|VP) MARKER:?\s*"?(\d+)"?\s*(?:space)?\s*(?:\(?(Axis|Allied|Allies)\s*side)?',t,re.I)
        if m:
            v=int(m.group(1));sd=(m.group(2) or '').lower();d['vp']=v if (sd=='axis' or v==0) else -v
    m=re.search(r'TIME\s*/\s*SUDDEN DEATH MARKERS:?\s*(\d+)\s*/\s*(\d+)',t,re.I)
    if m:d['time'],d['sd']=int(m.group(1)),int(m.group(2))
    else:
        a=re.search(r'TIME\s*-\s*"?(\d+)',t,re.I);b=re.search(r'SUDDEN DEATH\s*-\s*"?(\d+)',t,re.I)
        if a and b:d['time'],d['sd']=int(a.group(1)),int(b.group(1))
    for nm,k in (('Axis','A'),('Allies','L'),('Allied','L')):
        m=re.search(nm+r'\s*-\s*(\w+)\s*/\s*(\d+)',t,re.I)
        if m and k not in d['q']:d['q'][k]=(m.group(1),int(m.group(2)))
        m=re.search(nm+r'\s*-\s*(Attack|Defend|Recon)',t,re.I)
        if m and k not in d['posture']:d['posture'][k]=m.group(1).lower()
    m=re.search(r'INITIATIVE(?: CARD)?:?\s*-?\s*(Axis|Allies|Allied)',t,re.I);d['init']=m.group(1).lower() if m else None
    m=re.search(r'FIRST TURN:?\s*-?\s*(Axis|Allies|Allied)',t,re.I) or re.search(r'\((Axis|Allies|Allied) will take (?:the )?first',t,re.I);d['first']=m.group(1).lower() if m else None
    m=re.search(r'OPEN\s*-\s*([^\n]*)',t,re.I);d['open']=re.sub(r'\s+',' ',m.group(1)).strip() if m else None
    inter=any(len(HEAD.findall(l))>=2 for l in t.split('\n'))
    lh=rh=cur=None
    for line in t.split('\n'):
        hs=[re.sub(r'[^A-Z]','',h.upper()) for h in HEAD.findall(line)]
        for h in hs:
            cur=h
            if h in LEFTH:lh=h
            else:rh=h
        toks=[(m.group(1),m.group(2)) for m in re.finditer(r'\b(ALLIES|AXIS)\s*-\s*(.*?)(?=\s+(?:ALLIES|AXIS|OPEN)\s*-|$)',line,re.I)]
        for i,(sd,val) in enumerate(toks):
            val=re.sub(r'\s+',' ',val).strip().strip("'!1 ").strip()
            k='A' if sd.upper()=='AXIS' else 'L'
            if re.search(r'/\s*\d',val) or re.match(r'(Attack|Defend|Recon)$',val,re.I):continue
            if inter:
                cell=(lh if i==0 else rh) if len(toks)==2 else (lh if LV.match(val) else rh)
            else:cell=cur
            if cell=='SETUP':d['setup'][k]=val
            elif cell and cell.startswith('OBJECTIVESCHITS') or cell=='OBJECTIVECHITS':d['chits'][k]=val
            elif cell=='OBJECTIVECONTROL':d['control'][k]=val
    return d
def rules_for(pgs):
    out=''
    for p in pgs:
        b=open(f'/tmp/np/ocr/p{p}.txt').read();i=b.upper().find('SPECIAL RULES');out+=(b[i:] if i>=0 else '')+'\n'
    return out
if __name__=='__main__':
    G={g['id']:g for g in json.load(open('/tmp/np/game_sc.json'))}
    res={}
    for gid,g in G.items():
        sid='47b' if gid==147 else ('47a' if gid==47 else str(gid))
        pgs=page_of(sid)
        if not pgs:continue
        d=parse(open(f'/tmp/np/ocr/p{pgs[0]}.txt').read())
        kf=f'/tmp/np/ocr/k{pgs[0]}.txt'
        if os.path.exists(kf):
            d2=parse(open(kf).read())
            for k,v in d2.items():
                if v in (None,{},'') or (isinstance(v,dict) and len(v)<len(d.get(k,{}))):continue
                if not d.get(k) or (isinstance(v,dict) and len(v)>len(d[k])):d[k]=v
        d['pages']=pgs;d['rules']=rules_for(pgs);res[gid]=d
    json.dump(res,open('/tmp/np/sheet.json','w'),indent=1)
    ap=[g for g in G.values() if g['approx']]
    miss={}
    for g in ap:
        d=res.get(g['id'])
        if not d:miss[g['id']]='nodata';continue
        m=[f for f in ('year','vp','time','sd','init','first') if d.get(f) is None]
        if len(d['q'])<2:m.append('q')
        if len(d['posture'])<2:m.append('posture')
        for f in('chits','control','setup'):
            if len(d[f])<2:m.append(f)
        if m:miss[g['id']]=m
    print(len(ap),len(miss));print(miss)
