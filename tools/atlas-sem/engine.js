/* Continuous multi-link two-stage moderation; independent of DOM, used in worker and UI. */
function continuousLinks(P){
 const h=P.mod;
 if(!h)return [];
 if(h.links)return h.links;
 return h.col==null?[{x:h.x,y:h.y,m:h.m},...(h.extra||[]).map(m=>({x:h.x,y:h.y,m}))]:[];
}
function packMulti(links){
 if(!links.length)return undefined;
 return {...links[0],links:links.map(({x,y,m,only})=>({x,y,m,...(only?{only:true}:{})}))};
}
function validateMulti(P){
 const h=P.mod,L=h.links;
 if(!Array.isArray(L)||!L.length||L.length>12||h.col!=null||h.extra?.length)throw Error('Moderasi simultan: pilih 1–12 interaksi kontinu.');
 const seen=new Set(),has=(a,b)=>P.edges.some(e=>e[0]===a&&e[1]===b);
 for(const a of L){
  if(!a||a.only!=null&&typeof a.only!=='boolean'||![a.x,a.y,a.m].every(j=>Number.isInteger(j)&&P.nodes[j])||new Set([a.x,a.y,a.m]).size!==3||!has(a.x,a.y)||!has(a.m,a.y))throw Error('Setiap interaksi memerlukan X, M, Y berbeda dan jalur utama X→Y serta M→Y.');
  // X×M and M×X in the same equation are identical.
  const key=[a.y,Math.min(a.x,a.m),Math.max(a.x,a.m)].join(':');
  if(seen.has(key))throw Error('Interaksi duplikat (termasuk X×M dan M×X).');
  seen.add(key);
 }
 if(['x','y','m'].some(k=>h[k]!==L[0][k]))throw Error('Spesifikasi moderasi utama tidak konsisten.');
}
function multiSecond(P,scores,parents,beta1,paths,original){
 const L=P.mod.links,values=[],equations=[],links=[],conditional=[],indices=[],centers=[],scales=[];
 const append=v=>{let k=values.length;values.push(v);return k};
 const byTarget=new Map();
 for(const h of L){if(!byTarget.has(h.y))byTarget.set(h.y,[]);byTarget.get(h.y).push(h)}
 for(const [y,H] of byTarget){
  const a=parents[y],base=a.map(j=>scores[j]),Y=scores[y],prod=H.map(({x,m})=>scores[x].map((v,i)=>v*scores[m][i]));
  const scale=prod.map(v=>P.rules.scale==='z'?sd(v):1),center=prod.map(v=>P.rules.scale==='z'?mean(v):0);
  if(scale.some(v=>!(v>0&&Number.isFinite(v))))throw Error('SD produk interaksi tidak valid.');
  const design=[...base,...prod.map((v,j)=>v.map(x=>(x-center[j])/scale[j]))],f=regress(design,Y),r0=regress(base,Y).r;
  const k=a.length,offset=f.intercept-sum(center.map((c,i)=>c*f.beta[k+i]/scale[i]));
  const eq={y,parents:a,main:f.beta.slice(0,k),terms:[],r:f.r,r0,adj:1-(1-f.r)*(Y.length-1)/(Y.length-f.beta.length-1),f2:1-f.r>1e-12?Math.max(0,f.r-r0)/(1-f.r):null,intercept:f.intercept,offset,mainIdx:f.beta.slice(0,k).map(append)};
  H.forEach((h,i)=>{
   const raw=f.beta[k+i]/scale[i],b=f.beta[a.indexOf(h.x)],mainM=f.beta[a.indexOf(h.m)];
   // Other regressors (including other moderators) set to zero. If M appears
   // in another product, fixed other predictor=0; identical terms rejected.
   const slope=[-1,0,1].map(v=>b+v*raw);
   let t={...h,scale:scale[i],center:center[i],b:f.beta[k+i],raw,idx:append(f.beta[k+i]),slopeIdx:slope.map(append),lines:slope.map((s,j)=>[offset+(j-1)*mainM,s])};
   eq.terms.push(t);links.push(t);scales.push(scale[i]);centers.push(center[i]);
  });
  equations.push(eq);
 }
 // A conditional coefficient is a derivative of the fitted structural equation
 // at specified W and all remaining interacting predictors at zero.
 const coef=(a,b,w,z)=>{
  const e=equations.find(q=>q.y===b);
  if(!e)return beta1(a,b);
  let v=e.main[e.parents.indexOf(a)];
  for(const t of e.terms){
   if(t.x===a&&t.m===w||t.m===a&&t.x===w)v+=z*t.raw;
  }
  return v;
 };
 // Specific two-edge indirect paths; moderators must be external to path.
 // If both edges are moderated by W the indirect effect is quadratic: report
 // conditional estimates but do not label an index as constant.
 for(const p of paths.filter(p=>p.length===3)){
  const [x,m,y]=p;
  if(hierarchyEdge(P,x,m)||hierarchyEdge(P,m,y))continue;
  if(L.some(t=>p.includes(t.y)&&p.includes(t.x)&&p.includes(t.m)))continue;
  const mods=[...new Set(L.flatMap(t=>t.y===m?(t.x===x?[t.m]:t.m===x?[t.x]:[]):t.y===y?(t.x===m?[t.m]:t.m===m?[t.x]:[]):[]))].filter(w=>!p.includes(w));
  for(const w of mods){
   // Include reverse interaction orientation when W is entered as X.
   const a=links.find(t=>t.y===m&&(t.x===x&&t.m===w||t.m===x&&t.x===w));
   const b=links.find(t=>t.y===y&&(t.x===m&&t.m===w||t.m===m&&t.x===w));
   const eff=z=>coef(x,m,w,z)*coef(m,y,w,z);
   conditional.push({path:p,w,idx:[-1,0,1].map(z=>append(eff(z)))});
   if(Boolean(a)!==Boolean(b))indices.push({path:p,w,idx:append(a?a.raw*coef(m,y,w,0):b.raw*coef(x,m,w,0))});
  }
 }
 return original?{multi:true,values,equations,links,conditional,indices,counts:[],levels:[],scales,centers,additional:[]}: {values};
}

