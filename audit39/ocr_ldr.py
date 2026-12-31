import json,subprocess,sys
from PIL import Image,ImageOps
import numpy as np
def ocr(im,psm=7):
    im.save('/tmp/ldr/_c.png')
    r=subprocess.run(['tesseract','/tmp/ldr/_c.png','-','--psm',str(psm),'-c','tessedit_char_whitelist=0123456789'],capture_output=True,text=True).stdout.strip()
    return r
def prep(im,thr,inv):
    g=im.convert('L');a=np.array(g)
    b=(a<thr) if not inv else (a>thr)
    out=Image.fromarray(np.where(b,0,255).astype('uint8'))
    out=ImageOps.expand(out,20,255);return out.resize((out.width*2,out.height*2))
def read(fn,broken):
    im=Image.open(fn).convert('RGB')
    res={}
    box_m=(290,20,426,115)
    res['ml']=ocr(prep(im.crop(box_m),110,False if not broken else True) if not broken else prep(im.crop(box_m),200,True))
    for k,(x0,x1) in (('fp',(30,150)),('r',(160,270)),('mv',(280,400))):
        res[k]=ocr(prep(im.crop((x0,315,x1,415)),110,False),10 if False else 8)
    res['cmd']=ocr(prep(im.crop((300,170,390,260)),110,False),10)
    return res
if __name__=='__main__':
    meta=json.load(open('/tmp/ldr/meta.json'))
    out={}
    for i,desc,nm in meta:
        out[nm]={'desc':desc,'f':read('/tmp/ldr/f%d.img'%i,False),'b':read('/tmp/ldr/b%d.img'%i,True)}
    json.dump(out,open('/tmp/ldr/ocr.json','w'),ensure_ascii=False)
    print(out.get('Cpt. Weir'))
