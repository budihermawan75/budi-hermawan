function roundingTol(num){return 0.5*10**(Number(num.toLowerCase().split('e')[1]||0)-(num.split(/[eE]/)[0].split('.')[1]?.length||0))+1e-12}
Object.assign(pages,{37:'Integritas Data',38:'Validasi Internal',39:'Validasi Eksternal',40:'Analisis Sensitivitas',41:'Bandingkan VOSviewer',42:'Bandingkan Biblioshiny',43:'Reproduksibilitas',44:'Laporan Validasi',45:'Audit Rumus & Metode'})
let auditState={},mapSettings=null
function resetChecks(){auditState={};mapSettings=null}
function rememberMap(opt){let keep=auditState;mapSettings={...opt};auditState={scope:JSON.stringify([start,end,referenceYear,auditOptions()])};if(keep.scope&&JSON.stringify(JSON.parse(keep.scope).slice(0,3))===JSON.stringify([start,end,referenceYear]))for(let i of [39,42])if(keep[i])auditState[i]=keep[i]}
function auditOptions(){return mapSettings||{type:0,unit:'ak',min:5,count:0,limit:350,connected:true,res:1,size:3,norm:0,att:2,rep:1}}
function checkScope(){
 let scope=JSON.stringify([start,end,referenceYear,auditOptions()])
 if(auditState.scope!==scope)auditState={scope}
}
function auditBase(){
 let c=data.filter(x=>x.c!=null).map(x=>x.c),idx=citationNumbers(c)
 return {Documents:data.length,Authors:authors.length,Sources:sources.length,'Total Citations':c.length?sum(c):null,'H-index':c.length?idx.h:null,'G-index':c.length?idx.g:null,'Author Keywords (DE)':rank(data,'ak').length,'Keywords Plus (ID)':rank(data,'ik').length,...Object.fromEntries(counts.map(([y,a])=>[y,a.length]))}
}
function auditIntegrity(){
 let raw=sum(fileset.map(f=>f.raw))
 return [['Rekaman dibaca',raw],['Dilewati saat impor',raw-duplicates-cleanSet.length],['Duplikat disisihkan',duplicates],['Di luar filter aktif',cleanSet.length-data.length],['Dokumen dianalisis',data.length],...Object.entries({doi:'DOI',a:'Penulis',s:'Sumber',ak:'Kata kunci penulis',ik:'Kata kunci indeks',country:'Negara',refs:'Referensi',c:'Sitasi'}).map(([k,t])=>[t+' kosong',data.filter(d=>k==='c'?d.c==null:!d[k]?.length).length])]
}
function auditInternal(){
 let a=auditBase(),c=data.flatMap(x=>x.c==null?[]:[x.c]).sort((a,b)=>b-a)

 let f=aggregatePlaces(data),rows=[]
 function test(t,x,y){rows.push([t,x==null?'—':+x.toFixed(9),y??'—',x==null||y==null?'Tidak tersedia':Math.abs(x-y)<1e-7?'Sesuai':'Berbeda'])}
 test('Kredit fraksional penulis',sum(impactData(data,true,end).map(x=>x.frac)),data.filter(d=>d.a.length).length)
 test('Jumlah produksi tahunan',sum(counts.map(x=>x[1].length)),data.length)
 test('Sitasi tahunan',c.length?sum(annualSeries().map(x=>x[3]||0)):null,a['Total Citations'])

 let last=c.length,lo=0
 while(lo<last){let mid=Math.ceil((lo+last)/2);if(c[mid-1]>=mid)lo=mid;else last=mid-1}
 test('Indeks h',a['H-index'],c.length?lo:null)
 let prefix=0,roots=c.map(v=>Math.sqrt(prefix+=v)),gi=c.length
 while(gi&&roots[gi-1]<gi)gi--
 test('Indeks g',a['G-index'],c.length?gi:null)
 test('Penulis unik',a.Authors,new Set(data.flatMap(d=>d.a)).size)
 test('Sumber unik',a.Sources,new Set(data.map(d=>d.s).filter(Boolean)).size)
 test('Frekuensi kata kunci penulis',sum(rank(data,'ak').map(r=>r[1])),sum(data.map(d=>new Set(d.ak).size)))
 test('Produksi kumulatif',annualSeries().at(-1)?.[2],data.length)
 let refs=analyzeReferences(data);test('Referensi bertahun valid',sum(refs.values.map(r=>r[1])),refs.ages.length)
 let src=impactData(data,false,end)
 test('Dokumen pada tiga zona Bradford',sum(bradford(src).v),data.filter(d=>d.s).length)
 let cov=collabInfo(data)
 test('Kolaborasi internasional',cov.intl,data.filter(d=>new Set(d.country).size>1).length)

 test('Kontribusi fraksional penulis',sum(impactData(data,true,end).map(x=>x.frac)),data.filter(x=>x.a.length).length)
 test('Kontribusi fraksional negara',sum(f.countries.map(x=>x.frac)),data.filter(x=>x.country.length).length)
 test('Gabungan kata kunci per dokumen',sum(keys.map(x=>x[1])),sum(data.map(d=>new Set([...d.ak,...d.ik]).size)))
 test('Dokumen bersumber',sum(sources.map(x=>x[1])),data.filter(x=>x.s).length)
 return rows
}
const auditNorm=s=>String(s??'').replace(/^\uFEFF/,'').toLowerCase().trim().replace(/\s+/g,' ')
function auditNum(x){
 let s=String(x??'').trim().replace(/^\./,'0.')
 if(!/^[+-]?\d+(?:\.\d+)?(?:e[+-]?\d+)?$/i.test(s)||!Number.isFinite(+s))throw Error('Gunakan angka tanpa pemisah ribuan dan titik untuk desimal. Nilai bermasalah: '+s.slice(0,60))
 return +s
}
function auditRead(t){
 let a=parse(t.replace(/^\uFEFF/,'').replace(/\r\n?/g,'\n').trim())
 if(a.length<2)throw Error('Berkas harus berisi judul kolom dan setidaknya satu baris data.')
 return a
}
function auditCompare(t,kind){
 let a=auditRead(t),labels=a.shift().map(auditNorm),base=auditBase(),lookup=new Map(Object.keys(base).map(k=>[auditNorm(k),k]))
 for(let [k,v] of Object.entries({'dokumen':'Documents','sumber':'Sources','penulis':'Authors','total sitasi':'Total Citations','sources (journals, books, etc)':'Sources','sources (journals, books, etc.)':'Sources','author’s keywords (de)':'Author Keywords (DE)','author\'s keywords (de)':'Author Keywords (DE)'}))lookup.set(k,v)
 let yr=labels.findIndex(s=>['tahun','year'].includes(s)),i=yr>=0?yr:labels.findIndex(s=>['description','indicator','indikator','metric','item'].includes(s)),j=labels.findIndex(s=>['results','result','value','nilai','articles','documents','dokumen','n'].includes(s))
 if(i<0||j<0||i===j)throw Error('Judul kolom tidak sesuai. Gunakan format yang tercantum.')
 let seen=new Set,rows=[]
 for(let r of a){
 let key=lookup.get(auditNorm(r[i]))
 if(!key){rows.push([r[i]||'—','—',r[j]||'—','—','Tidak dicocokkan']);continue}
 if(seen.has(key))throw Error('Indikator ganda: '+key)
 seen.add(key)
 let x=base[key],y=r[j]?.trim()?auditNum(r[j]):null
 if(y!=null&&(!Number.isSafeInteger(y)||y<0))throw Error('Data hitungan harus berupa bilangan bulat nonnegatif.')
 let diff=x==null||y==null?null:x-y
 rows.push([key,x??'—',y??'—',diff??'—',diff==null?'Tidak tersedia':diff===0?'Sesuai':'Berbeda'])
 }
 if(!seen.size)throw Error('Tidak ada indikator yang dikenali. Periksa nama dan periode.')
 if(yr>=0)for(let [y] of counts)if(!seen.has(String(y)))rows.push([y,base[y],'—','—','Tahun tidak ada'])
 return rows
}
function agreement(pairs){
 let n=pairs.length;if(n<2)return [null,null]
 const tally=a=>{let m=new Map;for(let k of a)m.set(k,(m.get(k)||0)+1);return [...m.values()]}
 const l=tally(pairs.map(p=>p[0])),r=tally(pairs.map(p=>p[1])),both=tally(pairs.map(p=>JSON.stringify(p)))
 const comb=a=>sum(a.map(x=>x*(x-1)/2)),H=a=>-sum(a.map(x=>x/n*Math.log(x/n)))
 let a=comb(l),b=comb(r),e=a*b/comb([n]),den=(a+b)/2-e,h=H(l)+H(r)
 return [den?(comb(both)-e)/den:1,h?2*(h-H(both))/h:1]
}
function auditMap(t,net,G){
 if(!G.n)throw Error('Jaringan kosong. Turunkan minimum kemunculan di Peta Jaringan lalu buat peta.')
 let a=auditRead(t),h=a.shift().map(auditNorm),col=re=>h.findIndex(s=>re.test(s)),label=col(/^label$/),id=col(/^id$/),group=col(/^cluster$/),occ=col(/^(weight<)?(occurrences|documents)>?$/),tls=col(/^(weight<)?total link strength>?$/),year=col(/^(score<)?avg\.? pub\.? year>?$/)
 let degree=col(/^(weight<)?links>?$/),avg=col(/^(score<)?avg\.? citations>?$/),cit=col(/^(weight<)?citations>?$/)
 if(label<0)throw Error('Kolom label tidak ditemukan.')
 let ext=new Map,ids=new Map,local=new Map,rows=[],pairs=[]
 for(let x of G.nodes){let k=auditNorm(x.s);if(local.has(k))throw Error('Nama ATLAS Biblio ambigu: '+k);local.set(k,x)}
 for(let r of a){let k=auditNorm(r[label]);if(!k||ext.has(k))throw Error('Label kosong atau duplikat: '+k);ext.set(k,r)
 if(id>=0){if(ids.has(r[id])||!r[id])throw Error('ID kosong atau ganda.');ids.set(r[id],k)}}
 for(let [k,x] of local){
 let r=ext.get(k)
 if(!r){rows.push([x.s,'Item',1,0,'Berbeda']);continue}
 if(r[group]?.trim())pairs.push([x.g,r[group].trim()])
 for(let [j,name,val,tol] of [[occ,'Frekuensi',x.v,0],[tls,'TLS',x.t,1e-6],[year,'Tahun rata-rata',x.year,.00051],[degree,'Tautan',x.links.size,0],[avg,'Rerata sitasi',x.avgC,.00051],[cit,'Sitasi',x.known?x.c:null,0]])if(j>=0){
 let y=r[j]?.trim()?auditNum(r[j]):null
 if(y!=null&&(j===year||j===avg))tol=roundingTol(r[j].trim())
 rows.push([x.s,name,val??'—',y??'—',y==null||val==null?'Tidak tersedia':Math.abs(val-y)<=tol?'Sesuai':'Berbeda'])}}
 for(let [k,r] of ext)if(!local.has(k))rows.push([r[label],'Item',0,1,'Berbeda'])
 let matched=[...local.keys()].filter(k=>ext.has(k)).length
 let summary=[['Item ATLAS Biblio',G.n],['Item pembanding',ext.size],['Label beririsan',matched],['Pasangan klaster yang dinilai',pairs.length],['Tautan ATLAS Biblio',G.edges.length],['Jumlah bobot tautan unik',sum(G.edges.map(e=>e.w))],['Jumlah TLS semua item',sum(G.nodes.map(n=>n.t))]]
 let [ari,nmi]=agreement(pairs);summary.push(['Klaster ATLAS Biblio',G.clusters.length],['Klaster pembanding',group<0?'—':new Set(a.map(r=>r[group]).filter(Boolean)).size],['ARI',ari??'—'],['NMI',nmi??'—'])
 if(net!=null){
 let pairKey=(x,y)=>JSON.stringify([x,y].sort()),edges=new Map,other=new Map
 for(let e of G.edges)edges.set(pairKey(auditNorm(e.a.s),auditNorm(e.b.s)),e.w)
 for(let l of net.trim().split(/\r?\n/).filter(Boolean)){
 let [x,y,w='1',extra]=l.trim().split(/\s+/)
 if(!ids.has(x)||!ids.has(y)||x===y||extra!=null)throw Error('Periksa network.txt dan ID pada map.txt.')
 let k=pairKey(ids.get(x),ids.get(y))
 let weight=auditNum(w);if(weight<=0)throw Error('Bobot harus positif.')
 other.set(k,(other.get(k)||0)+weight)}
 let bad=0
 for(let k of new Set([...edges.keys(),...other.keys()]))if(!edges.has(k)||!other.has(k)||Math.abs(edges.get(k)-other.get(k))>1e-6){bad++;rows.push([JSON.parse(k).join(' ↔ '),'Bobot',edges.get(k)??'—',other.get(k)??'—','Berbeda'])}
 summary.push(['Tautan pembanding',other.size],['Bobot unik pembanding',sum([...other.values()])],['Jumlah TLS pembanding',2*sum([...other.values()])],['Pasangan berbeda',bad])
 }else summary.push(['Pasangan tautan','Belum diuji'])
 if(group>=0&&pairs.length===G.n&&matched===ext.size&&G.edges.length&&G.trace){
 let groupOf=x=>ext.get(auditNorm(x.s))[group].trim(),vol=new Map
 for(let x of G.nodes)vol.set(groupOf(x),(vol.get(groupOf(x))||0)+x.t)
 let W=G.trace.weight,inside=sum(G.edges.filter(e=>groupOf(e.a)===groupOf(e.b)).map(e=>e.w))
 summary.splice(summary.length-1,0,['Q ATLAS Biblio pada jaringan ATLAS Biblio',G.q],['Q partisi pembanding pada jaringan ATLAS Biblio',inside/W-G.trace.res*sum([...vol.values()].map(v=>(v/(2*W))**2))])
 }
 return {summary,rows}
}
const auditHeads=['Indikator','ATLAS Biblio','Pembanding','Selisih','Hasil']
function auditSensitivity(){return referenceRows()}
function auditReport(){
 let tests={}
 for(let i of [39,40,41,42])tests[pages[i]]=auditState[i]||'Belum diuji'
 return {reliabilitas:reliabilityReport(),pengaturanKlaster:tuneReport(),metode:methodRows,aplikasi:'ATLAS Biblio • 1.1.0 Beta • audit 25',waktu:new Date().toISOString(),sumber:fileset.map(f=>[f.name,f.format,f.raw]),simulasi:!!fileset[0]?.demo,periode:[start,end],tahunAcuan:referenceYear,filter:filters,tesaurus:ruleText,auditTesaurus:thAuditSnapshot(),peta:auditOptions(),asalPeta:mapSettings?'Peta terakhir':'Parameter awal',integritas:auditIntegrity(),indikator:auditBase(),internal:{kolom:['Uji','ATLAS Biblio','Kontrol','Hasil'],baris:auditInternal()},hasil:tests}
}
function auditSave(report){
 let r=auditReport()
 if(!report)delete r.hasil
 save(report?'ATLAS-Biblio-Laporan-Validasi.json':'ATLAS-Biblio-Parameter.json',JSON.stringify(r,null,2),'application/json')
}
function auditBlock(title,content){return '<article class="wide auditBox"><h2>'+title+'</h2>'+content+'</article>'}
function auditResults(k){
 let r=auditState[k];if(!r)return '<p>Belum diuji pada data dan parameter ini.</p>'
 if(+k===42){
 let tags=[...new Set(r.rows.map(a=>a[0]))]
 return table(['Berkas','Sesuai','Berbeda','Belum dinilai'],tags.map(name=>{let a=r.rows.filter(x=>x[0]===name),n=a.filter(x=>x.at(-1)==='Sesuai').length,b=a.filter(x=>x.at(-1)==='Berbeda').length;return [name,n,b,a.length-n-b]}))+'<p>Selisih = ATLAS Biblio − pembanding. Baris tanpa kecocokan tidak dihitung sebagai sesuai.</p>'+table(r.head,r.rows.slice(0,120))+(r.rows.length>120?'<p>Unduh JSON untuk seluruh baris.</p>':'')
 }
 if(r.meta)return '<p>'+esc(r.file)+' · '+esc(r.time)+'</p>'+auditMapPanel(r)+auditDetails(r)
 let bad=r.rows.filter(x=>x.at(-1)==='Berbeda').length,ok=r.rows.filter(x=>x.at(-1)==='Sesuai').length
 return '<p>'+esc(r.file)+' · '+esc(r.time)+'</p>'+(r.summary?table(['Ukuran','Nilai'],r.summary):'')+(+k===40?'':'<p><b>'+ok+' sesuai · '+bad+' berbeda</b> · '+(r.rows.length-ok-bad)+' belum dinilai</p>')+table(r.head,r.rows.slice(0,120))+(r.rows.length>120?'<p>120 baris ditampilkan. Laporan JSON berisi seluruh hasil.</p>':'')
}
async function auditRun(k){
 let scope=auditState,box=$('#auditOutput'),button=$('#auditRun')
 button.disabled=true;delete scope[k];box.textContent='Memeriksa…'
 try{
 let rows,summary,file,meta,head=auditHeads,match=k===41&&$('#thMatch').checked
 if(k===40){
 await new Promise(r=>setTimeout(r,20));if(scope!==auditState)return
 rows=auditSensitivity();head=['Min. kemunculan','Resolusi','Item','Tautan','Klaster','Q','Item bersama','ARI','NMI','Jenis'];file=scopeText(currentNetwork())
 }else{
 let f=$('#auditFile').files[0],e=$('#auditNet')?.files[0]
 if(!f)throw Error('Pilih berkas pembanding terlebih dahulu.')
 if(f.size+(e?.size||0)>16000000)throw Error('Ukuran maksimal 16 MB.')
 file=f.name+(e?' + '+e.name:'')
 if(k===42){
 let files=Array.from($('#auditFile').files)
 if(sum(files.map(x=>x.size))>16000000)throw Error('Total berkas maksimal 16 MB.')
 let out=await compareSheets(files)
 if(scope!==auditState)return
 scope[k]={file:files.map(x=>x.name).join(' · '),time:new Date().toISOString(),head:['Berkas',...auditHeads],rows:out}
 box.innerHTML=auditResults(k);return
 }
 let t=await decodeExport(f),net=e?await decodeExport(e):null
 if(scope!==auditState)return
 if(k===41){({summary,rows,meta}=auditBoth(t,net,match));head=['Label','Ukuran','ATLAS Biblio','Pembanding','Hasil']}
 else rows=auditCompare(t,k)
 rows.sort((a,b)=>Number(a.at(-1)==='Sesuai')-Number(b.at(-1)==='Sesuai'))
 }
 scope[k]={file,time:new Date().toISOString(),head,summary,rows,meta}
 box.innerHTML=auditResults(k)
 }catch(err){box.textContent=err.message}finally{button.disabled=false}
}
function validationView(i){
 checkScope()
 let v=$('#view'),opt=auditOptions()
 if(i===45){$('section').innerHTML='<h1>'+pages[45]+'</h1>'+methodsView();return}
 if(!data.length){$('section').innerHTML='<h1>'+pages[i]+'</h1>'+auditBlock('Mulai pemeriksaan','<p>Impor koleksi untuk memeriksa hasilnya atau gunakan simulasi untuk mencoba fitur ini.</p><div class=toolbar><button class=primary onclick="go(9)">Impor Data</button><button onclick="trySample()">Coba Data Contoh</button></div>');return}
 let inner=[38,44].includes(i)?auditInternal():[],p=x=>'<p>'+x+'</p>',block=auditBlock
 let settings=block(mapSettings?'Parameter peta terakhir':'Parameter awal peta',p(['Ko-kemunculan','Ko-kepengarangan','Sitasi','Kopling bibliografis','Ko-sitasi'][opt.type]+' · '+({ak:'Kata kunci penulis',ik:'Kata kunci indeks',k:'Gabungan kata kunci',a:'Penulis',country:'Negara',org:'Institusi',s:'Sumber',doc:'Dokumen',refs:'Referensi'})[opt.unit]+' · '+(opt.count?'Fraksional':'Penuh')+' · Minimum '+opt.min+' · Batas '+(opt.limit||350)+' item · Resolusi '+opt.res+' · Minimum klaster '+opt.size+' · '+(opt.connected?'Komponen terbesar':'Semua komponen'))+'<button onclick="go(6)">Atur di Peta Jaringan</button>')
 let content=''
 if(i===37)content=block('Cakupan koleksi',table(['Pemeriksaan','Jumlah'],auditIntegrity())+p('Nilai sitasi nol dihitung sebagai data terisi. Duplikasi diperiksa sebelum filter dengan urutan kunci DOI, EID, lalu judul dan tahun. Rekaman dengan kunci berbeda tetap terpisah.')+'<button onclick="go(31)">Lihat kelengkapan metadata</button>')
 if(i===38)content=block('Konsistensi perhitungan',p('Angka kontrol dihitung ulang dari dokumen aktif. Pemeriksaan ini tidak membuktikan kesetaraan dengan aplikasi lain.')+table(['Indikator','ATLAS Biblio','Kontrol','Hasil'],inner))
 if([39,41,42].includes(i)){
 let map=i===41
 let msg=map?'Pilih map.txt berformat tab dengan kolom label dan, bila tersedia, id, cluster, weight&lt;Occurrences&gt;, weight&lt;Total link strength&gt; dan score&lt;Avg. pub. year&gt;. Tambahkan network.txt tanpa judul kolom untuk menguji setiap pasangan ID dan bobotnya.':'Gunakan CSV atau TSV dua kolom dengan judul '+(i===42?'<b>Description,Results</b> dari Main Information atau <b>Year,Articles</b> dari Annual Scientific Production.':'<b>Indikator,Nilai</b> atau <b>Tahun,Dokumen</b>.')+' Gunakan hitungan bulat tanpa pemisah ribuan. Indikator yang dikenali meliputi '+Object.keys(auditBase()).filter(k=>!/^\d+$/.test(k)).map(esc).join(', ')+'.'
 if(i===42)msg='Pilih satu atau beberapa ekspor CSV atau TSV sekaligus. Main Information memakai Description dan Results. Annual Scientific Production memakai Year dan Articles. Tabel peringkat memakai Authors, Sources atau Words dan Articles atau Occurrences. Simpan tiap lembar Excel sebagai CSV UTF-8. Words mengacu pada kata kunci penulis. Hitungan harus sama persis. Untuk rerata dan persentase gunakan presisi yang tersedia, dengan toleransi setengah satuan desimal terakhir. Perbedaan definisi dan data kosong perlu ditinjau. Baris yang tidak dikenali tetap dilaporkan. Gunakan angka tanpa pemisah ribuan.'
 content=(map?settings+block('Mode perbandingan','<p>Independen selalu menampilkan jaringan ATLAS Biblio dengan tesaurus aktif ('+(ruleText?ruleText.split('\n').length:0)+' aturan). Tesaurus perlu diterapkan sebelum membuat peta.</p><button onclick="go(10)">Kelola tesaurus</button><p><label style="display:block"><input id=thMatch type=checkbox style="width:auto"> Tambahkan perbandingan dengan daftar item VOSviewer yang sama</label></p><p>Jika semua label pembanding tersedia, ATLAS Biblio menghitung ulang jaringan dan klaster hanya untuk label tersebut. Penyaringan ini tidak mengubah proyek.</p>'):'')+block('Berkas pembanding',p(msg)+p('Samakan koleksi, periode, aturan pembersihan, dan parameter. Gunakan hasil dari aplikasi lain untuk pemeriksaan independen. Berkas diproses lokal.')+
 '<div class=toolbar><label>'+(map?'Peta VOSviewer':'Tabel pembanding')+'<input id=auditFile type=file '+(i===42?'multiple ':'')+'accept=".csv,.tsv,.txt"></label>'+(map?'<label>Jaringan (opsional)<input id=auditNet type=file accept=".txt,.tsv"></label>':'')+'<button class=primary id=auditRun onclick="auditRun('+i+')">Bandingkan</button></div>'+
 (map?p('Label dicocokkan tanpa membedakan kapitalisasi. ARI dan NMI hanya memakai label yang sama dan memiliki klaster. Periksa cakupan sebelum menafsirkan skor. Toleransi bobot 0,000001 dan setengah satuan digit terakhir untuk rerata. Hanya pasangan tautan yang berbeda dirinci.'):'<button onclick="save(\'Format-Validasi.csv\',\'Indikator,Nilai\\n\'+Object.keys(auditBase()).map(k=>k+\',\').join(\'\\n\'),\'text/csv\')">Unduh format kosong</button>'))
 }
 if(i===40)content=settings+block('Stabilitas jaringan',p('Acuan memakai keanggotaan aktif, termasuk pilihan pengguna. Variasi dihitung otomatis pada cakupan label yang sama jika memakai daftar pembanding. Uji perubahan minimum kemunculan sebesar satu dan resolusi sebesar 0,25. ARI dan NMI membandingkan keanggotaan klaster pada item bersama terhadap acuan. Nilai Q bergantung pada resolusi. Jaringan besar memerlukan waktu lebih lama.')+'<button id=auditRun class=primary onclick="auditRun(40)">Jalankan variasi</button>')
 if(i>=39&&i<=42)content+=block('Hasil pemeriksaan','<div id=auditOutput role=status>'+auditResults(i)+'</div>')
 if(i===43)content=settings+block('Catatan untuk mengulang analisis',p('Simpan berkas asli, CSV bersih dan parameter secara terpisah. JSON mencatat berkas, periode, filter, tesaurus dan pengaturan jaringan. Terapkan ulang pengaturan secara manual pada data asli. CSV bersih sudah memuat hasil filter dan pembersihan.')+'<div class=toolbar><button class=primary onclick="auditSave(false)">Unduh parameter JSON</button><button onclick="exportClean()">Data bersih CSV</button><button onclick="go(26)">Kode R & Python</button></div><pre>'+esc(JSON.stringify({periode:[start,end],tahunAcuan:referenceYear,filter:filters,tesaurus:ruleText,auditTesaurus:thAuditSnapshot(),peta:opt},null,2))+'</pre>')
 if(i===38)content+=block('Cakupan audit metode',table(['Modul','Yang diperiksa','Batas pemeriksaan'],[
 ['Impor dan pembersihan','CSV, RIS, WoS, PubMed, duplikat DOI dan gabungan kata kunci','Ejaan penulis dan afiliasi perlu diperiksa manual.'],
 ['Ringkasan dan dampak','Produksi tahunan, sitasi, h, g, Gini, kontribusi fraksional, Lotka, Bradford dan Zipf','Hasil bergantung pada definisi dan cakupan metadata.'],
 ['Referensi','LCS dengan DOI atau kandidat dengan dukungan metadata dan median lima tahun RPYS','Tahun dan sumber dari teks bebas dapat salah terbaca.'],
 ['Statistik','Spearman, Mann–Whitney, Kendall dan kemiringan Sen dibandingkan dengan SciPy pada data uji','Nilai p Mann–Whitney memakai pendekatan normal dengan koreksi kontinuitas.'],
 ['Jaringan','Frekuensi, bobot, ko-sitasi, kopling, pencocokan label, ARI dan NMI','Algoritma tata letak dan modularitas lokal. Batas 350 item.'],
 ['Proyeksi','Uji linear, kuadratik, Poisson dan pemisahan data uji. Tujuh model dijalankan.','Akurasi masa depan dan cakupan interval belum terbukti.'],
 ['Visualisasi','Uji pembentukan ESD, evolusi, CA/Ward, historiograf, tiga medan, peta dunia dan galeri','Koordinat, klaster, densitas dan tampilan tidak diuji terhadap perangkat lunak lain.']
 ])+p('Data uji terkontrol terpisah dari koleksi aktif. Kesesuaian dengan VOSviewer atau Bibliometrix hanya dapat dinilai setelah mengunggah keluaran pembanding.'))
 if(i===44)content=block('Laporan sesi aktif',p('Simpan sebelum mengganti data atau parameter. Laporan mencakup nama berkas dan hasil perbandingan, termasuk label jaringan. Periksa isinya sebelum dibagikan.')+'<div class=toolbar><button class=primary onclick="auditSave(true)">Unduh laporan JSON</button><button onclick="window.print()">Cetak / PDF</button></div>')+block('Integritas data',table(['Pemeriksaan','Jumlah'],auditIntegrity()))+block('Validasi internal',table(['Indikator','ATLAS Biblio','Kontrol','Hasil'],inner))+[39,40,41,42].map(k=>block(pages[k],auditResults(k))).join('')+settings
 if(i===37)content+=duplicateReview()
 if(i===42)content+=block('Kontrol Bibliometrix di R','<p>Unduh data dan skrip di Validasi Internal, jalankan di R, lalu unggah berkas R-author.csv, R-source.csv dan R-collection.csv dengan nama asli di atas. Setiap baris membandingkan h, g, TC, NP dan tahun pertama sekaligus. Koma pada nama penulis diperlakukan sebagai spasi.</p><button onclick="go(38)">Buka Validasi Internal</button>')+block('Kesetaraan definisi',p('Gunakan koleksi, rentang tahun dan tesaurus yang sama. ATLAS Biblio menghitung rerata sitasi hanya pada dokumen dengan data sitasi, kolaborasi internasional pada dokumen dengan negara teridentifikasi, dan pertumbuhan dari tahun pertama hingga terakhir yang memiliki dokumen. Untuk tabel teratas, pemeriksaan hanya mencakup baris yang diunggah.'))
 if(i===41)content+=block('Cakupan jaringan',p('Gunakan berkas jaringan berupa daftar pasangan ID, dengan bobot opsional. Tautan berulang dijumlahkan. Perbandingan meliputi frekuensi, jumlah tautan, TLS, tahun rata-rata, dan sitasi jika kolom tersedia. Warna dan posisi visual tidak dinilai.'))
 if(i===38)content+='<button class=primary onclick="go(45)">Buka audit rumus dan metode</button>'
 if(i===40||i===44)content+=samplingPanel(i===44)
 if(i===44)content=autoReview()+content+authorPanel(data)+referencePanel(data)
 if([38,44].includes(i))content+=benchmarkPanel()
 v.innerHTML='<div class=auditWrap>'+p((filename?'Koleksi lokal':'Simulasi · hasil untuk latihan')+' · '+start+'–'+end+' · '+fmt(data.length)+' dokumen')+content+'</div>'
 if(i===40)bindSampling()
 if(i===41)$('#thMatch').checked=auditState[41]?.meta?.mode==='Keduanya'
 for(let el of document.querySelectorAll('.auditBox input[type=file],#thMatch'))el.onchange=()=>{delete auditState[i];$('#auditOutput').textContent='Pilihan berubah. Jalankan kembali perbandingan.'}
}
function auditBoth(t,net,match){
 let opt=auditOptions(),G=vosGraph(data,opt),renamed=[]
 if(ruleText&&['ak','ik','k'].includes(opt.unit)){
 let dict=thCompile(thRows(ruleText)),raw=auditRead(t),col=raw[0].map(auditNorm).indexOf('label')
 if(col>=0)for(let r of raw.slice(1)){
 let to=dict.get(thKey(r[col]||''))
 if(to&&auditNorm(to)!==auditNorm(r[col])){renamed.push([r[col],to]);r[col]=to}}
 if(renamed.length){
 let keys=raw.slice(1).map(r=>auditNorm(r[col]||''))
 if(new Set(keys).size!==keys.length)throw Error('Beberapa label pembanding menjadi sama sesudah tesaurus. Ekspor ulang peta dengan aturan yang sama agar bobot tidak terhitung ganda.')
 t=raw.map(r=>r.map(x=>'"'+x.replaceAll('"','""')+'"').join('\t')).join('\n')
 }}
 let active=tuneCurrent()
 if(active&&!active.selection&&active.history.length&&JSON.stringify(active.options)===JSON.stringify(opt))G=active.graph
 let base=auditMap(t,net,G)
 let a=auditRead(t),h=a.shift().map(auditNorm),index=h.indexOf('label')
 let ext=new Set(a.map(r=>auditNorm(r[index]))),local=new Set(G.nodes.map(x=>auditNorm(x.s)))
 let extra=[...local].filter(k=>!ext.has(k)),missing=[...ext].filter(k=>!local.has(k))
 let candidates=extra.flatMap(s=>[...ext].filter(x=>thGroup(x)===thGroup(s)).map(x=>s+' → '+x))
 let meta={renamed,trace:G.trace,explanation:clusterText(G.trace),extra,missing,candidates,mode:match?'Keduanya':'Independen'}
 if(match&&!missing.length){
 let sub=vosGraph(data,{...opt,connected:false},ext)
 if(active?.selection&&active.history.length&&active.selection.length===ext.size&&active.selection.every(x=>ext.has(x))&&JSON.stringify(active.options)===JSON.stringify(opt))sub=active.graph
 meta.selection=[...ext]
 meta.matched=auditMap(t,net,sub)
 meta.matched.trace=sub.trace
 meta.matched.explanation=clusterText(sub.trace)
 meta.matched.rows.sort((a,b)=>Number(a.at(-1)==='Sesuai')-Number(b.at(-1)==='Sesuai'))
 }
 let metrics=new Map((meta.matched||base).summary)
 let verdict=metrics.get('Pasangan berbeda')===0&&metrics.get('Item ATLAS Biblio')===metrics.get('Label beririsan')&&metrics.get('Item pembanding')===metrics.get('Label beririsan')?'Semua label dan bobot tautan pada perbandingan ini cocok. Kesamaan jaringan tidak menjamin klaster yang sama.':metrics.has('Pasangan berbeda')?'Daftar item atau bobot tautan berbeda. Selisih klaster belum dapat diisolasi dari perbedaan jaringan.':'Bobot belum diuji. Sertakan berkas jaringan untuk memeriksa apakah jaringan sama.'
 meta.interpretation=(meta.matched?'Setelah penyamaan item. ':'Peta independen. ')+verdict+' ATLAS Biblio menghasilkan '+metrics.get('Klaster ATLAS Biblio')+' klaster. '+(metrics.get('Klaster pembanding')==='—'?'Berkas tidak mencantumkan klaster.':'Pembanding memuat '+metrics.get('Klaster pembanding')+' klaster.')+' Perbedaan fungsi optimasi, resolusi, batas ukuran dan titik awal dapat mengubah hasil. Penyebab spesifik pada perangkat pembanding tidak bisa dipastikan hanya dari berkas ekspor.'
 let qRef=metrics.get('Q partisi pembanding pada jaringan ATLAS Biblio'),qAtlas=metrics.get('Q ATLAS Biblio pada jaringan ATLAS Biblio')
 if(qRef!=null&&metrics.get('Pasangan berbeda')===0)meta.interpretation+=' Dengan rumus modularitas ATLAS Biblio pada jaringan yang sama, Q ATLAS Biblio = '+qAtlas.toFixed(4).replace('.',',')+' dan Q untuk pembagian pembanding = '+qRef.toFixed(4).replace('.',',')+'. Ini perhitungan ulang dengan satu kriteria, bukan skor keluaran VOSviewer atau bukti keunggulan ilmiah.'
 return {...base,meta}
}
function auditMapPanel(r){
 let {extra,missing,candidates,matched,mode}=r.meta
 const line=(label,a)=>a.length?'<p><b>'+label+' ('+a.length+')</b> · '+esc(a.join(', '))+'</p>':''
 let s=extra.length||missing.length?'<p class=thWarning>Daftar item berbeda. Periksa ambang kemunculan, tesaurus dan pilihan item sebelum menafsirkan klaster.</p>':'<p>Semua label cocok. Periksa juga bobot dan klaster.</p>'
 if(r.meta.renamed?.length)s+=line('Label pembanding diselaraskan dengan tesaurus, bobot asli dipertahankan',r.meta.renamed.map(a=>a.join(' → ')))
 s+=line('Hanya di ATLAS Biblio',extra)+line('Hanya di pembanding',missing)+line('Kandidat penggabungan untuk ditinjau',candidates)
 if(!matched&&mode==='Keduanya')s+='<p>Penyetaraan ditunda karena ada label pembanding yang belum tersedia di ATLAS Biblio. Periksa tesaurus dan minimum kemunculan.</p>'
 let metrics=new Map(matched?.summary||[])
 const display=(k,v)=>typeof v==='number'&&(['ARI','NMI'].includes(k)||k.startsWith('Q '))?v.toFixed(4).replace('.',','):v
 let baseMetrics=new Map(r.summary)
 s+=table(['Ukuran','Independen',...(matched?['Item disamakan']:[])],[...new Set([...baseMetrics.keys(),...metrics.keys()])].map(k=>[k,display(k,baseMetrics.get(k)??'—'),...(matched?[display(k,metrics.get(k)??'—')]:[])]))
 if(r.meta.trace)s+='<p>'+esc(r.meta.interpretation)+'</p><h3>Peta independen</h3>'+clusterPanel(r.meta.trace)+(matched?'<h3>Item disamakan</h3>'+clusterPanel(matched.trace):'')
 if(matched&&r.meta.selection)s+='<button class=primary onclick="tuneMatched()">Buka peta dengan label yang sama</button>'
 if(matched)s+='<p>Peta kedua dihitung ulang hanya dengan label pembanding. Data aktif tidak diubah. Hasil ini menguji jaringan bersyarat pada label yang sama.</p><details open><summary>Rincian setelah penyetaraan</summary>'+auditDetails({...matched,head:r.head})+'</details>'
 return s+'<h3>Hasil independen</h3>'
}
function auditDetails(r){
 let bad=r.rows.filter(x=>x.at(-1)==='Berbeda').length,ok=r.rows.filter(x=>x.at(-1)==='Sesuai').length
 return '<p>'+ok+' sesuai · '+bad+' berbeda · '+(r.rows.length-ok-bad)+' belum dinilai. Tabel memuat pemeriksaan per atribut dan hanya pasangan yang berbeda.</p>'+table(r.head,r.rows.slice(0,120))+(r.rows.length>120?'<p>Seluruh baris tersedia di laporan JSON.</p>':'')
}

