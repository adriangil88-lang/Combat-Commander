import re,json,sys
H=json.load(open('/tmp/np/ocr/headers.json'))
def page_of(sid):
    pat=re.compile(r'(?:Scenario|page)\s+%s\b'%re.escape(sid),re.I)
    return [int(p) for p,t in H.items() if pat.search(t)]
def norm(t):
    t=t.replace('—','-').replace('–','-').replace('‘',"'").replace('’',"'").replace('“','"').replace('”','"')
    return re.sub(r'[ \t]+',' ',t)
def side(txt,key):
    m=re.search(key+r'[^\n]*?\n?',txt)
def parse(txt):
    t=norm(txt);d={}
    m=re.search(r'YEAR MARKER:?\s*"?(\d{4})',t);d['year']=int(m.group(1)) if m else None
    m=re.search(r'(?:VICTORY POINT|VP) MARKER:?\s*"?(\d+)"?\s*(?:space)?\s*(?:\((Axis|Allied|Allies)\s*side\)?)?',t,re.I)
    if m:
        v=int(m.group(1));s=(m.group(2) or '').lower();d['vp']=v if s=='axis' else (-v if s else v)
    m=re.search(r'TIME / SUDDEN DEATH MARKERS:?\s*(\d+)\s*/\s*(\d+)',t)
    if m:d['time'],d['sd']=int(m.group(1)),int(m.group(2))
    else:
        a=re.search(r'TIME\s*-\s*"?(\d+)"?',t);b=re.search(r'SUDDEN DEATH\s*-\s*"?(\d+)"?',t)
        if a and b:d['time'],d['sd']=int(a.group(1)),int(b.group(1))
    q={};
    for sd,nm in (('A','Axis'),('L','Allies')):
        pass
    mq=re.search(r'QUALITY\s*/\s*(?:#\s*)?ORDER[S]?\s*(?:LIMIT)?:?(.*?)(?:POSTURE|TIME TRACK)',t,re.S|re.I)
    if mq:
        blk=mq.group(1)
        for nm,k in (('Axis','A'),('Allies','L'),('Allied','L')):
            m=re.search(nm+r'\s*-\s*(\w+)\s*/\s*(\d+)',blk)
            if m:q[k]=(m.group(1),int(m.group(2)))
    d['q']=q
    mp=re.search(r'POSTURE:?(.*?)(?:INITIATIVE|OBJECTIVE|SET UP)',t,re.S|re.I)
    p={}
    if mp:
        for nm,k in (('Axis','A'),('Allies','L')):
            m=re.search(nm+r'\s*-\s*(\w+)',mp.group(1))
            if m:p[k]=m.group(1)
    d['posture']=p
    m=re.search(r'INITIATIVE(?: CARD)?:?\s*-?\s*(Axis|Allies|Allied)',t,re.I);d['init']=(m.group(1) if m else None)
    mo=re.search(r'OBJECTIVE\s+CHITS:?(.*?)(?:OBJECTIVE CONTROL|SET UP)',t,re.S|re.I)
    d['chits']=re.sub(r'\s+',' ',mo.group(1)).strip() if mo else None
    mo=re.search(r'OBJECTIVE\s+CONTROL:?(.*?)(?:SET UP|FIRST TURN|SPECIAL|SURRENDER)',t,re.S|re.I)
    d['control']=re.sub(r'\s+',' ',mo.group(1)).strip() if mo else None
    mo=re.search(r'SET ?UP:?(.*?)(?:OBJECTIVE CONTROL|FIRST TURN|SURRENDER|SPECIAL|$)',t,re.S|re.I)
    d['setup']=re.sub(r'\s+',' ',mo.group(1)).strip() if mo else None
    m=re.search(r'FIRST TURN:?\s*-?\s*(Axis|Allies|Allied)',t,re.I);d['first']=(m.group(1) if m else None)
    m=re.search(r'SURRENDER MARKERS?:?(.*?)(?:FIRST TURN|SPECIAL)',t,re.S|re.I);d['surr']=re.sub(r'\s+',' ',m.group(1)).strip() if m else None
    m=re.search(r'SPECIAL RULES:?(.*)',t,re.S|re.I);d['rules']=m.group(1).strip() if m else ''
    return d
if __name__=='__main__':
    res={}
    for sid in sys.argv[1:] or []:
        pass
