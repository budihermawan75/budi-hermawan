let thes=null
const greenRules=['consumer behaviour=consumer behavior','green products=green product','theory of planned behaviour=theory of planned behavior','greece=','india=','china='].join('\n')
function greenPreset(rows){
 const next=thRows(greenRules),reserved=new Set([...next.map(x=>x.a),'green product'])
 return [...rows.filter(r=>!reserved.has(thKey(r.a))),...next]
}

const thKey=s=>s.trim().replace(/\s+/g,' ').toLowerCase()
function thRows(t){
 if(t.length>2000000)throw Error('Batas teks 2 juta karakter.')
 let lines=t.replace(/^\uFEFF/,'').replace(/\r\n?/g,'\n').split('\n').filter(x=>x.trim())
 let rows
 if(lines[0]?.includes('=')&&!lines[0].includes('\t'))rows=lines.map(s=>s.split('='))
 else{
 rows=parse(lines.join('\n'))
 if(rows[0]?.map(thKey).join('|')!=='label|replace by')throw Error('Gunakan kolom Label dan Replace By, dipisahkan tab atau koma.')
 rows.shift()
 }
 if(rows.length>20000)throw Error('Batas 20.000 aturan.')
 return rows.map((r,i)=>{if(r.length!==2||!r[0].trim()||r.some(x=>/[=\t\n]/.test(x)))throw Error('Periksa aturan '+(i+1)+'. Gunakan dua kolom dan hindari tanda sama dengan di dalam istilah.')
 return {a:r[0].trim(),b:r[1].trim()}})
}
function thCompile(rows){
 if(rows.length>20000||rows.reduce((n,r)=>n+r.a.length+r.b.length+2,0)>2000000)throw Error('Batas 20.000 aturan dan 2 juta karakter.')
 let raw=new Map,dict=new Map,targets=new Map
 for(let {a,b} of rows){
 let k=thKey(a)
 if(!k||a.length>1000||b.length>1000||/[=\r\n\t]/.test(a+b))throw Error('Lengkapi istilah asal. Tanda sama dengan, tab, dan baris baru tidak diizinkan.')
 if(raw.has(k))throw Error('Aturan ganda untuk '+a+'. Hapus salah satunya.')
 raw.set(k,b.trim());if(b.trim())targets.set(thKey(b),b.trim())
 }
 for(let k of raw.keys()){
 let x=k,seen=new Set,path=[]
 while(raw.has(x)&&thKey(raw.get(x))!==x&&!dict.has(x)){
 if(seen.has(x))throw Error('Aturan melingkar pada '+x+'. Periksa tujuan penggabungan.')
 seen.add(x);path.push(x);x=thKey(raw.get(x))}
 const v=dict.has(x)?dict.get(x):(targets.get(x)||x)
 dict.set(k,v);for(let a of path)dict.set(a,v)
 }
 for(let [k,v] of targets)if(!dict.has(k))dict.set(k,v)
 return dict
}
function thScope(t,unit){
 let freq=new Map
 for(let d of original)for(let k of new Set(d[unit].map(thKey)))freq.set(k,(freq.get(k)||0)+1)
 t.unit=unit;t.freq=freq;let result=thIdeasFor(freq,t.options);t.ideas=result.ideas;t.conflicts=result.conflicts;if(unit!=='k'&&t.options.acronym){let both=new Map;for(let d of original)for(let k of new Set(d.k.map(thKey)))both.set(k,(both.get(k)||0)+1);let global=thIdeasFor(both,{...t.options,lexical:false});t.conflicts=global.conflicts;let blocked=new Set(global.conflicts.map(x=>x.split(' → ')[0]));t.ideas=t.ideas.filter(r=>!r.kind.startsWith('Singkatan')||!blocked.has(r.a)&&!blocked.has(r.b)&&!blocked.has(r.a.match(/\(([a-z0-9]+)\)$/)?.[1])&&!blocked.has(r.b.match(/\(([a-z0-9]+)\)$/)?.[1]))}t.ideas.forEach((r,i)=>r.id=i)
}
function thStart(){
 if(thes?.source===original)return
 thes={source:original,rows:ruleText?thRows(ruleText):[],skip:new Set,mode:'semi',options:thDefaults(),history:[],undo:[]}
 thScope(thes,'k')
}
function thApply(reset=false,action,restore){
 try{
 let rows=reset?[]:thes.rows
 thCompile(rows);let metrics=thMetrics(rows),previousText=ruleText,oldMode=thes.appliedMode||'manual',oldOptions=thes.appliedOptions||null
 let ids=new Set(all),before=keys.length,previous=cleanSet
 ruleText=rows.map(r=>r.a.trim()+'='+r.b.trim()).join('\n')
 applyRules();all=cleanSet.filter((_,j)=>ids.has(previous[j]))
 resetChecks();thes.rows=ruleText?thRows(ruleText):[]
 if(restore){thes.undo.pop();thes.appliedMode=restore.mode;thes.appliedOptions=restore.options}
 else {thes.undo.push({text:previousText,mode:oldMode,options:oldOptions});while(thes.undo.length>20||thes.undo.reduce((n,r)=>n+r.text.length,0)>6000000)thes.undo.shift();thes.appliedMode=reset?'manual':(action||thes.mode);thes.appliedOptions=reset?null:{...thes.options}}
 const old=new Map((previousText?thRows(previousText):[]).map(r=>[thKey(r.a),r.b])),next=new Map(rows.map(r=>[thKey(r.a),r.b]));const changes=[...new Set([...old.keys(),...next.keys()])].filter(k=>old.get(k)!==next.get(k)).map(k=>[k,old.get(k)??null,next.get(k)??null]);
 thes.history.push({changes:changes.slice(0,500),changeCount:changes.length,time:new Date().toISOString(),action:reset?'reset':(action||thes.mode),beforeRules:previousText?previousText.split('\n').length:0,afterRules:rows.length,years:[start,end],documents:data.length,metrics})
 while(thes.history.length>200||JSON.stringify(thes.history).length>3000000)thes.history.shift()
 go(10)
 $('#thMsg').textContent=(reset?'Data asli dipulihkan. ':rows.length+' aturan diterapkan. ')+'Kata kunci unik periode aktif '+before+' → '+keys.length+'.'
 }catch(e){$('#thMsg').textContent=e.message}
}
function thRender(){
 let q=thKey($('#thSearch').value),t=thes,used=new Set(t.rows.map(r=>thKey(r.a))),matches=r=>!q||thKey(r.a+' '+r.b).includes(q)
 let ideas=(t.mode==='manual'?[]:t.ideas).filter(r=>!used.has(r.a)&&!used.has(r.b)&&!t.skip.has(r.a)&&matches(r))
 let list=t.rows.map((r,i)=>({...r,i})).filter(matches)
 $('#thCount').textContent=t.rows.length+' aturan dalam draf · '+(list.length>200?'200 baris pertama; gunakan pencarian · ':'')+(ruleText?ruleText.split('\n').length:0)+' aktif'
 $('#thDraft').innerHTML=list.length?'<table><thead><tr><th>Istilah asal</th><th>Ganti dengan</th><th>Tindakan</th></tr></thead><tbody>'+list.slice(0,200).map(({a,b,i})=>'<tr><td><input aria-label="Asal '+(i+1)+'" data-i="'+i+'" data-field=a value="'+esc(a)+'"></td><td><input aria-label="Tujuan '+(i+1)+'" data-i="'+i+'" data-field=b placeholder="Keluarkan istilah" value="'+esc(b)+'"></td><td><button data-remove="'+i+'">Hapus aturan</button></td></tr>').join('')+'</tbody></table>':'<p>'+(q?'Tidak ada aturan yang cocok.':'Belum ada aturan. Pilih saran, impor tesaurus, atau tambahkan istilah.')+'</p>'
 $('#thIdeas').innerHTML=ideas.length?'<table><tr><th>Variasi</th><th>Usulan istilah utama</th><th>Jenis kandidat</th><th>Tinjau</th></tr>'+ideas.slice(0,150).map(r=>'<tr><td>'+esc(r.a)+' ('+r.n+')</td><td>'+esc(r.b)+' ('+r.m+')</td><td>'+esc(r.kind)+'</td><td><button data-add="'+r.id+'">Terima</button> <button data-reject="'+r.id+'">Abaikan</button></td></tr>').join('')+'</table>':'<p>Tidak ada saran lain untuk pilihan ini.</p>'
 $('#thN').textContent=ideas.length+' saran'+(ideas.length>150?' · 150 teratas ditampilkan':'')
 $('#thAccept').disabled=!ideas.length
 $('#thAccept').onclick=()=>{try{let selected=ideas.filter(r=>r.safe).slice(0,150);if(!selected.length)throw Error('Kandidat singkatan dan urutan token harus ditinjau satu per satu.');let next=[...t.rows,...selected.map(({a,b})=>({a,b}))];thCompile(next);t.rows=next;thRender()}catch(e){$('#thMsg').textContent=e.message}}
 $('#thAccept').disabled=!ideas.some(r=>r.safe)
 $('#thAuto').disabled=t.mode==='manual'
 $('#thConflict').textContent=t.conflicts.length?'Singkatan ambigu (tidak diusulkan): '+t.conflicts.slice(0,50).join('; '):'Tidak ada singkatan eksplisit yang ambigu terdeteksi pada medan pilihan.'
 $('#thRevert').disabled=!t.undo.length
 $('#thHistory').textContent=t.history.length?t.history.slice(-10).map(r=>r.time+' · '+r.action+' · '+r.beforeRules+' → '+r.afterRules+' aturan · '+r.metrics.affected+' dokumen berubah dibanding asli').join('\n'):'Belum ada perubahan aktif.'
 try{let m=thMetrics(t.rows);$('#thStats').textContent='Istilah unik asli → draf: '+m.before+' → '+m.after+' · Dokumen berubah: '+m.affected+' · Kemunculan dikeluarkan: '+m.removed}catch(e){$('#thStats').textContent='Draf tidak valid: '+e.message}
 
}
function thView(){
 thStart();let t=thes
 $('#view').innerHTML=`<article class="wide thPanel"><div class=row><h2>Advanced Thesaurus &amp; Data Cleaning</h2><small id=thCount></small></div>
 <p>Gabungkan variasi istilah pada kata kunci penulis dan indeks. Perubahan berlaku setelah Anda menekan Terapkan. Filter dan periode tetap dipertahankan.</p>
 <div class=toolbar><button id=thGreen>Gunakan aturan Green Marketing</button><button id=thImport>Impor tesaurus</button><input hidden type=file accept=".txt,.csv,.tsv" id=thFile><button id=thExport>Unduh draf VOSviewer</button><button id=thUndo>Batalkan draf</button><button id=thReset>Pulihkan data asli</button></div>
 <p>Profil Green Marketing menggabungkan tiga variasi, termasuk green products → green product, dan mengecualikan kata kunci persis Greece, India, China. Negara afiliasi tetap dihitung. Profil tidak aktif otomatis. Tinjau draf dan tekan Terapkan aturan jika sesuai dengan tujuan penelitian. Anda dapat mengubah atau menghapus setiap aturan.</p><p>Format VOSviewer: Label dan Replace By (TAB) atau asal=tujuan. Unduh cadangan sebelum mengganti proyek. Berkas tesaurus adalah teks untuk VOSviewer, bukan spreadsheet; jangan jalankan formula dari sumber tidak tepercaya.</p>
 <div class=toolbar><input type=search id=thSearch placeholder="Cari aturan dan saran…" aria-label="Cari aturan dan saran"><button class=primary id=thApply>Terapkan aturan</button><button onclick="go(6)">Peta Jaringan →</button></div><p id=thMsg role=status></p><div class=toolbar><button id=thJumpDraft>Draf &amp; saran</button><button id=thJumpText>Editor teks</button><button id=thJumpLibrary>Pustaka</button><button id=thJumpAudit>Riwayat</button></div></article>
 <article class="wide thPanel"><h2>Normalisasi istilah</h2><div class=toolbar><label>Mode <select id=thMode><option value=manual>Manual</option><option value=semi>Semi-automatic (default)</option><option value=automatic>Automatic</option></select></label></div>
 <div class=thOptions><label><input type=checkbox data-thopt=dash> Tanda hubung dan spasi</label><label><input type=checkbox data-thopt=spelling> Ejaan Inggris / Amerika</label><label><input type=checkbox data-thopt=possessive> Bentuk kepemilikan</label><label><input type=checkbox data-thopt=plural> Bentuk tunggal/jamak terpilih</label><label><input type=checkbox data-thopt=acronym> Singkatan eksplisit dalam kurung</label><label><input type=checkbox data-thopt=lexical> Kandidat urutan token (tinjau makna)</label></div>
 <p>Normalisasi hanya mengusulkan pasangan yang ada di korpus. Bentuk jamak memakai daftar terbatas; kandidat singkatan dan urutan token selalu ditinjau satu per satu. Mode automatic menerapkan batch variasi bentuk sekaligus setelah konfirmasi; mode semi-automatic menambahkannya ke draf.</p>
 <div class=toolbar><button class=primary id=thAuto>Proses variasi bentuk</button><button id=thPreview>Hitung sebelum–sesudah</button></div><p id=thStats role=status></p><p id=thConflict></p></article>
 <article class="wide thPanel"><h2>Draf aturan</h2><p>Kosongkan tujuan untuk mengeluarkan istilah dari analisis. Hapus aturan untuk mengembalikan istilah aslinya.</p>
 <form id=thForm class=toolbar><input required id=thFrom placeholder="Istilah asal" aria-label="Istilah asal" list=thTerms><input id=thTo placeholder="Ganti dengan" aria-label="Ganti dengan" list=thTerms><datalist id=thTerms></datalist><button>+ Tambah aturan</button></form><div class=thScroll id=thDraft></div></article>
 <article class="wide thPanel"><div class=row><h2>Saran otomatis</h2><b id=thN></b></div><p>Variasi bentuk, singkatan eksplisit, dan kandidat urutan token sesuai opsi. Usulan mengutamakan bentuk yang lebih sering muncul, kecuali green product yang memakai bentuk tunggal. Angka dalam kurung menunjukkan jumlah dokumen di seluruh proyek untuk medan yang dipilih. Aturan yang diterapkan berlaku pada kedua medan. Periksa makna sebelum menyetujui.</p>
 <div class=toolbar><select id=thUnit aria-label="Medan saran"><option value=ak>Kata kunci penulis</option><option value=ik>Kata kunci indeks</option><option value=k>Gabungan kata kunci</option></select><button id=thAccept>Terima variasi bentuk (maks. 150)</button><button id=thShow>Tampilkan kembali yang diabaikan</button></div><div class=thScroll id=thIdeas></div></article>
 <article class="wide thPanel"><h2>Editor teks (VOSviewer)</h2><p>Kolom Label dan Replace By dipisahkan TAB. Tujuan kosong = keluarkan istilah persis. Muat ulang editor dari draf jika tabel berubah.</p><textarea id=thText rows=7 aria-label="Editor tesaurus" spellcheck=false></textarea><div class=toolbar><button id=thTextLoad>Muat dari draf tabel</button><button id=thTextApply class=primary>Simpan ke draf</button></div></article>
 <article class="wide thPanel"><h2>Stopword &amp; Exclusion Manager</h2><p>Masukkan kata kunci persis, satu per baris atau pisahkan dengan titik koma. Tidak menghapus kata dari judul, abstrak, atau nama negara afiliasi.</p><textarea id=thStops rows=3 aria-label="Istilah dikecualikan"></textarea><button id=thExclude>Tambahkan pengecualian</button></article>
 <article class="wide thPanel"><h2>Pustaka tesaurus</h2><p>Hanya aturan yang disimpan di penyimpanan lokal browser setelah Anda menekan Simpan. Jangan simpan istilah sensitif di perangkat bersama. Unduh cadangan VOSviewer.</p><div class=toolbar><input id=thLibraryName placeholder="Nama kamus" aria-label="Nama kamus" maxlength=100><button id=thLibrarySave>Simpan draf ke pustaka</button><select id=thLibrary aria-label="Kamus tersimpan"></select><button id=thLibraryLoad>Muat ke draf</button><button id=thLibraryDelete>Hapus kamus</button></div></article>
 <article class="wide thPanel"><h2>Riwayat dan reproduksibilitas</h2><p>Riwayat sesi (maksimal 200 tindakan, 3 juta karakter; sampai 500 rincian aturan per tindakan), undo aturan aktif (maksimal 20 tindakan / 6 juta karakter). Data asli tidak ditimpa. Unduh audit sebelum meninggalkan proyek.</p><div class=toolbar><button id=thRevert>Undo perubahan aktif</button><button id=thAudit>Unduh audit JSON</button></div><pre id=thHistory></pre></article>
 <article class="wide thPanel"><h2>Kata kunci aktif</h2><div class=toolbar><input id=thActive placeholder="Cari kata kunci…" oninput="show(this.value)"><button onclick="csv(10,true)">Unduh CSV</button></div><div id=list></div></article>`
 ;[headers,rows]=[['Kata kunci aktif','Dokumen'],keys];show('')
 let msg=s=>$('#thMsg').textContent=s
 for(let input of [$('#thFrom'),$('#thTo')])input.oninput=()=>{let q=thKey(input.value),a=[];for(let s of t.freq.keys())if(s.includes(q)){a.push('<option value="'+esc(s)+'">');if(a.length>=40)break}$('#thTerms').innerHTML=a.join('')}
 $('#thForm').onsubmit=e=>{e.preventDefault();let a=$('#thFrom').value.trim(),b=$('#thTo').value.trim()
 try{thCompile([...t.rows,{a,b}]);t.rows.unshift({a,b});e.target.reset();$('#thSearch').value='';thRender();msg('Aturan ditambahkan ke draf.')}catch(e){msg(e.message)}}
 $('#thDraft').oninput=e=>{let {i,field}=e.target.dataset;if(field)t.rows[+i][field]=e.target.value;msg('Draf berubah. Terapkan untuk memperbarui hasil.')}
 $('#thDraft').onclick=e=>{if(e.target.dataset.remove!=null){t.rows.splice(+e.target.dataset.remove,1);thRender();msg('Aturan dihapus dari draf.')}}
 $('#thIdeas').onclick=e=>{let {add,reject}=e.target.dataset,r=t.ideas[+(add??reject)];if(!r)return
 if(add!=null){try{let next=[{a:r.a,b:r.b},...t.rows];thCompile(next);t.rows=next}catch(e){msg(e.message)}}else t.skip.add(r.a);thRender()}
 $('#thUnit').value=t.unit
 $('#thUnit').onchange=e=>{thScope(t,e.target.value);thRender()}
 $('#thShow').onclick=()=>{t.skip.clear();thRender()}
 $('#thSearch').oninput=thRender
 $('#thImport').onclick=()=>$('#thFile').click()
 $('#thFile').onchange=async e=>{let f=e.target.files[0];if(!f)return
 try{if(f.size>2000000)throw Error('Batas tesaurus 2 MB.')
 let bytes=new Uint8Array(await f.arrayBuffer()),incoming=thRows(new TextDecoder(bytes[0]===255&&bytes[1]===254?'utf-16le':bytes[0]===254&&bytes[1]===255?'utf-16be':'utf-8',{fatal:true}).decode(bytes));if(thes!==t||page!==10)return
 if(incoming.some(r=>thKey(r.a)==='green product'&&thKey(r.b)==='green products')&&t.rows.some(r=>thKey(r.a)==='green products'&&thKey(r.b)==='green product'))throw Error('Tesaurus ini memakai arah lama. Gunakan aturan Green Marketing untuk mempertahankan green products → green product.')
 thCompile(incoming);thCompile(t.rows)
 let merged=new Map(t.rows.map(r=>[thKey(r.a),r])),replace=0
 for(let r of incoming){if(merged.has(thKey(r.a)))replace++;merged.set(thKey(r.a),r)}
 let next=[...merged.values()];thCompile(next)
 if(replace&&!confirm('Timpa '+replace+' aturan dengan istilah asal yang sama?'))return
 t.rows=next;$('#thSearch').value='';thRender();msg(incoming.length+' aturan diimpor ke draf. Periksa dan terapkan.')
 }catch(e){msg(e.message)}finally{e.target.value=''}}
 $('#thExport').onclick=()=>{try{thCompile(t.rows);if(!t.rows.length)throw Error('Draf masih kosong.')
 let cell=x=>/"/.test(x)?'"'+x.replaceAll('"','""')+'"':x
 save('Tesaurus-ATLAS Biblio.txt','\uFEFFLabel\tReplace By\r\n'+t.rows.map(r=>[r.a.trim(),r.b.trim()].map(cell).join('\t')).join('\r\n'),'text/plain;charset=utf-8')}catch(e){msg(e.message)}}
 $('#thGreen').onclick=()=>{t.rows=greenPreset(t.rows);$('#thSearch').value='';thRender();msg('Draf diperbarui. Periksa enam aturan Green Marketing, lalu klik Terapkan aturan.')}
 $('#thUndo').onclick=()=>{t.rows=ruleText?thRows(ruleText):[];go(10)}
 $('#thApply').onclick=()=>thApply()
 $('#thReset').onclick=()=>{if(confirm('Hapus semua aturan dan pulihkan kata kunci asli?'))thApply(true)}
 for(let [button,target] of [['thJumpDraft','thDraft'],['thJumpText','thText'],['thJumpLibrary','thLibraryName'],['thJumpAudit','thAudit']])$('#'+button).onclick=()=>$('#'+target).closest('article').scrollIntoView({block:'start'})
 thAdvanced(t,msg);thRender()
}
