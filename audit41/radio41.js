// Oráculo nº41d: Radio Table (módulo VASSAL 2.1, "CC Pacific - Radio Table.jpg") transcrita a mano vs RADIO del motor.
// Formato: 'tirada|tipo|fechas|coste'. Denied = "Artillery Denied" (coste 0).
const C=require('./harness_pac.js');
const T={
J:['4|75mm|44-45|1','5|75mm|42-43|1','10|81mm|44-45|2','11|81mm|42-43|2','9|105mm|42-45|3','3|150mm|42-45|4',
 '2|Denied|42-45|0','4|Denied|42-43|0','5|Denied|44-45|0','6|Denied|42-45|0','7|Denied|42-45|0','8|Denied|42-45|0','10|Denied|42-43|0','11|Denied|44-45|0','12|Denied|42-45|0'],
U:['2|75mm|42|3','3|75mm|42-43|3','4|75mm|42-44|3','6|81mm|42-45|4','8|105mm|45|5','10|105mm|44|5','11|105mm|43|5','12|105mm|42|5','11|155mm|45|6','12|155mm|44|6',
 '2|Denied|43-45|0','3|Denied|44-45|0','4|Denied|45|0','5|Denied|42-45|0','7|Denied|42-45|0','8|Denied|42-44|0','9|Denied|42-45|0','10|Denied|42-43,45|0','11|Denied|42,44|0','12|Denied|43,45|0'],
C:['2|76mm|42-45|3','4|76mm|45|3','5|76mm|44|3','6|76mm|43|3','8|88mm|42-45|4','9|88mm|42|4','11|88mm|43|4','12|88mm|44|4','10|114mm|45|5','11|114mm|42|5',
 '3|Denied|42-45|0','4|Denied|42-44|0','5|Denied|42-43,45|0','6|Denied|42,44-45|0','7|Denied|42-45|0','9|Denied|43-45|0','10|Denied|42-44|0','11|Denied|44-45|0','12|Denied|42-43,45|0']};
const viol=[];let hits=0;
for(const n of ['J','U','C']){
  const want=new Set(T[n]);const got=new Set();
  for(const r of Object.keys(C.RADIO[n]))for(const [k,d,c] of C.RADIO[n][r])got.add(`${r}|${k.replace('Radio:','')}|${d}|${c}`);
  hits+=want.size;
  for(const w of want)if(!got.has(w))viol.push(`${n}: la tabla tiene ${w} y el motor no`);
  for(const g of got)if(!want.has(g))viol.push(`${n}: el motor tiene ${g} y la tabla no`);}
console.log(JSON.stringify({celdas_comprobadas:hits,violaciones:viol.length,viol,skipped_unverified:['RADIO: el uso (sin fuego propio previo, un solo radio por turno, etc.) se verifica en oracle41/38, no aquí','RADIO-ORIGEN: la imagen del módulo es una hoja GMT (Radio Tables); no es el texto del Playbook, pero coincide con la contraportada citada']},null,1));