function hierarchyEdge(P,a,b){const L=P.mod?.links||[];return L.some(t=>t.only&&t.m===a&&t.y===b)&&!L.some(t=>t.x===a&&t.y===b);}

const baseRules=()=>({missing:'-99;NA;N/A',method:'drop',min:'',max:'',scale:'z',tail:'both',limit:.9})
function normalize(P){
 let rules={...baseRules(),...P.rules},codes=new Set(String(rules.missing).split(';').map(v=>v.trim().toUpperCase()))
 let miss=P.cols.map(()=>0),text=P.cols.map(()=>0),outside=P.cols.map(()=>0)
 let rows=P.rows.map(r=>r.map((v,j)=>{
 if(v==null||String(v).trim()===""||codes.has(String(v).trim().toUpperCase())){miss[j]++;return null}
 if(!Number.isFinite(v))text[j]++
 else if((rules.min!==''&&v<+rules.min)||(rules.max!==''&&v>+rules.max))outside[j]++
 return v
 }))
 return {...P,rules,rows,audit:{miss,text,outside}}
}
function prepare(input){
 let P=normalize(input),cols=P.nodes.flatMap(n=>n.items),{audit,rules}=P
 if(!['drop','mean'].includes(rules.method)||!['raw','z'].includes(rules.scale)||!['pos','neg','both'].includes(rules.tail)||![.85,.9].includes(rules.limit)||[rules.min,rules.max].some(x=>!Number.isFinite(+x))||rules.min!==''&&rules.max!==''&&+rules.min>=+rules.max)throw Error('Pengaturan data tidak valid.')
 if(new Set(cols).size!==cols.length||P.nodes.some(v=>!v.items.length||v.items.some(j=>!Number.isInteger(j)||j<0||j>=P.cols.length)||!['A','B',undefined].includes(v.mode)))throw Error('Periksa indikator berulang atau mode pengukuran.')
 let names=P.nodes.map(v=>v.code?.trim().toUpperCase()).filter(Boolean)
 if(new Set(names).size!==names.length||new Set(P.edges.map(e=>e.join(','))).size!==P.edges.length||P.edges.some(e=>e.length!==2||e.some(j=>!Number.isInteger(j)||!P.nodes[j])))throw Error('Periksa kode konstruk atau jalur ganda dan indeks model.')
 let errs=cols.filter(j=>audit.text[j]||audit.outside[j])
 if(errs.length)throw Error('Periksa tipe atau batas skala indikator '+errs.map(j=>P.cols[j]).join(', ')+'. Buka Pemeriksaan untuk mengatur kode hilang dan batas skala.')
 let means=[],imputed=0,kept=[]
 for(let j of cols){
 let v=P.rows.filter(r=>P.mod?.col==null||r[P.mod.col]!=null).map(r=>r[j]).filter(Number.isFinite)
 if(v.length<2||!(sd(v)>0))throw Error('Varians nol atau data tidak cukup pada '+P.cols[j])
 means[j]=mean(v)
 }
 P.rows=P.rows.filter((r,i)=>{
 if(P.mod?.col!=null&&r[P.mod.col]==null)return false
 for(let j of cols)if(r[j]==null){
 if(rules.method!=='mean')return false
 r[j]=means[j];imputed++
 }
 kept.push(i);return true
 })
 Object.assign(audit,{imputed,kept,means})
 return P
}
function quantile(s,p){let k=(s.length-1)*p,i=Math.floor(k);return s[i]+(k-i)*(s[Math.min(i+1,s.length-1)]-s[i])}
const sum=x=>x.reduce((a,b)=>a+b,0),mean=x=>sum(x)/x.length,dot=(a,b)=>a.reduce((v,x,i)=>v+x*b[i],0),mul=(a,x)=>a.map(r=>dot(r,x)),sq=x=>x*x,range=n=>Array.from({length:n},(_,i)=>i),sd=x=>{let m=mean(x);return Math.sqrt(x.reduce((a,b)=>a+(b-m)**2,0)/(x.length-1))},rng=s=>()=>((s=Math.imul(1664525,s)+1013904223>>>0)+.5)/4294967296
function solve(A,b){
 let M=A.map((r,i)=>[...r,b[i]])
 for(let i=0;i<M.length;i++){
 let d=M[i][i];if(!(d>1e-10))throw Error('Prediktor kolinear atau matriks singular. Periksa indikator dan jalur.')
 M[i]=M[i].map(v=>v/d)
 M.forEach((r,j)=>{if(i!=j)M[j]=r.map((x,k)=>x-r[i]*M[i][k])})
 }return M.map(r=>r.at(-1))
}
function categories(P,j){
 return Array.from(new Set(P.rows.map(r=>r[j]).filter(v=>v!=null).map(String))).sort()
}
function validateMod(P){
 let h=P.mod;if(!h)return
 if(h.links!=null)return validateMulti(P)
 let {x,y,m,col,ref}=h,has=(a,b)=>P.edges.some(([i,j])=>i===a&&j===b)
 if(![x,y].every(j=>Number.isInteger(j)&&P.nodes[j])||x===y||!has(x,y))throw Error('Jalur yang dimoderasi tidak tersedia.')
 let more=h.extra??[]
 if(!Array.isArray(more)||new Set(more).size!==more.length||more.some(j=>col!=null||!Number.isInteger(j)||[x,y,m].includes(j)||!P.nodes[j]||!has(j,y)))throw Error('Moderator tambahan harus berbeda dan memiliki jalur utama ke tujuan.')
 if(col==null){
 if(!Number.isInteger(m)||!P.nodes[m]||m==x||m==y||!has(m,y))throw Error('Tambahkan jalur utama moderator ke variabel tujuan.')
 }else{
 let cats=categories(P,col)
 if(!Number.isInteger(col)||!P.cols[col]||P.nodes.some(n=>n.items.includes(col))||cats.length<2||cats.length>8||!cats.includes(ref))throw Error('Pilih kolom kategori terpisah dengan 2–8 kategori dan satu referensi.')
 }
}
function regress(cols,y){
 let avg=cols.map(mean),z=cols.map((c,j)=>c.map(v=>v-avg[j])),my=mean(y),yc=y.map(v=>v-my)
 if(y.length<=cols.length+1)throw Error('Terlalu sedikit baris lengkap untuk regresi interaksi.')
 let norms=z.map(c=>Math.sqrt(dot(c,c)))
 if(norms.some(d=>!(d>0&&Number.isFinite(d))))throw Error('Prediktor konstan atau interaksi tidak terdefinisi.')
 let U=z.map((c,j)=>c.map(v=>v/norms[j]))
 let beta=solve(U.map(a=>U.map(b=>dot(a,b))),U.map(a=>dot(a,yc))).map((v,i)=>v/norms[i])
 let intercept=my-dot(avg,beta),sse=0
 for(let i=0;i<y.length;i++){let e=yc[i];for(let j=0;j<beta.length;j++)e-=z[j][i]*beta[j];sse+=e*e}
 let r=1-sse/dot(yc,yc)
 if(!Number.isFinite(r)||beta.some(v=>!Number.isFinite(v)))throw Error('Regresi tahap kedua tidak terdefinisi.')
 return {beta,intercept,r}
}
function second(P,idx,scores,parents,groups,levels,original){
 let {x,y,m,col}=P.mod,cat=col!=null,X=scores[x],Y=scores[y],a=parents[y],base=a.map(j=>scores[j])
 let mods=cat?levels.slice(1).map(l=>idx.map(i=>Number(groups[i]===l))):[scores[m]]
 if(cat)base.push(...mods)
 let extra=P.mod.extra||[]
 for(let j of extra)mods.push(scores[j])
 let prod=mods.map(v=>v.map((w,i)=>w*X[i])),scales=prod.map(v=>P.rules.scale==='z'&&!cat?sd(v):1),centers=prod.map(v=>P.rules.scale==='z'&&!cat?mean(v):0)
 let full=regress([...base,...prod.map((v,j)=>v.map(x=>(x-centers[j])/scales[j]))],Y)
 let {beta,intercept,r}=full,k=base.length,main=beta[a.indexOf(x)]
 let slopes=cat?levels.map((l,i)=>main+(i?beta[k+i-1]:0)):[-1,0,1].map(v=>main+v*beta[k]/scales[0])
 let additional=extra.map((j,i)=>[-1,0,1].map(u=>main+u*beta[k+1+i]/scales[1+i]))
 let values=[...beta,...slopes,...additional.flat()]
 if(!original)return {values}
 let offset=intercept-sum(centers.map((c,i)=>c*beta[k+i]/scales[i])),r0=regress(base,Y).r,lines=slopes.map((b,i)=>[offset+(cat?(i?beta[a.length+i-1]:0):(i-1)*beta[a.indexOf(m)]),b])
 return {values,k,additional,scales,centers,levels,lines,r,r0,f2:1-r>1e-12?Math.max(0,r-r0)/(1-r):null,adj:1-(1-r)*(Y.length-1)/(Y.length-beta.length-1),parents:a,counts:levels.map(l=>groups.filter(g=>l===g).length),intercept}
}
// Roemer, Schuberth & Henseler (2021), DOI 10.1108/IMDS-02-2021-0082.
// HTMT2+ uses absolute correlations (Data in Brief 2023, PMC10090253).
function htmt2Pairs(S,B,N){
 const geo=(vals,absolute)=>{
  if(!vals.length||vals.some(x=>!Number.isFinite(x)||(!absolute&&x<=0)))return null
  let a=vals.map(x=>absolute?Math.abs(x):x)
  if(a.some(x=>x===0))return 0
  return Math.exp(mean(a.map(Math.log)))
 }
 let out=[]
 for(let i=0;i<B.length;i++)if(B[i].length>1&&N[i].mode!=='B')
  for(let j=0;j<i;j++)if(B[j].length>1&&N[j].mode!=='B'){
   let cross=B[i].flatMap(a=>B[j].map(b=>S[a][b])),within=b=>b.flatMap((a,k)=>b.slice(k+1).map(c=>S[a][c]))
   let a=within(B[i]),b=within(B[j])
   let calc=abs=>{let x=geo(cross,abs),y=geo(a,abs),z=geo(b,abs);return x==null||!(y>0&&z>0)?null:x/Math.sqrt(y*z)}
   out.push({i,j,strict:calc(false),plus:calc(true)})
  }
 return out
}
function setup(input){
 let P=prepare(input)
 validateMod(P)
 let col=P.mod?.col,groups=[],levels=col==null?[]:[P.mod.ref,...categories(P,col).filter(v=>v!==P.mod.ref)]

 let {nodes:N,edges:E,opt:O}=P,K=N.map((_,i)=>i),J=N.flatMap(n=>n.items),B=N.map(n=>n.items.map(x=>J.indexOf(x))),X=P.rows.filter(r=>{if(!J.every(j=>Number.isFinite(r[j]))||col!=null&&r[col]==null)return false;if(col!=null)groups.push(String(r[col]));return true}).map(r=>J.map(j=>r[j])),n=X.length
 let par=K.map(i=>K.filter(j=>E.some(([a,b])=>a===j&&b===i))),kid=K.map(i=>K.filter(j=>par[j].includes(i)))
 if(K.length<2||K.some(i=>!kid[i].length&&!par[i].length))throw Error('Hubungkan setiap konstruk dengan setidaknya satu jalur.')
 if(n<3||par.some(p=>p.length>=n-1))throw Error('Baris lengkap terlalu sedikit untuk estimasi.')
 let paths=[]
 function walk(p){for(let k of kid[p.at(-1)]){if(p.includes(k))throw Error('Jalur melingkar tidak didukung.');if(paths.length>2500)throw Error('Model terlalu kompleks.');paths.push([...p,k]);walk([...p,k])}}
 K.forEach(i=>walk([i]))
 let pairs=K.flatMap(i=>K.filter(j=>paths.some(p=>p.length>2&&p[0]==i&&p.at(-1)==j)).map(j=>[i,j]))
 let effects=[...paths.map(p=>[p.length==2?'Langsung':'Tidak langsung',p]),...pairs.map(p=>['Total tidak langsung',p]),...pairs.map(p=>['Total',p])]
 function fit(idx,base,withHTMT2=false){
 let n=idx.length
 let origin=X[idx[0]]
 let S=J.map((_,i)=>J.map(()=>0)),avg=J.map(()=>0)
 for(let u of idx)for(let i=0;i<J.length;i++)avg[i]+=X[u][i]-origin[i]
 for(let u of idx){let r=X[u];for(let i=0;i<J.length;i++){let v=r[i]-origin[i]-avg[i]/n;for(let j=0;j<=i;j++)S[i][j]+=v*(r[j]-origin[j]-avg[j]/n)}}
 let norm=avg.map((v,i)=>Math.sqrt(S[i][i]))
 if(norm.some(x=>!(x>0&&Number.isFinite(x))))throw Error('Indikator konstan atau skala tidak stabil.')
 for(let i=0;i<J.length;i++)for(let j=0;j<=i;j++)S[j][i]=S[i][j]=S[i][j]/norm[i]/norm[j]
 const sub=(M,I)=>I.map(i=>I.map(j=>M[i][j])),unit=(w,i)=>{let d=Math.sqrt(dot(w,mul(sub(S,B[i]),w)));if(!(d>1e-10))throw Error('Bobot tidak terdefinisi. Periksa pengkodean terbalik.');return w.map(x=>x/d)}
 let W=B.map((b,i)=>unit(b.map(()=>1),i)),L,C,H,t=0
 function scores(){L=B.map((b,i)=>S.map(r=>dot(W[i],b.map(j=>r[j]))));C=L.map(r=>B.map((b,i)=>dot(W[i],b.map(j=>r[j]))));H=par.map((p,i)=>solve(sub(C,p),p.map(j=>C[i][j])))}
 for(;;){if(t>=10000)throw Error("Batas iterasi terlampaui.")
 scores()
 let V=B.map((b,i)=>{if(b.length===1)return [1];let raw=b.map(j=>sum(par[i].map((k,h)=>H[i][h]*L[k][j]))+sum(kid[i].map(k=>C[i][k]*L[k][j])));return unit(N[i].mode==='B'?solve(sub(S,b),raw):raw,i)})
 let change=Math.max(...V.flatMap((r,i)=>r.map((x,j)=>Math.abs(x-W[i][j]))))
 W=V;t++;if(change<O.tol)break;if(t>=O.max)throw Error('Estimasi belum konvergen. Periksa model atau batas iterasi.')
 }
 scores()
 W=W.map((r,i)=>(base?dot(r,base[i]):sum(L[i].filter((_,j)=>B[i].includes(j))))<0?r.map(x=>-x):r);scores()
 let beta=(a,b)=>H[b][par[b].indexOf(a)],v=paths.map(p=>p.slice(1).reduce((z,b,i)=>z*beta(p[i],b),1))
 let values=effects.map(([type,[a,b]],i)=>i<paths.length?v[i]:sum(v.filter((_,j)=>paths[j][0]==a&&paths[j].at(-1)==b&&(type=='Total'||paths[j].length>2))))
 let interaction
 if(P.mod){
 let scores=B.map((block,i)=>idx.map(u=>{
 let v=0
 for(let h=0;h<block.length;h++){let j=block[h];v+=W[i][h]*(X[u][j]-origin[j]-avg[j]/n)/norm[j]}
 return v*Math.sqrt(n-1)
 }))
 interaction=P.mod.links?multiSecond(P,scores,par,beta,paths,!base):second(P,idx,scores,par,groups,levels,!base)
 values.push(...interaction.values)
 }

 let R=(p,i)=>dot(solve(sub(C,p),p.map(j=>C[i][j])),p.map(j=>C[i][j])),r2=par.map((p,i)=>p.length?R(p,i):null)
 let struct=E.map(([a,b])=>{let p=par[b].filter(x=>x!=a);return [beta(a,b),1/(1-R(p,a)),1-r2[b]>1e-12?Math.max(0,r2[b]-R(p,b))/(1-r2[b]):null]})
 let between=(b,c,abs)=>mean(b.flatMap(i=>c.filter(j=>j!=i).map(j=>abs?Math.abs(S[i][j]):S[i][j])))
 let quality=B.map((b,i)=>{
 let l=b.map(j=>L[i][j]),w=W[i],m=b.length,r=between(b,b),d=dot(w,w),p=K.filter(j=>j!=i),full
 try{full=1/(1-R(p,i))}catch{full=NaN}
 if(m<2||N[i].mode==='B')return [null,null,null,null,full,r2[i],par[i].length?1-(1-r2[i])*(n-1)/(n-par[i].length-1):null];return [m*r/(1+(m-1)*r),d*d-sum(w.map(x=>x**4))>1e-12?d*d*(1-d)/(d*d-sum(w.map(x=>x**4))):null,sq(sum(l))/(sq(sum(l))+m-dot(l,l)),mean(l.map(sq)),full,r2[i],par[i].length?1-(1-r2[i])*(n-1)/(n-par[i].length-1):null]})
 let ht=B.map((b,i)=>B.map((c,j)=>i==j||quality[i][0]==null||quality[j][0]==null?null:between(b,c,true)/Math.sqrt(between(b,b,true)*between(c,c,true))))
 let start=values.length,labels=[],iv=[]
 function add(kind,i,j,v){if(!base)labels.push([kind,i,j]);values.push(v)}
 B.forEach((block,i)=>{
 block.forEach((j,k)=>{
 if(block.length>1){add('Loading',i,j,L[i][j]);add('Bobot',i,j,W[i][k])}
 if(!base&&N[i].mode==='B')iv.push([i,j,solve(sub(S,block),block.map(h=>+(h===j)))[k]])
 })
 if(block.length>1&&N[i].mode!=='B'){
 ;['Alpha','ρA','ρC','AVE'].forEach((name,h)=>add(name,i,null,quality[i][h]))
 for(let j=0;j<i;j++)if(B[j].length>1&&N[j].mode!=='B')add('HTMT',i,j,ht[i][j])
 }
 })
 if(values.slice(0,start).some(v=>!Number.isFinite(v)))throw Error('Efek tidak terdefinisi.')
 if(base)return {values,t,...(withHTMT2?{htmt2Point:htmt2Pairs(S,B,N)}:{})}
 return {...(withHTMT2?{htmt2Point:htmt2Pairs(S,B,N)}:{}),interaction,W,L,C,t,struct,quality,ht,values,r2,start,labels,iv,avg:avg.map((v,i)=>origin[i]+v/n),std:norm.map(v=>v/Math.sqrt(n-1)),S}
 }
 return {fit,n,effects,B,J,data:P,X,par}
}
function pnorm(z){if(z===0)return 1;let t=1/(1+.2316419*Math.abs(z));return Math.min(1,.7978845608*Math.exp(-z*z/2)*t*(.319381530+t*(-.356563782+t*(1.781477937+t*(-1.821255978+t*1.330274429)))))}
function inference(P,progress=()=>{}){
 if(!Number.isInteger(P.opt.boot)||P.opt.boot<2||P.opt.boot>50000||!Number.isInteger(P.opt.seed)||!(P.opt.ci>0&&P.opt.ci<100))throw Error('Parameter bootstrap tidak sesuai.')
 let {fit,n,effects,B,J,data}=setup(P),f=fit(range(n),undefined,true),{boot,seed,ci}=P.opt,rand=rng(seed),bad=0,fail={},samples=f.values.map(()=>[]),maxT=0
 let h2samples=f.htmt2Point.map(()=>({strict:[],plus:[]}));
 if((samples.length+2*h2samples.length)*boot>24000000)throw Error('Volume bootstrap terlalu besar. Kurangi jumlah replikasi atau parameter.')
 for(let i=0;i<boot;i++){
 try{
 let r=fit(range(n).map(()=>Math.floor(rand()*n)),f.W,true)
 r.htmt2Point.forEach((v,j)=>{for(let key of ['strict','plus'])if(Number.isFinite(v[key]))h2samples[j][key].push(v[key])})
 maxT=Math.max(maxT,r.t)
 r.values.forEach((x,j)=>{if(Number.isFinite(x))samples[j].push(x)})
 }catch(e){bad++;fail[e.message]=(fail[e.message]||0)+1}
 if(i%50==0)progress(i)
 }
 if(bad>boot*.05)throw Error(bad+' replikasi gagal (>5%). '+JSON.stringify(fail))
 let academicBootstrap=[];
 let stats=samples.map((arr,j)=>{
 let v=f.values[j];if(!Number.isFinite(v)||arr.length<boot*.95)return [v,null,null,null,null,null,null,arr.length]
 arr.sort((a,b)=>a-b)
 let se=sd(arr),t=se>1e-12?v/se:null,q=a=>quantile(arr,a),a=(1-ci/100)/2
 academicBootstrap[j]={bias:mean(arr)-v,lowerOne:q(1-ci/100),upperOne:q(ci/100),n:arr.length};
 let p=t==null?null:pnorm(t),pos=t==null?null:t>=0?p/2:1-p/2
 return [v,se,t==null?null:Math.abs(t),p,q(a),q(1-a),q(ci/100),arr.length,pos,pos==null?null:1-pos]
 })
 let tests=f.labels.map((label,j)=>({label,stat:stats[f.start+j]}))
 if(f.interaction)f.interaction.stats=stats.slice(effects.length,f.start).map(r=>r.slice(0,6))
 const htmt2=f.htmt2Point.map((v,j)=>{let res={i:v.i,j:v.j};for(let key of ['strict','plus']){let a=h2samples[j][key].sort((x,y)=>x-y),ok=Number.isFinite(v[key])&&a.length>=boot*.95;res[key]={estimate:v[key],lo:ok?quantile(a,(1-ci/100)/2):null,hi:ok?quantile(a,1-(1-ci/100)/2):null,valid:a.length}}return res});
 return {...f,htmt2,cmb:cmbDiagnostics(P.nodes,f),n,effects,B,J,tests,stats:stats.slice(0,effects.length).map(r=>r.slice(0,6)),direction:stats.slice(0,f.start),academicBootstrap:academicBootstrap.slice(0,f.start),audit:data.audit,bad,fail,maxT}
}
if(typeof importScripts!='undefined'){
 importScripts('cmb-core.js?v=996','advanced.js?v=996','replicate.js?v=999')
 onmessage=({data:P})=>{try{
 if(P.task==='verify95'){importScripts('fixture.js?v=995','verify.js?v=995');postMessage({checks:verifyEngine()});return}
 let result=P.task==="replay"?redo99(P):P.task?advanced(P):inference(P,i=>postMessage({progress:i}))
 postMessage(result)
 }catch(e){postMessage({error:e.message})}}
}

