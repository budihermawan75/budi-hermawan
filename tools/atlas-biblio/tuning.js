// All partitions use the same fixed undirected weighted graph and resolution.
function tuneScore(G,labels){
 const m=G.trace.weight,parts=new Map()
 if(!m||labels.length!==G.n)throw Error('Diperlukan jaringan dengan tautan dan label lengkap.')
 labels.forEach((x,i)=>{if(!parts.has(x))parts.set(x,[]);parts.get(x).push(i)})
 const groups=[...parts.values()].sort((a,b)=>b.length-a.length||a[0]-b[0]),ids=[],sizes=groups.map(g=>g.length)
 groups.forEach((a,j)=>a.forEach(i=>ids[i]=j))
 let inside=0
 for(let e of G.edges)if(ids[e.a.i]===ids[e.b.i])inside+=e.w
 const q=inside/m-G.trace.res*sum(groups.map(a=>(sum(a.map(i=>G.nodes[i].t))/(2*m))**2))
 return {ids,sizes,k:groups.length,inside,q}
}
// Greedy hierarchy, recompute cross-group weights after each merge; never join disconnected groups.
function tunePath(G,initial,lower=1,upper=G.n,positive=false){
 const labels=initial.slice(),m=G.trace.weight,n=G.n,vol=Array(n).fill(0),path=[]
 labels.forEach((x,i)=>vol[x]+=G.nodes[i].t)
 let k=new Set(labels).size
 while(k>lower){
 let links=new Map(),best=-Infinity,a,b
 for(let e of G.edges){
 let u=labels[e.a.i],v=labels[e.b.i];if(u===v)continue
 let key=Math.min(u,v)*n+Math.max(u,v)
 links.set(key,(links.get(key)||0)+e.w)}
 for(let [key,w] of links){
 let u=Math.floor(key/n),v=key%n,delta=w/m-G.trace.res*vol[u]*vol[v]/(2*m*m)
 if(delta>best+1e-12){best=delta;a=u;b=v}}
 if(a===undefined||positive&&best<=1e-12)break
 for(let i=0;i<n;i++)if(labels[i]===b)labels[i]=a
 vol[a]+=vol[b];vol[b]=0;k--
 if(k<=upper&&!positive)path.push(tuneScore(G,labels))
 }
 return positive?tuneScore(G,labels):path
}
function tuneRun(G,seed,iterations){
 let order=G.nodes.map(x=>x.i),labels=order.slice(),vol=G.nodes.map(x=>x.t),m=G.trace.weight
 function random(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
 let rounds=0,converged=false
 while(rounds<iterations){
 rounds++
 for(let j=order.length-1;j>0;j--){let u=Math.floor(random()*(j+1));[order[j],order[u]]=[order[u],order[j]]}
 let moves=0
 for(let i of order){
 let x=G.nodes[i],old=labels[i],w=new Map([[old,0]])
 vol[old]-=x.t
 for(let [y,z] of x.links){let j=labels[y.i];w.set(j,(w.get(j)||0)+z)}
 let best=-Infinity
 for(let [j,z] of w){let gain=z-G.trace.res*x.t*vol[j]/(2*m)
 if(gain>best+1e-10){best=gain;labels[i]=j}}
 vol[labels[i]]+=x.t
 if(labels[i]!==old)moves++
 }
 if(!moves){converged=true;break}
 }
 return {...tunePath(G,labels,1,G.n,true),rounds,converged}
}
function tuneBatch(G,config){
 let {seed,runs,iterations,lo,hi}=config
 let trials=Array.from({length:runs},(_,i)=>({...tuneRun(G,seed+i,iterations),seed:seed+i}))
 let aris=[]
 for(let i=1;i<trials.length;i++)for(let j=0;j<i;j++)aris.push(agreement(trials[i].ids.map((x,k)=>[x,trials[j].ids[k]]))[0])
 const mean=xs=>sum(xs)/xs.length
 let path=tunePath(G,G.nodes.map(x=>x.i),lo,hi)
 const original=tuneCurrent()?.graph===G?tuneCurrent().initial:tuneScore(G,G.nodes.map(x=>x.g))
 path.push(...tunePath(G,original.ids,lo,hi).map(p=>({...p,origin:'Gabung otomatis'})))
 if(original.k>=lo&&original.k<=hi)path.push({...original,origin:'Awal'})
 if(hi===G.n)path.unshift(tuneScore(G,G.nodes.map(x=>x.i)))
 let candidates=[...trials,...path].filter(x=>x.k>=lo&&x.k<=hi&&Math.min(...x.sizes)>=G.trace.minSize)
 let best=candidates.sort((x,y)=>y.q-x.q)[0]
 return {config,trials,path,best,ari:mean(aris),minARI:Math.min(...aris),maxARI:Math.max(...aris)}
}
let tuneSession=null,tuneSelection=null
function tuneCurrent(){
 const s=tuneSession
 return s&&s.source===all&&s.period===start+'-'+end&&s.rules===ruleText?s:null
}
function tuneMatched(){
 let keys=auditState[41]?.meta?.selection
 if(!keys?.length)return
 if((tuneCurrent()?.history.length||tuneCurrent()?.batches.length)&&!confirm('Peta terkontrol akan memulai riwayat baru. Lanjutkan?'))return
 tuneSelection=keys;go(6)
}
function tuneOpenGraph(opt,force=false){
 const saved=tuneCurrent()
 if(!force&&saved&&!tuneSelection&&JSON.stringify(saved.options)===JSON.stringify(opt))return saved.graph
 const selection=tuneSelection
 tuneSelection=null
 const graph=vosGraph(data,selection?{...opt,connected:false}:opt,selection?new Set(selection):undefined)
 if(!graph.edges.length){tuneSession=null;return graph}
 let initial=tuneScore(graph,graph.nodes.map(x=>x.g))
 tuneSession={source:all,period:start+'-'+end,rules:ruleText,options:{...opt},selection,graph,initial,originalTrace:graph.trace,current:initial,history:[],undo:[],batches:[]}
 return graph
}
function tuneCommit(s,next,action,reason,undo=false){
 const g=s.graph,prev=s.current
 if(!reason.trim())throw Error('Isi alasan pemilihan agar keputusan bisa ditelusuri.')
 for(let k of [40,41,"samples","themeNotes","contexts"])delete auditState[k]
 if(auditState.expert)delete auditState.expert.tema
 if(!undo)s.undo.push(prev)
 s.history.push({time:new Date().toISOString(),action,reason,from:prev,to:next})
 s.current=next
 g.clusters=next.sizes.map(()=>[])
 for(let x of g.nodes){x.g=next.ids[x.i];g.clusters[x.g].push(x)}
 g.q=next.q
 g.trace={...s.originalTrace,final:next.k,sizes:next.sizes,internal:next.inside,q:next.q,adjusted:action+' · '+reason,previous:s.originalTrace.final}
}
function tuneReport(){
 let s=tuneCurrent();if(!s)return null
 return {version:'ATLAS Biblio · Klaster 1',period:s.period,referenceYear,filters,files:fileset.map(f=>[f.name,f.raw]),rules:s.rules,options:s.options,selection:s.selection||null,labels:s.graph.nodes.map(x=>x.s),edges:s.graph.edges.map(e=>[e.a.i,e.b.i,e.w]),indexing:'Item dan klaster mulai dari 0. Urutan label sesuai posisi di ids.',method:'Graf tetap. Gerak lokal dengan Fisher-Yates, LCG 1664525/1013904223 modulo 2^32, lalu penggabungan dengan kenaikan Q terbesar hingga tidak ada kenaikan. ARI berpasangan antarsemua ulangan, tidak termasuk hierarki target. Skenario target menggabungkan kelompok bertautan menurut perubahan Q terbesar.',initial:s.initial,initialTrace:s.originalTrace,active:s.current,batches:s.batches,history:s.history}
}
function tuneDialog(refresh){
 const s=tuneCurrent()
 if(!s)return
 const G=s.graph,d=document.createElement('dialog'),el=id=>d.querySelector('#ct'+id),num=x=>x.toFixed(4).replace('.',','),n=G.n
 d.className='ct';document.body.appendChild(d);d.onclose=()=>d.remove()
 const field=(id,name,v,min,max)=>'<label>'+name+'<input type=number required id=ct'+id+' min='+min+' max='+max+' value='+v+'></label>'
 let c=s.batches.at(-1)?.config||{lo:Math.min(3,n),hi:Math.min(10,n),runs:20,iterations:100,seed:42}
 d.innerHTML='<div class=ctRow><h2>Pengaturan & stabilitas klaster</h2><button id=ctClose>Tutup</button></div><p>'+n+' item · '+G.edges.length+' tautan · resolusi '+G.trace.res+' · minimum '+G.trace.minSize+' anggota · '+(s.selection?'label disamakan dengan pembanding':'peta mandiri')+'</p><div id=ctCurrent></div><h3>Bandingkan solusi</h3><form id=ctForm class=ctRow>'+field('lo','K minimum',c.lo,1,n)+field('hi','K maksimum',c.hi,1,n)+field('runs','Ulangan',c.runs,2,n<=100?200:50)+field('iterations','Batas putaran',c.iterations,1,150)+field('seed','Seed awal',c.seed,0,2147483647)+'<button class=primary>Uji stabilitas</button></form><p>Batas ulangan 200 untuk ≤100 item dan 50 untuk peta lebih besar. Untuk menargetkan jumlah tertentu, samakan K minimum dan maksimum. Rentang K menyaring kandidat, bukan memaksa hasil ulangan. Setiap ulangan mengacak urutan item pada graf tetap, lalu menggabungkan kelompok selama Q membaik. Jalur hierarkis juga mencoba penggabungan bertahap untuk mencapai target.</p><div id=ctResults></div><h3>Penyesuaian manual</h3><div id=ctManual></div><div id=ctPreview></div><label>Alasan pemilihan atau perubahan<textarea id=ctWhy rows=2 placeholder="Jelaskan tema, bukti atau kebutuhan analisis."></textarea></label><div class=ctRow><button class=primary id=ctApply disabled>Terapkan pratinjau</button><button id=ctUndo>Urungkan</button><button id=ctReset>Pulihkan otomatis</button><button id=ctSave>Unduh audit JSON</button></div><p id=ctMsg role=status></p><div id=ctHistory></div><p>Riwayat disimpan dalam sesi peta ini. Unduh sebelum membuat peta baru, mengubah data atau memuat ulang halaman. Artikel Word menghitung peta ringkas tersendiri.</p>'
 let pending=null,action='',note=t=>el('Msg').textContent=t
 function members(p){return '<details><summary>Lihat semua anggota</summary>'+p.sizes.map((z,j)=>'<p><b>K'+(j+1)+' ('+z+')</b> '+G.nodes.filter(x=>p.ids[x.i]===j).map(x=>esc(x.s)).join(' · ')+'</p>').join('')+'</details>'}
 function describe(p){return p.k+' klaster · Q '+num(p.q)+' · ukuran '+p.sizes.join(', ')}
 function preview(p,name){
 pending=p;action=name
 const small=p.sizes.some(z=>z<G.trace.minSize)
 el('Preview').innerHTML='<aside><b>Pratinjau · '+esc(name)+'</b><p>'+describe(p)+' · ΔQ '+num(p.q-s.current.q)+'</p>'+(small?'<p>Ukuran di bawah batas peta. Ubah pilihan atau buat peta dengan minimum lebih rendah.</p>':'')+members(p)+'</aside>'
 el('Apply').disabled=small||p.ids.every((x,i)=>s.current.ids[i]===x)
 note(small?'Belum dapat diterapkan.':el('Apply').disabled?'Sama dengan partisi aktif.':'Pratinjau siap ditinjau.')
 el('Preview').scrollIntoView({block:'nearest'})
 }
 function display(){
 pending=null;el('Apply').disabled=true;el('Preview').innerHTML='';el('Why').value=''
 const p=s.current
 el('Current').innerHTML='<aside>Otomatis · '+describe(s.initial)+'<br><b>Aktif · '+describe(p)+'</b>'+members(p)+'</aside>'
 el('Undo').disabled=!s.undo.length
 el('Reset').disabled=p===s.initial
 el('History').innerHTML='<h3>Riwayat keputusan</h3>'+(s.history.map(e=>'<p>'+esc(e.action)+' · Q '+num(e.from.q)+' → '+num(e.to.q)+' · '+esc(e.reason)+'</p>').join('')||'Belum ada perubahan.')
 let opts=p.sizes.map((z,i)=>'<option value='+i+'>K'+(i+1)+' ('+z+')</option>').join('')
 el('Manual').innerHTML='<div class=ctRow><label>Asal<select id=ctFrom>'+opts+'</select></label><label>Tujuan<select id=ctTo>'+opts+'<option value='+p.k+'>Klaster baru</option></select></label><button id=ctMerge>Gabung seluruh anggota</button><button id=ctMove>Pindahkan pilihan</button></div><p>Pilih tujuan “Klaster baru” untuk memisahkan sebagian anggota.</p><div id=ctItems></div>'
 el('To').selectedIndex=1
 function list(){el('Items').innerHTML=G.nodes.filter(x=>p.ids[x.i]===+el('From').value).map(x=>'<label><input type=checkbox value='+x.i+'> '+esc(x.s)+'</label>').join('')}
 el('From').onchange=list;list()
 function edit(full){
 let a=+el('From').value,b=+el('To').value,set=new Set([...el('Items').querySelectorAll('input:checked')].map(x=>+x.value))
 if(a===b||full&&b===p.k||!full&&(!set.size||set.size===p.sizes[a]&&b===p.k))return note('Pilih kelompok berbeda dan anggota yang sesuai.')
 let next=tuneScore(G,p.ids.map((g,i)=>g===a&&(full||set.has(i))?b:g))
 preview(next,(full?'Gabung':'Pindah '+set.size+' item')+' K'+(a+1)+' → '+(b===p.k?'baru':'K'+(b+1))+' · nomor disusun ulang berdasarkan ukuran')
 }
 el('Merge').onclick=()=>edit(true);el('Move').onclick=()=>edit(false)
 }
 function results(b){
 let histogram=new Map
 for(let x of b.trials)histogram.set(x.k,(histogram.get(x.k)||0)+1)
 let scenarios=[...b.path,...b.trials].filter(x=>x.k>=b.config.lo&&x.k<=b.config.hi).sort((a,b)=>b.q-a.q)
 let list=[],seen=new Set
 for(let x of scenarios){let key=JSON.stringify(x.ids);if(!seen.has(key)){list.push(x);seen.add(key)}}
 let mode=[...histogram].sort((a,b)=>b[1]-a[1])[0],common=[...histogram].filter(x=>x[1]===mode[1]).map(x=>x[0])
 el('Results').innerHTML='<aside><b>Jumlah paling sering muncul · '+common.join(' dan ')+' klaster ('+mode[1]+' dari '+b.trials.length+' ulangan per jumlah)</b><p>Seed '+b.config.seed+'–'+(b.config.seed+b.config.runs-1)+' · maksimum '+b.config.iterations+' putaran · rentang kandidat '+b.config.lo+'–'+b.config.hi+'.</p><b>ARI rata-rata '+num(b.ari)+' · rentang '+num(b.minARI)+' hingga '+num(b.maxARI)+'</b><p>'+[...histogram].sort((a,b)=>a[0]-b[0]).map(([k,z])=>k+' klaster dalam '+z+' ulangan').join(' · ')+'. Mencapai batas tanpa konvergensi: '+b.trials.filter(x=>!x.converged).length+'.</p><p>ARI mengukur konsistensi antarulangan pada jaringan yang sama. Nilai 1 berarti partisi identik. Stabilitas tidak membuktikan kebenaran tema atau ketahanan terhadap perubahan data.</p>'+(b.best?'Q tertinggi dalam rentang yang memenuhi ukuran minimum · '+describe(b.best):'Belum ada kandidat yang memenuhi batas. Tinjau rentang K dan jumlah anggota minimum.')+'</aside><p>Q membandingkan bobot internal dengan bobot yang diharapkan pada graf dan resolusi yang sama. Periksa makna tema sebelum memilih. Partisi identik ditampilkan sekali.</p><div class=ctScroll><table><tr><th>Asal</th><th>K</th><th>Q</th><th>Ukuran</th><th>Pilihan</th></tr>'+list.map((x,i)=>'<tr><td>'+(x.seed!=null?'Seed '+x.seed:x.origin||'Hierarki')+'</td><td>'+x.k+'</td><td>'+num(x.q)+'</td><td>'+x.sizes.join(', ')+'</td><td><button data-candidate='+i+'>Tinjau</button></td></tr>').join('')+'</table></div>'
 el('Results').onclick=e=>{let i=e.target.dataset.candidate;if(i==null)return;let x=list[i];preview(x,'Uji '+s.batches.length+' · '+(x.seed!=null?'seed '+x.seed:x.origin||'hierarki')+' · K='+x.k)}
 }
 el('Form').onsubmit=e=>{
 e.preventDefault()
 let config=Object.fromEntries(['lo','hi','seed','iterations','runs'].map(k=>[k,+el(k).value]))
 if(config.lo>config.hi)return note('K minimum melebihi K maksimum.')
 el('Results').textContent='Menghitung kandidat…';el('Form').querySelector('button').disabled=true
 pending=null;el('Preview').innerHTML='';el('Apply').disabled=true
 setTimeout(()=>{if(!d.isConnected)return
 try{let b=tuneBatch(G,config);s.batches.push(b);results(b);note('Selesai. Partisi aktif tetap sampai Anda memilih dan menerapkan kandidat.')}
 catch(error){note(error.message)}finally{el('Form').querySelector('button').disabled=false}},25)
 }
 function apply(p,name,reason,undo){
 if(!reason.trim())return note('Tuliskan alasan pemilihan terlebih dahulu.')
 tuneCommit(s,p,name,reason,undo);delete auditState[41];refresh();display();note('Peta, daftar anggota dan ekspor jaringan diperbarui.')
 }
 el('Apply').onclick=()=>{if(pending)apply(pending,action,el('Why').value)}
 el('Undo').onclick=()=>{if(s.undo.length)apply(s.undo.pop(),'Urungkan','Kembali ke partisi sebelumnya',true)}
 el('Reset').onclick=()=>apply(s.initial,'Pulihkan','Kembali ke hasil otomatis awal')
 el('Close').onclick=()=>d.close()
 el('Save').onclick=()=>save('ATLAS-Biblio-Audit-Klaster.json',JSON.stringify(tuneReport(),null,2),'application/json')
 display();if(s.batches.length)results(s.batches.at(-1));d.showModal()
}
