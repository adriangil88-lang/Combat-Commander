import sys,shutil,subprocess
sp='/tmp/claude-0/-home-claude/6e4159d3-2620-519a-81ae-913dacabbbd2/scratchpad/'
p='/home/claude/cce/src/scen.js'
shutil.copy(p,sp+'scen_last_good.js')
b=open(sys.argv[1]).read()
s=open(p).read()
k=s.rstrip().rfind('\n);')
s2=s[:k].rstrip()+',\n'+b+'\n'+s[k+1:]
open(p,'w').write(s2)
r=subprocess.run(['node','-e',"const fs=require('fs');new Function(fs.readFileSync('%s','utf8').replace(/^const /gm,'var ')+';return SCEN.length')()"%p],capture_output=True,text=True)
if r.returncode: shutil.copy(sp+'scen_last_good.js',p);print('SYNTAX FAIL, restored',r.stderr[:300]);sys.exit(1)
print('ok',len(s),'->',len(s2))