// Cyclic Jacobi on a copy of the indicator correlation matrix.
function cmbEigen(S,idx){
 const a=idx.map(i=>idx.map(j=>S[i][j])),n=a.length
 for(let sweep=0;sweep<60;sweep++){
 let max=0
 for(let p=0;p<n-1;p++)for(let q=p+1;q<n;q++){
 const v=a[p][q]
 if(!Number.isFinite(v))return null
 max=Math.max(max,Math.abs(v))
 if(Math.abs(v)<=1e-13)continue
 const tau=(a[q][q]-a[p][p])/(2*v),t=(tau<0?-1:1)/(Math.abs(tau)+Math.hypot(1,tau)),c=1/Math.hypot(1,t),s=t*c
 a[p][p]-=t*v;a[q][q]+=t*v;a[p][q]=a[q][p]=0
 for(let k=0;k<n;k++)if(k!==p&&k!==q){
 const x=a[k][p],y=a[k][q]
 a[p][k]=a[k][p]=c*x-s*y
 a[q][k]=a[k][q]=s*x+c*y
 }
 }
 if(max<=1e-13)return Math.max(...a.map((r,i)=>r[i]))
 }
 return null
}
function cmbDiagnostics(nodes,f){
 let included=[],idx=[],offset=0
 const full=nodes.map((node,i)=>{
 if(!node.control&&node.mode!=='B'){
 included.push(i)
 for(let j=0;j<node.items.length;j++)idx.push(offset+j)
 }
 offset+=node.items.length
 const v=f.quality[i][4]
 if(nodes.length<2||!Number.isFinite(v)||v<1-1e-10||v>=1e12)return [null,null,'Periksa kolinearitas ekstrem']
 return [1-1/v,v,v>3.3?'Tinjau · > 3,3':'≤ 3,3']
 })
 const p=idx.length
 let why=included.length<2||p<3?'Perlu minimal dua konstruk reflektif dan tiga indikator.':p>300?'PCA dibatasi hingga 300 indikator di peramban.':''
 const first=why?null:cmbEigen(f.S,idx)
 if(!why&&first===null)why='Dekomposisi matriks tidak konvergen.'
 return {full,included,p,why,first,share:first===null?null:100*first/p}
}
