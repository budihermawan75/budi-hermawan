export const mean=a=>a.reduce((s,x)=>s+x,0)/a.length;
export const variance=a=>{if(a.length<2)return NaN;let m=mean(a);return a.reduce((s,x)=>s+(x-m)**2,0)/(a.length-1)};
export const sd=a=>Math.sqrt(variance(a));
export const transpose=a=>a[0].map((_,j)=>a.map(r=>r[j]));
export function pearson(a,b){if(a.length!==b.length||a.length<3)return NaN;let ma=mean(a),mb=mean(b),q=0,u=0,v=0;for(let i=0;i<a.length;i++){let x=a[i]-ma,y=b[i]-mb;q+=x*y;u+=x*x;v+=y*y}return u>0&&v>0?Math.max(-1,Math.min(1,q/Math.sqrt(u*v))):NaN}
// Deterministic midranks. Values within 1e-11 of the first value of a sorted tie group are tied.
export const RANK_TOLERANCE=1e-11;
export function ranks(a){let ix=a.map((_,i)=>i).sort((i,j)=>a[i]-a[j]),r=[];for(let i=0;i<ix.length;){let j=i+1;while(j<ix.length&&Math.abs(a[ix[j]]-a[ix[i]])<=RANK_TOLERANCE)j++;for(let k=i;k<j;k++)r[ix[k]]=(i+1+j)/2;i=j}return r}
const sum=a=>{let s=0,c=0;for(let x of a){let t=s+x;c+=Math.abs(s)>=Math.abs(x)?(s-t)+x:(x-t)+s;s=t}return s+c};
function totalVarianceStatus(v,itemVar){return !Number.isFinite(v)||v<=Math.max(Number.MIN_VALUE,1e-20*itemVar)?'zero_or_near_zero_total_variance':'ok'}
function alphaFrom(k,v,itemVar){return k<2||totalVarianceStatus(v,itemVar)!=='ok'?NaN:k/(k-1)*(1-itemVar/v)}
export function alpha(rows){if(rows.length<3||rows[0].length<2)return NaN;let cols=transpose(rows),v=variance(rows.map(sum)),itemVar=sum(cols.map(variance));return alphaFrom(cols.length,v,itemVar)}
export function diagnostics(rows){let cols=transpose(rows),k=cols.length,tot=rows.map(sum),vars=cols.map(variance),itemVar=sum(vars),totalVar=variance(tot),a=alphaFrom(k,totalVar,itemVar);
return {n:rows.length,alpha:a,alphaStatus:k<2?'fewer_than_two_items':totalVarianceStatus(totalVar,itemVar),items:cols.map((c,j)=>{let rest=tot.map((t,i)=>t-c[i]),restVar=variance(rest),deleted=alphaFrom(k-1,restVar,Math.max(0,itemVar-vars[j])),r=totalVarianceStatus(totalVar,itemVar)==='ok'?pearson(c,tot):NaN,corrected=totalVarianceStatus(restVar,Math.max(0,itemVar-vars[j]))==='ok'?pearson(c,rest):NaN,spearman=totalVarianceStatus(restVar,Math.max(0,itemVar-vars[j]))==='ok'?pearson(ranks(c),ranks(rest)):NaN;return {mean:mean(c),sd:Math.sqrt(vars[j]),r,corrected,spearman,deleted,deletedStatus:k<3?'fewer_than_two_items':totalVarianceStatus(restVar,Math.max(0,itemVar-vars[j]))}})}}
function qnormApprox(p){if(p===0)return -Infinity;if(p===1)return Infinity;if(!(p>0&&p<1))return NaN;
const a=[-39.69683028665376,220.9460984245205,-275.9285104469687,138.357751867269,-30.66479806614716,2.506628277459239],b=[-54.47609879822406,161.5858368580409,-155.6989798598866,66.80131188771972,-13.28068155288572],c=[-.007784894002430293,-.3223964580411365,-2.400758277161838,-2.549732539343734,4.374664141464968,2.938163982698783],d=[.007784695709041462,.3224671290700398,2.445134137142996,3.754408661907416];
const poly=(co,x)=>co.reduce((y,v)=>y*x+v,0);
if(p<.02425||p>1-.02425){let q=Math.sqrt(-2*Math.log(p<.02425?p:1-p)),z=poly(c,q)/(poly(d,q)*q+1);return p<.02425?z:-z}let q=p-.5,r=q*q;return poly(a,r)*q/(poly(b,r)*r+1)}
// Refine approximation against a high-order numerical normal-tail integral.
const glNodes=[-0.9982377097105591, -0.990726238699457, -0.9772599499837743, -0.9579168192137917, -0.9328128082786765, -0.9020988069688742, -0.8659595032122595, -0.8246122308333117, -0.7783056514265194, -0.7273182551899271, -0.6719566846141796, -0.6125538896679802, -0.5494671250951282, -0.4830758016861787, -0.413779204371605, -0.3419940908257585, -0.2681521850072537, -0.1926975807013711, -0.11608407067525521, -0.038772417506050816, 0.038772417506050816, 0.11608407067525521, 0.1926975807013711, 0.2681521850072537, 0.3419940908257585, 0.413779204371605, 0.4830758016861787, 0.5494671250951282, 0.6125538896679802, 0.6719566846141796, 0.7273182551899271, 0.7783056514265194, 0.8246122308333117, 0.8659595032122595, 0.9020988069688742, 0.9328128082786765, 0.9579168192137917, 0.9772599499837743, 0.990726238699457, 0.9982377097105591], glWeights=[0.004521277098536349, 0.010498284531153814, 0.016421058381906828, 0.022245849194166653, 0.027937006980023434, 0.03346019528254789, 0.03878216797447219, 0.04387090818567321, 0.04869580763507193, 0.0532278469839367, 0.05743976909939129, 0.061306242492928834, 0.06480401345660076, 0.06791204581523368, 0.07061164739128656, 0.07288658239580377, 0.07472316905796794, 0.07611036190062598, 0.07703981816424763, 0.07750594797842451, 0.07750594797842451, 0.07703981816424763, 0.07611036190062598, 0.07472316905796794, 0.07288658239580377, 0.07061164739128656, 0.06791204581523368, 0.06480401345660076, 0.061306242492928834, 0.05743976909939129, 0.0532278469839367, 0.04869580763507193, 0.04387090818567321, 0.03878216797447219, 0.03346019528254789, 0.027937006980023434, 0.022245849194166653, 0.016421058381906828, 0.010498284531153814, 0.004521277098536349];
function normalUpper(z){let b=Math.max(12,z+12),m=(z+b)/2,h=(b-z)/2,s=0;for(let i=0;i<glNodes.length;i++){let x=m+h*glNodes[i];s+=glWeights[i]*Math.exp(-x*x/2)/Math.sqrt(2*Math.PI)}return h*s}
export function qnorm(p){if(p===0)return -Infinity;if(p===1)return Infinity;if(!(p>0&&p<1))return NaN;if(p===.5)return 0;let q=p<.5?p:1-p,z=Math.abs(qnormApprox(q));for(let i=0;i<3;i++){let d=Math.exp(-z*z/2)/Math.sqrt(2*Math.PI);z+=(normalUpper(z)-q)/d}return p<.5?-z:z}
export const density=z=>Math.exp(-z*z/2)/Math.sqrt(2*Math.PI);
export function transformColumn(col,lo,hi,method='MSI',origin=1,integer=false){
 if(!Number.isInteger(lo)||!Number.isInteger(hi)||hi<=lo||hi-lo>99)throw Error('Rentang respons harus berupa bilangan bulat, maksimum 100 kategori.');
 if(col.some(v=>!Number.isInteger(v)||v<lo||v>hi))throw Error('Respons tidak sesuai rentang kategori.');
 if(!['MSI','MSRS','Z','MINMAX'].includes(method))throw Error('Metode tidak sah.');if(![0,1].includes(origin))throw Error('Origin harus 0 atau 1.');let n=col.length,counts=new Array(hi-lo+1).fill(0);col.forEach(v=>counts[v-lo]++);if(counts.filter(f=>f>0).length<2)throw Error('Item konstan: transformasi tidak dapat diestimasi.');
 let avg=mean(col),std=sd(col),obsMin=col.reduce((a,b)=>Math.min(a,b),Infinity),obsMax=col.reduce((a,b)=>Math.max(a,b),-Infinity);let acc=0,rows=counts.map((f,i)=>{let l=acc/n;acc+=f;let u=acc/n,p=f/n,m=(l+u)/2,zl=qnorm(l),zu=qnorm(u),z=qnorm(m),dl=density(zl),du=density(zu);let sv=f?method==='MSI'?(dl-du)/p:method==='MSRS'?z:method==='Z'?(lo+i-avg)/std:method==='MINMAX'?(lo+i-obsMin)/(obsMax-obsMin):lo+i:NaN;return {category:lo+i,f,p,l,u,m,zl,zu,z,dl,du,sv,score:NaN}});
 let shift=(method==='MSI'||method==='MSRS'), minSV=Math.min(...rows.filter(r=>r.f).map(r=>r.sv)); rows.forEach(r=>{if(r.f){r.score=shift?(r.sv-minSV)+origin:r.sv;if(integer)r.score=Math.round(r.score)}});let map=new Map(rows.filter(r=>r.f).map(r=>[r.category,r.score]));return {rows,values:col.map(v=>map.get(v)),empty:rows.filter(r=>!r.f).length,merged:new Set(map.values()).size<map.size}}
