// The strict analysis is retained. The coverage diagnostic counts isolates as singletons.
function coverageScore(g,batch,ctx,cfg){
 let isolated=g.nodes.filter(x=>!x.t).map(x=>x.s)
 let result={isolated,ari:null,ids:null,mode:'Tanpa tautan'}
 if(!batch)return result
 let valid=x=>{let sizes=x.sizes.filter(n=>n!==1)
 return sizes.length>=cfg.lo&&sizes.length<=cfg.hi&&sizes.every(n=>n>=g.trace.minSize)&&sizes.length+isolated.length===x.k}
 let model=batch.best,mode='Ketat'
 if(!model&&isolated.length&&g.trace.minSize>1){
 model=[...batch.trials,...batch.path].filter(valid).sort((a,b)=>b.q-a.q)[0]
 mode='Isolat tersendiri'}
 if(!model){
 model=batch.trials.slice().sort((a,b)=>b.q-a.q)[0]
 mode='Tanpa batas K atau ukuran'}
 if(!model)return result
 let lookup=new Map(g.nodes.map(x=>[x.s,model.ids[x.i]])),ids=ctx.graph.nodes.map(x=>lookup.get(x.s)??-1)
 let pairs=ids.flatMap((v,i)=>v<0?[]:[[ctx.graph.nodes[i].g,v]])
 return {isolated,mode,k:model.k,ids,ari:agreement(pairs)[0],shared:pairs.length}
}
function coverageStats(rows){
 let scores=rows.map(x=>x.coverage).filter(x=>x?.ari!=null)
 if(!scores.length)return null
 let counts=new Map,values=scores.map(x=>x.ari).sort((a,b)=>a-b)
 for(let x of scores)for(let name of x.isolated)counts.set(name,(counts.get(name)||0)+1)
 return {n:scores.length,median:median(values),p10:values[Math.floor(.1*(values.length-1))],p90:values[Math.floor(.9*(values.length-1))],isolated:scores.filter(x=>x.isolated.length).length,unrestricted:scores.filter(x=>x.mode.startsWith('Tanpa batas')).length,items:[...counts].sort((a,b)=>b[1]-a[1])}
}
function coveragePanel(r){
 let samples=[r,r.test].filter(x=>x?.coverage)
 if(!samples.length)return ''
 return '<h3>Cakupan semua pengambilan sampel</h3>'+table(['Seed','Dinilai','Ketat','Ada isolat','Tanpa batas','ARI median','P10–P90'],samples.map(x=>{let c=x.coverage;return [x.config.seed,c.n+' / '+x.rows.length,x.valid,c.isolated,c.unrestricted,val3(c.median),val3(c.p10)+' – '+val3(c.p90)]}))+'<p>Untuk diagnosis, pertahankan solusi ketat jika tersedia. Jika gagal, izinkan istilah tanpa tautan berdiri sendiri di luar syarat K dan ukuran. Jika tetap gagal, gunakan ulangan dengan modularitas tertinggi tanpa dua batas itu. ARI memakai label bersama. Persentil merangkum sebaran, bukan interval kepercayaan. Hasil ketat dan konsensus di atas tetap terpisah.</p><details><summary>Istilah terisolasi dan jejak sampel</summary>'+samples.map(x=>'<h4>Seed '+x.config.seed+'</h4><div class=rsScroll>'+table(['Istilah','Kali terisolasi'],x.coverage.items)+'</div><div class=rsScroll>'+table(['No.','Cara menilai','Label bersama','ARI','Isolat'],x.rows.map(y=>[y.sample,y.coverage.mode,y.coverage.shared??'—',val3(y.coverage.ari),y.coverage.isolated.join(', ')]))+'</div>').join('')+'</details>'
}
function repeatContexts(ds,g,opt,repeat=10){
 let runs=range(repeat).map(i=>semanticAudit(ds,g,opt,i))
 if(!runs[0])return null
 let members=runs[0].members.map((m,i)=>{
 let values=runs.map(r=>r.members[i].margin).filter(Number.isFinite)
 let n=values.length,neg=values.filter(v=>v<0).length
 let status=n<Math.ceil(.8*repeat)?'Data terbatas':neg>=.8*n?'Tinjau':neg<=.2*n?'Selaras':'Bervariasi'
 return {name:m.name,cluster:m.cluster,n,neg,median:n?median(values):null,status}})
 let groups=['Selaras','Tinjau','Bervariasi','Data terbatas'].map(label=>[label,members.filter(x=>x.status===label).length])
 return {repeat,groups,members}
}
function contextResults(r){
 if(!r)return '<p>Belum ada pengulangan untuk peta ini.</p>'
 return '<p>'+r.groups.map(x=>x.join(' · ')).join('　')+'</p><details><summary>Rincian '+r.repeat+' pembagian dokumen</summary><div class=rsScroll>'+table(['Istilah','Klaster','Layak','Selisih negatif','Median selisih','Hasil'],r.members.map(x=>[x.name,x.cluster,x.n,x.neg,val3(x.median),x.status]))+'</div></details>'
}
function contextUI(readOnly){
 return '<h3>Kepekaan konteks terhadap pembagian dokumen</h3><p>Sepuluh pembagian deterministik. Minimal delapan harus dapat dinilai. Tinjau jika ≥ 80% selisih negatif, selaras bila ≤ 20%. Ambang ini bersifat eksploratif. Kesamaan kosakata tidak membuktikan makna.</p>'+(readOnly?'':'<button type=button onclick="runContexts(this)">Uji 10 pembagian</button>')+'<div id=ctxResult>'+contextResults(auditState.contexts)+'</div>'
}
async function runContexts(btn){
 let scope=auditState,ctx=currentNetwork()
 btn.disabled=true;btn.textContent='Menghitung…'
 await new Promise(resolve=>setTimeout(resolve,40))
 try{
 if(!btn.isConnected||scope!==auditState)return
 scope.contexts=repeatContexts(data,ctx.graph,ctx.opt)
 $('#ctxResult').innerHTML=contextResults(scope.contexts)
 }finally{btn.disabled=false;btn.textContent='Uji 10 pembagian'}
}
function reviewSheet(kind){
 let rows=[],header=[]
 if(kind==='sitasi'){
 header=['Pengutip','Referensi','Judul target','Penulis pertama','Sumber','Tahun','Volume','Halaman awal','DOI target']
 let {review,extra}=referenceIndex(data),seen=new Set(review.map(x=>x.i+'-'+x.j))
 for(let {i,j,ref,evidence} of [...review,...extra.filter(x=>!seen.has(x.i+'-'+x.j))]){
 let t=data[j];rows.push({fields:[data[i].title,ref,t.title,t.rawNames?.[0]||t.a?.[0],t.s,t.y,t.volume,t.pageStart,t.doi],pred:evidence?.accepted?1:0})}
 }else{
 let {graph:g,opt}=currentNetwork()
 header=['Istilah','Klaster','Anggota lain','Contoh artikel']
 for(let x of g.nodes){
 let other=g.clusters[x.g].filter(y=>y!==x).map(y=>y.s)
 let docs=data.filter(d=>(d[opt.unit]||[]).includes(x.s))
 rows.push({fields:[x.s,x.g+1,other.join(' | '),docs.slice(0,3).map(d=>d.title).join(' | ')]})}}
 return {header:['ID',...header,'Nilai'],rows:rows.map((x,i)=>({...x,fields:[kind+'-'+(i+1),...x.fields.map(s=>String(s??'').replace(/\s+/g,' ').trim().replace(/^[=+@-]/,"'$&"))]}))}
}
function sheetCSV(sheet){
 return [sheet.header,...sheet.rows.map(x=>[...x.fields,''])].map(a=>a.map(csvCell).join(',')).join('\r\n')
}
function exportReview(kind){
 save('ATLAS-Biblio-'+kind+'-penilai.csv','\uFEFF'+sheetCSV(reviewSheet(kind)),'text/csv')
}
function readRating(sheet,text){
 let a=auditRead(text),header=a.shift(),m=new Map
 if(JSON.stringify(header)!==JSON.stringify(sheet.header))throw Error('Header tidak sesuai.')
 let items=new Map(sheet.rows.map(x=>[x.fields[0],x.fields])),seen=new Set
 for(let row of a){
 let label=row.pop()?.trim(),id=row[0]
 if(seen.has(id)||!items.has(id)||JSON.stringify(items.get(id))!==JSON.stringify(row))throw Error('Baris ganda atau isi berbeda dari sesi aktif. '+id)
 seen.add(id)
 if(!label)continue
 if(!['0','1'].includes(label))throw Error('Gunakan 1, 0 atau kosong.')
 m.set(id,+label)}
 if(!m.size)throw Error('Belum ada penilaian.')
 return m
}
function ratingStats(sheet,a,b){
 let pairs=[],tp=0,fp=0,fn=0,tn=0
 for(let {fields:[id],pred} of sheet.rows)if(a.has(id)&&b.has(id)){
 let u=a.get(id),v=b.get(id);pairs.push([id,u,v])
 if(u===v&&pred!=null){if(u){if(pred)tp++;else fn++}else if(pred)fp++;else tn++}}
 let n=pairs.length;if(!n)throw Error('Kedua penilai tidak memiliki item bersama.')
 let agree=pairs.filter(x=>x[1]===x[2]).length,p=avgF(pairs.map(x=>x[1])),q=avgF(pairs.map(x=>x[2])),pe=p*q+(1-p)*(1-q)
 return {n,total:sheet.rows.length,agree,yes:pairs.filter(x=>x[1]&&x[2]).length,kappa:pe<1?(agree/n-pe)/(1-pe):null,pairs,tp,fp,fn,tn,precision:tp+fp?tp/(tp+fp):null,recall:tp+fn?tp/(tp+fn):null}
}
function expertSummary(kind,r){
 if(!r)return '<p>Belum tersedia penilaian berpasangan.</p>'
 return '<p>'+r.n+' / '+r.total+' item dinilai bersama · sepakat '+r.agree+' · sama-sama menerima '+r.yes+' · kappa Cohen '+val3(r.kappa)+'.</p>'+(kind==='sitasi'?'<p>Terhadap keputusan yang disepakati dalam daftar kandidat saja, presisi '+val3(r.precision)+' dan recall '+val3(r.recall)+'. Referensi tanpa kandidat belum dinilai. Nilai — tidak terdefinisi.</p>':'')+'<details><summary>Perbedaan keputusan</summary><div class=rsScroll>'+table(['ID','A','B'],r.pairs.filter(x=>x[1]!==x[2]))+'</div></details>'
}
function reviewUI(kind){
 let r=auditState.expert?.[kind]
 return `<details><summary>Validasi ${kind} oleh dua penilai</summary><p>Berikan salinan kosong yang sama kepada dua penilai independen. Isi hanya kolom Nilai. Gunakan 1 untuk ${kind==='sitasi'?'rujukan ke publikasi yang sama':'istilah yang sesuai dengan tema klaster'}, 0 untuk menolak, kosong bila ragu. Pertahankan kolom lainnya dan simpan CSV UTF-8. Unduh laporan JSON setelah penilaian. Hasil tidak mengubah data.</p><button onclick="exportReview('${kind}')">Unduh lembar penilaian</button><label>Unggah dua CSV sekaligus <input type=file multiple accept=".csv" onchange="loadRatings(this,'${kind}')"></label><div id="res-${kind}">${expertSummary(kind,r)}</div></details>`
}
async function loadRatings(input,kind){
 let scope=auditState,el=$('#res-'+kind),files=[...input.files]
 try{
 if(files.length!==2||sum(files.map(f=>f.size))>32000000)throw Error('Pilih dua berkas, total maksimal 32 MB.')
 let sheet=reviewSheet(kind),[a,b]=await Promise.all(files.map(async f=>readRating(sheet,await decodeExport(f))))
 if(scope!==auditState||!input.isConnected)return
 let r=ratingStats(sheet,a,b);r.files=files.map(f=>f.name)
 ;(scope.expert??={})[kind]=r
 el.innerHTML=expertSummary(kind,r)
 }catch(e){el.textContent=e.message+' Hasil lama, bila ada, dipertahankan.'}
}
function locationAudit(ds,out){
 const journal=s=>String(s||'').toLowerCase().replaceAll('&','and').replace(/[^a-z0-9]/g,'')
 let lookup=new Map,matched=0,extra=[]
 ds.forEach((d,j)=>{
 if(!/^\d+$/.test(d.volume)||!/^\d+$/.test(d.pageStart)||!journal(d.s))return
 let key=[d.y,d.volume,d.pageStart].join('/')
 if(!lookup.has(key))lookup.set(key,[])
 lookup.get(key).push(j)})
 for(let [i,d] of ds.entries()){
 let seen=new Set
 for(let ref of d.refs||[]){
 let m=ref.match(/,\s*(\d+),\s*(?:\d+,\s*)?pp?\.\s*(\d+)\s*[-–]\s*\d+,\s*\((\d{4})\)\s*$/i)
 if(!m)continue
 let list=lookup.get([m[3],m[1],m[2]].join('/'))
 if(!list)continue
 let end=journal(ref.slice(0,m.index))
 let hits=list.filter(j=>j!==i&&ds[j].y<=d.y&&end.endsWith(journal(ds[j].s)))
 if(hits.length!==1||seen.has(hits[0]))continue
 let j=hits[0];seen.add(j)
 if(out[i].has(j))matched++
 else extra.push({i,j,ref})
 }}
 return {matched,extra}
}
