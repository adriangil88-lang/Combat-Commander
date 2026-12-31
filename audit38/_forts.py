import sys,json;sys.path.insert(0,'/home/claude/combat-commander/audit38')
from vsav import forts
print(json.dumps(forts(sys.argv[1])))
