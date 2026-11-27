# Corrige los grupos de edificios (bg): sólo son edificios multi-hexágono los verificados a ojo sobre la imagen del mapa.
import json,sys
TRUE={
 '2':[['G7','H6']],
 '3':[['J7','K8'],['C8','D7']],'3w':[['J7','K8'],['C8','D7']],
 '4':[['E7','F6','F7','G7','H6','H7','I7'],['M3','N3'],['A7','B7']],
 '5':[['G3','G4'],['B6','C6']],
 '6':[['H2','H3','I3','J2','J3','J4','I5'],['D6','D7','E7'],['L1','L2'],['C1','D1'],['E2','F2'],['N1','N2','N3','N4'],['E5','F4']],
 '9':[['A9','B9']],
 '10':[['E5','F4','G5','H5'],['G3','H3'],['I6','J6'],['A2','B2','C3'],['B7','B8','C8'],['O3','O4','O5','O6']],
 '14':[['F9','F10']],
 '17':[['G1','G2','G3'],['H1','I1','I2','I3','J1','J2','K1','K2','K3'],['H4','H5','I5','I6','J4','J5','K5','L4','L5'],['G5','G6'],['L9','L10','M8','M9','M10','N7','N8','O8'],['E9','E10'],['F8','F9','F10']],
 '12':[['A5','A6'],['A7','B6'],['A10','B9']],
}
def fix(maps):
    for m,mp in maps.items():
        hx=mp['hexes']
        for h in hx.values(): h.pop('bg',None)
        for i,g in enumerate(TRUE.get(m,[]),1):
            for h in g:
                assert hx[h]['t']=='Building',(m,h)
                hx[h]['bg']=i
for p,get in (('build/data.json',lambda d:d['maps']['maps']),('build/maps.json',lambda d:d['maps'])):
    try:d=json.load(open(p))
    except FileNotFoundError: continue
    fix(get(d));json.dump(d,open(p,'w'));print('ok',p)