export function transform(rows,lo,hi,method,origin=1,integer=false){if(method==='RAW')return {values:rows.map(r=>r.slice()),details:[]};let ds=transpose(rows).map(c=>transformColumn(c,lo,hi,method,origin,integer));return {values:transpose(ds.map(d=>d.values)),details:ds}}
// A strict CSV/TSV parser; delimiter discovery ignores quoted content.
export function parseCSV(text){
 text=text.replace(/^\uFEFF/,'');let counts={',':0,';':0,'\t':0},quoted=false;
 for(let i=0;i<text.length;i++){let c=text[i];if(c==='"'){if(quoted&&text[i+1]==='"')i++;else quoted=!quoted}else if(!quoted&&(c==='\r'||c==='\n'))break;else if(!quoted&&c in counts)counts[c]++}
 let delim=Object.entries(counts).sort((a,b)=>b[1]-a[1])[0][0],rows=[],row=[],field='',mode='start';
 const finishField=()=>{row.push(field);field='';mode='start'};
 const finishRow=()=>{finishField();rows.push(row);row=[]};
 for(let i=0;i<text.length;i++){let c=text[i];if(mode==='quoted'){if(c==='"'){if(text[i+1]==='"'){field+='"';i++}else mode='closed'}else field+=c;continue}
 if(c===delim){finishField();continue}if(c==='\n'||c==='\r'){if(c==='\r'&&text[i+1]==='\n')i++;finishRow();continue}
 if(mode==='closed')throw Error('CSV: karakter tidak sah setelah kutip penutup.');
 if(c==='"'){if(mode!=='start')throw Error('CSV: kutip di tengah field.');mode='quoted'}else{field+=c;mode='plain'}}
 if(mode==='quoted')throw Error('CSV: kutip tidak ditutup.');if(field||row.length||mode==='closed')finishRow();
 return rows;
}
export function safeCSVText(v){return typeof v==='string'&&/^[\s]*[=+\-@\t\r\n]/.test(v)?"'"+v:v}
export const csv=rows=>rows.map(r=>r.map(v=>{let s=v==null?'':String(safeCSVText(v));return /[",\r\n]/.test(s)?'"'+s.replaceAll('"','""')+'"':s}).join(',')).join('\r\n');
