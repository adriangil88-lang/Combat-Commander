import sys,zipfile
def decode(data):
    s=data.decode('latin1')
    assert s.startswith('!VCSK')
    s=s[5:]; key=int(s[:2],16)
    b=bytes.fromhex(s[2:]) if len(s)%2==0 else bytes.fromhex(s[2:-1])
    return bytes(x^key for x in b).decode('utf-8','replace')
if __name__=='__main__':
    z=zipfile.ZipFile(sys.argv[1]); print(decode(z.read('savedGame'))[:int(sys.argv[2]) if len(sys.argv)>2 else None])
