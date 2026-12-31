// Explicit, reproducible keyword normalization; no remote services.
const thDefaults=()=>({dash:true,spelling:true,possessive:true,plural:true,acronym:true,lexical:false})
const thLibraryKey='atlas.biblio.thesaurus.library.v1'
const thSingular=new Map(Object.entries({products:'product',enterprises:'enterprise',companies:'company',customers:'customer',consumers:'consumer',studies:'study',methods:'method',models:'model',systems:'system',services:'service',markets:'market',tourists:'tourist',destinations:'destination',technologies:'technology',policies:'policy',strategies:'strategy',organizations:'organization',behaviors:'behavior',behaviours:'behaviour',schools:'school',teachers:'teacher',students:'student',networks:'network',communities:'community',smes:'sme'}))
function thNormalize(s,o){
 let x=thKey(s)
 if(o.possessive)x=x.replace(/([\p{L}\p{N}])['’]s(?=\s|$)/gu,'$1').replace(/s['’](?=\s|$)/g,'s')
 if(o.dash)x=x.replace(/[‐‑‒–—-]+/g,' ').replace(/\s+/g,' ').trim()
 if(o.spelling)x=x.replace(/\b(behavio|colo|favo|flavo|labo|neighbo)ur(s?)\b/g,'$1r$2').replace(/isation(s?)\b/g,'ization$1')
 if(o.plural)x=x.replace(/[a-z]+$/g,w=>thSingular.get(w)||w)
 return x
}
function thIdeasFor(freq,o){
 const groups=new Map,entries=[],acros=new Map,lex=new Map
 const byFreq=(a,b)=>b[1]-a[1]||a[0].localeCompare(b[0])
 const add=(a,b,kind,safe)=>{if(a!==b)entries.push({a,b,n:freq.get(a)||0,m:freq.get(b)||0,kind,safe})}
 for(const [s,n] of freq){
  if(!s||/[=\t\r\n]/.test(s))continue
  let k=thNormalize(s,o)
  if(!groups.has(k))groups.set(k,[])
  groups.get(k).push([s,n])
  // Only explicit parenthesized initialisms, with matching initials.
  const m=s.match(/^(.+?)\s*\(([a-z][a-z0-9]{1,9})\)$/i)
  if(m){const words=m[1].match(/[a-z0-9]+/gi)||[],initials=words.map(w=>w[0]).join('').toLowerCase(),short=m[2].toLowerCase(),long=thKey(m[1])
   if(words.length>=2&&initials===short){if(!acros.has(short))acros.set(short,new Map);const a=acros.get(short);if(!a.has(long))a.set(long,[]);a.get(long).push(s)}
  }
  if(o.lexical){const words=k.split(' ');if(words.length>=2&&words.length<=5){const key=[...words].sort().join(' ');if(!lex.has(key))lex.set(key,[]);lex.get(key).push([s,n])}}
 }
 for(const g of groups.values()){g.sort(byFreq);if(g.some(([s])=>s==='green product'))g.sort((a,b)=>Number(b[0]==='green product')-Number(a[0]==='green product'));for(const [s] of g.slice(1))add(s,g[0][0],'Normalisasi bentuk',true)}
 let conflicts=[]
 if(o.acronym)for(const [short,families] of acros){
  if(families.size>1){conflicts.push(short+' → '+[...families.keys()].join(' / '));continue}
  const [long,labels]=[...families][0];const target=freq.has(long)?long:labels[0]
  for(const s of labels)add(s,target,'Singkatan eksplisit',false)
  if(freq.has(short))add(short,target,'Singkatan — tinjau konteks',false)
 }
 if(o.lexical)for(const g of lex.values()){g.sort(byFreq);for(const [s] of g.slice(1))if(thNormalize(s,o)!==thNormalize(g[0][0],o))add(s,g[0][0],'Urutan token — bukan bukti sinonim',false)}
 // Never offer two competing destinations for the same source in a batch.
 const seen=new Map
 for(const r of entries.sort((a,b)=>Number(b.safe)-Number(a.safe)||b.n+b.m-a.n-a.m)){if(!seen.has(r.a))seen.set(r.a,r)}
 return {ideas:[...seen.values()],conflicts}
}
function thTSV(rows){return 'Label\tReplace By\n'+rows.map(r=>[r.a,r.b].map(s=>s.includes('"')?'"'+s.replaceAll('"','""')+'"':s).join('\t')).join('\n')}
function thMetrics(rows){
 const dict=thCompile(rows),indices=new Set(all),a=new Set,b=new Set
 let before=0,after=0,affected=0,removed=0
 for(let i=0;i<original.length;i++){
  if(!indices.has(cleanSet[i]))continue
  const d=original[i];if(d.y<start||d.y>end)continue
  let terms=new Set(d.k.map(thKey)),mapped=new Set
  for(let k of terms){a.add(k);const v=thKey(dict.get(k)??k);if(v){b.add(v);mapped.add(v)}else removed++}
  before+=terms.size;after+=mapped.size
  if(terms.size!==mapped.size||[...terms].some(k=>!mapped.has(k)))affected++
 }
 return {before:a.size,after:b.size,occBefore:before,occAfter:after,affected,removed}
}
function thAuditSnapshot(){
 if(thes?.source!==original)return {mode:'manual',history:[],metrics:thMetrics(ruleText?thRows(ruleText):[])}
 return {mode:thes.appliedMode||'manual',history:thes.history||[],metrics:thMetrics(ruleText?thRows(ruleText):[]),options:thes.appliedOptions||null}
}
function thLibrary(){
 let a=JSON.parse(localStorage.getItem(thLibraryKey)||'[]')
 if(!Array.isArray(a))throw Error('Pustaka lokal tidak valid.')
 return a.filter(x=>x&&typeof x.name==='string'&&typeof x.text==='string')
}
function thAdvanced(t,msg){
 const draw=()=>{
  const el=$('#thLibrary');try{el.replaceChildren(new Option('Pilih kamus lokal',''));for(let [i,d] of thLibrary().entries())el.add(new Option(d.name,String(i)))}catch(e){msg(e.message)}
 }
 $('#thMode').value=t.mode
 for(let c of document.querySelectorAll('[data-thopt]')){c.checked=!!t.options[c.dataset.thopt];c.onchange=()=>{t.options[c.dataset.thopt]=c.checked;thScope(t,t.unit);thRender()}}
 $('#thMode').onchange=e=>{t.mode=e.target.value;thRender()}
 $('#thAuto').onclick=()=>{try{
  if(t.mode==='manual')throw Error('Pilih mode semi-automatic atau automatic.')
  let used=new Set(t.rows.flatMap(r=>[thKey(r.a),thKey(r.b)])),selected=t.ideas.filter(r=>r.safe&&!used.has(r.a)&&!used.has(r.b)&&!t.skip.has(r.a))
  if(!selected.length)throw Error('Tidak ada variasi otomatis yang belum ditangani.')
  let next=[...t.rows,...selected.map(({a,b})=>({a,b}))];thCompile(next)
  if(t.mode==='automatic'&&!confirm('Terapkan '+selected.length+' usulan bentuk sekaligus pada kata kunci kedua medan? Draf lain yang sudah ada juga akan diterapkan.'))return
  t.rows=next;thRender()
  if(t.mode==='automatic')thApply(false,'automatic')
  else msg(selected.length+' variasi ditambahkan ke draf. Periksa dan terapkan.')
 }catch(e){msg(e.message)}}
 $('#thPreview').onclick=()=>{try{const m=thMetrics(t.rows);$('#thStats').textContent='Istilah unik asli → draf: '+m.before+' → '+m.after+' · Kemunculan per dokumen: '+m.occBefore+' → '+m.occAfter+' · Dokumen berubah: '+m.affected+' · Kemunculan dikeluarkan: '+m.removed}catch(e){msg(e.message)}}
 $('#thText').value=thTSV(t.rows)
 $('#thTextLoad').onclick=()=>{$('#thText').value=thTSV(t.rows);msg('Editor teks dimuat dari draf tabel.')}
 $('#thTextApply').onclick=()=>{try{let rows=thRows($('#thText').value);thCompile(rows);t.rows=rows;thRender();msg('Draf tabel diperbarui dari editor teks. Terapkan untuk mengubah analisis.')}catch(e){msg(e.message)}}
 $('#thExclude').onclick=()=>{try{let terms=[...new Set($('#thStops').value.split(/[\r\n;]+/).map(thKey).filter(Boolean))];if(!terms.length)throw Error('Masukkan istilah yang akan dikeluarkan.');let m=new Map(t.rows.map(r=>[thKey(r.a),r]));for(let a of terms)m.set(a,{a,b:''});let next=[...m.values()];thCompile(next);t.rows=next;thRender();msg(terms.length+' pengecualian persis ditambahkan ke draf.')}catch(e){msg(e.message)}}
 $('#thLibrarySave').onclick=()=>{try{let name=$('#thLibraryName').value.trim();if(!name||name.length>100)throw Error('Isi nama kamus (maksimal 100 karakter).');thCompile(t.rows);let a=thLibrary();if(a.some(x=>x.name===name)&&!confirm('Ganti kamus lokal ini?'))return;a=a.filter(x=>x.name!==name);a.push({name,text:thTSV(t.rows)});if(a.length>30||JSON.stringify(a).length>2000000)throw Error('Batas pustaka 30 kamus dan 2 juta karakter.');localStorage.setItem(thLibraryKey,JSON.stringify(a));draw();msg('Kamus disimpan lokal.') }catch(e){msg(e.message)}}
 $('#thLibraryLoad').onclick=()=>{try{let d=$('#thLibrary').value;if(d==='')throw Error('Pilih kamus.');let r=thRows(thLibrary()[+d].text);thCompile(r);if(!confirm('Ganti draf saat ini dengan kamus pilihan?'))return;t.rows=r;thRender();msg('Kamus dimuat sebagai draf.')}catch(e){msg(e.message)}}
 $('#thLibraryDelete').onclick=()=>{try{let d=$('#thLibrary').value;if(d==='')throw Error('Pilih kamus.');if(!confirm('Hapus kamus lokal ini?'))return;let a=thLibrary();a.splice(+d,1);localStorage.setItem(thLibraryKey,JSON.stringify(a));draw();msg('Kamus dihapus.')}catch(e){msg(e.message)}}
 $('#thRevert').onclick=()=>{let last=t.undo.at(-1);if(!last)return;if(!confirm('Kembalikan aturan aktif sebelumnya?'))return;t.rows=last.text?thRows(last.text):[];thApply(false,'undo',last)}
 $('#thAudit').onclick=()=>save('ATLAS-Biblio-Thesaurus-Audit.json',JSON.stringify({version:'1.1.0 Beta',scope:{documents:data.length,years:[start,end],simulated:!filename},rules:ruleText, ...thAuditSnapshot()},null,2),'application/json')
 draw()
}

// Legacy comparison candidate heuristic retained for independent network validation.
function thGroup(s){
 return thKey(s).replace(/[‐‑–—-]+/g,' ').replace(/['‘’“”"]/g,'').replace(/\s+/g,' ').trim()
 .replace(/\b(behavio|colo|favo|flavo|labo|neighbo)ur/g,'$1r').replace(/isation(s?)\b/g,'ization$1').replace(/([a-z]{3,})ies$/,'$1y').replace(/([a-z]{3,}[^sui])s$/,'$1')
}
