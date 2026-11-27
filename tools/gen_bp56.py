import sys,glob,json,re,os
sys.path.insert(0,'/home/claude/cce/tools')
from vsav2scen import extract,pieces
FORT={'Bunker':'bunker','Trench':'trench','Wire':'wire','Pillbox':'pillbox'}
TANKS={'AFV Leader'}
PACKS={'Pack_5':('Caída de Occidente','Europa occidental, 1940'),'Pack_6':('Operación León Marino','Inglaterra, 1940')}
def q(s): return "'"+s.replace("'","\\'")+"'"
out=[];tanks=[]
for pk,(pname,date) in PACKS.items():
    for f in sorted(glob.glob(f'xp/{pk}/*.vsav')):
        if os.environ.get('ONLY') and os.environ['ONLY'] not in f: continue
        m=re.match(r'.*/(\d+) - (.*)\.vsav',f);n=int(m.group(1));nm=m.group(2)
        try: e=extract(f)
        except Exception as ex: print('SKIP',n,nm,ex);continue
        ps=pieces(f)
        tm=[p for p in ps if p['name']=='Turn Marker'][0];time=(int(tm['x'])-756)//125
        ssr={}
        for s in 'AL':
            for it in e['ob'][s]:
                nme=it[0]
                if nme in FORT: it[0]=FORT[nme]
                elif nme.startswith('Minefield'): ssr['mines']=int(re.search(r'(\d+)',nme).group(1)); it[0]='mines'
                elif nme in TANKS: tanks.append((n,nme)); it[0]=None
                elif nme=='Suppressed': it[0]=None
            e['ob'][s]=[i for i in e['ob'][s] if i[0]]
        ob={s:'['+','.join('['+q(i[0])+','+str(i[1])+(',{'+','.join(f"{k}:{v}" for k,v in i[2].items())+'}' if len(i)>2 else '')+']' for i in e['ob'][s])+']' for s in 'AL'}
        cj=lambda c:("'all'" if c=='all' else json.dumps(c))
        sd=e['sd'];sur=e['surrender']
        out.append(f"""{{id:{n}, pack:{q(pname)}, name:{q(nm)}, date:{q(date)}, map:'{e['board']}', nat:{{A:'{e['nats']['A']}',L:'{e['nats']['L']}'}}, edge:{{A:'L',L:'R'}},
 year:1940, vp:0, q:{{A:'{e['q']['A']}',L:'{e['q']['L']}'}}, orders:{{A:{e['orders']['A']},L:{e['orders']['L']}}}, posture:{{A:'attack',L:'defend'}}, init:'A', time:{time}, sd:{sd},
 obj:{{open:{json.dumps(e['open'])}, A:null, L:null{(', exclude:'+json.dumps(e['exclude'])) if e['exclude'] else ''}}}, control:{{A:{cj(e['control']['A'])},L:{cj(e['control']['L'])}}}, surrender:{{A:{sur.get('A',8)},L:{sur.get('L',8)}}},
 deploy:{{mode:'seq', first:'L', L:{{depth:7}}, A:{{depth:2}}}},
 ob:{{A:{ob['A']},
     L:{ob['L']}}}, first:'A',
 ssr:{{{','.join(f'{k}:{v}' for k,v in ssr.items())}}},
 notes:["Escenario de {pname} (pieza de tanque, reglas especiales, PV iniciales, postura, iniciativa y despliegue no incluidos: valores aproximados). Terreno del mapa {e['board']} clasificado automáticamente."]}}""")
        print(n,nm,e['board'],'time',time)
open('/tmp/claude-0/-home-claude/6e4159d3-2620-519a-81ae-913dacabbbd2/scratchpad/bp56'+os.environ.get('ONLY','')+'.txt','w').write(',\n'.join(out))
print('tanks omitted',tanks)