async function decodeExport(f){
 if(!f.arrayBuffer)return f.text()
 let bytes=new Uint8Array(await f.arrayBuffer())
 if(bytes[0]===80&&bytes[1]===75)throw Error('Simpan lembar Excel sebagai CSV UTF-8.')
 return new TextDecoder(bytes[0]===255&&bytes[1]===254?'utf-16le':bytes[0]===254&&bytes[1]===255?'utf-16be':'utf-8',{fatal:true}).decode(bytes)
}
function duplicateReview(){
 let groups=new Map
 for(let d of data){
 let key=d.y+' '+auditNorm(d.title)
 if(!groups.has(key))groups.set(key,[])
 groups.get(key).push(d)}
 let list=[...groups.values()].filter(a=>a.length>1).flat()
 return auditBlock('Judul dan tahun sama',list.length?'<p>'+list.length+' rekaman aktif memiliki kesamaan judul dan tahun. Periksa identitas publikasi sebelum menghapus.</p>'+table(['Judul','Tahun','DOI','EID','Sitasi'],list.slice(0,150).map(d=>[d.title,d.y,d.doi,d.eid||'—',d.c??'—'])):'<p>Tidak ada pasangan dengan judul dan tahun sama dalam data aktif.</p>')
}
function compareBiblio(t){
 let a=auditRead(t),h=a.shift().map(auditNorm)
 let pos=(...labels)=>h.findIndex(s=>labels.includes(s))
 let yi=pos('year','tahun','years'),di=pos('description','descriptions','indicator','indikator','metric','item'),col=pos('articles','occurrences','documents','dokumen','n','frequency','freq','freq.','results','result','nilai','value')
 if(col<0)throw Error('Kolom jumlah atau hasil tidak ditemukan.')
 let base=auditBase(),index=new Map,aliases=new Map,rows=[],seen=new Set,ratio=new Set
 let key=yi>=0?yi:di,label=''
 function put(name,x,alt=[],decimal=false){
 let k=auditNorm(name);index.set(k,[name,x]);for(let s of alt)aliases.set(auditNorm(s),k)
 if(decimal)ratio.add(k)}
 if(yi>=0){
 for(let [y,list] of counts)put(String(y),list.length)
 }else if(di>=0){
 for(let [name,x] of Object.entries(base))if(!/^\d+$/.test(name))put(name,x)
 for(let [alias,name] of Object.entries({'sources (journals, books, etc)':'sources','sources (journals, books, etc.)':'sources','dokumen':'documents','penulis':'authors','sumber':'sources','total sitasi':'total citations',"author's keywords (de)":'author keywords (de)','author’s keywords (de)':'author keywords (de)','keywords plus (id)':'keywords plus (id)'}))aliases.set(alias,name)
 let known=data.filter(x=>x.c!=null),by=data.filter(x=>x.a.length),single=by.filter(x=>x.a.length===1),geo=data.filter(x=>x.country.length)
 let annual=counts.filter(x=>x[1].length),first=annual[0],last=annual.at(-1)
 put('Timespan',first[0]+'-'+last[0],['time span'])
 put('Average citations per doc',known.length?avgF(known.map(x=>x.c)):null,['average citations per document'],true)
 put('Annual Growth Rate %',first!==last?100*((last[1].length/first[1].length)**(1/(last[0]-first[0]))-1):null,['annual growth rate'],true)
 put('Authors Appearances',sum(by.map(d=>d.a.length)),['author appearances'])
 put('Authors of single-authored docs',new Set(single.map(d=>d.a[0])).size,['authors of single-authored documents'])
 put('Single-authored docs',single.length,['single-authored documents'])
 put('Co-Authors per Doc',by.length?avgF(by.map(d=>d.a.length)):null,['co-authors per document'],true)
 put('International co-authorships %',geo.length?100*geo.filter(d=>d.country.length>1).length/geo.length:null,[],true)
 }else{
 let group=[['Penulis',pos('authors','author','penulis','au'),authors],['Sumber',pos('sources','source','sumber','so'),sources],['Kata kunci penulis',pos('author keywords','author keywords (de)','de'),rank(data,'ak')],['Kata kunci indeks',pos('keywords plus','keywords plus (id)','id'),rank(data,'ik')],['Kata kunci penulis',pos('words','word','keywords','terms'),rank(data,'ak')]].find(x=>x[1]>=0)
 if(!group)throw Error('Judul kolom tidak dikenali.')
 label=group[0]+' · ';key=group[1]
 for(let [s,n] of group[2]){
 if(index.has(auditNorm(s)))index.set(auditNorm(s),[s,null]);else put(s,n)}
 }
 for(let r of a){
 let term=r[key]?.trim()||'',raw=r[col]?.trim()||'',k=aliases.get(auditNorm(term))||auditNorm(term)
 if(!term&&!raw)continue
 if(!index.has(k)){rows.push([label+term,'—',raw||'—','—',yi>=0?'Di luar periode':'Tidak dicocokkan']);continue}
 if(seen.has(k))throw Error('Baris ganda untuk '+term)
 seen.add(k)
 let [name,x]=index.get(k)
 if(x==null||!raw||/^(na|nan|n\/a|—|-)$/i.test(raw)){rows.push([label+name,x??'—',raw||'—','—','Tidak tersedia']);continue}
 if(k==='timespan'){rows.push([name,x,raw,'—',raw.replace(/[–—:]/g,'-').replace(/\s/g,'')===x?'Sesuai':'Berbeda']);continue}
 let decimal=ratio.has(k),num=decimal?raw.replace(/%$/,'').trim().replace(',','.'):raw
 let y=auditNum(num)
 if(!decimal&&(!Number.isSafeInteger(y)||y<0))throw Error('Hitungan harus berupa bilangan bulat.')
 let delta=x-y,tol=decimal ? roundingTol(num):0
 rows.push([label+name,+x.toFixed(7),y,+delta.toFixed(7),Math.abs(delta)<=tol?'Sesuai':'Berbeda'])
 }
 if(yi>=0)for(let [y,list] of counts)if(!seen.has(String(y)))rows.push([y,list.length,'—','—','Tahun tidak ada'])
 if(!rows.length)throw Error('Tidak ada data.')
 return rows
}
async function compareSheets(files){
 let out=[]
 for(let f of files)try{let txt=await decodeExport(f),mode=f.name.match(/^R-(author|collection|source)\.csv$/i),rows=mode?compareRH(txt,mode[1].toLowerCase()):compareBiblio(txt);for(let r of rows)out.push([f.name,...r])}
 catch(e){out.push([f.name,e.message,'—','—','—','Gagal dibaca'])}
 return out.sort((a,b)=>Number(a.at(-1)==='Sesuai')-Number(b.at(-1)==='Sesuai'))
}

