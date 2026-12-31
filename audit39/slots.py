import re,json,sys
t=open('/tmp/vmod/x/buildFile.xml',encoding='utf8',errors='replace').read()
out=[]
for m in re.finditer(r'<VASSAL\.build\.widget\.PieceSlot entryName="([^"]*)" gpid="(\d+)"[^>]*>(.*?)</VASSAL\.build\.widget\.PieceSlot>',t,re.S):
    name,g,body=m.groups()
    protos=re.findall(r'prototype;([^\t\\]+)',body)
    pc=re.search(r'piece;;;([^;]*);([^/]*)/(.*)',body,re.S)
    st=[]
    if pc:
        st=[re.sub(r'^\\+','',x) for x in pc.group(3).split('\t')]
        st=[x for x in st if x!='']
    img=re.findall(r'emb2;[^\t]*?;([^;]*\.png);',body)
    out.append({'name':name,'gpid':g,'protos':protos,'state':st[:8],'img':img[:1]})
json.dump(out,open('/tmp/slots.json','w'),ensure_ascii=False)
print(len(out))
for o in out:
    if o['name'] in('SNLF Squad','B Division Squad','Rifle Marine Squad','Garrison Squad','Weapon Team','LMG','MMG','HMG','Sgt Eastwood','Lt Terauchi','Light Mortar','Battalion Gun','Pack Howitzer'): print(o)
