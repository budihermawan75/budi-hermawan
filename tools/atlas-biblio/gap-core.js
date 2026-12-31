/* ATLAS Biblio research-gap module v1.0. Pure document-level co-occurrence. */
(() => {
  'use strict';
  const normalize = s => String(s).trim().replace(/\s+/g, ' ').toLowerCase();
  const cmp = (a,b) => a < b ? -1 : a > b ? 1 : 0;
  function logFacts(n) {
    const f = new Float64Array(n+1);
    for(let i=2;i<=n;i++) f[i]=f[i-1]+Math.log(i);
    return f;
  }
  function lowerTail(N,A,B,x,f=logFacts(N)) {
    if(![N,A,B,x].every(Number.isInteger)||N<1||A<0||B<0||A>N||B>N) throw Error('Invalid margins');
    const lo=Math.max(0,A+B-N), hi=Math.min(A,B);
    if(x<lo)return 0;
    if(x>=hi)return 1;
    const choose=(n,k)=>f[n]-f[k]-f[n-k];
    const logP=k=>choose(A,k)+choose(N-A,B-k)-choose(N,B);
    const mode=Math.floor((A+1)*(B+1)/(N+2));
    let term=1,total=1;
    if(x<=mode){
      for(let k=x;k>lo;k--){
        term*=k*(N-A-B+k)/((A-k+1)*(B-k+1));
        total+=term;
        if(term===0) break;
      }
      return Math.max(0,Math.min(1,Math.exp(logP(x)+Math.log(total))));
    }
    for(let k=x+1;k<hi;k++){
      term*=(A-k)*(B-k)/((k+1)*(N-A-B+k+1));
      total+=term;
      if(term===0)break;
    }
    return Math.max(0,Math.min(1,-Math.expm1(Math.min(0,logP(x+1)+Math.log(total)))));
  }
  function adjust(p,method='BH'){
    if(!['BH','BY'].includes(method))throw Error('Unknown adjustment');
    const m=p.length, ordered=p.map((v,i)=>({v,i})).sort((a,b)=>a.v-b.v||a.i-b.i);
    let factor=1, last=1;
    if(method==='BY'){factor=0;for(let i=1;i<=m;i++)factor+=1/i;}
    const q=new Array(m);
    for(let j=m-1;j>=0;j--){last=Math.min(last,ordered[j].v*m*factor/(j+1));q[ordered[j].i]=last;}
    return q;
  }
  function analyze(docs,{field='ak',min=5,max=80,alpha=.05,method='BH'}={}){
    if(!['ak','ik','all'].includes(field)||!Number.isInteger(min)||min<1||min>30000||!Number.isInteger(max)||max<2||max>120||![.01,.05,.1].includes(alpha)||!['BH','BY'].includes(method))throw Error('Periksa parameter analisis.');
    const freq=new Map(),labels=new Map(),sets=[];
    for(const d of docs){
      const raw=field==='all'?[...(d.ak||[]),...(d.ik||[])]:d[field]||[];
      const seen=new Set();
      for(const s of raw){const k=normalize(s);if(!k)continue;if(!labels.has(k))labels.set(k,String(s).trim());seen.add(k);}
      if(!seen.size)continue;
      sets.push(seen);for(const k of seen)freq.set(k,(freq.get(k)||0)+1);
    }
    const N=sets.length, eligible=[...freq].filter(([,n])=>n>=min).sort((a,b)=>b[1]-a[1]||cmp(a[0],b[0]));
    const terms=eligible.slice(0,max).map(([key,n])=>({key,n,label:labels.get(key)})), m=terms.length;
    const byKey=new Map(terms.map((t,i)=>[t.key,i])),co=new Uint32Array(m*m), pairs=[];
    for(const set of sets){
      const ids=[];for(const k of set)if(byKey.has(k))ids.push(byKey.get(k));
      for(let a=0;a<ids.length;a++)for(let b=a+1;b<ids.length;b++){const i=ids[a],j=ids[b];co[i*m+j]++;co[j*m+i]++;}
    }
    const f=logFacts(N);
    for(let i=0;i<m;i++)for(let j=i+1;j<m;j++){
      const a=terms[i],b=terms[j],observed=co[i*m+j],expected=a.n*b.n/N;
      pairs.push({i,j,a:a.label,b:b.label,nA:a.n,nB:b.n,observed,expected,ratio:observed/expected,p:lowerTail(N,a.n,b.n,observed,f)});
    }
    const q=adjust(pairs.map(r=>r.p),method);
    pairs.forEach((r,i)=>{r.q=q[i];r.candidate=r.observed<r.expected&&r.q<alpha;});
    pairs.sort((a,b)=>a.q-b.q||a.ratio-b.ratio||cmp(a.a,b.a)||cmp(a.b,b.b));
    // Shared neighbours ranked by the weaker of two cosine-normalised co-occurrences.
    function bridges(r){
      const out=[];
      for(let k=0;k<m;k++){
        if(k===r.i||k===r.j)continue;
        const a=co[r.i*m+k],b=co[r.j*m+k];if(!a||!b)continue;
        const score=Math.min(a/Math.sqrt(r.nA*terms[k].n),b/Math.sqrt(r.nB*terms[k].n));
        out.push({label:terms[k].label,score,a,b});
      }
      return out.sort((a,b)=>b.score-a.score||cmp(a.label,b.label)).slice(0,3);
    }
    for(const r of pairs)r.bridges=bridges(r);
    return {N,total:docs.length,excluded:docs.length-N,eligible:eligible.length,terms,pairs,candidates:pairs.filter(r=>r.candidate),field,min,max,alpha,method};
  }
  const api={analyze,lowerTail,adjust};
  if(typeof module!=='undefined'&&module.exports)module.exports=api;
  else window.AtlasGapCore=api;
})();
