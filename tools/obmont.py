import json,sys,subprocess
from PIL import Image,ImageDraw
d=json.load(open('/tmp/np/sheet.json'))
done={5,18,20,60,63,76,80,82}
ids=[]
for k,v in d.items():
    if k.isdigit() and int(k) not in done and int(k)<=95 and v.get('pages'):ids.append(int(k))
ids.sort()
eng=json.loads(subprocess.check_output(['node','-e',"const C=require('./tools/harness.js');const o={};for(let i=1;i<=95;i++){try{const g=new C.Game(i,1,{});o[i]=g.sc.ob}catch(e){}}console.log(JSON.stringify(o))"]))
txt=open('/tmp/np/ob/engine.txt','w')
for i in ids:
    ob=eng.get(str(i))
    if ob: txt.write('%d: A=%s | L=%s\n'%(i,';'.join('%sx%s'%(e[0],e[1]) for e in ob['A']),';'.join('%sx%s'%(e[0],e[1]) for e in ob['L'])))
groups=[ids[i:i+3] for i in range(0,len(ids),3)]
for gi,g in enumerate(groups):
    ims=[]
    for i in g:
        p=d[str(i)]['pages'][0]
        im=Image.open('/tmp/np/ocr/full%d.png'%p).convert('RGB');W,H=im.size
        c=im.crop((0,int(H*0.27),int(W*0.46),int(H*0.99)))
        c=c.resize((int(c.width*0.62),int(c.height*0.62)))
        dr=ImageDraw.Draw(c);dr.rectangle((0,0,150,26),fill=(255,255,0));dr.text((6,6),'SCEN %d'%i,fill=(0,0,0))
        ims.append(c)
    w=sum(x.width for x in ims);h=max(x.height for x in ims)
    m=Image.new('RGB',(w,h),(255,255,255));x0=0
    for x in ims:m.paste(x,(x0,0));x0+=x.width
    m.save('/tmp/np/ob/m%02d.png'%gi)
    print(gi,g)
