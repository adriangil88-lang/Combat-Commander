import sys,glob,json,re
sys.path.insert(0,'/home/claude/cce/tools')
from vsav2scen import extract
FORT={'Bunker':'bunker','Trench':'trench','Wire':'wire','Pillbox':'pillbox'}
Q={'Inexperienced':'Green','Line':'Line','Elite':'Elite'}
PO={'Defense':'defend','Attack':'attack','Recon':'recon'}
# n: (nombre, fecha, año, ordenes A/L, q A/L, postura A/L, init, time, sd, surr A/L, vp, first, open, control A/L, deploy, notas)
T={
1:('Colina 133','Rusia, 1943',1943,(3,4),('Inexperienced','Line'),('Defense','Attack'),'A',0,7,(6,99),5,'A',['T'],('all',[]),dict(mode='seq',first='A',A=12,L=3),['Oleadas humanas: la mano soviética se reduce en 1 carta. Las unidades soviéticas eliminadas van a la pista de tiempo y no a la de bajas. Confusión de mando cuenta como Carga (no incluido).']),
2:('Comienza el Blitzkrieg','Frontera polaca, 2 de septiembre de 1939',1939,(3,3),('Line','Line'),('Attack','Defense'),'A',2,8,(7,9),-9,'A',['A','K'],([2],[1,3,4,5]),dict(mode='seq',first='L',A=None,L=None),['Los aliados empiezan en contenedor y 7 unidades empiezan suprimidas (no incluido). Despliegue aproximado.']),
3:('Claro de medianoche','Ardenas, Bélgica, diciembre de 1944',1944,(3,3),('Line','Line'),('Recon','Recon'),'A',0,7,(5,5),0,'A',['B','C','E','F'],([3],[5]),dict(mode='seq',first='A',A=4,L=4),['Alambradas aliadas en juego, hexágono H cerrado y francotirador del Eje en cada avance del tiempo (no incluido).']),
4:('Un puente demasiado lejos','Arnhem, Países Bajos, 18 de septiembre de 1944',1944,(4,3),('Elite','Elite'),('Attack','Defense'),'A',2,9,(11,10),-10,'A',['A','F','G','K'],([5],[1,2,3,4]),dict(mode='seq',first='L',A=2,L=7),['Objetivo W no se usa. Nadie sale voluntariamente; salir elimina.','Minas ocultas aliadas cuentan como alambre oculto; Confusión de mando del Eje cuenta como granada de mano (no incluido).']),
5:('Camino de la victoria','Módica, Sicilia, julio de 1943',1943,(3,3),('Inexperienced','Elite'),('Defense','Attack'),'L',2,8,(11,7),7,'L',['F','M'],('all',[]),dict(mode='seq',first='A',A=12,L=2),['Ruptura: empate del Eje rompe a 1 hex; empate de fuego defensivo aliado rompe la unidad (no incluido).']),
6:('Una estepa más allá','Rusia central, marzo de 1943',1943,(3,3),('Elite','Elite'),('Recon','Recon'),'A',6,11,(7,10),0,'A',['A','T'],([4],[3]),dict(mode='sim',A=4,L=4),['Despliegue simultáneo y oculto. Objetivos R y W no se usan; sin PV de salida y salir elimina.']),
7:('Señales en la nieve','Istmo de Carelia, finales de noviembre de 1939',1939,(3,4),('Line','Line'),('Defense','Attack'),'A',7,12,(5,9),5,'L',[],('all',[]),dict(mode='sim',A=None,L=None),['Objetivos aleatorios. Despliegue simultáneo y oculto; R y W no se usan; sin PV de salida.']),
8:('Códigos al amanecer','Le Touquet, Francia, 25 de junio de 1940',1940,(2,3),('Line','Line'),('Defense','Recon'),'L',0,5,(6,7),6,'L',['G','H'],([2,3,4,5],[1]),dict(mode='seq',first='A',A=9,L=2),['Obstrucción en cada hex igual a la distancia entre las fichas de tiempo y de muerte súbita (no incluido). Objetivos Q y R no se usan.']),
9:('Operación Mercurio','Rethymnon, Creta, 20 de mayo de 1941',1941,(3,2),('Line','Line'),('Attack','Defense'),'A',3,8,(9,8),-6,'A',['K','L'],([5],[1,2,3,4]),dict(mode='seq',first='L',A=2,L=8),['Asalto de fuego de élite del Eje puede usarse como granada de humo (no incluido).']),
10:('Operación Barbarroja','Afueras de Minsk, Bielorrusia, junio de 1941',1941,(3,3),('Line','Line'),('Recon','Recon'),'L',0,5,(7,9),0,'A',['V','W','X'],([],[1]),dict(mode='sim',A=4,L=4),['Los aliados revelan la carta superior antes del despliegue (no incluido). Despliegue simultáneo y oculto.']),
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
    out.append(f"""{{id:{100+n}, pack:'Torneo', name:{q(nm)}, date:{q(date)}, map:'{e['board']}', nat:{{A:'{e['nats']['A']}',L:'{e['nats']['L']}'}}, edge:{{A:'L',L:'R'}},
 year:{yr}, vp:{vp}, q:{{A:'{Q[qs[0]]}',L:'{Q[qs[1]]}'}}, orders:{{A:{ords[0]},L:{ords[1]}}}, posture:{{A:'{PO[pos[0]]}',L:'{PO[pos[1]]}'}}, init:'{init}', time:{time}, sd:{sd},
 obj:{{open:{json.dumps(opn)}, A:null, L:null{ex}}}, control:{{A:{cj(ctl[0])},L:{cj(ctl[1])}}}, surrender:{{A:{sur[0]},L:{sur[1]}}},
 deploy:{d},
 ob:{{A:{ob['A']},
     L:{ob['L']}}}, first:'{first}',
 ssr:{{{ssrs}}},
 notes:{json.dumps(notes,ensure_ascii=False)}}}""")
    print(n,e['missing'],e['orders'],ords,e['q'],qs,e['sd'],sd,e['surrender'],sur,e['open'],e['exclude'],e['control'],ctl)
open('/tmp/claude-0/-home-claude/6e4159d3-2620-519a-81ae-913dacabbbd2/scratchpad/bp7.txt','w').write(',\n'.join(out))
