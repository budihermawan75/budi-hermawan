import {transform,diagnostics,transpose,pearson} from './core.js';
self.onmessage=e=>{try{let {p,lo,hi,method,origin,integer,matrix,compare}=e.data;
function calculate(m,b){let t=transform(p.rows,lo,hi,m,origin,b),d=diagnostics(t.values);let corr=matrix?transpose(t.values).map((a,_,cols)=>cols.map(c=>pearson(a,c))):undefined;return {...p,...t,diagnostic:d,correlations:corr}}
if(compare){let out=[];for(let [m,b,label] of compare){try{let r=calculate(m,b);out.push({label,diagnostic:r.diagnostic})}catch(err){out.push({label,error:err.message})};self.postMessage({progress:out.length/compare.length})}self.postMessage({result:out})}else{self.postMessage({result:calculate(method,integer)})}}catch(e){self.postMessage({error:e.message})}}
