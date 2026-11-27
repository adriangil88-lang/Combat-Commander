import sys,glob,json,re
sys.path.insert(0,'/home/claude/cce/tools')
from vsav2scen import extract
FORT={'Bunker':'bunker','Trench':'trench','Wire':'wire','Pillbox':'pillbox','Foxholes':'foxholes'}
def q(s): return "'"+s.replace("'","\\'")+"'"
# id: (carpeta, prefijo, nombre, lugar y fecha, año, pack)
P2=[(35,'035','Saliente de Spartakovka','Stalingrado, octubre de 1942',1942),(36,'036','Diablos del mar','Stalingrado, octubre de 1942',1942),(37,'037','Casa 31','Stalingrado, octubre de 1942',1942),
(38,'038','Ni un paso atrás','Stalingrado, septiembre de 1942',1942),(39,'039','Fortalezas de sangre y hierro','Stalingrado, octubre de 1942',1942),(40,'040','En la brecha','Stalingrado, noviembre de 1942',1942),
(41,'041','La casa del Comisario','Stalingrado, noviembre de 1942',1942),(42,'042','Desafío rumano','Stalingrado, noviembre de 1942',1942),(43,'043','La isla de Lyudnikov','Stalingrado, noviembre de 1942',1942),(44,'044','El Stalingrado del norte','Stalingrado, octubre de 1942',1942)]
P3=[(46,'046','Puente Pegaso','Normandía, 6 de junio de 1944',1944),(47,'047A','Tomar la punta (A)','Normandía, 6 de junio de 1944',1944),(147,'047B','Tomar la punta (B)','Normandía, 6 de junio de 1944',1944),
(48,'048','Widerstandsnest 61','Playa Omaha, 6 de junio de 1944',1944),(49,'049','Confusos en el laberinto','Normandía, junio de 1944',1944),(50,'050','Este hombre era bueno','Normandía, junio de 1944',1944),
(51,'051','La espera inquieta','Normandía, junio de 1944',1944),(52,'052','Los nuevos montañeses','Normandía, junio de 1944',1944),(53,'053','Hechos, no palabras','Normandía, junio de 1944',1944),
(54,'054','Al este por el noroeste','Normandía, junio de 1944',1944),(55,'055','Cementerio de las playas del norte','Normandía, junio de 1944',1944),(57,'057','Bingham debe resistir','Normandía, junio de 1944',1944),
(58,'058','Compagnie Scamaroni','Córcega, septiembre de 1943',1943),(59,'059','Cheuxd Up','Normandía, junio de 1944',1944),(60,'060','Old Hickory resiste','Mortain, agosto de 1944',1944),(61,'061','Rendirse ni hablar','Normandía, agosto de 1944',1944)]
def gen(sc,folder,pack,packname):
    n,pre,nm,date,yr=sc
    f=glob.glob(f'/home/claude/cce/xp/{folder}/{pre} -*.vsav')[0]
    e=extract(f); ssr={};notes=[]
    for s in 'AL':
        keep=[]
        for it in e['ob'][s]:
            nme=it[0]
            if nme in FORT: it[0]=FORT[nme]
            elif nme.startswith('Minefield'): ssr['mines']=int(re.search(r'(\d+)',nme).group(1)); it[0]='mines'
            elif nme=='Suppressed': continue
            keep.append(it)
        e['ob'][s]=keep
    cnt=lambda c:(99 if c=='all' else len(c))
    cA,cL=cnt(e['control']['A']),cnt(e['control']['L'])
    forts={s:sum(i[1] for i in e['ob'][s] if i[0] in('bunker','trench','wire','mines','foxholes','pillbox')) for s in 'AL'}
    if cA!=cL: d='A' if cA>cL else 'L'
    elif forts['A']!=forts['L']: d='A' if forts['A']>forts['L'] else 'L'
    else: d='L' if pack=='N' else 'L'
    at='A' if d=='L' else 'L'
    ob={s:'['+','.join('['+q(i[0])+','+str(i[1])+(',{'+','.join(f"{k}:{v}" for k,v in i[2].items())+'}' if len(i)>2 else '')+']' for i in e['ob'][s])+']' for s in 'AL'}
    cj=lambda c:("'all'" if c=='all' else json.dumps(c))
    sp={'A':'attack','L':'attack'};sp[d]='defend'
    notes=['Reglas especiales (SSR) y PV iniciales de este escenario no incluidos: no constan en los archivos del módulo. Despliegue, bordes de entrada y fecha aproximados.']
    ssrs=','.join(f'{k}:{v}' for k,v in ssr.items())
    ex=f", exclude:{json.dumps(e['exclude'])}" if e['exclude'] else ''
    sur=e['surrender']
    return f"""{{id:{n}, pack:{q(packname)}, name:{q(nm)}, date:{q(date)}, map:'{e['board']}', nat:{{A:'{e['nats']['A']}',L:'{e['nats']['L']}'}}, edge:{{A:'L',L:'R'}},
 year:{yr}, vp:0, q:{{A:'{e['q']['A']}',L:'{e['q']['L']}'}}, orders:{{A:{e['orders']['A']},L:{e['orders']['L']}}}, posture:{{A:'{sp['A']}',L:'{sp['L']}'}}, init:'{at}', time:0, sd:{e['sd']},
 obj:{{open:{json.dumps(e['open'] or ['rand'])}, A:null, L:null{ex}}}, control:{{A:{cj(e['control']['A'])},L:{cj(e['control']['L'])}}}, surrender:{{A:{sur.get('A',99)},L:{sur.get('L',99)}}},
 deploy:{{mode:'seq', first:'{d}', {at}:{{depth:2}}, {d}:{{depth:9}}}},
 ob:{{A:{ob['A']},
     L:{ob['L']}}}, first:'{at}',
 ssr:{{{ssrs}}},
 notes:{json.dumps(notes,ensure_ascii=False)}}}""", e
if __name__=='__main__':
    which=sys.argv[1]
    lst,folder,pk,pn=(P2,'Pack_2','S','Stalingrado') if which=='2' else (P3,'Pack_3','N','Normandía')
    out=[]
    for sc in lst:
        t,e=gen(sc,folder,pk,pn); out.append(t)
        print(sc[0],e['board'],e['nats'],'miss',e['missing'],'q',e['q'],'ord',e['orders'])
    open(f'/tmp/claude-0/-home-claude/6e4159d3-2620-519a-81ae-913dacabbbd2/scratchpad/pack{which}.txt','w').write(',\n'.join(out))
