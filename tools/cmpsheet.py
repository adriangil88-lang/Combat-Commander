import json,sys
R=json.load(open('/tmp/np/sheet.json'))
G={str(g['id']):g for g in json.load(open('/tmp/np/game_sc.json'))}
def cmp(g,d):
    diffs=[]
    if d.get('year') and g['year']!=d['year']:diffs.append(('year',g['year'],d['year']))
    if d.get('vp') is not None and g['vp']!=d['vp']:diffs.append(('vp',g['vp'],d['vp']))
    if d.get('time') is not None and (g['time'],g['sd'])!=(d['time'],d['sd']):diffs.append(('time',(g['time'],g['sd']),(d['time'],d['sd'])))
    for k in ('A','L'):
        if k in d['q'] and (g['q'][k].lower()!=d['q'][k][0].lower() or g['orders'][k]!=d['q'][k][1]):diffs.append(('q'+k,(g['q'][k],g['orders'][k]),d['q'][k]))
        if k in d['posture'] and g['posture'][k]!=d['posture'][k]:diffs.append(('post'+k,g['posture'][k],d['posture'][k]))
    if d.get('init') and {'axis':'A','allies':'L','allied':'L'}[d['init']]!=g['init']:diffs.append(('init',g['init'],d['init']))
    return diffs
if __name__=='__main__':
    for vf in (False,True):
        n=tot=0
        for gid,d in R.items():
            g=G.get(gid)
            if not g or g['approx']!=vf:continue
            df=cmp(g,d);tot+=1;n+=bool(df)
            if df and not vf:print(gid,g['name'][:22],df)
        print('approx' if vf else 'verified',tot,'with diffs',n)
