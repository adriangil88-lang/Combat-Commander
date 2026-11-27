import re,json
s=open('/tmp/vm/buildFile.xml',encoding='utf8',errors='ignore').read()
# prototypes -> first emb2 image
proto={}
for m in re.finditer(r'<VASSAL.build.module.PrototypeDefinition description="[^"]*" name="([^"]+)">(.*?)</VASSAL.build.module.PrototypeDefinition>',s,re.S):
    nm,body=m.group(1),m.group(2)
    e=re.search(r'emb2;[^\t]*?;(?:false|true);\d+;\d+;([^;]+);',body)
    imgs=None
    for e in re.finditer(r'emb2;;?\d*;[^\t]*?;\d+;\d+;([^;\t]+\.(?:png|gif|jpg)[^;\t]*);',body):
        imgs=e.group(1).split(',');break
    proto[nm]=imgs
cards={}
for m in re.finditer(r'<VASSAL.build.widget.CardSlot entryName="([^"]+)"[^>]*>(.*?)</VASSAL.build.widget.CardSlot>',s,re.S):
    nm,body=m.group(1),m.group(2)
    if not re.match(r'^[A-Z]-\d+$',nm):continue
    base=re.search(r'piece;;;([^;\t]+);',body).group(1)
    layers=[base]
    for p in re.findall(r'prototype;([^\t\\]+)',body):
        p=p.strip()
        if re.match(r'^(DR-|H-|E-|A-)',p):
            im=proto.get(p)
            if im:layers.append(im[0])
            else:layers.append('?'+p)
    for e in re.finditer(r'emb2;[^\t]*?;\d+;\d+;([^;\t]+\.(?:png|gif));',body):
        layers.append('!'+e.group(1).split(',')[0])
    cards[nm]=layers
json.dump(cards,open('build/cardlayers.json','w'))
print(len(cards))
for k in ['B-13','G-1','S-5','P-3','U-72']:print(k,cards.get(k))
bad=[(k,v) for k,v in cards.items() if any(x.startswith('?') for x in v)];print(len(bad),bad[:5])
