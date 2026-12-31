/* ATLAS Review 0.2.0 local workflow engine — no network or storage. */
(() => {
 'use strict';
 const MAX=5000, MAX_TEXT=50000, MAX_LOG=50000;
 const opts={ident:['keep','duplicate','other'],ta:['pending','advance','exclude'],ft:['pending','retrieved','include','exclude','notRetrieved'],quality:['pending','low','some','high','na']};
 const methods={PCC:['Populasi','Konsep','Konteks'],PICO:['Populasi','Intervensi','Pembanding','Luaran'],PICOS:['Populasi','Intervensi','Pembanding','Luaran','Desain studi'],PICOC:['Populasi','Intervensi','Pembanding','Luaran','Konteks'],SPIDER:['Sampel','Fenomena','Desain','Evaluasi','Tipe riset']};
 const reviewTypes=['systematic','scoping','qualitative','integrative'];
 const synthesis=['TCCM','ADO','Tematik','Naratif'];
 const reporting=['PRISMA 2020','PRISMA-ScR','Pedoman lain'];
 const manuscriptKeys=['title','authors','abstract','keywords','intro','methods','results','discussion','gaps','conclusion','limitations','references'];
 const fields=['theory','context','characteristics','method','antecedents','decisions','outcomes','theme','finding','limitations','location'];
 const now=()=>new Date().toISOString();
 const norm=s=>String(s||'').normalize('NFKC').trim().toLowerCase().replace(/\s+/g,' ');
 const doi=s=>norm(s).replace(/^(https?:\/\/(dx\.)?doi\.org\/|doi:\s*)/,'');
 const titleKey=s=>norm(s).replace(/[^\p{L}\p{N}]+/gu,' ').trim();
 function fresh(){
   return {schema:1,version:'0.2.0',demo:false,project:{title:'',reviewer:'',type:'systematic',question:'PICO',synthesis:'TCCM',reporting:'PRISMA 2020',rationale:'',elements:{},objective:'',inclusion:'',exclusion:'',date:'',registration:'',searchPlan:'',selectionPlan:'',qualityPlan:'',synthesisPlan:'',protocolNotes:''},queries:[],imports:[],records:[],log:[],report:{conclusion:'',limitations:'',notes:''},manuscript:Object.fromEntries(manuscriptKeys.map(k=>[k,'']))};
 }
 function str(s,max=MAX_TEXT){if(typeof s!=='string'||s.length>max)throw Error('Teks proyek tidak valid atau terlalu panjang.');return s}
 function enumv(x,a){if(!a.includes(x))throw Error('Pilihan proyek tidak valid.');return x}
 function integer(x,min,max){if(!Number.isSafeInteger(x)||x<min||x>max)throw Error('Angka proyek tidak valid.');return x}
 function rec(raw,id,source,batch){return {id,batch,source:str(source,200),title:str(raw.title||'',3000),authors:str(raw.authors||'',10000),year:str(raw.year||'',20),doi:str(raw.doi||'',500),journal:str(raw.journal||'',1000),abstract:str(raw.abstract||''),keywords:str(raw.keywords||'',10000),ident:'keep',identReason:'',duplicateOf:'',ta:'pending',taReason:'',ft:'pending',ftReason:'',studyId:'',quality:'pending',qualityTool:'',qualityNote:'',extract:Object.fromEntries(fields.map(f=>[f,'']))};}
 function csvParse(text){
   text=text.replace(/^\uFEFF/,'').replace(/\r\n?/g,'\n');
   let line=text.split('\n',1)[0],q=false,counts={',':0,';':0,'\t':0};
   for(let i=0;i<line.length;i++){if(line[i]==='"'){if(q&&line[i+1]==='"')i++;else q=!q}else if(!q&&Object.hasOwn(counts,line[i]))counts[line[i]]++;}
   const sep=[',','\t',';'].sort((a,b)=>counts[b]-counts[a])[0];
   let rows=[],row=[],cell='',quoted=false,closed=false;
   const push=()=>{row.push(cell.trim());cell='';closed=false};
   const end=()=>{push();if(row.some(Boolean))rows.push(row);row=[]};
   for(let i=0;i<text.length;i++){const ch=text[i];if(quoted){if(ch==='"'){if(text[i+1]==='"'){cell+='"';i++}else{quoted=false;closed=true}}else cell+=ch;continue}
     if(ch===sep){push();continue}if(ch==='\n'){end();continue}if(closed){if(ch.trim())throw Error('CSV: karakter setelah kutip penutup.');continue}if(ch==='"'){if(cell.trim())throw Error('CSV: kutip tidak valid.');cell='';quoted=true}else cell+=ch;
     if(cell.length>MAX_TEXT)throw Error('Kolom terlalu panjang.');
   }
   if(quoted)throw Error('CSV: tanda kutip belum ditutup.');if(row.length||cell||closed)end();
   if(rows.length<2)throw Error('Berkas tidak memuat rekaman.');
   const hdr=rows.shift().map(norm);if(new Set(hdr).size!==hdr.length||hdr.some(x=>!x))throw Error('Header kosong atau ganda.');
   const aliases={title:['title','article title','ti','judul'],authors:['authors','author','au','penulis'],year:['year','publication year','py','tahun'],doi:['doi','di'],journal:['source title','source','journal','so','jurnal'],abstract:['abstract','ab','abstrak'],keywords:['author keywords','keywords','de','kata kunci']};
   const ix=Object.fromEntries(Object.entries(aliases).map(([k,a])=>[k,hdr.findIndex(h=>a.includes(h))]));
   if(ix.title<0)throw Error('Kolom Title / Judul wajib ada.');
   return rows.map((r,i)=>{if(r.length!==hdr.length)throw Error('Jumlah kolom tidak cocok pada baris '+(i+2));const o=Object.fromEntries(Object.entries(ix).map(([k,j])=>[k,j<0?'':r[j]]));if(!o.title)throw Error('Judul kosong pada baris '+(i+2));return o;});
 }
 function risParse(text){
   let rows=[],o=null,last='';
   const map={TI:'title',T1:'title',AU:'authors',A1:'authors',PY:'year',Y1:'year',DO:'doi',JO:'journal',JF:'journal',T2:'journal',AB:'abstract',N2:'abstract',KW:'keywords'};
   for(const line of text.replace(/^\uFEFF/,'').replace(/\r\n?/g,'\n').split('\n')){
     const m=line.match(/^([A-Z0-9]{2})\s*-\s?(.*)$/);
     if(!m){if(o&&last&&line.trim())o[last]+=' '+line.trim();continue}
     if(m[1]==='TY'){if(o)throw Error('RIS tidak lengkap: ER belum ditemukan.');o={};last='';continue}
     if(m[1]==='ER'){if(!o||!o.title)throw Error('RIS: rekaman tanpa judul atau TY.');rows.push(o);o=null;last='';continue}
     if(!o)continue;last=map[m[1]]||'';if(last){if(['authors','keywords'].includes(last))o[last]=(o[last]?o[last]+'; ':'')+m[2].trim();else if(!o[last])o[last]=m[2].trim();}
   }
   if(o)throw Error('RIS: rekaman terakhir belum ditutup dengan ER.');if(!rows.length)throw Error('Tidak ada rekaman RIS.');
   for(const r of rows)if(r.year)r.year=r.year.match(/\b\d{4}\b/)?.[0]||r.year;
   return rows;
 }
 function parse(text,format){if(typeof text!=='string'||!text.trim()||text.includes('\0')||text.length>20*1024*1024)throw Error('Berkas kosong/tidak valid atau terlalu besar (20 MB).');const rows=format==='ris'?risParse(text):csvParse(text);if(rows.length>MAX)throw Error('Maksimal 5.000 rekaman per proyek.');return rows;}
 function audit(s,action,id,detail){if(s.log.length>=MAX_LOG)throw Error('Batas log tercapai. Ekspor proyek sebelum melanjutkan.');s.log.push({time:now(),reviewer:s.project.reviewer||'Belum ditetapkan',action,id,detail});}
 function importRows(s,rows,source,name){
   if(s.records.length+rows.length>MAX||!rows.length)throw Error('Batas proyek 5.000 rekaman.');
   if(!source.trim())throw Error('Nama sumber wajib diisi.');
   const batch='B'+(s.imports.length+1),newRows=rows.map((x,i)=>rec(x,'R'+(s.records.length+i+1),source,batch));
   if(newRows.some(r=>!r.title.trim()))throw Error('Judul wajib tersedia.');
   audit(s,'import',batch,source+' · '+name+' · '+rows.length+' rekaman');s.imports.push({id:batch,source:str(source,200),name:str(name,1000),count:rows.length,time:now()});s.records.push(...newRows);
   return newRows.length;
 }
 function candidates(s){
   const out=[],ds=new Map(),ts=new Map();
   for(const r of s.records){const d=doi(r.doi),t=titleKey(r.title),y=r.year.trim();
     if(d&&ds.has(d))out.push({id:r.id,other:ds.get(d),basis:'DOI sama'});
     else if(t&&y&&ts.has(t+'|'+y))out.push({id:r.id,other:ts.get(t+'|'+y),basis:'Judul dan tahun sama (tinjau)'});
     if(d&&!ds.has(d))ds.set(d,r.id);if(t&&y&&!ts.has(t+'|'+y))ts.set(t+'|'+y,r.id);
   }return out;
 }
 function validRec(s,r){
   enumv(r.ident,opts.ident);enumv(r.ta,opts.ta);enumv(r.ft,opts.ft);enumv(r.quality,opts.quality);
   if(r.ident!=='keep'&&(!r.identReason.trim()||r.ta!=='pending'||r.ft!=='pending'))throw Error('Penghapusan sebelum skrining tidak konsisten.');
   if(r.ident==='duplicate'&&(!r.duplicateOf||r.duplicateOf===r.id||!s.records.some(x=>x.id===r.duplicateOf&&x.ident==='keep')))throw Error('Duplikat memerlukan rekaman utama yang dipertahankan.');
   if(r.ident!=='duplicate'&&r.duplicateOf)throw Error('Tautan duplikat tidak konsisten.');
   if(r.ta==='exclude'&&!r.taReason.trim())throw Error('Alasan eksklusi skrining wajib.');
   if(r.ta!=='advance'&&r.ft!=='pending')throw Error('Penilaian teks lengkap memerlukan lolos skrining.');
   if(['exclude','notRetrieved'].includes(r.ft)&&!r.ftReason.trim())throw Error('Alasan eksklusi/tidak diperoleh wajib.');
   if(r.ft!=='include'&&(r.quality!=='pending'||r.qualityTool||r.qualityNote||r.studyId||Object.values(r.extract).some(Boolean)))throw Error('Ekstraksi dan mutu hanya untuk laporan yang disertakan.');
   if(r.quality!=='pending'&&(!r.qualityTool.trim()||!r.qualityNote.trim()))throw Error('Penilaian mutu memerlukan alat dan justifikasi.');
 }
 function decide(s,id,stage,value,reason='',duplicateOf=''){
   const r=s.records.find(x=>x.id===id);if(!r)throw Error('Rekaman tidak ditemukan.');
   const old=JSON.stringify(r),next=JSON.parse(old);
   if(stage==='ident'){enumv(value,opts.ident);next.ident=value;next.identReason=value==='keep'?'':str(reason);next.duplicateOf=value==='duplicate'?duplicateOf:'';if(value!=='keep'){next.ta='pending';next.taReason='';next.ft='pending';next.ftReason='';}}
   else if(stage==='ta'){if(r.ident!=='keep')throw Error('Rekaman dikeluarkan sebelum skrining.');enumv(value,opts.ta);next.ta=value;next.taReason=value==='exclude'?str(reason):'';if(value!=='advance'){next.ft='pending';next.ftReason='';}}
   else if(stage==='ft'){if(r.ident!=='keep'||r.ta!=='advance')throw Error('Rekaman belum lolos skrining.');enumv(value,opts.ft);next.ft=value;next.ftReason=['exclude','notRetrieved'].includes(value)?str(reason):'';}
   else throw Error('Tahap tidak dikenal.');
   if(next.ft!=='include'){next.studyId='';next.quality='pending';next.qualityTool='';next.qualityNote='';next.extract=Object.fromEntries(fields.map(f=>[f,'']));}
   if(next.ident!=='keep'&&s.records.some(x=>x.id!==id&&x.duplicateOf===id))throw Error('Rekaman ini masih menjadi rujukan duplikat. Ubah rujukan terlebih dahulu.');
   validRec(s,next);
   audit(s,'decision',id,stage+': '+r[stage]+' → '+value+(reason?' · '+reason:'')+(duplicateOf?' · '+duplicateOf:''));
   Object.assign(r,next);
 }
 function quality(s,id,judgment,tool,note){
   const r=s.records.find(x=>x.id===id);if(!r||r.ft!=='include')throw Error('Laporan belum disertakan.');
   enumv(judgment,opts.quality);str(tool);str(note);
   if(judgment!=='pending'&&(!tool.trim()||!note.trim()))throw Error('Alat penilaian dan bukti/justifikasi wajib.');
   audit(s,'quality',id,r.quality+' → '+judgment+' · '+tool);r.quality=judgment;r.qualityTool=tool;r.qualityNote=note;
 }
 function extract(s,id,studyId,values){
   const r=s.records.find(x=>x.id===id);if(!r||r.ft!=='include')throw Error('Laporan belum disertakan.');str(studyId,200);
   const x=Object.fromEntries(fields.map(f=>[f,str(values[f]||'')]));
   audit(s,'extraction',id,'Ekstraksi diperbarui');r.studyId=studyId.trim();r.extract=x;
 }
 function flow(s){
   const r=s.records, c=f=>r.filter(f).length,kept=r.filter(x=>x.ident==='keep'),adv=kept.filter(x=>x.ta==='advance'),inc=adv.filter(x=>x.ft==='include');
   const includedIds=inc.filter(x=>x.studyId.trim()).map(x=>norm(x.studyId));const missing=inc.length-includedIds.length;
   return {identified:r.length,duplicates:c(x=>x.ident==='duplicate'),other:c(x=>x.ident==='other'),eligible:kept.length,screened:kept.filter(x=>x.ta!=='pending').length,screenPending:kept.filter(x=>x.ta==='pending').length,screenExcluded:kept.filter(x=>x.ta==='exclude').length,sought:adv.length,retrievalPending:adv.filter(x=>x.ft==='pending').length,assessmentPending:adv.filter(x=>x.ft==='retrieved').length,notRetrieved:adv.filter(x=>x.ft==='notRetrieved').length,assessed:adv.filter(x=>['include','exclude'].includes(x.ft)).length,fullExcluded:adv.filter(x=>x.ft==='exclude').length,included:inc.length,studyMissing:missing,studies:missing?null:new Set(includedIds).size,complete:kept.every(x=>x.ta!=='pending'&&(x.ta!=='advance'||['include','exclude','notRetrieved'].includes(x.ft)))};
 }
 function validate(input){
   if(!input||input.schema!==1||!['0.1.0','0.2.0'].includes(input.version)||typeof input.demo!=='boolean'||typeof input.project!=='object'||!Array.isArray(input.queries)||!Array.isArray(input.imports)||!Array.isArray(input.records)||!Array.isArray(input.log)||!input.report)throw Error('Format proyek tidak dikenali.');
   if(input.records.length>MAX||input.log.length>MAX_LOG||input.queries.length>MAX||input.imports.length>MAX)throw Error('Proyek melampaui batas.');
   // Reconstruct whitelisted properties to reject/inertly discard unexpected values.
   const s=fresh();s.demo=input.demo;
   for(const k of Object.keys(s.project)){if(k==='elements')continue;s.project[k]=str(input.project[k]);}
   enumv(s.project.type,reviewTypes);enumv(s.project.question,Object.keys(methods));enumv(s.project.synthesis,synthesis);enumv(s.project.reporting,reporting);
   if(!input.project.elements||typeof input.project.elements!=='object')throw Error('Elemen kerangka tidak valid.');
   for(const k of methods[s.project.question])if(Object.hasOwn(input.project.elements,k))s.project.elements[k]=str(input.project.elements[k]);
   s.queries=input.queries.map(q=>({source:str(q.source,200),date:str(q.date,20),query:str(q.query),count:integer(q.count,0,1e9),notes:str(q.notes)}));
   s.imports=input.imports.map((b,i)=>{if(b.id!=='B'+(i+1))throw Error('ID batch tidak valid.');return {id:b.id,source:str(b.source,200),name:str(b.name,1000),count:integer(b.count,1,MAX),time:str(b.time,100)}});
   s.records=input.records.map((v,i)=>{if(v.id!=='R'+(i+1))throw Error('ID rekaman tidak valid.');const b=s.imports.find(x=>x.id===v.batch);if(!b||b.source!==v.source)throw Error('Asal rekaman tidak cocok.');const r=rec(v,v.id,v.source,v.batch);
      for(const k of ['ident','identReason','duplicateOf','ta','taReason','ft','ftReason','studyId','quality','qualityTool','qualityNote'])r[k]=str(v[k]);
      r.extract=Object.fromEntries(fields.map(f=>[f,str(v.extract?.[f])]));return r;});
   for(const b of s.imports)if(s.records.filter(r=>r.batch===b.id).length!==b.count)throw Error('Jumlah rekaman batch tidak konsisten.');
   for(const r of s.records)validRec(s,r);
   s.log=input.log.map(x=>({time:str(x.time,100),reviewer:str(x.reviewer,1000),action:str(x.action,100),id:str(x.id,200),detail:str(x.detail)}));
   for(const k of Object.keys(s.report))s.report[k]=str(input.report[k]);
   if(input.version==='0.2.0'){if(!input.manuscript||typeof input.manuscript!=='object')throw Error('Format naskah tidak valid.');for(const k of manuscriptKeys)s.manuscript[k]=str(input.manuscript[k]);}
   return s;
 }
 function csvCell(v){let s=String(v??'');if(typeof v!=='number'&&/^[\s\u0000-\u001f\u007f\u200b-\u200f\ufeff]*[=+@\-＝＋＠－]|^[\t\r\n]/u.test(s))s="'"+s;return '"'+s.replaceAll('"','""')+'"';}
 const csv=(h,r)=>'\uFEFF'+[h,...r].map(a=>a.map(csvCell).join(',')).join('\r\n');
 const api={fresh,parse,importRows,candidates,decide,quality,extract,flow,validate,csv,audit,methods,reviewTypes,synthesis,reporting,fields,manuscriptKeys,opts,MAX};
 if(typeof module!=='undefined'&&module.exports)module.exports=api;else window.ReviewCore=api;
})();
