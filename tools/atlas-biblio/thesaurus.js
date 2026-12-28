let thes=null
const greenRules=['consumer behaviour=consumer behavior','green products=green product','theory of planned behaviour=theory of planned behavior','greece=','india=','china='].join('\n')
function greenPreset(rows){
 const next=thRows(greenRules),reserved=new Set([...next.map(x=>x.a),'green product'])
 return [...rows.filter(r=>!reserved.has(thKey(r.a))),...next]
}

const thKey=s=>s.trim().replace(/\s+/g,' ').toLowerCase()
function thGroup(s){
 return thKey(s).replace(/[‐‑–—-]+/g,' ').replace(/['‘’“”"]/g,'').replace(/\s+/g,' ').trim()
 .replace(/\b(behavio|colo|favo|flavo|labo|neighbo)ur/g,'$1r').replace(/isation(s?)\b/g,'ization$1').replace(/([a-z]{3,})ies$/,'$1y').replace(/([a-z]{3,}[^sui])s$/,'$1')
}
function thSuggest(freq){
 let bins=new Map,items=[]
 for(let [s,n] of freq){let k=thGroup(s);if(!k||s.includes('='))continue
 if(!bins.has(k))bins.set(k,[]);bins.get(k).push([s,n])}
 for(let group of bins.values()){
 group.sort((a,b)=>b[1]-a[1]||a[0].localeCompare(b[0]))
 if(group.some(([s])=>s==='green product'))group.sort((a,b)=>Number(b[0]==='green product')-Number(a[0]==='green product'))
 let [b,m]=group[0]
 for(let [a,n] of group.slice(1))items.push({a,b,n,m})
 }
 return items.sort((a,b)=>b.n+b.m-a.n-a.m)
}
function thRows(t){
 let lines=t.replace(/^\uFEFF/,'').replace(/\r\n?/g,'\n').split('\n').filter(x=>x.trim())
 let rows
 if(lines[0]?.includes('=')&&!lines[0].includes('\t'))rows=lines.map(s=>s.split('='))
 else{
 rows=parse(lines.join('\n'))
 if(rows[0]?.map(thKey).join('|')!=='label|replace by')throw Error('Gunakan kolom Label dan Replace By, dipisahkan tab atau koma.')
 rows.shift()
 }
 if(!rows.length)throw Error('Tidak ada aturan.')
 return rows.map((r,i)=>{if(r.length!==2||!r[0].trim()||r.some(x=>/[=\t\n]/.test(x)))throw Error('Periksa aturan '+(i+1)+'. Gunakan dua kolom dan hindari tanda sama dengan di dalam istilah.')
 return {a:r[0].trim(),b:r[1].trim()}})
}
function thCompile(rows){
 let raw=new Map,dict=new Map,targets=new Map
 for(let {a,b} of rows){
 let k=thKey(a)
 if(!k||/[=\n\t]/.test(a+b))throw Error('Lengkapi istilah asal. Tanda sama dengan, tab, dan baris baru tidak diizinkan.')
 if(raw.has(k))throw Error('Aturan ganda untuk '+a+'. Hapus salah satunya.')
 raw.set(k,b.trim());if(b.trim())targets.set(thKey(b),b.trim())
 }
 for(let k of raw.keys()){
 let x=k,seen=new Set
 while(raw.has(x)&&thKey(raw.get(x))!==x){
 if(seen.has(x))throw Error('Aturan melingkar pada '+x+'. Periksa tujuan penggabungan.')
 seen.add(x);x=thKey(raw.get(x))}
 dict.set(k,targets.get(x)||x)
 }
 for(let [k,v] of targets)if(!dict.has(k))dict.set(k,v)
 return dict
}
function thScope(t,unit){
 let freq=new Map
 for(let d of original)for(let k of new Set(d[unit].map(thKey)))freq.set(k,(freq.get(k)||0)+1)
 t.unit=unit;t.freq=freq;t.ideas=thSuggest(freq);t.ideas.forEach((r,i)=>r.id=i)
}
function thStart(){
 if(thes?.source===original)return
 thes={source:original,rows:ruleText?thRows(ruleText):[],skip:new Set}
 thScope(thes,original.some(d=>d.ak.length)?'ak':'k')
}
function thApply(reset=false){
 try{
 let rows=reset?[]:thes.rows
 thCompile(rows)
 let ids=new Set(all),before=keys.length,previous=cleanSet
 ruleText=rows.map(r=>r.a.trim()+'='+r.b.trim()).join('\n')
 applyRules();all=cleanSet.filter((_,j)=>ids.has(previous[j]))
 auditState={};thes.rows=ruleText?thRows(ruleText):[];go(10)
 $('#thMsg').textContent=(reset?'Data asli dipulihkan. ':rows.length+' aturan diterapkan. ')+'Kata kunci unik periode aktif '+before+' → '+keys.length+'.'
 }catch(e){$('#thMsg').textContent=e.message}
}
function thRender(){
 let q=thKey($('#thSearch').value),t=thes,used=new Set(t.rows.map(r=>thKey(r.a))),matches=r=>!q||thKey(r.a+' '+r.b).includes(q)
 let ideas=t.ideas.filter(r=>!used.has(r.a)&&!used.has(r.b)&&!t.skip.has(r.a)&&matches(r))
 let list=t.rows.map((r,i)=>({...r,i})).filter(matches)
 $('#thCount').textContent=t.rows.length+' aturan dalam draf · '+(ruleText?ruleText.split('\n').length:0)+' aktif'
 $('#thDraft').innerHTML=list.length?'<table><thead><tr><th>Istilah asal</th><th>Ganti dengan</th><th>Tindakan</th></tr></thead><tbody>'+list.map(({a,b,i})=>'<tr><td><input aria-label="Asal '+(i+1)+'" data-i="'+i+'" data-field=a value="'+esc(a)+'"></td><td><input aria-label="Tujuan '+(i+1)+'" data-i="'+i+'" data-field=b placeholder="Keluarkan istilah" value="'+esc(b)+'"></td><td><button data-remove="'+i+'">Hapus aturan</button></td></tr>').join('')+'</tbody></table>':'<p>'+(q?'Tidak ada aturan yang cocok.':'Belum ada aturan. Pilih saran, impor tesaurus, atau tambahkan istilah.')+'</p>'
 $('#thIdeas').innerHTML=ideas.length?'<table><tr><th>Variasi</th><th>Usulan istilah utama</th><th>Tinjau</th></tr>'+ideas.slice(0,150).map(r=>'<tr><td>'+esc(r.a)+' ('+r.n+')</td><td>'+esc(r.b)+' ('+r.m+')</td><td><button data-add="'+r.id+'">Terima</button> <button data-reject="'+r.id+'">Abaikan</button></td></tr>').join('')+'</table>':'<p>Tidak ada saran lain untuk pilihan ini.</p>'
 $('#thN').textContent=ideas.length+' saran'+(ideas.length>150?' · 150 teratas ditampilkan':'')
 $('#thAccept').disabled=!ideas.length
 $('#thAccept').onclick=()=>{for(let {a,b} of ideas.slice(0,150))t.rows.push({a,b});thRender()}
}
function thView(){
 thStart();let t=thes
 $('#view').innerHTML=`<article class="wide thPanel"><div class=row><h2>Tesaurus kata kunci</h2><small id=thCount></small></div>
 <p>Gabungkan variasi istilah pada kata kunci penulis dan indeks. Perubahan berlaku setelah Anda menekan Terapkan. Filter dan periode tetap dipertahankan.</p>
 <div class=toolbar><button id=thGreen>Gunakan aturan Green Marketing</button><button id=thImport>Impor tesaurus</button><input hidden type=file accept=".txt,.csv,.tsv" id=thFile><button id=thExport>Unduh draf VOSviewer</button><button id=thUndo>Batalkan draf</button><button id=thReset>Pulihkan data asli</button></div>
 <p>Profil Green Marketing menggabungkan tiga variasi, termasuk green products → green product, dan mengecualikan kata kunci persis Greece, India, China. Negara afiliasi tetap dihitung. Profil tidak aktif otomatis. Tinjau draf dan tekan Terapkan aturan jika sesuai dengan tujuan penelitian. Anda dapat mengubah atau menghapus setiap aturan.</p><p>Format VOSviewer dengan kolom Label dan Replace By atau teks asal=tujuan. Unduh aturan sebelum memuat ulang halaman atau mengganti berkas proyek.</p>
 <div class=toolbar><input type=search id=thSearch placeholder="Cari aturan dan saran…" aria-label="Cari aturan dan saran"><button class=primary id=thApply>Terapkan aturan</button><button onclick="go(6)">Peta Jaringan →</button></div><p id=thMsg role=status></p></article>
 <article class="wide thPanel"><h2>Draf aturan</h2><p>Kosongkan tujuan untuk mengeluarkan istilah dari analisis. Hapus aturan untuk mengembalikan istilah aslinya.</p>
 <form id=thForm class=toolbar><input required id=thFrom placeholder="Istilah asal" aria-label="Istilah asal" list=thTerms><input id=thTo placeholder="Ganti dengan" aria-label="Ganti dengan" list=thTerms><datalist id=thTerms></datalist><button>+ Tambah aturan</button></form><div class=thScroll id=thDraft></div></article>
 <article class="wide thPanel"><div class=row><h2>Saran otomatis</h2><b id=thN></b></div><p>Variasi ejaan Inggris dan Amerika, bentuk jamak, tanda hubung dan tanda kutip. Usulan mengutamakan bentuk yang lebih sering muncul, kecuali green product yang memakai bentuk tunggal. Angka dalam kurung menunjukkan jumlah dokumen di seluruh proyek untuk medan yang dipilih. Aturan yang diterapkan berlaku pada kedua medan. Periksa makna sebelum menyetujui.</p>
 <div class=toolbar><select id=thUnit aria-label="Medan saran"><option value=ak>Kata kunci penulis</option><option value=ik>Kata kunci indeks</option><option value=k>Gabungan kata kunci</option></select><button id=thAccept>Terima yang ditampilkan</button><button id=thShow>Tampilkan kembali yang diabaikan</button></div><div class=thScroll id=thIdeas></div></article>
 <article class="wide thPanel"><h2>Kata kunci aktif</h2><div class=toolbar><input id=thActive placeholder="Cari kata kunci…" oninput="show(this.value)"><button onclick="csv(10,true)">Unduh CSV</button></div><div id=list></div></article>`
 ;[headers,rows]=[['Kata kunci aktif','Dokumen'],keys];show('')
 let msg=s=>$('#thMsg').textContent=s
 for(let input of [$('#thFrom'),$('#thTo')])input.oninput=()=>{let q=thKey(input.value),a=[];for(let s of t.freq.keys())if(s.includes(q)){a.push('<option value="'+esc(s)+'">');if(a.length>=40)break}$('#thTerms').innerHTML=a.join('')}
 $('#thForm').onsubmit=e=>{e.preventDefault();let a=$('#thFrom').value.trim(),b=$('#thTo').value.trim()
 try{thCompile([...t.rows,{a,b}]);t.rows.unshift({a,b});e.target.reset();$('#thSearch').value='';thRender();msg('Aturan ditambahkan ke draf.')}catch(e){msg(e.message)}}
 $('#thDraft').oninput=e=>{let {i,field}=e.target.dataset;if(field)t.rows[+i][field]=e.target.value;msg('Draf berubah. Terapkan untuk memperbarui hasil.')}
 $('#thDraft').onclick=e=>{if(e.target.dataset.remove!=null){t.rows.splice(+e.target.dataset.remove,1);thRender();msg('Aturan dihapus dari draf.')}}
 $('#thIdeas').onclick=e=>{let {add,reject}=e.target.dataset,r=t.ideas[+(add??reject)];if(!r)return
 if(add!=null)t.rows.unshift({a:r.a,b:r.b});else t.skip.add(r.a);thRender()}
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
 $('#thUndo').onclick=()=>{thes=null;go(10)}
 $('#thApply').onclick=()=>thApply()
 $('#thReset').onclick=()=>{if(confirm('Hapus semua aturan dan pulihkan kata kunci asli?'))thApply(true)}
 thRender()
}
