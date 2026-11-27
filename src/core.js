// ===== Núcleo: geometría, terreno, línea de visión =====
'use strict';
const NATNAME={G:'Alemania',S:'Unión Soviética',U:'Estados Unidos',B:'Reino Unido',F:'Francia',I:'Italia',P:'Partisanos'};
const SIDENAME={A:'Eje',L:'Aliados'};
const OTHER={A:'L',L:'A'};
const MAPGEO={dx:DATA.maps.dx,dy:DATA.maps.dy,x0:DATA.maps.x0,y0:DATA.maps.y0,crop:DATA.maps.crop,sc:DATA.maps.sc};
const LETTERS='ABCDEFGHIJKLMNO';
function lab2cr(L){const c=L.charCodeAt(0)-65+3;const n=+L.slice(1);return [c,(c%2===1)?n+1:n+2];}
function cr2lab(c,r){if(c<3||c>17)return null;const n=(c%2===1)?r-1:r-2;if(n<1||n>10)return null;return String.fromCharCode(65+c-3)+n;}
function hexPx(L){const [c,r]=lab2cr(L);return [MAPGEO.x0+c*MAPGEO.dx, MAPGEO.y0+r*MAPGEO.dy+((c%2===1)?MAPGEO.dy/2:0)];}
function hexScreen(L){const [x,y]=hexPx(L);return [(x-MAPGEO.crop[0])*MAPGEO.sc,(y-MAPGEO.crop[1])*MAPGEO.sc];}
function cube(L){const [c,r]=lab2cr(L);const x=c,z=r-(c-(c&1))/2;return [x,-x-z,z];}
function hexDist(a,b){const p=cube(a),q=cube(b);return Math.max(Math.abs(p[0]-q[0]),Math.abs(p[1]-q[1]),Math.abs(p[2]-q[2]));}
const ALLHEX=[];for(let i=0;i<15;i++)for(let n=1;n<=10;n++)ALLHEX.push(LETTERS[i]+n);
const NB={};
for(const L of ALLHEX){const [c,r]=lab2cr(L);const d=(c%2===1)?[[0,-1],[0,1],[-1,0],[-1,1],[1,0],[1,1]]:[[0,-1],[0,1],[-1,-1],[-1,0],[1,-1],[1,0]];
 NB[L]=d.map(([a,b])=>cr2lab(c+a,r+b)).filter(x=>x);}
function adj(a,b){return NB[a].includes(b);}
// dirección de la rosa (1 arriba, 2 arriba-dcha, 3 abajo-dcha, 4 abajo, 5 abajo-izq, 6 arriba-izq)
function dirNeighbor(L,k){const [x,y]=hexPx(L);const ang=(-90+60*(k-1))*Math.PI/180;const tx=x+Math.cos(ang)*MAPGEO.dy,ty=y+Math.sin(ang)*MAPGEO.dy;
 const [c,r]=lab2cr(L);let best=null,bd=1e9;
 for(let dc=-1;dc<=1;dc++)for(let dr=-2;dr<=2;dr++){if(!dc&&!dr)continue;const cc=c+dc,rr=r+dr;
  const px=MAPGEO.x0+cc*MAPGEO.dx,py=MAPGEO.y0+rr*MAPGEO.dy+((cc%2===1)?MAPGEO.dy/2:0);const d=(px-tx)**2+(py-ty)**2;if(d<bd){bd=d;best=[cc,rr];}}
 return cr2lab(best[0],best[1]);} // null = fuera del mapa
const TER={Open:{mv:1,cv:0},Field:{mv:1,cv:0,hind:1},Orchard:{mv:1,cv:1,hind:2},Brush:{mv:2,cv:1,hind:3},Woods:{mv:2,cv:2,obs:1},Building:{mv:2,cv:3,obs:1},
 Gully:{mv:2,cv:1},Stream:{mv:3,cv:-1,water:1},Dyle:{mv:3,cv:-2,water:1,dyle:1},Marsh:{mv:3,cv:0,hind:1,water:1},Water:{mv:99,cv:0,imp:1,water:1},Rubble:{mv:2,cv:2,hind:3},CTrench:{mv:1,cv:4},Cemetery:{mv:1,cv:2,obs:1},Tank:{mv:1,cv:1,obs:1}};
