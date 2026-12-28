function currentNetwork(){
 const s=tuneCurrent()
 if(s)return {graph:s.graph,opt:s.options,selection:s.selection,source:s.history.length?'Pilihan pengguna':'Peta aktif'}
 const opt=auditOptions()
 return {graph:vosGraph(data,opt),opt,selection:null,source:'Otomatis'}
}
function scopeText({source,selection,graph:g,opt}){
 return source+' · '+(selection?'label pembanding':'mandiri')+' · '+opt.unit+' · '+g.n+' item · '+g.edges.length+' tautan · '+g.clusters.length+' klaster · Q '+(g.edges.length?val3(g.q):'—')
}
function referenceRows(){
 const ctx=currentNetwork(),{opt,graph:base,selection}=ctx,lookup=new Map(base.nodes.map(x=>[x.s,x.g])),rows=[]
 for(let min of new Set([Math.max(1,opt.min-1),opt.min,opt.min+1]))for(let res of new Set([Math.max(.1,opt.res-.25),opt.res,opt.res+.25])){
 let original=min===opt.min&&res===opt.res
 const g=original?base:vosGraph(data,{...opt,min,res,noLayout:true,connected:selection?false:opt.connected},selection?new Set(selection):undefined)
 let common=g.nodes.filter(x=>lookup.has(x.s)).map(x=>[lookup.get(x.s),x.g]),[ari,nmi]=agreement(common)
 rows.push([min,res,g.n,g.edges.length,g.clusters.length,g.edges.length?val3(g.q):'—',common.length,val3(ari),val3(nmi),original?'Acuan':'Variasi'])
 }
 return rows
}
function qualityStats(ds,g,opt){
 let n=g.n,ix=new Map(g.nodes.map(x=>[x.s,x.i])),f=new Float64Array(n),co=Array.from({length:n},()=>new Float64Array(n))
 for(let d of ds){
 let a=[...new Set((d[opt.unit]||[]).map(x=>ix.get(x)).filter(i=>i!=null))]
 for(let i of a){f[i]++;for(let j of a)co[i][j]++}}
 let clusters=g.clusters,dist=(i,j)=>1-co[i][j]/Math.sqrt(f[i]*f[j]),total=g.trace.weight*2
 return clusters.map((part,c)=>{
 let cut=0,vol=0,sil=0,pmi=0,pairs=0,nonzero=0
 for(let x of part){
 vol+=x.t
 for(let [y,w] of x.links)if(x.g!==y.g)cut+=w
 let i=x.i,a=0,b=Infinity
 for(let y of part)if(i<y.i){
 let h=co[i][y.i];pairs++
 if(h){nonzero++;if(h!==ds.length)pmi+=Math.log(h*ds.length/(f[i]*f[y.i]))/Math.log(ds.length/h)}
 else pmi--}
 if(part.length<2||clusters.length<2)continue
 for(let group of clusters){
 let within=group===part,value=sum(group.map(y=>y.i===i?0:dist(i,y.i)))/(group.length-(within?1:0))
 if(within)a=value;else b=Math.min(b,value)}
 if(Math.max(a,b)>0)sil+=(b-a)/Math.max(a,b)
 }
 let denom=Math.min(vol,total-vol)
 return {cluster:c+1,size:part.length,silhouette:clusters.length>1?sil/part.length:null,conductance:denom>1e-9?cut/denom:null,npmi:pairs?pmi/pairs:null,observed:nonzero,pairs,terms:part.map(x=>x.s)}
 })
}
function samplingGraph(ds,base,fixed){
 let opt={...base.opt,noLayout:true},keys
 if(fixed){keys=new Set(base.graph.nodes.map(x=>auditNorm(x.s)));opt.connected=false;opt.limit=Number.MAX_SAFE_INTEGER;opt.min=1}
 else if(base.selection){keys=new Set(base.selection);opt.connected=false}
 return vosGraph(ds,opt,keys)
}
function sampleDraw(ds,config){
 let seed=config.seed>>>0
 const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
 return ()=>{
 if(config.method==='bootstrap')return ds.map(()=>ds[Math.floor(rand()*ds.length)])
 let ix=ds.map((_,i)=>i)
 for(let i=ix.length-1;i>0;i--){let j=Math.floor(rand()*(i+1));[ix[i],ix[j]]=[ix[j],ix[i]]}
 return ix.slice(0,Math.max(1,Math.floor(ds.length*config.percent/100))).sort((a,b)=>a-b).map(i=>ds[i])
 }
}
function buildStability(ctx,cfg){
 let {graph:g}=ctx,n=g.n,labels=g.nodes.map(x=>x.s),initial=g.nodes.map(x=>x.g)
 const present=Array.from({length:n},()=>new Uint32Array(n)),same=present.map(()=>new Uint32Array(n)),rows=[]
 const add=(sg,best,coverage)=>{
 let labelsToGroup=new Map(sg.nodes.map(x=>[x.s,best?.ids[x.i]]))
 let ids=labels.map(x=>labelsToGroup.get(x)??-1),ix=ids.flatMap((v,i)=>v<0?[]:[i])
 let [ari,nmi]=agreement(ix.map(i=>[initial[i],ids[i]]))
 rows.push({coverage,sample:rows.length+1,n:sg.n,edges:sg.edges.length,reason:!sg.edges.length?'Tanpa tautan':!best?'Tidak ada kandidat sesuai K dan ukuran minimum':ix.length<2?'Kurang dari dua label bersama':'',k:best?.k??null,overlap:ix.length,ari,nmi,q:best?.q??null,ids})
 if(ix.length>=2)for(let i of ix)for(let j of ix){present[i][j]++;if(ids[i]===ids[j])same[i][j]++}
 }
 function finish(){
 let valid=rows.filter(x=>x.ari!=null),members=[],freq=new Map()
 for(let x of valid)freq.set(x.k,1+(freq.get(x.k)||0))
 const prob=(i,j)=>present[i][j]?same[i][j]/present[i][j]:null
 for(let i=0;i<n;i++){
 let peers=[],outside=[]
 for(let j=0;j<n;j++)if(i!==j&&present[i][j])(initial[j]===initial[i]?peers:outside).push(prob(i,j))
 members.push({name:labels[i],cluster:initial[i]+1,observed:present[i][i],within:peers.length?avgF(peers):null,other:outside.length?Math.max(...outside):null})}
 // Select the observed complete partition closest to the co-association matrix.
 let consensus=null,minLoss=Infinity
 for(let x of valid)if(x.overlap===n){
 let loss=0
 for(let i=0;i<n;i++)for(let j=0;j<i;j++)loss+=(Number(x.ids[i]===x.ids[j])-prob(i,j))**2
 if(loss<minLoss){minLoss=loss;consensus={...tuneScore(g,x.ids),sample:x.sample,loss:loss/(n*(n-1)/2)}}}
 const themes=g.clusters.map((part,j)=>{
 let values=[]
 for(let x of valid){
 let size=new Map,overlap=new Map
 x.ids.forEach((id,i)=>{if(id>=0){size.set(id,(size.get(id)||0)+1);if(initial[i]===j)overlap.set(id,(overlap.get(id)||0)+1)}})
 values.push(Math.max(0,...[...overlap].map(([id,a])=>a/(part.length+size.get(id)-a))))}
 return values.length?avgF(values):null})
 return {coverage:coverageStats(rows),config:cfg,source:scopeText(ctx),labels,initial,rows,valid:valid.length,frequencies:[...freq].sort((a,b)=>b[1]-a[1]),medianARI:valid.length?median(valid.map(x=>x.ari)):null,members,consensus,themes}
 }
 return {add,finish}
}
function metricsTable(q,r){
 return '<div class=rsScroll>'+table(['Klaster','Item','Silhouette','Conductance','NPMI','Jaccard tema','Istilah teratas'],q.map((x,i)=>[x.cluster,x.size,val3(x.silhouette),val3(x.conductance),val3(x.npmi),val3(r?.themes[i]),x.terms.slice(0,4).join(' · ')]))+'</div><details><summary>Metode dan batas interpretasi</summary><p>Silhouette memakai jarak kosinus profil kemunculan dokumen biner. Nilai lebih tinggi menunjukkan pemisahan lebih kuat. Singleton diberi nol. Conductance = bobot keluar / volume terkecil antara kelompok dan komplemennya. Lebih rendah berarti lebih terpisah. NPMI mengukur koherensi statistik seluruh pasangan dalam kelompok, −1 untuk pasangan yang tak muncul bersama dan 0 untuk pasangan universal. Ini proksi koherensi, bukan penilaian makna. Periksa istilah dan artikel sumber dengan pakar. Jaccard tema merata-ratakan kecocokan kelompok terbaik di setiap sampel terhadap label acuan. Istilah acuan yang hilang menurunkan skor. Untuk penulis, negara dan institusi, NPMI menggambarkan kebersamaan, bukan tema. Nilai — tidak dapat dihitung atau belum diuji.</p></details>'
}
function stabilityResult(r){
 if(!r)return ''
 let c=r.consensus
 return '<h3>'+esc(r.config.method==='bootstrap'?'Bootstrap':'Subsampel')+' · '+r.valid+' dari '+r.rows.length+' sampel layak</h3><p>'+esc(r.source)+' · '+(r.config.fixed?'label tetap':'seleksi ulang')+' · seed sampel '+r.config.seed+' · '+r.config.runs+' ulangan per graf.</p><p>Median ARI terhadap acuan aktif <b>'+val3(r.medianARI)+'</b>. Distribusi kandidat terpilih: '+r.frequencies.map(([k,f])=>k+' klaster × '+f).join(' · ')+'. '+(r.rows.length-r.valid)+' sampel tersisih. Tanpa tautan ' + r.rows.filter(x=>!x.edges).length + ', tanpa kandidat sesuai batas K dan ukuran minimum '+r.rows.filter(x=>x.edges&&x.k==null).length+', kurang dari dua label bersama '+r.rows.filter(x=>x.k!=null&&x.overlap<2).length+'.</p><p>ARI memakai label bersama. Frekuensi jumlah kelompok bukan akurasi tema. Angka bisa berubah bila dokumen atau ambang berubah.</p><details><summary>Konsensus dan anggota</summary><p>'+(c?'Partisi representatif dari sampel '+c.sample+' · '+c.k+' klaster · Q pada graf acuan '+val3(c.q)+'. Dipilih dari sampel dengan semua label acuan berdasarkan galat kuadrat terkecil terhadap probabilitas kebersamaan pasangan. Peta aktif tidak ditimpa.':'Tidak ada sampel layak dengan seluruh label acuan. Coba daftar tetap. Tidak ada pengisian label hilang.')+'</p><p>Dalam = rerata peluang tetap bersama anggota kelompok awal, Luar = peluang tertinggi bersama satu anggota kelompok lain, dihitung saat keduanya teramati. Periksa juga jumlah sampel teramati.</p><div class=rsScroll>'+table(['Item','Awal','Teramati','Dalam','Luar','Konsensus'],r.members.map((x,i)=>[x.name,x.cluster,x.observed,val3(x.within),val3(x.other),c?c.ids[i]+1:'—']).sort((a,b)=>a[2]-b[2]))+'</div></details><details><summary>Seluruh sampel</summary><div class=rsScroll>'+table(['No','Item','Bersama','K','ARI','NMI','Alasan tersisih'],r.rows.map(x=>[x.sample,x.n,x.overlap,x.k??'—',val3(x.ari),val3(x.nmi),x.reason]))+'</div></details>'
}
function samplingPanel(readOnly=false){
 const ctx=currentNetwork(),{graph:g,opt}=ctx
 let note='<p>'+esc(scopeText(ctx))+'</p>'
 if(!g.edges.length||![0,1].includes(+opt.type)||!['ak','ik','k','a','org','country'].includes(opt.unit))return auditBlock('Stabilitas sampel',note+'<p>Pilih peta ko-kemunculan atau ko-kepengarangan dengan tautan. Uji ini memerlukan data dokumen × item.</p>')
 let last=auditState.samples||{},q=qualityStats(data,g,opt)
 let ui=readOnly?'':`<form class="toolbar rsForm" id=rsForm><label>Metode<select id=rsMethod><option value=subsample>Subsampel tanpa pengembalian</option><option value=bootstrap>Bootstrap dengan pengembalian</option></select></label><label>Label<select id=rsScope><option value=fixed>Pertahankan daftar</option><option value=dynamic>Seleksi ulang</option></select></label><label>Subsampel (%)<input id=rsPercent type=number required min=10 max=99 value=90></label><label>Jumlah sampel<input type=number id=rsCount min=2 max=200 value=100 required></label><label>Ulangan per graf<input type=number id=rsRuns min=2 max=30 value=20 required></label><label>Seed sampel<input type=number id=rsSeed min=0 max=2147483647 value=20261225 required></label><button class=primary>Jalankan uji sampel</button><button id=rsStop type=button disabled>Batalkan</button></form><p>Bootstrap menjalankan dua rangkaian masing-masing sebanyak jumlah sampel pilihan. Rangkaian kedua memakai seed + 2. Tiap pengambilan berukuran sama dengan koleksi aktif. Label tetap memakai minimum satu, tanpa filter komponen. Seleksi ulang mengikuti parameter awal dan pembatasan daftar pembanding bila ada. Setiap sampel memilih Q tertinggi dari solusi awal, hierarki dan ulangan seed 42 dst., maksimum 100 putaran. Batas K dan ukuran minimum berlaku. Bandingkan dengan peta aktif termasuk perubahan manual. Hasil terakhir tiap metode disimpan sampai data atau peta berubah.</p><div class=toolbar><label>K minimum<input id=rsLo type=number min=1 max=350 value=3></label><label>K maksimum<input id=rsHi type=number min=1 max=350 value=10></label><button onclick="go(44)">Lihat laporan</button></div><p id=rsStatus role=status></p>`
 return auditBlock('Stabilitas sampel & tema',note+ui+'<div id=rsOut>'+renderSampling(q,last)+'</div>'+semanticPanel(semanticAudit(data,g,opt))+(+opt.type===0?contextUI(readOnly)+reviewUI('tema'):'')+reviewThemes(q,readOnly))
}
function renderSampling(q,last){
 let entries=Object.values(last)
 return entries.length?entries.map(r=>stabilityResult(r)+holdoutPanel(r)+coveragePanel(r)+metricsTable(q,r)).join(''):metricsTable(q,null)+'<p>Uji sampel belum dijalankan.</p>'
}
function bindSampling(){
 let form=$('#rsForm');if(!form)return
 let stop=$('#rsStop'),status=$('#rsStatus'),cancel=false
 $('#rsMethod').onchange=()=>$('#rsPercent').disabled=$('#rsMethod').value==='bootstrap'
 stop.onclick=()=>{cancel=true}
 form.onsubmit=async e=>{
 e.preventDefault()
 let scope=auditState,ctx=currentNetwork(),ds=data
 let config={method:$('#rsMethod').value,fixed:$('#rsScope').value==='fixed',seed:+$('#rsSeed').value,count:+$('#rsCount').value,percent:+$('#rsPercent').value,runs:+$('#rsRuns').value,iterations:100,lo:+$('#rsLo').value,hi:+$('#rsHi').value}
 if(![config.lo,config.hi].every(Number.isInteger)||config.lo<1||config.hi<config.lo||config.hi>350){status.textContent='Periksa batas K (1–350).';return}
 let r
 cancel=false;stop.disabled=false;form.querySelector('.primary').disabled=true
 try{
 for(let phase=0;phase<(config.method==='bootstrap'?2:1);phase++){
 let cfg={...config,seed:config.seed+phase*2}
 let draw=sampleDraw(ds,cfg),acc=buildStability(ctx,cfg)
 for(let i=0;i<config.count;i++){
 status.textContent=(phase?'Pengujian terpisah · ':'Pembentukan · ')+'sampel '+(i+1)+'/'+config.count+'…'
 await new Promise(resolve=>setTimeout(resolve,10))
 if(cancel||scope!==auditState||!form.isConnected){status.textContent='Dibatalkan. Hasil sebelumnya dipertahankan.';return}
 let graph=samplingGraph(draw(),ctx,config.fixed)
 let batch=graph.edges.length?tuneBatch(graph,{...config,seed:42}):null
 acc.add(graph,batch?.best,coverageScore(graph,batch,ctx,config))
 }
 if(!phase)r=acc.finish()
 else{r.test=acc.finish();r.comparison=evaluateStable(ctx.graph,r,r.test);r.core=coreAudit(r,r.test)}
 }
 ;(scope.samples??={})[config.method]=r
 $('#rsOut').innerHTML=renderSampling(qualityStats(ds,ctx.graph,ctx.opt),scope.samples)
 status.textContent='Selesai. Ekspor melalui Laporan Validasi.'
 }catch(err){status.textContent='Uji terhenti. '+err.message}
 finally{stop.disabled=true;form.querySelector('.primary').disabled=false}
 }
}
function reliabilityReport(){
 let ctx=currentNetwork(),{graph:g,opt}=ctx,samples=auditState.samples||{}
 let quality=g.edges.length&&[0,1].includes(+opt.type)&&['ak','ik','k','a','org','country'].includes(opt.unit)?qualityStats(data,g,opt):[]
 let checks=auditInternal(),status=[['Kontrol internal',checks.filter(x=>x[3]==='Sesuai').length+' / '+checks.length+' sesuai']]
 for(let k of [39,40,41,42])status.push([pages[k],auditState[k]?'Dijalankan · periksa rincian':'Belum diuji'])
 for(let key of ['subsample','bootstrap']){
 let r=samples[key]
 status.push([key==='subsample'?'Subsampel':'Bootstrap',r?r.valid+' / '+r.rows.length+' layak · median ARI '+val3(r.medianARI)+(r.valid<r.rows.length?' · hasil bersyarat, ada sampel tersisih':''):'Belum diuji'])}
 if(samples.bootstrap?.test){
 let b=samples.bootstrap
 status.push(['Bootstrap kedua',b.test.valid+' / '+b.test.rows.length+' layak · ARI median '+val3(b.test.medianARI)+' · usulan '+val3(b.comparison?.candidate)+' · inti '+b.core.count+' / '+b.labels.length+' istilah'])
 }
 let c=samples.bootstrap?.test?.coverage
 if(c)status.push(['Diagnosis bootstrap kedua',c.n+' dinilai · '+c.isolated+' dengan isolat · median ARI '+val3(c.median)+' · tanpa batas '+c.unrestricted])
 if(auditState.contexts)status.push(['Konteks berulang',auditState.contexts.groups.map(x=>x.join(' ')).join(' · ')])
 for(let k of ['sitasi','tema']){
 let r=auditState.expert?.[k]
 status.push(['Dua penilai · '+k,r?r.n+' / '+r.total+' · kappa '+val3(r.kappa):'Belum dinilai'])
 }
 status.push(['Penilaian tema',Object.values(auditState.themeNotes||{}).filter(x=>x.trim()).length+' / '+quality.length+' klaster diberi catatan'])
 return {status,contexts:auditState.contexts,expert:auditState.expert,source:scopeText(ctx),semantic:semanticAudit(data,g,opt),quality,samples,review:auditState.themeNotes||{},authors:authorSummary(data),references:referenceIndex(data).stats,algorithmSeed:42}
}
function autoReview(){
 let r=reliabilityReport()
 return auditBlock('Validitas dan reliabilitas · sesi aktif','<p>'+esc(r.source)+'</p>'+table(['Aspek','Bukti saat ini'],r.status)+'<p>Gunakan hasil yang belum dinilai secara independen untuk eksplorasi. Jumlah klaster yang berulang belum menjamin anggota yang sama. Tinjau ARI, Jaccard tiap tema dan cakupan. Sampel tersisih dapat menggeser hasil. Kandidat judul–tahun dan makna tema memerlukan verifikasi.</p>')
}
function benchmarkPanel(){
 return auditBlock('Uji pembanding versi 23 · lima koleksi','<p>Hasil uji pengembangan, terpisah dari sesi Anda. Fungsi Hindex dari kode sumber Bibliometrix 5.6.0 dijalankan di R 4.5.0 pada input yang telah diselaraskan setelah deduplikasi ATLAS Biblio. h, g, TC, NP dan tahun pertama cocok untuk 5 koleksi dan seluruh kelompok penulis. Satu kelompok tambahan di R berasal dari sumber kosong. Belum menguji impor mentah R atau algoritma jaringan R.</p>'+table(['Koleksi','Dokumen aktif','Penulis cocok','Sumber cocok / R','Pasangan fraksional'],[['Green Marketing',1110,2550,'388 / 388',2223],['management',898,2079,'281 / 281',2198],['scientometrics',147,269,'1 / 1',140],['isiCollection',323,640,'151 / 152',222],['scopusCollection',484,946,'279 / 279',380]])+'<p>Kontrol Python terpisah pada data hasil impor. Kredit penulis 1/k dan bobot pasangan kata kunci 1/(k−1) cocok untuk seluruh baris yang diuji. k dihitung sebelum seleksi, ambang dua dokumen, maksimum 350 item, semua komponen. Data contoh dari bibliometrixData 0.3.0 dan satu koleksi Scopus.</p><button onclick="exportRControl()">Unduh data sesi untuk R</button> <button onclick="exportRScript()">Unduh skrip R</button><p>Letakkan kedua file dalam satu direktori kerja R dengan bibliometrix terpasang. Periksa kelengkapan sitasi dan identitas sebelum menafsirkan hasil.</p>')
}
function exportRControl(){
 save('ATLAS-Biblio-R.csv',[['TI','PY','TC','AU','SO'],...data.map(x=>[x.title,x.y,x.c,x.a.join(';'),x.s])].map(row=>row.map(csvCell).join(',')).join('\n'),'text/csv')
}
function exportRScript(){
 save('ATLAS-Biblio-kontrol.R',`print(packageVersion("bibliometrix"))
M <- read.csv("ATLAS-Biblio-R.csv", colClasses="character", check.names=FALSE, na.strings="")
if(anyNA(M$TC)) stop("Missing citations. Align missing-data rules first.")
for (f in c("source","author","collection")) {
  D <- M
  if(f=="collection") D$SO <- "collection"
  H <- bibliometrix::Hindex(D,field=if(f=="collection") "source" else f)$H
  write.csv(H,paste0("R-",f,".csv"),row.names=FALSE)
}
`,'text/plain')
}
function themeEvidence(x){
 let terms=new Set(x.terms),field=tuneCurrent()?.options.unit||auditOptions().unit
 let docs=data.map(d=>({d,m:(d[field]||[]).filter(t=>terms.has(t))})).filter(x=>x.m.length).sort((a,b)=>b.m.length-a.m.length).slice(0,3)
 return '<details><summary>Contoh dokumen dengan anggota terbanyak</summary>'+table(['Judul','Tahun','Anggota'],docs.map(({d,m})=>[d.title,d.y,m.join(' · ')]))+'</details>'
}
function reviewThemes(q,readOnly){
 return '<details><summary>Tinjauan makna oleh peneliti</summary><p>Periksa artikel asal. Catat nama tema, bukti dan istilah yang menyimpang. Catatan ikut dalam laporan JSON.</p>'+q.map((x,i)=>'<h3>Klaster '+(i+1)+'</h3><p>'+esc(x.terms.join(' · '))+'</p>'+themeEvidence(x)+(readOnly?'<p>'+esc(auditState.themeNotes?.[i]||'Belum ditinjau')+'</p>':'<textarea aria-label="Catatan klaster '+(i+1)+'" style="width:100%" oninput="(auditState.themeNotes??={})['+i+']=this.value">'+esc(auditState.themeNotes?.[i]||'')+'</textarea>')).join('')+'</details>'
}
function compareRH(text,field){
 const a=auditRead(text),header=a.shift().map(auditNorm),cols=['element','h_index','g_index','tc','np','py_start'].map(x=>header.indexOf(x))
 if(cols.includes(-1))throw Error('Kolom Hindex R tidak lengkap.')
 const norm=x=>String(x).replace(/,/g,' ').replace(/\s+/g,' ').trim()
 let c=data.map(x=>x.c),idx=citationNumbers(c.filter(x=>x!=null))
 if(c.includes(null)||c.includes(undefined))throw Error('Selaraskan data sitasi kosong terlebih dahulu.')
 let atlas=field==='collection'?[['collection',idx.h,idx.g,sum(c),data.length,Math.min(...data.map(x=>x.y))]]:impactData(data,field==='author',end).map(x=>[field==='author'?norm(x.name):x.name,x.h,x.g,x.c,x.n,x.from])
 let group=rows=>{let m=new Map;for(let [key,...v] of rows){if(!m.has(key))m.set(key,[]);m.get(key).push(v.join(' / '))}return m}
 let l=group(atlas),r=group(a.map(row=>cols.map((j,i)=>i?auditNum(row[j]):field==='author'?norm(row[j]):row[j]))),out=[]
 for(let k of new Set([...l.keys(),...r.keys()])){
 let u=l.get(k)||[],v=r.get(k)||[],match=(x,y,status)=>out.push([k+' · h/g/TC/NP/PY',x??'—',y??'—','—',status])
 for(let x of u.slice()){let j=v.indexOf(x);if(j>=0){match(x,x,'Sesuai');u.splice(u.indexOf(x),1);v.splice(j,1)}}
 while(u.length||v.length)match(u.shift(),v.shift(),'Berbeda')}
 return out
}
