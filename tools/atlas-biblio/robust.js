// Average linkage over co-assignment frequencies, restricted to graph neighbours.
// Missing pairs never provide evidence for a merge.
function stablePartition(g,r){
 const {lo,hi}=r.config,minimum=g.trace.minSize,n=g.n
 let valid=r.rows.filter(x=>x.ari!=null)
 if(valid.length<2)return null
 let mass=Array.from({length:n},()=>new Float64Array(n)),obs=mass.map(x=>x.slice()),edge=mass.map(x=>x.slice())
 for(let x of valid)for(let i=0;i<n;i++)if(x.ids[i]>=0)for(let j=0;j<i;j++)if(x.ids[j]>=0){
 obs[i][j]++;obs[j][i]++
 if(x.ids[i]===x.ids[j]){mass[i][j]++;mass[j][i]++}}
 for(let e of g.edges)edge[e.a.i][e.b.i]=edge[e.b.i][e.a.i]=1
 let blocks=new Map(range(n).map(i=>[i,[i]])),ids=range(n),last=null
 while(blocks.size>lo){
 let best=-1,u,v
 let small=[...blocks.values()].some(x=>x.length<minimum)
 for(let [i,l] of blocks)for(let [j,h] of blocks){
 if(i<=j||!edge[i][j]||!obs[i][j])continue
 if(blocks.size<=hi&&small&&l.length>=minimum&&h.length>=minimum)continue
 let p=mass[i][j]/obs[i][j]
 if(p>best){best=p;u=i;v=j}}
 if(best<0||(!small&&blocks.size<=hi&&best<=.5))break
 for(let i of blocks.get(u)){ids[i]=v;blocks.get(v).push(i)}
 blocks.delete(u)
 for(let i of blocks.keys())if(i!==v){
 for(let mat of [mass,obs,edge])mat[i][v]=mat[v][i]=mat[v][i]+mat[u][i]}
 if(blocks.size<=hi&&[...blocks.values()].every(x=>x.length>=minimum))last=tuneScore(g,ids)
 }
 return last
}
function evaluateStable(g,training,test){
 let model=refineConsensus(g,training)
 if(!model)return null
 let score=(ids,x)=>agreement(x.ids.flatMap((v,i)=>v<0?[]:[[ids[i],v]]))[0]
 let pairs=test.rows.filter(x=>x.ari!=null).map(x=>[x.sample,x.ari,score(model.ids,x)])
 let summarize=(col)=>pairs.length?median(pairs.map(p=>p[col])):null
 return {model,pairs,baseline:summarize(1),candidate:summarize(2),valid:pairs.length,count:test.rows.length,seed:test.config.seed,wins:pairs.filter(x=>x[2]>x[1]+1e-10).length}
}
// Optimize mean training ARI by updating contingency counts after each proposed move.
function refineConsensus(g,r){
 let fit=r.rows.filter(x=>x.ari!=null),{lo,hi}=r.config,min=g.trace.minSize
 if(fit.length<2)return null
 const choose=a=>a*(a-1)/2,ari=(a,b,c,n)=>{let e=a*b/n,d=(a+b)/2-e;return d?(c-e)/d:1}
 function improve(start){
 if(!start||start.k<lo||start.k>hi||Math.min(...start.sizes)<min)return null
 let ids=start.ids.slice(),sizes=start.sizes.slice(),k=start.k
 let stats=fit.map(x=>{
 let left=new Int32Array(k),right=new Int32Array(x.k),cell=range(k).map(()=>new Int32Array(x.k)),a=0,b=0,c=0
 x.ids.forEach((v,i)=>{if(v>=0){let u=ids[i];a+=left[u]++;b+=right[v]++;c+=cell[u][v]++}})
 return {left,cell,a,b,c,n:choose(x.overlap),z:x.ids}})
 function gain(i,u,v,apply){
 let delta=0
 for(let s of stats){let j=s.z[i];if(j<0)continue
 let a=s.a+s.left[v]-s.left[u]+1,c=s.c+s.cell[v][j]-s.cell[u][j]+1
 delta+=ari(a,s.b,c,s.n)-ari(s.a,s.b,s.c,s.n)
 if(apply){s.a=a;s.c=c;s.left[v]++;s.left[u]--;s.cell[v][j]++;s.cell[u][j]--}}
 return delta}
 for(let pass=0;pass<20;pass++){
 let moved=0
 for(let x of g.nodes){
 let i=x.i,u=ids[i];if(sizes[u]<=Math.max(min,1))continue
 let best=1e-9,target=u
 for(let v of new Set([...x.links.keys()].map(y=>ids[y.i])))if(v!==u){
 let d=gain(i,u,v,false);if(d>best){target=v;best=d}}
 if(target===u)continue
 let stack=[ids.findIndex((t,h)=>t===u&&h!==i)],visited=new Set(stack)
 while(stack.length)for(let y of g.nodes[stack.pop()].links.keys())if(y.i!==i&&ids[y.i]===u&&!visited.has(y.i)){visited.add(y.i);stack.push(y.i)}
 if(visited.size!==sizes[u]-1)continue
 gain(i,u,target,true);ids[i]=target;sizes[u]--;sizes[target]++;moved++}
 if(!moved)break}
 return {...tuneScore(g,ids),trainingARI:avgF(stats.map(s=>ari(s.a,s.b,s.c,s.n)))}
 }
 return [tuneScore(g,r.initial),stablePartition(g,r),r.consensus].map(improve).filter(Boolean).sort((x,y)=>y.trainingARI-x.trainingARI)[0]||null
}
function coreAudit(training,test){
 let {initial,labels,rows}=training,valid=rows.filter(x=>x.ari!=null),n=labels.length
 let members=labels.map((name,i)=>{
 let byGroup=new Map(),support=0
 for(let x of valid)if(x.ids[i]>=0){
 support++
 for(let j=0;j<n;j++)if(j!==i&&x.ids[j]>=0){
 let id=initial[j];if(!byGroup.has(id))byGroup.set(id,[0,0])
 let b=byGroup.get(id);b[1]++;if(x.ids[j]===x.ids[i])b[0]++}}
 let rate=k=>byGroup.get(k)[0]/byGroup.get(k)[1],own=initial[i],within=byGroup.has(own)?rate(own):null
 let other=Math.max(0,...[...byGroup.keys()].filter(k=>k!==own).map(rate))
 return {name,group:own+1,support,within,other,core:support>=Math.max(10,valid.length/2)&&within>=.5&&within-other>=.1&&byGroup.size>1}
 })
 let core=members.flatMap((x,i)=>x.core?[i]:[]),scores=[]
 for(let x of test.rows)if(x.ari!=null){
 let part=core.filter(i=>x.ids[i]>=0).map(i=>[initial[i],x.ids[i]])
 if(new Set(part.map(x=>x[0])).size>1)scores.push(agreement(part)[0])}
 return {members,count:core.length,groups:new Set(core.map(i=>initial[i])).size,valid:scores.length,median:scores.length?median(scores):null}
}
// Cross-half context similarity. The same paper cannot be on both sides of a comparison.
function semanticAudit(ds,g,opt,trial=0){
 if(+opt.type!==0||!['ak','ik','k'].includes(opt.unit)||g.clusters.length<2)return null
 const words=s=>(s||'').normalize('NFKC').toLowerCase().match(/\p{L}{3,}/gu)||[]
 let exclude=new Set(words('and the from with this that which was are has have been were for into our study studies about effects effect based paper research results findings these also between can than more their use using used data analysis implications purpose design methodology approach practical originality value abstract all not may dapat dan yang dalam dari pada dengan untuk penelitian ini hasil sebagai bahwa serta oleh'))
 let index=new Map(g.nodes.map(x=>[x.s,x.i])),df=new Map(),vectors=g.nodes.map(()=>[new Map(),new Map()]),support=g.nodes.map(()=>[0,0]),total=0
 for(let d of ds){
 let termset=new Set([...(d.ak||[]),...(d.ik||[]),...(d[opt.unit]||[])])
 let skip=new Set([...termset].flatMap(words))
 let terms=new Set(words((d.title||'')+' '+(d.abstract||'')).filter(w=>!skip.has(w)&&!exclude.has(w)))
 if(!terms.size)continue
 let hash=0
 for(let c of (d.doi||d.title||''))hash=(Math.imul(hash,31)+c.charCodeAt(0))>>>0
 if(trial){hash^=Math.imul(trial,0x9e3779b1);hash=Math.imul(hash^(hash>>>16),0x85ebca6b);hash=Math.imul(hash^(hash>>>13),0xc2b2ae35);hash^=hash>>>16}
 let side=(hash^(hash>>>13))&1;total++
 for(let w of terms)df.set(w,(df.get(w)||0)+1)
 for(let s of new Set(d[opt.unit]||[])){
 let i=index.get(s);if(i==null)continue
 support[i][side]++
 let v=vectors[i][side]
 for(let w of terms)v.set(w,(v.get(w)||0)+1)
 }}
 for(let pair of vectors)for(let v of pair){
 let norm=0
 for(let [w,f] of v){
 if(df.get(w)<2){v.delete(w);continue}
 let z=f*(1+Math.log((1+total)/(1+df.get(w))));norm+=z*z;v.set(w,z)}
 for(let [w,z] of v)v.set(w,z/Math.sqrt(norm))}
 function dot(a,b){if(a.size>b.size)return dot(b,a);let v=0;for(let [w,z] of a)v+=z*(b.get(w)||0);return v}
 let ok=i=>Math.min(...support[i])>=2&&vectors[i].every(v=>v.size)
 let sim=g.nodes.map(()=>new Float64Array(g.n))
 for(let i=0;i<g.n;i++)if(ok(i))for(let j=0;j<i;j++)if(ok(j)){
 let [a,b]=vectors[i],[c,d]=vectors[j]
 sim[i][j]=sim[j][i]=(dot(a,d)+dot(b,c))/2}
 let members=g.nodes.map(({s,i,g:cluster})=>{
 let row={name:s,cluster:cluster+1,support:support[i],own:null,nearest:null,other:null,margin:null}
 if(!ok(i))return row
 g.clusters.forEach((part,k)=>{
 let peers=part.filter(x=>x.i!==i&&ok(x.i))
 if(peers.length<2)return
 let score=avgF(peers.map(x=>sim[i][x.i]))
 if(k===cluster)row.own=score
 else if(row.other==null||score>row.other){row.other=score;row.nearest=k+1}})
 if(row.own!=null&&row.other!=null)row.margin=row.own-row.other
 return row})
 return {total,method:'TF-IDF biner per dokumen, profil kata kunci lintas dua bagian, kosinus simetris',members,assessed:members.filter(x=>x.margin!=null).length,flagged:members.filter(x=>x.margin<0).length}
}
function semanticPanel(r){
 if(!r)return ''
 return '<h3>Koherensi konteks judul dan abstrak</h3><p>'+r.assessed+' dari '+r.members.length+' istilah dapat diperiksa. <b>'+r.flagged+' lebih dekat ke klaster lain</b> menurut kosakata konteks. Selisih negatif menandai istilah untuk diperiksa. Keanggotaan tidak diubah.</p><details><summary>Bukti per istilah dan metode</summary><p>Dokumen dibagi dua secara deterministik berdasarkan DOI atau judul. Kata dari daftar kata kunci dokumen disisihkan. Profil TF-IDF memakai frekuensi dokumen dan kosinus antarbagiannya. Perlu dua dokumen per bagian dan dua istilah pembanding per kelompok. Kolom dalam dan luar merupakan rerata kemiripan dengan kelompok sendiri dan kelompok lain terdekat. Skor leksikal dapat melewatkan sinonim, konteks lintas bahasa dan negasi.</p><div class=rsScroll>'+table(['Istilah','Klaster','Dok. A/B','Dalam','Terdekat','Luar','Selisih'],[...r.members].sort((a,b)=>(a.margin??2)-(b.margin??2)).map(x=>[x.name,x.cluster,x.support.join('/'),val3(x.own),x.nearest??'—',val3(x.other),val3(x.margin)]))+'</div></details>'
}
function holdoutPanel(r){
 if(!r.test)return ''
 let t=r.test,e=r.comparison,c=r.core
 return '<h3>Bootstrap kedua · pengujian terpisah</h3><p>Seed '+t.config.seed+' · '+t.valid+' / '+t.rows.length+' layak · '+(t.rows.length-t.valid)+' tersisih. Dua rangkaian acak memakai koleksi yang sama. Ini validasi internal. Bila ada sampel tersisih, skor hanya mewakili sampel layak.</p>'+
 table(['Evaluasi pada bootstrap kedua','Istilah','Sampel dinilai','Median ARI'],[['Peta aktif',r.labels.length,t.valid,val3(t.medianARI)],['Usulan konsensus',r.labels.length,e?.valid??0,val3(e?.candidate)],['Inti peta aktif',c.count,c.valid,val3(c.median)]])+
 '<p>'+(e&&t.valid?'Konsensus '+e.model.k+' klaster, Q '+val3(e.model.q)+'. '+(e.candidate>e.baseline?'Median ARI lebih tinggi. Selisih ini belum membuktikan keunggulan.':'Median ARI tidak meningkat. Pertahankan acuan.'):'Belum cukup sampel atau tidak ada usulan yang memenuhi batas.')+' Peta aktif tetap utuh. Inti mewakili '+c.groups+' klaster. Skor inti tidak berlaku bagi seluruh jaringan.</p>'+
 '<details><summary>Inti, anggota lain, dan usulan konsensus</summary><p>Rangkaian pertama membentuk usulan dengan mengoptimalkan rerata ARI melalui perpindahan ke kelompok bertetangga dari peta aktif, hasil penggabungan berdasarkan kebersamaan, dan sampel representatif yang memenuhi batas. Rangkaian kedua hanya untuk pengujian. Nomor kelompok dapat berubah. Kriteria eksploratif inti memakai setidaknya 10 sampel dan separuh sampel layak, proporsi kebersamaan dalam kelompok ≥ 0,50 dan selisih dari kelompok luar terdekat ≥ 0,10. Proporsi dihitung dari pasangan yang teramati. Skor inti mensyaratkan dua kelompok acuan.</p><div class=rsScroll>'+table(['Istilah','Awal','Teramati','Dalam','Luar terdekat','Status','Usulan'],c.members.map((x,i)=>[x.name,x.group,x.support,val3(x.within),val3(x.other),x.core?'Inti':'Di luar inti',e?e.model.ids[i]+1:'—']))+'</div></details>'
}
