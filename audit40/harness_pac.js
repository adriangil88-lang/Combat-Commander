// Arnés del motor de Combat Commander: Pacific (extrae el motor del HTML generado; sin UI)
const fs=require('fs'),vm=require('vm');
const html=fs.readFileSync('/home/claude/cce/CombatCommanderPacifico.html','utf8');
const a=html.indexOf('<script>const DATA=')+8;const b=html.indexOf('const UI=');
let code=html.slice(a,b).replace(/^'use strict';/,'');
const ctx={process:{env:process.env},console,Math,JSON,Set,Map,Object,Array,Error,Infinity,Number,String};vm.createContext(ctx);
vm.runInContext(code+`\n;globalThis.Game=Game;globalThis.SCEN=SCEN;globalThis.AI=typeof AI!=='undefined'?AI:undefined;globalThis.CAT=typeof CAT!=='undefined'?CAT:undefined;for(const k of ['ALLHEX','NB','TER','CARDS','hexDist','HANDSIZE','DISCLIM','SUPPORT','FORTES','esName','mulberry','OBJCHITS','RADIO','FORTCV'])try{globalThis[k]=eval(k);}catch(e){}`,ctx,{filename:'pacific.js'});
module.exports=ctx;