const methodRows=[
['Bootstrap dua rangkaian','Sampel pelatihan membentuk konsensus. Uji terpisah memakai seed + 2. ARI membandingkan partisi pada label bersama. Inti memerlukan cakupan minimal separuh sampel layak dan 10 pengamatan, kebersamaan minimal 0,50 dan selisih minimal 0,10.','Ambang eksploratif. Periksa sampel tersisih. Skor inti hanya berlaku untuk anggota inti.'],
['Konteks tema','Profil tiap istilah memakai frekuensi dokumen dikali 1 + ln((1 + N)/(1 + df)). Rerata dua kosinus lintas bagian mengukur kedekatan antaristilah.','Kosakata setelah penghapusan kata kunci dapat dipengaruhi bahasa atau istilah umum. Perlu penilaian substantif.'],
['Impor dan deduplikasi','Judul dan tahun valid wajib ada. Kunci pertama yang tersedia adalah DOI, EID, lalu pasangan judul dan tahun. Rekaman pertama per kunci dipakai.','Kunci berbeda bisa mewakili karya sama. Periksa Integritas Data.'],
['Kata kunci','Setiap istilah dihitung sekali per dokumen. Gabungan = himpunan DE ∪ ID setelah tesaurus. DE adalah kata kunci penulis, ID kata kunci indeks.','Tren topik juga menyatukan tanda kutip dan variasi tanda hubung.'],
['Produksi tahunan','Nₜ = jumlah dokumen pada tahun t. Kumulatif = jumlah Nₜ sampai t. Tahun kosong bernilai 0.','Periksa apakah tahun terakhir lengkap.'],
['Pertumbuhan','CAGR = (Nakhir / Nawal)^(1 / selisih tahun) − 1. Regresi ln Nₜ = a + bt memberi laju exp(b) − 1. Waktu pelipatan = ln(2)/b untuk b positif.','Regresi log melewati tahun nol. CAGR memerlukan awal positif dan dua tahun berbeda.'],
['Tren nonparametrik','Kemiringan Sen = median (Nⱼ − Nᵢ)/(j − i) untuk j > i. Mann–Kendall menjumlahkan tanda selisih dengan koreksi nilai sama dan kontinuitas.','Nilai p pendekatan normal ditampilkan mulai 10 tahun jika varians positif.'],
['Sitasi global','Jumlah sitasi = Σc. Rerata = Σc/n diketahui. Usia inklusif = tahun acuan − tahun terbit + 1. Rerata per tahun memakai c/usia.','Nol adalah data. Kolom kosong tidak masuk penyebut. Sitasi ternormalisasi dibagi rerata tahun terbit yang sama.'],
['Indeks h, g, m','Urutkan sitasi menurun. h = peringkat terbesar dengan cᵢ ≥ i. g = peringkat terbesar dengan Σ₁ⁱ c ≥ i². m = h dibagi rentang tahun inklusif.','g dibatasi jumlah karya dengan sitasi diketahui. m penulis atau sumber memakai akhir periode dan tahun pertama entitas.'],
['Ketimpangan sitasi','Gini = Σ(n + 1 − 2i)cᵢ / (nΣc) pada urutan menurun. Pangsa teratas menghitung pembulatan ke atas jumlah dokumen.','Tidak terdefinisi jika jumlah sitasi nol.'],
['Sitasi lokal dan historiograf','LCS = jumlah dokumen lain yang merujuk target melalui DOI unik atau kandidat dengan dukungan metadata. Target sama dalam satu daftar dihitung sekali. Tahun target tidak boleh lebih baru.','Tanpa DOI terbaca, judul lengkap minimal lima kata dan tahun harus cocok unik, didukung penulis pertama dan sumber. Singkatan memerlukan volume dan halaman awal yang cocok. Periksa kandidat secara manual.'],
['Penulis dan afiliasi','Penghitungan penuh memberi satu kredit per entitas dalam dokumen. Fraksional memberi 1/k untuk k penulis atau negara.','Ejaan nama dan pembacaan alamat dapat memecah identitas. Posisi peta dunia tidak memvalidasi afiliasi.'],
['Kolaborasi','CI = rerata jumlah penulis pada artikel multipenulis. DC = proporsi multipenulis. CC = 1 − rerata(1/j). MCC = CC × A/(A−1), A penulis unik dan j penulis per dokumen.','Dokumen tanpa penulis dikeluarkan. MCC memerlukan A > 1.'],
['Kolaborasi antarnegara','Proporsi internasional = dokumen dengan ≥2 negara / dokumen dengan negara diketahui. SCP dan MCP dikelompokkan menurut negara korespondensi.','Perbandingan lintas perangkat bergantung pada penyebut dan keberhasilan ekstraksi negara.'],
['Bradford','Sumber diurutkan menurut produktivitas. Zona ditentukan oleh sepertiga kumulatif sebelum sumber dimasukkan. k = √(jumlah sumber zona 3 / zona 1).','Sumber tidak dipecah antarzona. Tiga zona harus terisi untuk k.'],
['Lotka dan Price','Lotka memakai regresi log frekuensi penulis terhadap log produktivitas. Eksponen = negatif kemiringan. Batas penulis inti = pembulatan ke atas 0,749 × √produktivitas maksimum.','Ambang K–S hanya pembanding deskriptif. Price di sini berbeda dari indeks usia referensi.'],
['Zipf dan tren topik','Eksponen Zipf = negatif kemiringan log frekuensi terhadap log peringkat. Kuartil tahun memakai interpolasi linier pada posisi p(n−1).','Setiap dokumen menyumbang satu tahun per istilah.'],
['RPYS dan indeks Price','Deviasi = jumlah referensi tahun t dikurangi median t−2 hingga t+2. Price = bagian referensi berusia 0–5 tahun dari seluruh usia valid.','Dua tahun pertama dan terakhir tidak diberi deviasi. Tahun hasil pembacaan teks perlu ditinjau.'],
['Spearman','ρ = korelasi Pearson atas peringkat rata-rata. Nilai p dua sisi memakai pendekatan t dengan n−2 derajat bebas.','Prediktor tanpa entri dikeluarkan. Variabel konstan tidak menghasilkan ρ. Tidak ada koreksi uji berganda.'],
['Mann–Whitney','U₁ = jumlah peringkat kelompok pertama − n₁(n₁+1)/2. Uji dua sisi memakai koreksi ikatan dan kontinuitas. Besar efek = |z|/√N.','Tidak memakai uji eksak. Kategori tidak diketahui dikeluarkan.'],
['Ko-kemunculan dan ko-kepengarangan','Setiap pasangan unik dalam dokumen mendapat bobot 1 atau 1/(k−1) secara fraksional. k dihitung sebelum penyaringan ambang.','Kekuatan item = jumlah bobot pada item. ΣTLS = 2 × jumlah bobot pasangan unik.'],
['Sitasi, kopling dan ko-sitasi','Sitasi memakai mesin LCS yang sama. Kopling menghubungkan item dengan referensi bersama. Ko-sitasi menghitung pasangan referensi dalam dokumen pengutip.','Jaringan peta tidak berarah. Penggabungan tingkat entitas memengaruhi hasil.'],
['Peta jaringan dan overlay','Kekuatan asosiasi = wᵢⱼ/(fᵢ fⱼ). Cosine = wᵢⱼ/√(fᵢ fⱼ). Overlay memakai rerata tahun atau sitasi diketahui per item. Kepadatan memakai kernel Gaussian.','Normalisasi ini mengatur tata letak. Algoritma lokal dan koordinat visual belum disetarakan dengan VOSviewer.'],
['Klaster jaringan','Q = Σ komunitas [bobot internal/W − γ(TLS komunitas/2W)²]. W adalah jumlah bobot unik. Pemindahan lokal diikuti penggabungan kelompok kecil jika bertautan.','Resolusi γ memengaruhi partisi. Batas 350 item. Jumlah klaster serupa tidak menjamin anggota sama.'],
['Peta tematik','Bobot ekuivalensi = w²/(fᵢ fⱼ). Sentralitas = 10 × jumlah eksternal. Kepadatan = 100 × jumlah internal unik / ukuran tema.','Garis pembagi memakai median tema. Peta tematik menggunakan pilihan kata teratas tersendiri.'],
['Plot ESD','Bandingkan TLS, frekuensi dan rerata tahun dengan median atau rerata masing-masing. Delapan kombinasi menentukan kuadran.','Sama dengan ambang masuk tinggi atau baru. Kemunculan adalah proksi kepadatan di ESD.'],
['Evolusi dan tiga medan','Inklusi = |A ∩ B| / min(|A|, |B|). Pada tiga medan, bobot pita = jumlah dokumen dengan pasangan kategori bersebelahan.','Jumlah pita dapat melampaui jumlah dokumen karena banyak pasangan per dokumen.'],
['Struktur konseptual','Analisis korespondensi memakai matriks biner dokumen × istilah. Ward menggabungkan kelompok dengan kenaikan terkecil jumlah kuadrat dalam kelompok pada dua sumbu.','Koordinat berasal dari iterasi numerik. Dua dimensi hanya mewakili sebagian inersia.'],
['Proyeksi publikasi','Model linier, kuadratik, Gompertz, Holt teredam, logistik, eksponensial dan Poisson. RMSE = √rerata galat kuadrat. MAE = rerata galat absolut. MAPE melewati aktual nol.','Bagian akhir seri digunakan sebagai data uji. Nilai fungsi model dan akurasi prediktif memerlukan penilaian terpisah.'],
['Pemilihan model','AICc = AIC + 2k(k+1)/(n−k−1). Peringkat gabungan merata-ratakan peringkat AICc dan galat uji. Bobot gabungan ∝ exp(−ΔAICc/2).','Poisson tidak ikut pemeringkatan model normal. Interval memakai 400 simulasi residual.'],
['Awan kata, treemap dan galeri','Frekuensi berdasarkan dokumen unik. Treemap mengalokasikan luas menurut frekuensi. Grafik tahunan memakai koleksi aktif.','Penyaringan istilah teratas dan ruang label memengaruhi tampilan.'],
['Kesesuaian klaster','ARI mengoreksi kesepakatan pasangan terhadap nilai harapan acak. NMI = 2I(A,B)/(H(A)+H(B)). Hanya label bersama berklaster yang dihitung.','Periksa cakupan label. Mode disamakan menghitung ulang klaster pada label pembanding tanpa mengganti data proyek.']
]
function methodsView(){
 return auditBlock('Dokumentasi keterbatasan dan validasi silang','<p>Status beta. Baca batas penggunaan, arti pendampingan, hasil audit, dan prosedur pemeriksaan dengan VOSviewer, Biblioshiny serta penilai independen.</p><div class=toolbar><a class=primary href="keterbatasan.html" target="_blank" rel="noopener">Buka dokumentasi ↗</a><a href="keterbatasan.html" download="Dokumentasi-Keterbatasan-ATLAS-Biblio.html">Unduh HTML</a></div>')+auditBlock('Definisi dan batas penghitungan','<p>Audit metode 25 · '+methodRows.length+' kelompok perhitungan. Ini adalah dokumentasi implementasi. Hasil uji koleksi tersedia terpisah pada Validasi Internal dan perbandingan eksternal.</p><div class=toolbar><input type=search aria-label="Cari metode" placeholder="Cari metode…" oninput="filterMethods(this.value)"><button onclick="go(38)">Validasi Internal</button><button onclick="go(44)">Laporan Validasi</button></div><div id=methodTable>'+methodTable('')+'</div>')
}
function methodTable(q){return table(['Modul','Definisi dan cara menghitung','Batas interpretasi'],methodRows.filter(r=>auditNorm(r.join(' ')).includes(auditNorm(q))))}
function filterMethods(q){$('#methodTable').innerHTML=methodTable(q)}