const TERES={Open:'Campo abierto',Field:'Sembrado',Orchard:'Huerto',Brush:'Matorral',Woods:'Bosque',Building:'Edificio',Gully:'Barranco',Stream:'Arroyo',Dyle:'Río Dyle',Marsh:'Pantano',Water:'Agua',Rubble:'Escombros',CTrench:'Trinchera de comunicación',Cemetery:'Cementerio',Tank:'Tanque de almacenamiento'};
const FORTES={foxholes:'Pozos de tirador',trench:'Trinchera',bunker:'Búnker',pillbox:'Fortín',wire:'Alambrada',mines:'Minas'};
const FORTCV={foxholes:3,trench:4,pillbox:5,bunker:6};
function segDist(px,py,ax,ay,bx,by){const vx=bx-ax,vy=by-ay;const t=Math.max(0,Math.min(1,((px-ax)*vx+(py-ay)*vy)/(vx*vx+vy*vy)));const qx=ax+t*vx,qy=ay+t*vy;return [Math.hypot(px-qx,py-qy),t];}
function segInter(p1,p2,p3,p4){const d=(p2[0]-p1[0])*(p4[1]-p3[1])-(p2[1]-p1[1])*(p4[0]-p3[0]);if(Math.abs(d)<1e-9)return false;
 const t=((p3[0]-p1[0])*(p4[1]-p3[1])-(p3[1]-p1[1])*(p4[0]-p3[0]))/d;const u=((p3[0]-p1[0])*(p2[1]-p1[1])-(p3[1]-p1[1])*(p2[0]-p1[0]))/d;
 return t>0.001&&t<0.999&&u>0.08&&u<0.92;}
function segOverlap(p1,p2,p3,p4){ // ¿la recta p1-p2 discurre a lo largo del segmento p3-p4 (colineal con solapamiento)?
 const vx=p2[0]-p1[0],vy=p2[1]-p1[1],L=Math.hypot(vx,vy);if(!L)return false;
 const c3=((p3[0]-p1[0])*vy-(p3[1]-p1[1])*vx)/L,c4=((p4[0]-p1[0])*vy-(p4[1]-p1[1])*vx)/L;
 if(Math.abs(c3)>0.5||Math.abs(c4)>0.5)return false;
 const t3=((p3[0]-p1[0])*vx+(p3[1]-p1[1])*vy)/(L*L),t4=((p4[0]-p1[0])*vx+(p4[1]-p1[1])*vy)/(L*L);
 return (Math.min(Math.max(t3,t4),1)-Math.max(Math.min(t3,t4),0))*L>0.3*Math.hypot(p4[0]-p3[0],p4[1]-p3[1]);}
function edgeSeg(a,b){ // segmento del lado común entre a y b
 const [ax,ay]=hexPx(a),[bx,by]=hexPx(b);const mx=(ax+bx)/2,my=(ay+by)/2;const vx=bx-ax,vy=by-ay;const l=Math.hypot(vx,vy);
 const half=MAPGEO.dy/Math.sqrt(3)/2*1.0; // lado ~ R
 const R=MAPGEO.dy/Math.sqrt(3);const px=-vy/l,py=vx/l;return [[mx+px*R/2,my+py*R/2],[mx-px*R/2,my-py*R/2]];}

class Board{
 constructor(mapId,ssr){this.id=mapId;const m=DATA.maps.maps[mapId];this.h={};
  for(const L of ALLHEX){const s=m.hexes[L]||{t:'Open'};this.h[L]=Object.assign({},s);if(ssr&&ssr.noRoads){delete this.h[L].road;}}
  if(ssr&&ssr.terrain)for(const L in ssr.terrain)this.h[L].t=ssr.terrain[L];
  if(ssr&&ssr.beachhead)for(const L of ALLHEX)if(this.h[L].t==='Water')this.h[L].t='Dyle';/* N7.3 Barrera de agua */
  // T80 puentes (no vienen en los datos de VASSAL; identificados en las imágenes de los mapas)
  const BR={'10':{F6:'major'},'5':{G6:'minor'},'13':{C2:'minor'},'18':{H4:'major',H5:'major'},'38':{H5:'major',I6:'major'},'72':{O7:'minor'},'73':{D3:'minor',C8:'minor'}}[String(mapId)]||{};for(const L in BR){this.h[L].bridge=BR[L];if(BR[L]==='minor')this.h[L].t='Stream';}
  this.edges={};for(const [a,b,t] of m.edges){if(ssr&&ssr.noRoads&&t==='Road')continue;this.edges[a+'|'+b]=t;this.edges[b+'|'+a]=t;}
  this.links={};for(const [a,b,t] of (m.links||[])){if(ssr&&ssr.noRoads&&t==='road')continue;this.links[a+'|'+b]=t;this.links[b+'|'+a]=t;}
  this.objHex={};for(const L of ALLHEX)if(this.h[L].obj)this.objHex[this.h[L].obj]=L;
  if(ssr&&ssr.objSet){for(const L of ALLHEX)if(ssr.objSet[this.h[L].obj]){delete this.h[L].obj;}for(const n in ssr.objSet){this.h[ssr.objSet[n]].obj=+n;}this.objHex={};for(const L of ALLHEX)if(this.h[L].obj)this.objHex[this.h[L].obj]=L;}
  if(ssr&&ssr.lvObj){const o=this.objHex[ssr.lvObj.n];if(o)for(const x of this.bldHexes(o))this.h[x].lv=ssr.lvObj.lv;}}
 edge(a,b){return this.edges[a+'|'+b]||null;}
 link(a,b){return this.links[a+'|'+b]||null;}
 lv(L){return this.h[L].lv||0;}
 bldHexes(L){const g=this.h[L].bg;if(!g)return [L];return ALLHEX.filter(x=>this.h[x].bg===g);}
}
