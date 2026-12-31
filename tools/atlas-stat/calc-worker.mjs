import {calculate} from './stats.mjs';
import {METHODS,VERSION} from './engine.mjs';
self.onmessage=({data})=>{
 try{
  const {method,p}=data;
  if(!Object.hasOwn(METHODS,method)||!p||!Array.isArray(p.x)||p.x.length>5000||p.x.length<METHODS[method].min||!Array.isArray(p.y)||!Array.isArray(p.g)||!Array.isArray(p.P)||p.P.length>8||!Number.isFinite(p.mu)||Math.abs(p.mu)>Number.MAX_SAFE_INTEGER||(p.mu!==0&&Math.abs(p.mu)<1e-100)||[p.x,p.y,p.g,...p.P].some(a=>!Array.isArray(a)||a.length>5000||a.some(v=>typeof v!=='number'||!Number.isFinite(v)||Math.abs(v)>Number.MAX_SAFE_INTEGER||(v!==0&&Math.abs(v)<1e-100))))throw Error('Payload worker tidak sah');
  const need=METHODS[method].need,n=p.x.length;
  if((need==='pair'&&p.y.length!==n)||(['group','cat'].includes(need)&&(p.g.length!==n||p.g.some(v=>!Number.isInteger(v)||v<1||v>20)))||(need==='cat'&&p.x.some(v=>!Number.isInteger(v)||v<1||v>20))||(need==='multi'&&(p.P.length<2||(method==='multiple'&&n<=p.P.length+1)||p.P.some(a=>a.length!==n))))throw Error('Dimensi worker tidak sah');
  if(need==='group'||need==='cat'){let g=new Set(p.g);if(g.size<2||Math.max(...g)!==g.size)throw Error('Kode kategori tidak berurutan');if(need==='group'&&[...g].some(k=>p.g.filter(v=>v===k).length<2))throw Error('Kelompok kurang dari dua');if(['welch','student','mann','fisher'].includes(method)&&g.size!==2)throw Error('Diperlukan dua kelompok');if(need==='cat'){let a=new Set(p.x);if(a.size<2||Math.max(...a)!==a.size||(method==='fisher'&&a.size!==2))throw Error('Kode kategori baris tidak sah')}}
  self.postMessage({ok:true,version:VERSION,values:calculate(method,p)});
 }catch(e){self.postMessage({ok:false,error:String(e.message||'Analisis gagal').slice(0,180)})}
};
