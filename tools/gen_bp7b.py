import sys,glob,json,re
sys.path.insert(0,'/home/claude/cce/tools')
from vsav2scen import extract
FORT={'Bunker':'bunker','Trench':'trench','Wire':'wire','Pillbox':'pillbox'}
Q={'Inexperienced':'Green','Line':'Line','Elite':'Elite'}
PO={'Defense':'defend','Attack':'attack','Recon':'recon'}
# n: (nombre, fecha, año, ordenes A/L, q A/L, postura A/L, init, time, sd, surr A/L, vp, first, open, control A/L, deploy, notas)
T={
11:('La Villa Strangiato','Italia, 1943',1943,(4,3),('Line','Line'),('Defense','Attack'),'L',0,7,(11,9),20,'L',['U'],('all',[]),dict(mode='seq',first='A',A=6,L=2),['Los refuerzos y las reglas especiales del escenario no están incluidos.']),
12:('Sector Rojo A','Alemania, 1944',1944,(2,3),('Line','Line'),('Defense','Attack'),'L',3,8,(7,8),10,'L',['L','M'],('all',[]),dict(mode='seq',first='A',A=7,L=2),['Minas contra ingenieros, cargas de panzerfaust y salida solo por hexágonos de carretera (no incluido).']),
}
def q(s): return "'"+s.replace("'","\\'")+"'"
out=[]
for n,t in T.items():
    f=glob.glob(f'/home/claude/cce/xp/Pack_7/TBPS {n:02d} -*.vsav')[0]
    e=extract(f)
    nm,date,yr,ords,qs,pos,init,time,sd,sur,vp,first,opn,ctl,dep,notes=t
    ssr={}
    for s in 'AL':
        for it in e['ob'][s]:
            nme=it[0]
            if nme in FORT: it[0]=FORT[nme]
            elif nme.startswith('Minefield'): ssr['mines']=int(re.search(r'(\d+)',nme).group(1)); it[0]='mines'
            elif nme=='Suppressed': it[2:]=[]; it[0]=None
        e['ob'][s]=[i for i in e['ob'][s] if i[0]]
    if n in(4,6,7): ssr['noExit']="'both'"
    ob={s:'['+','.join('['+q(i[0])+','+str(i[1])+(',{'+','.join(f"{k}:{v}" for k,v in i[2].items())+'}' if len(i)>2 else '')+']' for i in e['ob'][s])+']' for s in 'AL'}
    cj=lambda c:("'all'" if c=='all' else json.dumps(c))
    if dep['mode']=='sim': d=f"{{mode:'sim', A:{{depth:{dep['A'] or 4}}}, L:{{depth:{dep['L'] or 4}}}}}"
    else:
        fs=dep['first']; ot='L' if fs=='A' else 'A'
        d=f"{{mode:'seq', first:'{fs}', {fs}:{{depth:{dep[fs] or 9}}}, {ot}:{{depth:{dep[ot] or 2}}}}}"
    ssrs=','.join(f'{k}:{v}' for k,v in ssr.items())
    ex=f", exclude:{json.dumps(e['exclude'])}" if e['exclude'] else ''
    notes=notes+['Escenario de torneo (Battle Pack 7). Bordes de entrada aproximados.']
    out.append(f"""{{id:{200+n}, pack:'Torneo', name:{q(nm)}, date:{q(date)}, map:'{e['board']}', nat:{{A:'{e['nats']['A']}',L:'{e['nats']['L']}'}}, edge:{{A:'L',L:'R'}},
 year:{yr}, vp:{vp}, q:{{A:'{Q[qs[0]]}',L:'{Q[qs[1]]}'}}, orders:{{A:{ords[0]},L:{ords[1]}}}, posture:{{A:'{PO[pos[0]]}',L:'{PO[pos[1]]}'}}, init:'{init}', time:{time}, sd:{sd},
 obj:{{open:{json.dumps(opn)}, A:null, L:null{ex}}}, control:{{A:{cj(ctl[0])},L:{cj(ctl[1])}}}, surrender:{{A:{sur[0]},L:{sur[1]}}},
 deploy:{d},
 ob:{{A:{ob['A']},
     L:{ob['L']}}}, first:'{first}',
 ssr:{{{ssrs}}},
 notes:{json.dumps(notes,ensure_ascii=False)}}}""")
    print(n,e['missing'],e['orders'],ords,e['q'],qs,e['sd'],sd,e['surrender'],sur,e['open'],e['exclude'],e['control'],ctl)
open('/tmp/claude-0/-home-claude/6e4159d3-2620-519a-81ae-913dacabbbd2/scratchpad/bp7b.txt','w').write(',\n'.join(out))
