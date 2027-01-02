/* Academic reports: actual computed results only. Settings/history are session-scoped. */
const semAcademicHistory=new WeakMap(),semAcademicDiagrams=new WeakMap();
function semAcadSettings(){
 const s=semArticleConfig();
 if(!s.academic)s.academic={lang:'id',items:Object.create(null),hyp:Object.create(null),primary:'',confirm:false,profile:Object.create(null),profileScope:'analysed',excluded:Object.create(null)};
 return s.academic;
}
function semAcadTr(id,en){return semAcadSettings().lang==='en'?en:id}
function semAcadSet(k,v){const a=semAcadSettings();a[k]=v;if(k==='primary'){a.confirm=false;const el=document.getElementById('sem-confirm');if(el)el.checked=false;}}
function semAcadItem(i,v){semAcadSettings().items[P.cols[i]]=v}
function semAcadHyp(i,k,v){
 const e=semAcadEffects()[i];if(!e)return;
 const s=semAcadSettings();s.hyp[e.key]={...s.hyp[e.key],[k]:v};s.confirm=false;const el=document.getElementById('sem-confirm');if(el)el.checked=false;
}
function semAcadHTMT2Source(){
 let body=R.htmt2.flatMap(v=>['strict','plus'].map(k=>[P.nodes[v.i].code+' ↔ '+P.nodes[v.j].code,k==='strict'?'HTMT2':'HTMT2+',v[k].estimate,v[k].lo,v[k].hi,v[k].valid]));
 return ['HTMT2 / HTMT2+',[['Pasangan konstruk','Ukuran','Estimasi','CI bawah','CI atas','B valid'],...body],'CI persentil '+P.opt.ci+'%; minimal 95% replikasi valid. HTMT2 memerlukan korelasi positif; HTMT2+ memakai korelasi absolut. Nol dalam penyebut: tidak terdefinisi. Konstruk reflektif multi-item saja. Roemer et al. (2021), DOI 10.1108/IMDS-02-2021-0082; PMC10090253. Beta: belum divalidasi lintas perangkat lunak.']
}
function semAcadProfileSet(i,k,v){
 const s=semAcadSettings(),key=P.cols[i];s.profile[key]={...s.profile[key],[k]:v}
}
function semAcadProfile(){
 const s=semAcadSettings(),tr=semAcadTr,clean=normalize(P),n=P.rows.length;
 // Analysed index list is recorded by the original engine. Never use imputed demographics.
 const good=R.audit?.kept,validScope=Array.isArray(good)&&good.length===R.n&&good.every(i=>Number.isInteger(i)&&i>=0&&i<n)&&new Set(good).size===R.n;
 if(s.profileScope==='analysed'&&!validScope)return {rows:[],errors:[tr('Indeks sampel analisis belum tersedia. Hitung ulang atau gunakan seluruh data impor.','Analysed sample indices unavailable. Recalculate or use all imported rows.')],n:0};
 const subset=s.profileScope==='analysed'?good:range(n),out=[],errors=[];
 for(const [i,key] of P.cols.entries()){
  const cfg=s.profile[key];if(!cfg?.selected)continue;
  let label=cfg.label?.trim()||key,values=subset.map(j=>clean.rows[j][i]),raw=cfg.cuts?.trim()||'',cuts=raw?raw.split(';').map(v=>v.trim()):[];
  if(cuts.some(v=>!v||!Number.isFinite(Number(v)))||cuts.some((v,k)=>k>0&&+v<=+cuts[k-1])){errors.push(label+': '+tr('batas kelompok harus numerik dan meningkat (dipisah titik koma).','cut points must be numeric and increasing (semicolon separated).'));continue}
  cuts=cuts.map(Number);
  if(cuts.length&&values.some(v=>v!=null&&!Number.isFinite(v))){errors.push(label+': '+tr('kelompok numerik memerlukan nilai numerik.','numeric grouping requires numeric values.'));continue}
  const mapping=new Map((cfg.labels||'').split(/\r?\n/).filter(v=>v.includes('=')).map(v=>{const at=v.indexOf('=');return [v.slice(0,at).trim(),v.slice(at+1).trim()]}));
  const counts=new Map(),miss=values.filter(v=>v==null).length;
  for(const v of values){if(v==null)continue;let k=String(v);
   if(cuts.length){let j=cuts.findIndex(x=>v<x);if(j<0)j=cuts.length;k=j===0?'< '+cuts[0]:j===cuts.length?'≥ '+cuts.at(-1):'['+cuts[j-1]+', '+cuts[j]+')'}
   counts.set(k,(counts.get(k)||0)+1);
  }
  if(counts.size>50){errors.push(label+': '+tr('lebih dari 50 kategori; gunakan pengelompokan atau jangan sertakan.','over 50 categories; group values or exclude.'));continue}
  let entries=[...counts];if(cuts.length){const keys=['< '+cuts[0],...cuts.slice(1).map((v,k)=>'['+cuts[k]+', '+v+')'),'≥ '+cuts.at(-1)];entries=keys.map(k=>[k,counts.get(k)||0])}else entries.sort((a,b)=>a[0].localeCompare(b[0],undefined,{numeric:true}));
  for(const [k,count] of entries)out.push([label,mapping.get(k)||k,count,subset.length?100*count/subset.length:null,subset.length>miss?100*count/(subset.length-miss):null]);
  out.push([label,tr('Data hilang','Missing'),miss,subset.length?100*miss/subset.length:null,null]);
  out.push([label,tr('Total','Total'),subset.length,subset.length?100:null,subset.length>miss?100:null]);
 }
 return {rows:out,errors,n:subset.length};
}
function semAcadSelect(key,show){semAcadSettings().excluded[key]=!show}
function semAcadSelectionKey(b){return b.type+'|'+b.title.replace(/^(?:Tabel|Table|Gambar|Figure) \d+[a-z]?\. /,'')}
function semAcadRenumber(blocks){
 let t=0,f=0,last='',prev=0;
 return blocks.map(b=>{if(!['table','fig'].includes(b.type))return b;if(b.type==='fig')return {...b,title:semAcadTr('Gambar ','Figure ')+(++f)+'. '+b.title.replace(/^(?:Gambar|Figure) \d+\. /,'')};
 let m=b.title.match(/^(?:Tabel|Table) (\d+)([a-z]?)\. (.*)$/);if(!m)return b;
 if(last!==m[1]){prev=++t;last=m[1]}return {...b,title:semAcadTr('Tabel ','Table ')+prev+m[2]+'. '+m[3]}})
}
function semAcadEffects(){
 if(!R)return [];
 const out=R.effects.map(([t,path],i)=>({type:t,path,label:codes(path),key:JSON.stringify([t,path.map(k=>P.nodes[k].code)]),stat:R.stats[i],dir:R.direction?.[i],boot:R.academicBootstrap?.[i],edge:t==='Langsung'?P.edges.findIndex(e=>e[0]===path[0]&&e[1]===path[1]):-1})).filter(e=>['Langsung','Tidak langsung','Total tidak langsung'].includes(e.type)&&!(e.type==='Langsung'&&e.edge>=0&&hierarchyEdge(P,...P.edges[e.edge]))&&!(e.type==='Tidak langsung'&&e.path.slice(1).some((b,i)=>hierarchyEdge(P,e.path[i],b)))&&!(e.type==='Total tidak langsung'&&R.effects.some(([t,p])=>t==='Tidak langsung'&&p[0]===e.path[0]&&p.at(-1)===e.path.at(-1)&&p.slice(1).some((b,i)=>hierarchyEdge(P,p[i],b)))));
 if(R.interaction?.multi){
  for(const t of R.interaction.links){const label=P.nodes[t.x].code+' × '+P.nodes[t.m].code+' → '+P.nodes[t.y].code,k=R.effects.length+t.idx;
   out.push({type:'Moderasi',label,key:JSON.stringify(['Moderasi',label]),stat:R.interaction.stats[t.idx],dir:R.direction?.[k],boot:R.academicBootstrap?.[k],edge:-1});}
 }else if(R.interaction){
  const tab=modTables().find(x=>x[0]==='Moderasi');
  tab?.[1].slice(1).forEach((r,i)=>{if(!String(r[0]).includes(' × '))return;
   const k=R.effects.length+i;
   out.push({type:'Moderasi',label:r[0]+' → '+P.nodes[P.mod.y].code,key:JSON.stringify(['Moderasi',r[0],P.nodes[P.mod.y].code]),stat:R.interaction.stats[i],dir:R.direction?.[k],boot:R.academicBootstrap?.[k],edge:-1});
  });
 }
 return out;
}
function semAcadMoment(x){
 const n=x.length;if(n<2)return {skew:null,kurt:null};
 const m=mean(x),m2=mean(x.map(v=>(v-m)**2));if(!(m2>0))return {skew:null,kurt:null};
 const g1=mean(x.map(v=>((v-m)/Math.sqrt(m2))**3)),g2=mean(x.map(v=>((v-m)/Math.sqrt(m2))**4))-3;
 return {skew:n>=3?Math.sqrt(n*(n-1))/(n-2)*g1:null,kurt:n>=4?(n-1)/((n-2)*(n-3))*((n+1)*g2+6):null};
}
function semAcadDecision(e,h,confirmed,alpha,primary=''){
 const mode=h?.direction||'',tail=h?.tail||'both';
 const z=scientificEvidence(e.stat,alpha,mode,tail,e.dir,e.boot);
 const support=primary==='ci'?z.ciSupport:primary==='normal'?z.pSupport:null;
 const status=!confirmed||!h?.id?.trim()||!mode||!['ci','normal'].includes(primary)?'unassigned':support===null?'missing':support?'supported':'unsupported';
 return {...z,status,tail,mode,primary};
}
function semAcademicRemember(){
 if(!R)return;
 let pic=semArticlePictures.get(R)?.graph;if(!pic)return;
 // Capture measurement detail from the actual result without changing user view or estimates.
 const oldDetail=detail,oldShowP=showP,oldPage=page;
 const snap=()=>{const svg=$('#graph').cloneNode(true),view=svg.getAttribute('viewBox').split(/\s+/).map(Number);svg.removeAttribute('style');svg.setAttribute('xmlns','http://www.w3.org/2000/svg');svg.setAttribute('width',view[2]);svg.setAttribute('height',view[3]);svg.querySelectorAll('*').forEach(e=>[...e.attributes].filter(a=>/^on/i.test(a.name)).forEach(a=>e.removeAttribute(a.name)));return {svg:new XMLSerializer().serializeToString(svg),width:view[2],height:view[3]}}
 try{detail=true;showP=false;draw();pic=snap();detail=false;draw();const final=snap();page=3;draw();const conceptual=snap();semAcademicDiagrams.set(R,{conceptual,final});}catch(e){console.warn('Academic diagram detail:',e.message)}finally{page=oldPage;detail=oldDetail;showP=oldShowP;try{draw()}catch(e){console.warn('Restore diagram:',e.message)}}
 let h=semAcademicHistory.get(P)||[];
 const signature=JSON.stringify([P.nodes.map(n=>[n.code,n.mode||'A',n.items.map(i=>P.cols[i])]),P.edges,P.mod||null]);
 const last=h.at(-1);
 // First estimated model and latest distinct specification; do not fabricate a modified model.
 if(!last||last.signature!==signature){
  h.push({signature,pic,n:R.n,count:P.nodes.length,edges:P.edges.length,at:new Date().toISOString()});
  if(h.length>20)h.splice(1,1);
  semAcademicHistory.set(P,h);
  // Model changed; review hypotheses after any specification change.
  semAcadSettings().confirm=false;
 }
}
function semAcademicRoute(id){
 if(!R)return semArticleRoute(16);
 if(id===18||id===31){go(id===18?17:30);return semAcademicExport(id===31)}
 go(id);
}
function semAcademicPage(id){
 if(!R)return semArticlePage(id);
 const s=semAcadSettings(),a=semArticleConfig(),tr=semAcadTr;
 const menu='<div class="sem-report-actions">'+[[16,'Pengaturan'],[32,'Profil responden'],[28,'Konstruk & indikator'],[29,'Hipotesis'],[33,'Pemilihan luaran'],[30,'Pratinjau artikel'],[17,'Pratinjau laporan']].map(([k,t])=>btn(t,'go('+k+')',id===k?'active':'')).join('')+btn('Ekspor Artikel Word','semAcademicExport(true)','primary')+btn('Ekspor Laporan Word','semAcademicExport(false)')+btn('Kembali ke hasil','go(5)')+'</div>';
 const title='<div class="spread wrap"><h1>Artikel & Laporan PLS-SEM</h1><span class="tag">'+esc(ATLAS.version)+'</span></div>';
 if(id===16){
  // Reuse established author settings; no editing to the analysis model.
  return semArticlePage(16).replace(/<div class="sem-report-actions">[\s\S]*?<\/div>/,menu).replace('<h2>Format luaran</h2>','<h2>Format luaran</h2><label>Bahasa dokumen<select onchange="semAcadSet(\'lang\',this.value)"><option value=id '+(s.lang==='id'?'selected':'')+'>Indonesia</option><option value=en '+(s.lang==='en'?'selected':'')+'>English</option></select></label><small>Artikel Inggris memakai judul dan narasi utama Inggris; sebagian label hasil teknis dan lampiran mempertahankan bahasa asli ATLAS. Teks yang Anda isi tidak diterjemahkan otomatis.</small>').replace("go(17)","go(17)");
 }
 if(id===32){
  const p=semAcadProfile(),used=new Set(P.nodes.flatMap(n=>n.items)),options=P.cols.map((key,i)=>{
   const cfg=s.profile[key]||{};
   return '<div class="sem-hyp"><b><label><input type=checkbox '+(cfg.selected?'checked':'')+' onchange="semAcadProfileSet('+i+',\'selected\',this.checked);go(32)"> '+esc(key)+(used.has(i)?' (indikator model)':'')+'</label></b>'+(cfg.selected?
    '<label>Judul variabel<input maxlength=80 value="'+semArtXML(cfg.label||'')+'" oninput="semAcadProfileSet('+i+',\'label\',this.value)"></label><label>Batas kelompok numerik (opsional; contoh 20;30;40)<input value="'+semArtXML(cfg.cuts||'')+'" oninput="semAcadProfileSet('+i+',\'cuts\',this.value)"></label><label>Label kategori (opsional; satu per baris: 1=Laki-laki)<textarea oninput="semAcadProfileSet('+i+',\'labels\',this.value)">'+esc(cfg.labels||'')+'</textarea></label>':'')+'</div>';
  }).join('');
  return title+menu+'<section class="card pad sem-report-form"><h2>Profil responden</h2><p>Pilih kolom demografi, bukan identitas pribadi. Kategori dihitung dari nilai asli yang dinormalisasi untuk kode hilang, tanpa imputasi. Persen dihitung terhadap seluruh sampel pilihan; persen valid mengabaikan data hilang. Kelompok numerik menggunakan batas kiri inklusif dan batas kanan eksklusif. Maksimum 50 kategori per variabel.</p><label>Basis sampel<select onchange="semAcadSet(\'profileScope\',this.value);go(32)"><option value=analysed '+(s.profileScope==='analysed'?'selected':'')+'>Sampel analisis (N = '+R.n+')</option><option value=all '+(s.profileScope==='all'?'selected':'')+'>Seluruh data impor (N = '+P.rows.length+')</option></select></label>'+options+btn('Perbarui pratinjau profil','go(32)','primary')+p.errors.map(e=>'<p class="sem-note">'+esc(e)+'</p>').join('')+(p.rows.length?'<h3>Pratinjau · N = '+p.n+'</h3>'+table([['Variabel','Kategori','n','%','% valid'],...p.rows]):'<p>Belum ada variabel profil yang valid dipilih.</p>')+'</section>';
 }
 if(id===33){
  const all=semAcademicBuild(true,true),choices=all.filter(b=>['table','fig'].includes(b.type)),seen=new Set();
  return title+menu+'<section class="card pad sem-report-form"><h2>Pemilihan tabel dan diagram</h2><p>Berlaku untuk artikel ilmiah; laporan lengkap tetap memuat seluruh hasil. Pilihan per bahasa selama sesi aktif. Diagram perlu diaktifkan di Pengaturan. Nomor luaran artikel disusun ulang.</p>'+choices.map(b=>{const key=semAcadSelectionKey(b);if(seen.has(key))return '';seen.add(key);return '<label><input type=checkbox '+(!s.excluded[key]?'checked':'')+' onchange="semAcadSelect('+semArtXML(JSON.stringify(key))+',this.checked)"> '+esc(b.title)+'</label>'}).join('')+btn('Pilih semua','semAcadSettings().excluded=Object.create(null);go(33)')+btn('Pratinjau artikel','go(30)','primary')+'</section>';
 }
 if(id===28)return title+menu+'<section class="card pad sem-report-form"><h2>Keterangan konstruk dan indikator</h2><p>Nama konstruk berasal dari model. Redaksi instrumen diisi sendiri; kosong berarti tidak disediakan. Tidak mengubah data atau estimasi.</p>'+P.nodes.map(n=>'<h3>'+esc(n.name||n.code)+' ('+esc(n.code)+')</h3>'+n.items.map(i=>'<label>'+esc(P.cols[i])+'<textarea maxlength="1500" oninput="semAcadItem('+i+',this.value)">'+esc(s.items[P.cols[i]]||'')+'</textarea></label>').join('')).join('')+btn('Lanjut ke hipotesis','go(29)','primary')+'</section>';
 if(id===29){
  let effects=semAcadEffects(),opts=(list,current)=>list.map(([v,t])=>'<option value="'+v+'" '+(current===v?'selected':'')+'>'+t+'</option>').join('');
  return title+menu+'<section class="card pad sem-report-form"><h2>Hipotesis penelitian</h2><p>Pilih arah hipotesis yang telah ditetapkan sebelum melihat hasil. Tanpa kode, arah, dan konfirmasi, dokumen tidak mengeluarkan keputusan. Pilih metode inferensi primer sebelum melihat hasil: CI persentil atau p pendekatan normal. Keduanya dilaporkan; keputusan hanya mengikuti metode primer dan arah. Perbedaan ditandai eksplisit. Efek langsung dan mediasi adalah tahap 1 (tanpa produk) jika ada moderasi, bukan efek kondisional tahap 2.</p><p>α = '+esc(((100-P.opt.ci)/100).toFixed(3))+' · ubah level CI melalui Pengaturan analisis.</p>'+'<label>Metode inferensi primer<select onchange="semAcadSet(\'primary\',this.value)">'+opts([['','Belum ditetapkan'],['ci','CI bootstrap persentil'],['normal','p pendekatan normal']],s.primary||'')+'</select></label>'+effects.map((e,i)=>{let h=s.hyp[e.key]||{};return '<div class="sem-hyp"><b>'+esc(e.type+' · '+(e.type==='Moderasi'?'Tahap 2':R.interaction?'Tahap 1 tanpa produk':'PLS')+' · '+e.label)+'</b><label>Kode hipotesis (mis. H'+(i+1)+')<input maxlength=30 value="'+semArtXML(h.id||'')+'" oninput="semAcadHyp('+i+',\'id\',this.value)"></label><label>Arah<select onchange="semAcadHyp('+i+',\'direction\',this.value)">'+opts([['','Belum ditetapkan'],['positive','Positif'],['negative','Negatif'],['any','Tidak berarah']],h.direction||'')+'</select></label><label>Uji<select onchange="semAcadHyp('+i+',\'tail\',this.value)">'+opts([['both','Dua sisi'],['one','Satu sisi (wajib arah positif/negatif)']],h.tail||'both')+'</select></label></div>'}).join('')+'<label><input id="sem-confirm" type=checkbox '+(s.confirm?'checked':'')+' onchange="semAcadSet(\'confirm\',this.checked)"> Saya mengonfirmasi metode inferensi primer, kode, arah, dan jenis uji mengikuti hipotesis yang ditetapkan sebelum analisis.</label>'+btn('Pratinjau artikel','go(30)','primary')+'</section>';
 }
 const blocks=semAcademicBuild(id===30);
 return title+menu+'<div class="sem-report-reportstatus">'+esc(tr('Pratinjau hasil aktual. Periksa interpretasi, konteks penelitian, dan validasi eksternal sebelum publikasi.','Preview of actual estimates. Review interpretation, research context and external validation before publication.'))+'</div><article class="sem-report-paper">'+blocks.map(semArticleHTML).join('')+'</article>';
}
function semAcademicBuild(article=true,ignoreSelection=false){
 const s=semAcadSettings(),a=semArticleConfig(),tr=semAcadTr,rows=collectResultReports(),blocks=[],N=P.nodes,alpha=(100-P.opt.ci)/100;
 let num=0,fig=0;
 const tx=(type,text)=>blocks.push({type,text:semArtText(text)}),p=t=>tx('p',t),h=t=>tx('h2',t),note=t=>tx('note',t);
 const add=(title,head,body,caption='')=>{if(!body.length)return;const id=++num,ident=head[0]===tr('Hipotesis','Hypothesis')?2:1,width=13-ident,parts=head.length<=13?[head.map((_,i)=>i)]:Array.from({length:Math.ceil((head.length-ident)/width)},(_,j)=>[...Array.from({length:ident},(_,i)=>i),...head.map((_,i)=>i).slice(ident+j*width,ident+(j+1)*width)]);parts.forEach((cols,j)=>blocks.push({type:'table',title:tr('Tabel ','Table ')+id+(parts.length>1?String.fromCharCode(97+j):'')+'. '+title,head:cols.map(i=>head[i]),rows:body.map(r=>cols.map(i=>semArtCell(r[i],head[i],a.digits))),note:caption}));};
 const source=n=>rows.find(r=>r[0]===n);
 const translations={
  'VIF formatif':[['Construct','Indicator','VIF'],'Within-block collinearity for Mode B.'],
  'Inferensi HTMT':[['Construct','Comparison','HTMT','Upper confidence bound','Threshold','Valid bootstrap','Evaluation'],'One-sided upper bootstrap bound; selected threshold and absolute correlations.'],
  'Common method bias':[['Construct','Measurement','Auxiliary R²','Full VIF','Signal'],'Full collinearity screening only; not proof of absence of method bias.'],
  'Harman · PCA':[['N','Indicators','First eigenvalue','First component variance (%)','Interpretation'],'First unrotated principal component; diagnostic only.'],
  'Mediasi':[['Specific path','Indirect','Direct','CI pattern'],'Pattern based on two-sided percentile intervals for individual effects. Interpret according to research design.'],
  'Efek':[['Type','Path','β','SE','|t|','p (normal)','CI lower','CI upper'],'Specific indirect effects multiply coefficients along paths; total effects sum direct and indirect paths.'],
  'SRMR':[['Model','SRMR','Pairs including diagonal','Max |residual|'],'Model fit is supplemental and experimental.'],
  'Model interaksi':[['Parameter','Value'],'Stage-2 interaction model; interpretation depends on scaling and reference group.']
 };
 const original=(n,title,head)=>{let q=source(n);if(!q)return;let trans=s.lang==='en'?translations[n]:null;let heads=head||(trans?.[0].length===q[1][0].length?trans[0]:q[1][0]);let caption=trans?.[1]?trans[1]+' '+q[2]:q[2];if(s.lang==='en'&&n==='HTMT')caption='Ratio of average absolute between-construct correlations to geometric mean of average absolute within-construct correlations.';if(s.lang==='en'&&n==='Fornell-Larcker')caption='Diagonal: square root of AVE; off-diagonal: construct-score correlations.';add(title||n,heads,q[1].slice(1),caption);};
 const addFig=(pic,title,caption)=>{if(a.figures&&pic)blocks.push({type:'fig',title:tr('Gambar ','Figure ')+(++fig)+'. '+title,note:caption,...pic})};
 tx('title',a.title||P.name);tx('center',a.authors||tr('[Nama penulis dan afiliasi]','[Authors and affiliations]'));
 note(ATLAS.name+' · '+ATLAS.version+' · '+(P.source==='Data sintetis'?tr('DATA SINTETIS — bukan temuan empiris','SYNTHETIC DATA — not empirical findings'):P.source||tr('Sumber belum diisi','Source not specified')));
 if(a.context)p(a.context);else note(tr('Lengkapi latar belakang dan tujuan penelitian.','Supply research background and aims.'));if(a.keywords)p(tr('Kata kunci: ','Keywords: ')+a.keywords);
 h(tr('Metode dan data','Methods and data'));
 if(a.sampling)p(a.sampling);else note(tr('Lengkapi populasi, sampling, karakteristik responden, dan etika.','Supply population, sampling, respondent characteristics and ethics.'));if(a.measurement)p(a.measurement);else note(tr('Lengkapi sumber instrumen dan skala pengukuran.','Supply original instrument source and measurement scale.'));
 if(R.interaction)note(tr('Estimasi jalur, R², mediasi dan efek total tahap 1 belum memasukkan produk interaksi. Koefisien tahap 2, simple slopes dan mediasi termoderasi disajikan terpisah.','Stage-1 paths, R², mediation and total effects exclude interaction products. Stage-2 coefficients, simple slopes and moderated mediation are presented separately.'));
 if(R.interaction?.multi)note(tr('Efek utama pendamping untuk moderator saja diestimasi dan dilaporkan dalam tabel Moderasi, tanpa kode hipotesis langsung.','Hierarchical main effects for moderator-only terms are estimated and reported in the moderation table without direct hypothesis codes.'));
 p(tr('PLS path weighting; N awal: ','PLS path weighting; initial N: ')+P.rows.length+tr('; N analisis: ','; analysed N: ')+R.n+'; bootstrap '+(P.opt.boot-R.bad)+'/'+P.opt.boot+'; seed '+P.opt.seed+'; '+tr('CI persentil ','percentile CI ')+P.opt.ci+'%; α '+alpha.toFixed(3)+'.');
 const prof=semAcadProfile();
 if(prof.rows.length)add(tr('Karakteristik Demografis Responden','Demographic Characteristics of Respondents'),[tr('Variabel','Variable'),tr('Kategori','Category'),'N','%',tr('% valid','Valid %')],prof.rows,tr('Basis: ','Basis: ')+(s.profileScope==='analysed'?tr('sampel analisis','analysed sample'):tr('seluruh data impor','all imported rows'))+' (N = '+prof.n+'). '+tr('Persen seluruh sampel; persen valid tidak termasuk data hilang. Kelompok numerik [batas kiri, batas kanan).','Percent of all selected rows; valid percent excludes missing. Numeric groups [lower, upper).'));
 prof.errors.forEach(note);
 const clean=normalize(P),desc=N.flatMap(n=>n.items.map(i=>{
  const x=clean.rows.map(r=>r[i]).filter(Number.isFinite),mo=semAcadMoment(x);
  return [n.code,P.cols[i],s.items[P.cols[i]]||'—',x.length,x.length?Math.min(...x):null,x.length?Math.max(...x):null,x.length?mean(x):null,x.length>1?sd(x):null,mo.kurt,mo.skew];
 }));
 add(tr('Statistik Deskriptif dan Normalitas','Descriptive and Normality Statistics'),[tr('Konstruk','Construct'),'Code',tr('Pernyataan','Statement'),'N','Min','Max','Mean','SD','Excess kurtosis','Skewness'],desc,tr('Sebelum imputasi; N tersedia per item. Skewness dan excess kurtosis memakai koreksi sampel; tidak merupakan uji formal normalitas.','Before imputation; available N per item. Bias-adjusted sample skewness and excess kurtosis; these are not formal normality tests.'));
 h(tr('Model pengukuran','Measurement model'));
 const history=semAcademicHistory.get(P)||[],pics=semArticlePictures.get(R)||{},diagrams=semAcademicDiagrams.get(R)||{};
 addFig(diagrams.conceptual,tr('Model Penelitian','Research Model'),tr('Diagram konseptual diturunkan dari spesifikasi aktif, tanpa angka estimasi.','Conceptual diagram derived from the active specification, without estimates.'));
 if(history.length){
  addFig(history[0].pic,tr('Model PLS awal','Initial PLS-Path Model'),tr('Snapshot estimasi pertama pada sesi ini. N = ','First estimated specification in this session. N = ')+history[0].n);
  const modified=history.slice(1).filter(v=>v.signature!==history[0].signature).at(-1);
  if(modified)addFig(modified.pic,tr('Model PLS setelah modifikasi','Modified PLS-Path Model'),tr('Spesifikasi yang telah diestimasi dan berbeda dari model awal.','Estimated specification distinct from the initial model.'));
 }
 if(!history.slice(1).some(v=>v.signature!==history[0]?.signature)&&a.figures)note(tr('Model modifikasi belum tersedia: sesi ini belum memiliki dua spesifikasi berbeda yang diestimasi.','Modified model not available: no two distinct specifications have been estimated in this session.'));
 const refl=N.flatMap((n,k)=>n.mode!=='B'&&n.items.length>1?n.items.map((i,j)=>[n.code,P.cols[i],s.items[P.cols[i]]||'—',R.L[k][R.J.indexOf(i)],...(j===0?[R.quality[k][3],R.quality[k][0],R.quality[k][1],R.quality[k][2]]:[null,null,null,null])]):[]);
 add(tr('Validitas Konvergen dan Reliabilitas Konsistensi Internal','Convergent Validity and Internal Consistency Reliability'),[tr('Konstruk','Construct'),'Code',tr('Pernyataan','Statement'),'Outer Loading','AVE',"Cronbach’s α",'ρA','ρC'],refl,tr('Hanya konstruk reflektif multi-indikator; reliabilitas ditampilkan sekali per konstruk. — = tidak tersedia atau tidak diulang.','Multi-item reflective constructs only; reliability shown once per construct. — = unavailable or not repeated.'));
 const others=N.flatMap((n,k)=>n.mode==='B'||n.items.length===1?n.items.map((i,j)=>[n.code,P.cols[i],n.items.length===1?'Single item':'Mode B',R.L[k][R.J.indexOf(i)],R.W[k][j]]):[]);
 add(tr('Pengukuran formatif dan indikator tunggal','Formative and single-item measurement'),[tr('Konstruk','Construct'),'Code','Mode','Loading','Weight'],others,tr('AVE dan reliabilitas internal tidak digunakan sebagai kriteria formatif atau indikator tunggal.','AVE and internal consistency are not criteria for formative or single-item blocks.'));
 original('VIF formatif',tr('VIF indikator formatif','Formative indicator VIF'));
 original('Redundansi',tr('Analisis redundansi','Redundancy analysis'));
 original('Fornell-Larcker',tr('Validitas Diskriminan: Fornell–Larcker','Discriminant Validity: Fornell–Larcker'),[tr('Konstruk','Construct'),...N.map(n=>n.code)]);
 original('HTMT',tr('Validitas Diskriminan: HTMT','Discriminant Validity: HTMT'),[tr('Konstruk','Construct'),...N.map(n=>n.code)]);
 if(R.htmt2?.length){let q=semAcadHTMT2Source();add(tr('HTMT2 dan HTMT2+ dengan Confidence Interval','Supplementary HTMT2 and HTMT2+ with Confidence Intervals'),[tr('Pasangan konstruk','Construct pair'),tr('Ukuran','Metric'),tr('Estimasi','Estimate'),'CI lower','CI upper','B valid'],q[1].slice(1),tr('CI persentil ','Percentile CI ')+P.opt.ci+'%; '+tr('minimal 95% bootstrap valid. HTMT2 hanya korelasi positif, HTMT2+ korelasi absolut. Nilai negatif/nol dapat membuat HTMT2 tidak tersedia; penyebut nol tidak terdefinisi.','at least 95% valid bootstrap draws. HTMT2 requires positive correlations; HTMT2+ uses absolute correlations. Negative/zero correlations may leave HTMT2 unavailable; zero denominator is undefined.')+' Roemer et al. (2021), DOI 10.1108/IMDS-02-2021-0082; PMC10090253.');}
 else if(!R.htmt2)note(tr('HTMT2 belum tersedia; jalankan ulang estimasi.','HTMT2 not available; rerun estimation.'));
 original('Inferensi HTMT',tr('Inferensi HTMT','HTMT inference'));
 h(tr('Diagnostik bias metode','Common method diagnostics'));
 original('Common method bias',tr('Penilaian Common Method Bias','Common Method Bias Assessment'));
 original('Harman · PCA','Harman · PCA');
 rows.filter(([n])=>n.startsWith('CMB · ')).forEach(([n])=>original(n));
 note(tr('Diagnostik ini tidak membuktikan ketiadaan bias metode.','These diagnostics do not establish the absence of common method bias.'));
 h(tr('Model struktural dan pengujian hipotesis','Structural model and hypothesis testing'));
 addFig(diagrams.final||pics.graph,tr('Model Struktural Akhir','Final Structural Model'),R.interaction?tr('Tahap 1: diagram jalur tanpa produk interaksi. Lihat tabel tahap 2.','Stage 1: path diagram excluding interaction products. See stage-2 tables.'):tr('Spesifikasi aktif dan hasil aktual.','Active specification and actual estimates.'));
 add(tr('Evaluasi Model Struktural','Structural Model Assessment'),[tr('Konstruk','Construct'),'Full VIF','R²','Adjusted R²'],N.map((n,i)=>[n.code,R.quality[i][4],R.quality[i][5],R.quality[i][6]]),tr('Full VIF adalah kolinearitas konstruk terhadap seluruh konstruk lain, berbeda dari VIF prediktor dalam tabel jalur. R² hanya untuk konstruk endogen; Q² blindfolding tidak dihitung. Gunakan Q²predict dan CVPAT jika tersedia.','Full VIF is construct-level full collinearity, not predictor-specific VIF in path results. R² only for endogenous constructs; blindfolding Q² is not computed. Use Q²predict and CVPAT if available.'));
 original('SRMR',tr('Evaluasi Model Fit','Model Fit Assessment'));
 const labels={supported:tr('Didukung','Supported'),unsupported:tr('Tidak didukung','Not supported'),unassigned:tr('Belum ditetapkan','Not specified'),missing:tr('Tidak dapat dinilai','Not evaluable')};
 const effects=semAcadEffects(),ids=effects.map(e=>s.hyp[e.key]?.id?.trim().toLowerCase()).filter(Boolean),unique=ids.length===new Set(ids).size,head=[tr('Hipotesis','Hypothesis'),tr('Jalur','Path'),'β / b','SE','|t|','p','Bias','CI lower','CI upper','VIF','f²',tr('Uji','Test'),tr('Keputusan','Decision'),tr('Bukti p','p evidence'),tr('Bukti CI','CI evidence'),tr('Kesesuaian p/CI','p/CI agreement'),tr('Tahap/model','Stage/model')];
 function decisionRows(types){return effects.filter(e=>types.includes(e.type)).map(e=>{
  const hh=s.hyp[e.key]||{},d=semAcadDecision(e,hh,s.confirm&&unique,alpha,s.primary),v=e.edge>=0?R.struct[e.edge]:null,tail=d.tail==='one'?'1-sided '+(d.mode==='positive'?'+':d.mode==='negative'?'−':'?'):'2-sided'+(d.mode==='positive'?' +':d.mode==='negative'?' −':d.mode==='any'?' ±':'');
  return [hh.id?.trim()||'—',e.label+(e.type==='Total tidak langsung'?tr(' (total tidak langsung)',' (total indirect)'):''),e.stat?.[0],e.stat?.[1],e.stat?.[2],d.p,e.boot?.bias,d.lower,d.upper,v?.[1],v?.[2],tail,labels[d.status],d.pSupport===null?'—':d.pSupport?tr('Mendukung','Supports'):tr('Tidak mendukung','Does not support'),d.ciSupport===null?'—':d.ciSupport?tr('Mendukung','Supports'):tr('Tidak mendukung','Does not support'),d.conflict===null?'—':d.conflict?tr('BERBEDA','DISAGREE'):tr('Selaras','Agree'),e.type==='Moderasi'?tr('Tahap 2','Stage 2'):R.interaction?tr('Tahap 1 (tanpa produk)','Stage 1 (no product)'):'PLS'];
 })}
 const primaryLabel=s.primary==='ci'?tr('CI bootstrap persentil','Percentile bootstrap CI'):s.primary==='normal'?tr('p pendekatan normal','Normal-approximation p'):tr('belum ditetapkan','not specified');
 const inferNote=tr('Metode primer: ','Primary method: ')+primaryLabel+'; α = '+alpha.toFixed(3)+tr('. Keputusan hanya menurut metode yang dikonfirmasi a priori dan arah uji. p normal bukan p bootstrap empiris. CI persentil satu/dua sisi dan p dapat berbeda; kolom kesesuaian menandai perbedaan menggunakan angka asli. Bias = rerata bootstrap dikurangi estimasi asli. — = tidak tersedia/tidak berlaku.','; decision follows only the confirmed a priori method and direction. Normal p is not an empirical bootstrap p. One/two-sided percentile CI can disagree with p; agreement uses unrounded values. Bias = bootstrap mean minus original estimate. — = unavailable/not applicable.');
 if(!s.primary)note(tr('Metode primer belum ditetapkan; keputusan hipotesis ditahan.','Primary method not specified; hypothesis decisions withheld.'));
 if(!unique)note(tr('Kode hipotesis duplikat; perbaiki kode sebelum keputusan ditampilkan.','Duplicate hypothesis codes; correct them before decisions are shown.'));
 add(tr('Ringkasan Pengujian Hipotesis','Summary of Hypotheses Testing')+(R.interaction?tr(' · Tahap 1 tanpa produk',' · Stage 1 without products'):''),head,decisionRows(['Langsung']),inferNote);
 add(tr('Analisis Mediasi','Mediation Analysis')+(R.interaction?tr(' · Tahap 1 tanpa produk',' · Stage 1 without products'):''),head,decisionRows(['Tidak langsung','Total tidak langsung']),inferNote);
 original('Mediasi',tr('Pola mediasi','Mediation patterns'));
 if(effects.some(e=>e.type==='Tidak langsung'))add(tr('Analisis Efek Total','Total Effects Analysis')+(R.interaction?tr(' · Tahap 1',' · Stage 1'):''),[tr('Jalur','Path'),'β','SE','|t|','p','Bias','CI lower','CI upper'],R.effects.flatMap(([t,p],i)=>t==='Total'?[[codes(p),...R.stats[i].slice(0,4),R.academicBootstrap?.[i]?.bias,...R.stats[i].slice(4,6)]]:[]),tr('Efek total termasuk seluruh jalur langsung dan tidak langsung yang tersedia. CI persentil dua sisi.','Total effects include all modelled direct and indirect paths. Two-sided percentile CI.'));
 add(tr('Analisis Moderasi · Tahap 2','Moderation Analysis · Stage 2'),head,decisionRows(['Moderasi']),inferNote+tr(' Koefisien tahap 2 adalah b, bukan β tahap 1.',' Stage-2 coefficients are b, not stage-1 β.'));
 if(R.interaction){original('Moderasi',tr('Seluruh koefisien persamaan tahap 2','All stage-2 equation coefficients'));original('Model interaksi',tr('Model interaksi','Interaction model'));original('Simple slopes','Simple slopes');if(R.interaction.multi){original('Mediasi termoderasi',tr('Mediasi termoderasi','Moderated mediation'));original('Indeks mediasi termoderasi',tr('Indeks mediasi termoderasi','Index of moderated mediation'));}if(R.interaction.multi&&pics.multiSlopes?.length){pics.multiSlopes.forEach((pic,i)=>{let t=R.interaction.links[i];addFig(pic,'Simple slopes · '+codes([t.x,t.y])+' · '+P.nodes[t.m].code,tr('Kemiringan bersyarat dari model aktif.','Conditional slopes from the active model.'))})}else addFig(pics.slopes,'Simple slopes',tr('Kemiringan bersyarat dari model aktif.','Conditional slopes from the active model.'));}
 original('Konsistensi inferensi',tr('Pemeriksaan konsistensi inferensi dua sisi (deskriptif)','Two-sided inference consistency check (descriptive)'));
 original('Status metode',tr('Status dan batas metode','Method status and limitations'));
 const cv=source('PLSpredict');
 if(cv){add(tr('Ringkasan PLSpredict','Summary of PLSpredict'),[tr('Indikator endogen','Endogenous item'),'Q²predict','PLS-SEM RMSE','LM RMSE','IA RMSE','PLS MAE'],cv[1].slice(1).map(r=>[r[0],r[5],r[1],r[4],r[3],r[2]]),tr('IA = pembanding rerata data latih. Implementasi prediksi ATLAS bersifat eksperimental.','IA = training-mean benchmark. ATLAS prediction implementation is experimental.'));}else note(tr('PLSpredict tidak dihitung pada hasil aktif.','PLSpredict not computed for the active results.'));
 const cvpat=source('CVPAT');if(cvpat)add('Cross-Validated Predictive Ability Test (CVPAT)',[tr('Pembanding','Benchmark'),'Δ MSE',tr('t berpasangan','Paired t'),'p (one-sided)'],cvpat[1].slice(1).map(r=>[s.lang==='en'?(r[0]==='Rerata'?'Mean':r[0]==='Linear'?'Linear model':r[0]):r[0],...r.slice(1)]),cvpat[2]);
 if(a.discussion){h(tr('Pembahasan','Discussion'));p(a.discussion)}
 else note(tr('Pembahasan teori dan literatur harus dilengkapi peneliti.','The author must supply theoretical discussion and literature.'));
 if(a.limits){h(tr('Keterbatasan dan kesimpulan','Limitations and conclusion'));p(a.limits)}
 p(ATLAS.author+' & '+ATLAS.supportedBy+' ('+ATLAS.year+'). '+ATLAS.name+' ('+ATLAS.version+'). '+ATLAS.url);
 note(tr('Versi Beta. Validasi eksternal diperlukan; tidak menyatakan kesetaraan dengan SmartPLS.','Beta release. External validation required; no claim of equivalence to SmartPLS.'));
 if(!article){
  if(s.lang==='id'){h('Interpretasi terperinci dan rujukan');for(const b of semArticleBuild().filter(b=>['p','note','missing','h2'].includes(b.type)))blocks.push(b);}
  h(tr('Lampiran: seluruh hasil analisis','Appendix: complete analysis outputs'));
  const excluded=new Set(['Skor','Log perhitungan']);
  rows.filter(([n,r])=>!excluded.has(n)&&r.length>1).forEach(([n,data,caption])=>add(n,data[0],data.slice(1),caption));
  if(s.lang==='en')note('Technical appendix retains original ATLAS source labels and notes (Indonesian) to preserve traceability.');
 }
 return article&&!ignoreSelection?semAcadRenumber(blocks.filter(b=>!['table','fig'].includes(b.type)||!s.excluded[semAcadSelectionKey(b)])):blocks;
}
async function semAcademicExport(article){
 if(!R)return semAcademicRoute(16);
 try{const blocks=semAcademicBuild(article);download(await semArticleWord(blocks,true),(article?'Artikel-PLS-SEM-':'Laporan-Lengkap-PLS-SEM-')+semAcadSettings().lang+'.docx')}
 catch(e){alert('Ekspor Word gagal: '+e.message+'. Coba kembali atau nonaktifkan gambar.')}
}
