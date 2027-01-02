/* Standalone diagnostic module. Does not modify the PLS estimator or input. */
const OUTLIER_VERSION='1.0';
const outlierDefaults=()=>({z:3,mad:3.5,iqr:1.5,prob:.99,scope:'model'});
const odMean=a=>a.reduce((s,v)=>s+(v-a[0])/a.length,0)+a[0];
const odQ=(a,p)=>{const h=(a.length-1)*p,i=Math.floor(h);return a[i]+(a[Math.min(i+1,a.length-1)]-a[i])*(h-i)};
const odNorm=a=>Math.sqrt(a.reduce((s,v)=>s+v*v,0));
const odDot=(a,b)=>a.reduce((s,v,i)=>s+v*b[i],0);
function odQR(columns){
 const Q=[];
 for(const c of columns){
  const norm=odNorm(c);if(!(norm>0&&Number.isFinite(norm)))throw Error('Kolom konstan atau skala tidak stabil.');
  let v=c.map(x=>x/norm);
  for(let pass=0;pass<2;pass++)for(const q of Q){const d=odDot(v,q);v=v.map((x,i)=>x-d*q[i])}
  const r=odNorm(v);if(!(r>1e-8))throw Error('Matriks rank-deficient atau hampir singular; tidak memakai invers semu.');
  Q.push(v.map(x=>x/r));
 }
 return Q;
}
function odStandard(a){const m=odMean(a),s=Math.max(...a.map(v=>Math.abs(v-m)));if(!(s>0&&Number.isFinite(s)))throw Error('Kolom konstan atau skala tidak stabil.');return a.map(v=>(v-m)/s)}
// Regularized lower incomplete gamma, for chi-square CDF.
function odLogGamma(z){const c=[676.5203681218851,-1259.1392167224028,771.3234287776531,-176.6150291621406,12.507343278686905,-.13857109526572012,9.984369578019572e-6,1.5056327351493116e-7];if(z<.5)return Math.log(Math.PI)-Math.log(Math.sin(Math.PI*z))-odLogGamma(1-z);z--;let a=.9999999999998099;for(let i=0;i<c.length;i++)a+=c[i]/(z+i+1);const t=z+7.5;return .5*Math.log(2*Math.PI)+(z+.5)*Math.log(t)-t+Math.log(a)}
function odGamma(a,x){if(x<=0)return 0;const f=Math.exp(a*Math.log(x)-x-odLogGamma(a));if(x<a+1){let t=1/a,s=t;for(let i=1;i<10000;i++){t*=x/(a+i);s+=t;if(Math.abs(t)<Math.abs(s)*1e-14)break}return Math.min(1,s*f)}let b=x+1-a,c=1e300,d=1/b,h=d;for(let i=1;i<10000;i++){const an=-i*(i-a);b+=2;d=an*d+b;if(Math.abs(d)<1e-300)d=1e-300;c=b+an/c;if(Math.abs(c)<1e-300)c=1e-300;d=1/d;const del=d*c;h*=del;if(Math.abs(del-1)<1e-14)break}return Math.max(0,1-f*h)}
function odChi(p,df){let a=0,b=df+10*Math.sqrt(2*df)+30;while(odGamma(df/2,b/2)<p)b*=2;for(let i=0;i<70;i++){const m=(a+b)/2;if(odGamma(df/2,m/2)<p)a=m;else b=m}return (a+b)/2}
function odScan(P,options={}){
 const o={...outlierDefaults(),...options};
 if(![o.z,o.mad,o.iqr].every(v=>Number.isFinite(v)&&v>0)||![.95,.975,.99,.999].includes(o.prob)||!['model','numeric'].includes(o.scope))throw Error('Ambang atau cakupan tidak valid.');
 const D=normalize(P),n=D.rows.length;
 if(n>20000||D.cols.length>1000)throw Error('Batas diagnostik: 20.000 baris dan 1.000 kolom.');
 const scope=o.scope==='model'?[...new Set(P.nodes.flatMap(v=>v.items))]:D.cols.map((_,j)=>j).filter(j=>D.rows.some(r=>Number.isFinite(r[j]))&&!D.rows.some(r=>r[j]!=null&&!Number.isFinite(r[j])));
 if(!scope.length)throw Error('Tidak ada indikator/kolom numerik pada cakupan. Pilih seluruh kolom numerik atau susun model.');
 if(scope.length*n>500000)throw Error('Batas diagnostik: 500.000 sel pada cakupan.');
 const rows=D.rows.map((_,i)=>({id:i+1,flags:[],md:null,ols:[]})),columns=[],notes=[];
 const flag=(i,method,label,val,threshold,column=null)=>rows[i].flags.push({method,label,val,threshold,column});
 for(const j of scope){
  const a=D.rows.flatMap((r,i)=>Number.isFinite(r[j])?[[r[j],i]]:[]),v=a.map(x=>x[0]),s=[...v].sort((a,b)=>a-b);
  if(v.length<3){notes.push(D.cols[j]+': N < 3; diagnostik univariat tidak tersedia.');continue}
  const m=odMean(v),sd=odNorm(v.map(x=>x-m))/Math.sqrt(v.length-1),med=odQ(s,.5),mad=odQ(v.map(x=>Math.abs(x-med)).sort((a,b)=>a-b),.5),q1=odQ(s,.25),q3=odQ(s,.75),iq=q3-q1,lo=q1-o.iqr*iq,hi=q3+o.iqr*iq;
  const zOK=sd>0&&Number.isFinite(sd),madOK=mad>0&&Number.isFinite(mad),iqOK=iq>0&&Number.isFinite(iq)&&Number.isFinite(lo)&&Number.isFinite(hi);
  columns.push({j,name:D.cols[j],n:v.length,min:s[0],max:s.at(-1),median:med,q1,q3,lo:iqOK?lo:null,hi:iqOK?hi:null,whiskerLo:iqOK?s.find(x=>x>=lo):null,whiskerHi:iqOK?s.findLast(x=>x<=hi):null,mad,sd,iq,missing:n-v.length,zOK,madOK,iqOK});
  if(!zOK||!madOK||!iqOK)notes.push(D.cols[j]+': '+[!zOK?'SD nol/tidak stabil':null,!madOK?'MAD nol/tidak stabil':null,!iqOK?'IQR nol/tidak stabil':null].filter(Boolean).join('; ')+' — metode terkait dilewati.');
  for(const [x,i] of a){if(zOK&&Math.abs((x-m)/sd)>o.z)flag(i,'Z',D.cols[j],(x-m)/sd,o.z,j);if(madOK&&Math.abs(.6744897501960817*(x-med)/mad)>o.mad)flag(i,'MAD-Z',D.cols[j],.6744897501960817*(x-med)/mad,o.mad,j);if(iqOK&&(x<lo||x>hi))flag(i,'IQR',D.cols[j],x,x<lo?lo:hi,j)}
 }
 let md={n:0,p:scope.length,cut:null,status:'Tidak tersedia'};
 const complete=D.rows.flatMap((r,i)=>scope.every(j=>Number.isFinite(r[j]))?[i]:[]);md.n=complete.length;
 try{
  if(complete.length<=scope.length+1||scope.length>80||complete.length*scope.length**2>3e7)throw Error('N/p atau biaya komputasi tidak memadai.');
  const Q=odQR(scope.map(j=>odStandard(complete.map(i=>D.rows[i][j]))));md.cut=odChi(o.prob,scope.length);md.status='OK';
  complete.forEach((i,k)=>{const d=(complete.length-1)*Q.reduce((s,q)=>s+q[k]**2,0);rows[i].md=d;if(d>md.cut)flag(i,'D²','Multivariat',d,md.cut)});
 }catch(e){md.status=e.message;notes.push('Mahalanobis: '+e.message)}
 let ols={n:0,equations:[],status:'Tidak tersedia'},eligible=[];
 try{
  const ctx=setup(P),f=ctx.fit(range(ctx.n),undefined,true),scores=projected(ctx,f);
  eligible=ctx.data.audit.kept.map(i=>i+1);ols.n=ctx.n;ols.status='Tahap 1 (tanpa produk interaksi)';
  for(let y=0;y<ctx.par.length;y++){
   const a=ctx.par[y];if(!a.length)continue;const k=a.length+1,label=P.nodes[y].code;let eq={target:label,k,n:ctx.n,status:'OK',cook:4/ctx.n,leverage:2*k/ctx.n};ols.equations.push(eq);
   try{
    if(ctx.n<=k)throw Error('df residual tidak positif.');
    const Q=odQR([Array(ctx.n).fill(1),...a.map(i=>scores[i])]),Y=scores[y],pred=Array(ctx.n).fill(0);
    for(const q of Q){const b=odDot(q,Y);q.forEach((v,i)=>pred[i]+=v*b)}
    const e=Y.map((v,i)=>v-pred[i]),mse=odDot(e,e)/(ctx.n-k);
    eligible.forEach((id,i)=>{const h=Q.reduce((s,q)=>s+q[i]**2,0),c=mse>1e-14&&h<1-1e-10?e[i]**2*h/(k*mse*(1-h)**2):null;rows[id-1].ols.push({label,h,cook:c});if(h>eq.leverage)flag(id-1,'Leverage',label,h,eq.leverage);if(c!=null&&c>eq.cook)flag(id-1,'Cook',label,c,eq.cook)});
    if(mse<=1e-14)eq.status='Residual nyaris nol; Cook tidak tersedia.';
   }catch(e){eq.status=e.message;notes.push('OLS '+label+': '+e.message)}
  }
 }catch(e){ols.status=e.message;notes.push('Diagnostik struktural: '+e.message)}
 return {version:OUTLIER_VERSION,options:o,n,scope,columns,md,ols,eligible,rows,notes};
}
function odCompare(P,ids,reason,progress=()=>{}){
 if(!Array.isArray(ids)||!ids.length||new Set(ids).size!==ids.length||!ids.every(i=>Number.isInteger(i)&&i>=1&&i<=P.rows.length)||typeof reason!=='string'||!reason.trim())throw Error('Pilih observasi unik dan isi alasan sebelum membandingkan.');
 const original=prepare(P),eligible=new Set(original.audit.kept.map(i=>i+1));
 if(ids.some(i=>!eligible.has(i)))throw Error('Observasi terpilih tidak masuk sampel analisis utama.');
 const remove=new Set(ids),alt={...P,rows:P.rows.filter((_,i)=>!remove.has(i+1))};
 const baseline=inference(P,i=>progress('Semua data',i)),alternative=inference(alt,i=>progress('Tanpa pilihan',i));
 const name=i=>P.nodes[i].code,path=p=>p.map(name).join(' → '),effects=[],metrics=[];
 const entry=(stage,label,a,b)=>{const diff=a?.[0]!=null&&b?.[0]!=null?b[0]-a[0]:null;effects.push({stage,label,a,b,delta:diff})};
 baseline.effects.forEach(([type,p],i)=>entry('Tahap 1',type+' · '+path(p),baseline.stats[i],alternative.stats[i]));
 const A=baseline.interaction,B=alternative.interaction;
 if(A?.multi&&B?.multi){
  for(const eq of A.equations){const other=B.equations.find(e=>e.y===eq.y);eq.parents.forEach((x,i)=>entry('Tahap 2',path([x,eq.y]),A.stats[eq.mainIdx[i]],B.stats[other.mainIdx[i]]));metrics.push(['R² tahap 2',name(eq.y),eq.r,other.r]);}
  for(const t of A.links){const u=B.links.find(v=>v.x===t.x&&v.y===t.y&&v.m===t.m);const label=name(t.x)+' × '+name(t.m)+' → '+name(t.y);entry('Tahap 2',label,A.stats[t.idx],B.stats[u.idx]);metrics.push(['Interaksi per SD moderator',label,t.raw,u.raw]);t.slopeIdx.forEach((j,k)=>entry('Kondisional',label+' · '+[-1,0,1][k]+' SD',A.stats[j],B.stats[u.slopeIdx[k]]))}
  A.conditional.forEach((t,i)=>t.idx.forEach((j,k)=>entry('Kondisional','Mediasi '+path(t.path)+' | '+name(t.w)+' '+[-1,0,1][k]+' SD',A.stats[j],B.stats[B.conditional[i].idx[k]])));
  A.indices.forEach((t,i)=>entry('Kondisional','Indeks '+path(t.path)+' | '+name(t.w),A.stats[t.idx],B.stats[B.indices[i].idx]));
 }else if(A&&B){
  if(JSON.stringify(A.levels)!==JSON.stringify(B.levels)||A.stats.length!==B.stats.length)throw Error('Level moderator berubah; pembandingan koefisien tidak setara.');
  const h=P.mod,cat=h.col!=null,labels=cat?A.levels.slice(1).map(l=>P.cols[h.col]+' ['+l+' vs '+A.levels[0]+']'):[name(h.m),...(h.extra||[]).map(name)],base=A.parents.map(name);
  if(cat)base.push(...labels);
  const terms=[...base,...labels.map(l=>name(h.x)+' × '+l)];terms.forEach((t,i)=>entry('Tahap 2',t+' → '+name(h.y),A.stats[i],B.stats[i]));
  const levels=cat?A.levels:['−1 SD','0 SD','+1 SD'];levels.forEach((l,i)=>entry('Kondisional',path([h.x,h.y])+' · '+l,A.stats[terms.length+i],B.stats[terms.length+i]));if(!cat){labels.forEach((l,i)=>metrics.push(['Interaksi per SD moderator',name(h.x)+' × '+l+' → '+name(h.y),A.stats[base.length+i][0]/A.scales[i],B.stats[base.length+i][0]/B.scales[i]]));(h.extra||[]).forEach((m,j)=>levels.forEach((l,i)=>entry('Kondisional',path([h.x,h.y])+' | '+name(m)+' · '+l,A.stats[terms.length+levels.length+3*j+i],B.stats[terms.length+levels.length+3*j+i])))}metrics.push(['R² tahap 2',name(h.y),A.r,B.r]);
 }
 baseline.r2.forEach((r,i)=>{if(r!=null)metrics.push(['R² tahap 1',name(i),r,alternative.r2[i]])});
 baseline.B.forEach((b,i)=>b.forEach(j=>metrics.push(['Loading',name(i)+' · '+P.cols[baseline.J[j]],baseline.L[i][j],alternative.L[i][j]])));
 const keptMap=P.rows.map((_,k)=>k+1).filter(k=>!remove.has(k));
 const delta=metrics.map(([type,label,a,b])=>[type,label,a,b,a==null||b==null?null:b-a]);
 return {version:OUTLIER_VERSION,ids:[...ids].sort((a,b)=>a-b),reason:reason.trim(),nA:baseline.n,nB:alternative.n,boot:P.opt.boot,seed:P.opt.seed,ci:P.opt.ci,badA:baseline.bad,badB:alternative.bad,effects,metrics:delta,keptA:baseline.audit.kept.map(i=>i+1),keptB:alternative.audit.kept.map(i=>keptMap[i])};
}
