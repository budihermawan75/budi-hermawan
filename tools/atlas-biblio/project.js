let fileset=[],ruleText='',cleanSet=[],referenceYear=new Date().getFullYear(),filters,duplicates=0,busy=false,notice='',visits=''
try{let key='atlas.visits',obj=JSON.parse(localStorage.getItem(key)||'{}'),day=new Date().toLocaleDateString('id-ID'),total=(Number(obj.total)||0)+1,today=obj.day===day?(Number(obj.today)||0)+1:1;localStorage.setItem(key,JSON.stringify({day,total,today}));visits='Peramban ini · '+today+' akses hari ini · '+total+' total'}catch{}
const uniq=a=>[...new Set(a.filter(Boolean))],splitList=s=>uniq((s||'').split(';').map(x=>x.trim()))
function tagged(t,mode){
let out=[],obj={},tag='',re=mode==='WoS'?/^([A-Z][A-Z0-9])(?: (.*)|$)/:/^([A-Z0-9]{2,4})\s*-\s?(.*)$/
function flush(){if(obj.TI||obj.PT||obj.TY||obj.PMID||obj.AU||obj.T1)out.push(obj);obj={};tag=''}
for(let l of t.split('\n')){
let a=l.match(re)
if(a){tag=a[1];if(tag==='ER'){flush();continue}if(tag==='EF'||tag==='FN'||tag==='VR')continue
if(['PMID','TY','PT'].includes(tag)&&obj[tag]&&(tag!=='PT'||mode==='WoS'))flush()
;(obj[tag]??=[]).push((a[2]||'').trim())}
else if(/^\s+\S/.test(l)&&tag&&obj[tag]){if(mode==='WoS'&&['AU','AF','CR','C1','DE','ID'].includes(tag))obj[tag].push(l.trim());else obj[tag][obj[tag].length-1]+=' '+l.trim()}
else if(!l.trim()&&mode==='MEDLINE')flush()}
flush();return out.map(o=>Object.fromEntries(Object.entries(o).map(([k,a])=>[k.toLowerCase(),a.join('; ')])))}
function extract(t,name){
t=t.replace(/^\uFEFF/,'').replace(/\r\n?/g,'\n')
if(!t.trim()||t.includes('\0'))throw Error('Berkas kosong atau format teks tidak terbaca.')
let format,raw
if(/^TY\s*-\s*/m.test(t)){format='RIS';raw=tagged(t,format)}
else if(/^PMID\s*-/m.test(t)){format='MEDLINE';raw=tagged(t,format)}
else if(/^PT [A-Z]\s*$/m.test(t)){format='WoS';raw=tagged(t,format)}
else{let a=parse(t),h=(a.shift()||[]).map(s=>s.trim().toLowerCase());if(!h.length||h.some(x=>!x)||new Set(h).size!==h.length)throw Error('Judul kolom kosong atau duplikat. Periksa berkas.');if(a.some(row=>row.length!==h.length))throw Error('Jumlah kolom berbeda antarbaris. Periksa pemisah dan tanda kutip CSV.');format=(h.includes('ti')||h.includes('article title'))?'WoS TSV':h.includes('authors')?'Scopus CSV':'CSV / TSV'
raw=a.map(row=>Object.fromEntries(h.map((s,j)=>[s,row[j]||''])))}
let records=[]
for(let o of raw){
let get=(...ss)=>ss.map(s=>o[s]).find(x=>typeof x==='string'&&x.trim())?.trim()||'',med=format==='MEDLINE',ris=format==='RIS'
let title=get('title','judul','ti','t1','article title'),y=+(get('year','tahun','py','y1','dp','publication year','da').match(/\b(?:1[5-9]|20)\d{2}\b/)||[])[0]
if(!title||!y||y>new Date().getFullYear()+2)continue
let cit=get('cited by','sitasi','tc','times cited, wos core','times cited, all databases'),af=splitList(get('affiliations','c1','ad','addresses')).map(s=>s.replace(/^\[.*?\]\s*/,'')),org=splitList(get('institutions','institution','institusi')),country=splitList(get('countries','country','negara'))
let doi=get('doi','di','do')||get('lid','aid').split('; ').find(x=>x.includes('[doi]'))||''
let ak=splitList(get('author keywords','kata kunci penulis','kata kunci','keywords','de','kw','ot')),ik=splitList(get('index keywords','kata kunci indeks','keywords plus','keywords plus®','keywords plus (r)','mh',format.startsWith('WoS')?'id':'index keywords'))
let place=extractPlaces(get,af,country,org)
let rawNames=get('authors','penulis','fau','au','af','a1').split(';').map(x=>x.trim()).filter(Boolean)
let rawIds=get("author(s) id","author ids","scopus author id","author id").replace(/;\s*$/,'').split(';').map(x=>x.trim())
let validIds=rawIds.length===rawNames.length&&rawIds.every(x=>/^\d+$/.test(x))
records.push({volume:get("volume","vl","vl."),pageStart:get("page start","bp","sp"),rawNames,authorIds:validIds?rawIds:[],idConflict:!!rawIds.join('')&&!validIds,sourceType:get('source type','jenis sumber'),subjects:splitList(get('subject area','subject areas','bidang ilmu')),publisher:get('publisher','pu'),citeScore:get('citescore','cite score'),sjr:get('sjr'),snip:get('snip'),eid:get('eid'),full:splitList(get('author full names','authors full names','af','fau')).map(s=>s.replace(/\s*[(][0-9]+[)]$/,'').trim()),title,y,ak,ik,oa:get('open access','open access designations','oa','access status','akses terbuka'),abstract:get('abstract','ab','n2','abstrak'),a:splitList(get('authors','penulis','fau','au','af','a1')),s:get('source title','sumber','jt','jo','jf','t2','so','ta','journal'),k:uniq([...ak,...ik]),doi:doi.replace(/\s*\[doi\].*/i,'').replace(/^(?:https?:\/\/(?:dx\.)?doi.org\/|doi:\s*)/i,'').trim().toLowerCase(),refs:splitList(get('references','referensi','cr','rf','cited references')),type:get('document type','jenis','dt',ris?'ty':'pt').split(';')[0],lang:get('language of original document','language','bahasa','la'),...place,c:cit&&/^\d+$/.test(cit)&&Number.isSafeInteger(+cit)?+cit:null})}
if(!records.length)throw Error('Tidak ada judul dan tahun valid. Periksa format ekspor.')
return {name,format,records,raw:raw.length}}
function applyRules(){
let dict=ruleText?thCompile(thRows(ruleText)):new Map()
const cleaned=arr=>uniq(arr.map(k=>dict.get(thKey(k))??k))
cleanSet=original.map(d=>({...d,ak:cleaned(d.ak),ik:cleaned(d.ik),k:cleaned(d.k)}))}
function rebuild(dest=9){
let seen=new Set,terms=new Map
original=[];duplicates=0
for(let f of fileset)for(let d of f.records){let key=d.doi?'d:'+d.doi:d.eid?'e:'+d.eid.toLowerCase():'t:'+d.y+':'+d.title.toLowerCase().replace(/\s+/g,' ').trim()
if(seen.has(key)){duplicates++;continue}seen.add(key)
const canon=arr=>uniq(arr.map(k=>{let z=k.toLowerCase().trim().replace(/\s+/g,' ');if(!terms.has(z))terms.set(z,k.trim());return terms.get(z)}))
original.push({...d,rawIk:d.ik,rawAk:d.ak,ak:canon(d.ak),ik:canon(d.ik),k:canon([...d.ak,...d.ik])})}
filename=fileset[0]?.demo?'':fileset.length===1?fileset[0].name:fileset.length?fileset.length+' berkas':''
resolveAuthors(original)
ruleText=''
applyRules();filterProject(true,dest)}
function filterProject(reset=false,dest=9){
let ys=cleanSet.map(d=>d.y).sort((a,b)=>a-b),lo=ys[0],hi=ys.at(-1)
let values=id=>[...$(id).selectedOptions].map(o=>o.value)
let f=reset?{min:0,types:[],langs:[],ref:Math.max(new Date().getFullYear(),hi||0),lo,hi}:{min:+$('#minC').value,types:values('#types'),langs:values('#langs'),ref:+$('#refY').value,lo:+$('#fromY').value||lo,hi:+$('#toY').value||hi}
let fail=s=>$('#warn').textContent=s
if(ys.length&&(![f.lo,f.hi,f.ref,f.min].every(Number.isInteger)||f.lo>f.hi||f.lo<lo||f.hi>hi||f.min<0||f.ref<f.hi||f.ref>9999))return fail('Periksa rentang tahun dan sitasi. Tahun acuan minimal sama dengan tahun akhir.')
let keep=(a,v)=>!a.length||a.includes(v||'Tidak diketahui')
let result=cleanSet.filter(d=>d.y>=f.lo&&d.y<=f.hi&&(!f.min||d.c>=f.min)&&keep(f.types,d.type)&&keep(f.langs,d.lang))
if(!result.length&&ys.length)return fail('Tidak ada dokumen yang cocok. Filter sebelumnya tetap aktif.')
if(typeof resetChecks==='function')resetChecks();filters=f;referenceYear=f.ref;all=result;start=f.lo;end=f.hi;go(dest)}
async function addFiles(batch,replace=false){
if(busy||!batch.length)return;busy=true;let add=[],msgs=[],size=replace?0:sum(fileset.map(f=>f.size)),n=replace?0:sum(fileset.map(f=>f.raw))
if($('#warn'))$('#warn').textContent='Membaca berkas…'
for(let file of batch){try{
if(!/\.(csv|txt|ris|nbib|medline|tsv|ciw|enw)$/i.test(file.name)||file.size+size>40*1024*1024)throw Error('Gunakan format teks yang didukung. Batas proyek 40 MB.')
let b=new Uint8Array(await file.arrayBuffer()),t=new TextDecoder(b[0]===255&&b[1]===254?'utf-16le':b[0]===254&&b[1]===255?'utf-16be':'utf-8',{fatal:true}).decode(b),f=extract(t,file.name)
if(n+f.raw>30000)throw Error('Batas proyek 30.000 rekaman.')
f.size=file.size;add.push(f);size+=f.size;n+=f.raw
}catch(e){msgs.push(file.name+' · '+e.message)}}
busy=false;notice=msgs.join(' | ');if(add.length){fileset=replace?add:fileset.filter(f=>!f.demo).concat(add);rebuild(0)}else go(9)}
function removeFile(i){if(!busy&&confirm(i<0?'Kosongkan semua data proyek di peramban?':'Hapus berkas ini dari proyek?')){if(i<0)fileset=[];else fileset.splice(i,1);notice='';rebuild()}}
function exportClean(){
let fields=['Title','Year','Authors','Source title','Cited by','Author Keywords','DOI','Document Type','Language','Countries','Institutions','References','Index Keywords','Abstract','Open Access','Author full names','Corresponding Author Country','Author Country Occurrences','EID','Source Type','Subject Area','Publisher','CiteScore','SJR','SNIP',"Author(s) ID","Volume","Page start"]
let a=data.map(d=>[d.title,d.y,d.rawNames||d.a,d.s,d.c??'',d.ak,d.doi,d.type,d.lang,d.country,d.org,d.refs,d.ik,d.abstract,d.oa,d.full||[],d.cor||'',JSON.stringify(d.occ||{}),d.eid||'',d.sourceType||'',d.subjects||[],d.publisher||'',d.citeScore||'',d.sjr||'',d.snip||'',d.authorIds||[],d.volume||"",d.pageStart||""].map(x=>Array.isArray(x)?x.join('; '):x))
save('ATLAS-Biblio-Data-Bersih.csv','\uFEFF'+[fields,...a].map(r=>r.map(csvCell).join(',')).join('\r\n'),'text/csv')}
function importsView(){
let raw=sum(fileset.map(f=>f.raw)),lost=raw-duplicates-cleanSet.length,ys=cleanSet.map(d=>d.y).sort((a,b)=>a-b),disabled=data.length?'':'disabled',f=filters
let opts=(id,field,label,chosen)=>'<label>'+label+'<select multiple size="4" id="'+id+'">'+uniq(cleanSet.map(d=>d[field]||'Tidak diketahui')).sort().map(s=>'<option '+(chosen.includes(s)?'selected':'')+'>'+esc(s)+'</option>').join('')+'</select></label>'
let box=(label,id,val)=>'<label>'+label+'<input id="'+id+'" type="number" value="'+(val??'')+'"></label>'
$('section').innerHTML='<div class=row><h1>'+pages[page]+'</h1><p>'+esc(visits)+'</p></div><p>Scopus CSV · Web of Science (teks / tab) · PubMed MEDLINE · RIS</p>'+
'<div class="inGrid"><article><h2>Impor berkas</h2><div id=drop><strong>Seret berkas ke sini</strong><button class=primary onclick="document.getElementById(\'pick\').click()">'+icon(9)+'Pilih berkas</button><input hidden multiple type=file id=pick accept=".csv,.txt,.tsv,.ris,.nbib,.medline,.ciw" onchange="addFiles(Array.from(this.files))"><p>Scopus CSV dengan referensi atau WoS Full Record and Cited References. Maksimal 40 MB dan 30.000 rekaman per proyek.</p></div><div class=toolbar><button '+disabled+' onclick="removeFile(-1)">Kosongkan proyek</button><button '+disabled+' onclick="exportClean()">'+icon(7)+'Data bersih (CSV)</button>'+(!raw?'<button onclick="sample()">Muat contoh</button>':'')+'</div></article>'+
'<article><h2>Status proyek</h2><div class=metrics>'+['Dokumen aktif','Rekaman mentah','Duplikat disisihkan','Rentang aktif','Dokumen bersih','Baris tidak valid'].map((s,j)=>'<div>'+s+'<b>'+[fmt(data.length),fmt(raw),fmt(duplicates),data.length?years.filter(y=>y>=start&&y<=end)[0]+'–'+years.filter(y=>y>=start&&y<=end).at(-1):'—',fmt(cleanSet.length),fmt(lost)][j]+'</b></div>').join('')+'</div></article></div>'+
'<article class=wide><h2>Berkas dalam proyek</h2><table><tr><th>Berkas</th><th>Format</th><th>Rekaman</th><th>Dilewati</th><th></th></tr>'+fileset.map((f,i)=>'<tr><td>'+esc(f.name)+'</td><td><span class=badge>'+f.format+'</span></td><td>'+fmt(f.raw)+'</td><td>'+fmt(f.raw-f.records.length)+'</td><td><button onclick="removeFile('+i+')">Hapus</button></td></tr>').join('')+'</table><p>'+(fileset[0]?.demo?'Impor pertama menggantikan simulasi. ':'')+'Berkas selanjutnya digabung. DOI yang sama dihitung sekali. Tanpa DOI, ATLAS Biblio memakai EID. Jika keduanya kosong, ATLAS Biblio memakai judul dan tahun. Rekaman pertama dipertahankan. Perubahan daftar berkas mengatur ulang filter dan tesaurus. Ekspor CSV melindungi teks yang menyerupai formula dengan apostrof; simpan berkas asli untuk reproduksibilitas.</p></article>'+
'<article class=wide><h2>Saring data</h2><div class=filterGrid>'+box('Tahun dari','fromY',start)+box('Tahun sampai','toY',end)+box('Sitasi minimum','minC',f.min)+box('Tahun acuan','refY',referenceYear)+opts('types','type','Jenis dokumen',f.types)+opts('langs','lang','Bahasa',f.langs)+'</div><div class=toolbar><button '+disabled+' class=primary onclick="notice=\'\';filterProject(false,30)">Terapkan</button><button '+disabled+' onclick="notice=\'\';filterProject(true,30)">Atur ulang</button><button '+disabled+' onclick="go(4)">Produksi & Pertumbuhan →</button></div><p>Tanpa pilihan berarti semua. Gunakan Ctrl atau Cmd untuk memilih beberapa nilai. Tahun acuan adalah tahun pengambilan data. Periode tersedia '+(raw?ys[0]+'–'+ys.at(-1):'—')+'.</p><div role=status id=warn>'+esc(notice)+'</div></article>'+
'<article class=wide><h2>Kelengkapan metadata aktif</h2>'+table(['Kolom','Terisi','Cakupan'],Object.entries({title:'Judul',a:'Penulis',s:'Sumber',c:'Sitasi',k:'Kata kunci',org:'Institusi',country:'Negara',refs:'Referensi',doi:'DOI'}).map(([key,label])=>{let n=data.filter(d=>key==='c'?d.c!=null:d[key]?.length).length;return [label,n,data.length?pct(n/data.length):'—']}))+'<p>Data diproses di peramban dan hilang saat halaman dimuat ulang. Unduh data bersih untuk menyimpan dokumen aktif.</p></article>'
const cards=[...document.querySelectorAll('section article')]
if(page!==9){
 $('section>.row+p').remove()
 cards[0].hidden=true
 cards[1].parentNode.style.gridTemplateColumns='1fr'
 cards[2].hidden=cards[3].hidden=page===31
 cards[4].hidden=page===30
 cards[1].insertAdjacentHTML('beforeend','<div class=toolbar><button onclick="go(9)">Impor Data</button>'+(page===30?'<button '+disabled+' onclick="exportClean()">Simpan data bersih (CSV)</button><button '+disabled+' onclick="removeFile(-1)">Kosongkan proyek</button>':'<button onclick="go(30)">Manajemen Data</button>')+'</div>')
 if(page===31&&!data.length)cards[4].hidden=true
}else{
 cards[2].hidden=cards[3].hidden=cards[4].hidden=true
 cards[0].append($('#warn'))
 cards[1].insertAdjacentHTML('beforeend','<div class=toolbar><button onclick="go(30)">Manajemen Data</button><button onclick="go(31)">Periksa kualitas</button></div>')
}
let dz=$('#drop')
dz.ondragover=e=>{e.preventDefault();dz.classList.add('over')};dz.ondragleave=()=>dz.classList.remove('over');dz.ondrop=e=>{e.preventDefault();dz.classList.remove('over');addFiles([...e.dataTransfer.files])}
if(notice)$('#warn').scrollIntoView({block:'center'})
}
