Object.assign(pages,{46:'Pengaturan Artikel & Laporan',47:'Pratinjau Artikel',48:'Ekspor Artikel Word',50:'Pemilihan Tabel & Gambar',51:'Full Bibliometric Report',52:'Ekspor Laporan Word'})
let manuscript={}
const paperFields=[
 ['title','Judul artikel'],['author','Nama penulis'],['aff','Afiliasi'],['email','Email korespondensi'],['purpose','Tujuan penelitian'],['keywords','Kata kunci artikel (opsional)'],['database','Basis data'],['date','Tanggal penelusuran'],['query','Strategi dan kueri pencarian'],['screen','Kriteria inklusi, eksklusi, dan proses seleksi'],['intro','Latar belakang dan masalah'],['rq','Pertanyaan penelitian'],['lit','Landasan bibliometrik'],['past','Penelitian terdahulu'],['discuss','Pembahasan per pertanyaan penelitian'],['value','Kontribusi dan kebaruan'],['limits','Keterbatasan dan implikasi'],['future','Agenda penelitian'],['ack','Ucapan terima kasih'],['refs','Referensi yang dikutip dalam naskah']]
function paperInit(){
 if(manuscript.origin!==original)manuscript={origin:original,author:'',title:'',database:fileset.map(f=>f.format).join(', '),min:5,charts:true,excluded:{},lang:'id'}
}
const paperKey=x=>x.kind+':'+x.i
function paperSelected(doc,p){
 let t=0,f=0
 return doc.filter(x=>!(['tbl','fig'].includes(x.kind)&&(p.excluded[paperKey(x)]||(!p.charts&&x.kind==='fig')))).map(x=>{
 if(!['tbl','fig'].includes(x.kind))return x
 let n=x.kind==='tbl'?++t:++f
 return {...x,label:x.label.replace(/^(Table|Figure) \d+\./,'$1 '+n+'.')}
 })
}
function paperScope(){return JSON.stringify([start,end,referenceYear,ruleText,thAuditSnapshot().history,filters,tuneCurrent()?.options,tuneCurrent()?.current?.q,tuneCurrent()?.history?.length,auditState])}
function paperView(i){
 let v=$('#view')
 if(!data.length){$('section').innerHTML='<h1>Artikel & Laporan Bibliometrik</h1>'+auditBlock('Mulai dari koleksi','<p>Impor data untuk menyusun artikel dan laporan lengkap.</p><div class=toolbar><button class=primary onclick="go(9)">Impor Data</button><button onclick="trySample()">Coba Data Contoh</button></div>');return}
 paperInit()
 let p=manuscript,ids=[46,50,47,48,51,52],names=['Pengaturan','Pemilihan tabel & gambar','Pratinjau artikel','Ekspor artikel Word','Pratinjau laporan lengkap','Ekspor laporan Word']
 v.innerHTML='<article class="wide paperBox"><div class=toolbar>'+ids.map((n,j)=>'<button class="'+(i===n?'primary':'')+'" onclick="go('+n+')">'+names[j]+'</button>').join('')+'</div><p><b>Scientific Manuscript Builder & Full Bibliometric Report</b> · '+data.length+' dokumen · '+start+'–'+end+(filename?'':' · SIMULASI')+'</p><p>Artikel memakai templat bahasa Inggris. Bahasa laporan mengatur judul dan label tambahan; narasi teknis asli serta teks penulis tidak diterjemahkan otomatis. Pengaturan berlaku selama sesi proyek.</p><div id=paperBody></div></article>'
 let b=$('#paperBody')
 if(i===46){
 b.innerHTML='<div class=paperForm>'+paperFields.map(([id,t],j)=>'<label>'+t+(j<4||j===5||j===6||j===7?'<input data-field="'+id+'" value="'+esc(p[id]||'')+'">':'<textarea data-field="'+id+'" rows="3">'+esc(p[id]||'')+'</textarea>')+'</label>').join('')+'<label>Minimum kemunculan kata kunci dan istilah untuk peta templat<input type=number id=paperMin min=1 max=30000 value="'+p.min+'"></label><label>Bahasa judul laporan<select id=paperLang><option value=id '+(p.lang==='id'?'selected':'')+'>Indonesia</option><option value=en '+(p.lang==='en'?'selected':'')+'>English</option></select></label><label><span><input id=paperImages type=checkbox '+(p.charts?'checked':'')+'> Sertakan gambar pada artikel</span></label></div><div class=toolbar><button class=primary onclick="go(50)">Pilih tabel & gambar</button></div>'
 b.oninput=e=>{let el=e.target;if(el.dataset.field)p[el.dataset.field]=el.value;else if(el.id==='paperMin')p.min=Math.max(1,Math.min(30000,Math.floor(+el.value||1)));else if(el.id==='paperImages')p.charts=el.checked;else if(el.id==='paperLang')p.lang=el.value}
 return}
 b.innerHTML='<p role=status>Menyiapkan keluaran…</p>'
 setTimeout(()=>{if(!b.isConnected)return
 try{
 let isReport=i===51||i===52,base=paperContent({...p,charts:isReport||p.charts})
 if(i===50){
 let outputs=base.filter(x=>['tbl','fig'].includes(x.kind))
 b.innerHTML='<h2>Pemilihan luaran artikel</h2><p>Pilihan ini tidak mengurangi isi laporan lengkap. Peta tambahan memakai parameter templat. Gambar tanpa data tetap diberi keterangan.</p><div class=toolbar><button id=paperAll>Pilih semua</button><button id=paperNone>Kosongkan pilihan</button></div><div class=paperForm>'+outputs.map(x=>'<label><span><input type=checkbox data-output="'+paperKey(x)+'" '+(!p.excluded[paperKey(x)]?'checked':'')+' '+(!p.charts&&x.kind==='fig'?'disabled':'')+'> '+esc(x.label)+'</span></label>').join('')+'</div><div class=toolbar><button class=primary onclick="go(47)">Pratinjau artikel</button></div>'
 b.onchange=e=>{if(e.target.dataset.output)p.excluded[e.target.dataset.output]=!e.target.checked}
 $('#paperAll').onclick=()=>{p.excluded={};go(50)}
 $('#paperNone').onclick=()=>{p.excluded=Object.fromEntries(outputs.map(x=>[paperKey(x),true]));go(50)}
 return}
 let doc=isReport?paperFullReport(base,p):paperSelected(base,p)
 let issues=doc.filter(x=>x.text?.includes('[Author')||x.note?.startsWith('Unavailable')||x.kind==='tbl'&&x.rows.some(r=>r.includes('—'))||x.kind==='fig'&&!x.src)
 let scope=paperScope(),source=all,gap=window.biblioGapSnapshot?.()
 let info='<div class=paperWarn>'+issues.length+' bagian memerlukan pemeriksaan atau masukan penulis. Peta templat dihitung terpisah; diagram aktif diberi label khusus. Periksa rujukan, metadata, interpretasi, dan kesesuaian metode.</div><div class=toolbar><button id=paperWord class=primary>Unduh '+(isReport?'laporan':'artikel')+' Word (.docx)</button><button onclick="go(46)">Edit isian</button></div>'
 b.innerHTML=info+((i===47||i===51)?'<div class=paperPreview>'+doc.map(paperHTML).join('')+'</div>':'<h2>Daftar pemeriksaan</h2><ul>'+issues.map(x=>'<li>'+esc(x.label||x.text)+'</li>').join('')+'</ul><p>Tabel Word dapat disunting. Seluruh baris laporan yang dihasilkan disertakan.</p>')
 $('#paperWord').onclick=()=>{if(source!==all||scope!==paperScope()||gap!==window.biblioGapSnapshot?.()){go(i);return}try{save((filename?'':'SIMULASI-')+(isReport?'ATLAS-Biblio-Full-Report-':'ATLAS-Biblio-Manuscript-')+(isReport?p.lang:'en')+'.docx',paperWord(doc),'application/vnd.openxmlformats-officedocument.wordprocessingml.document')}catch(e){alert('Ekspor gagal: '+e.message)}}
 }catch(e){b.textContent='Dokumen belum dapat dibuat. '+e.message}},25)
}
function paperHTML(x){
 if(x.kind==='tbl')return '<h4>'+esc(x.label)+'</h4><div class=paperScroll>'+table(x.head.map(esc),x.rows)+'</div><small>'+esc(x.note)+'</small>'
 if(x.kind==='fig')return (x.src?'<img alt="'+esc(x.label)+'" src="'+x.src+'">':'')+'<h4>'+esc(x.label)+'</h4><small>'+esc(x.note)+'</small>'
 let tag={title:'h1',major:'h2',minor:'h3'}[x.kind]||'p'
 return '<'+tag+'>'+esc(x.text)+'</'+tag+'>'
}
const paperNum=n=>Number.isFinite(n)?n.toFixed(2):'—'
function paperMetrics(ds){
 let c=ds.filter(d=>d.c!=null).map(d=>d.c),n=c.filter(Boolean).length,t=sum(c),{h,g}=citationNumbers(c)
 return c.length?[ds.length,n,t,paperNum(t/c.length),n?paperNum(t/n):'—',h,g]:[ds.length,...Array(6).fill('—')]
}
function paperGroups(ds,fn){
 let groups=new Map
 for(let d of ds)for(let k of uniq(fn(d))){if(!groups.has(k))groups.set(k,[]);groups.get(k).push(d)}
 return [...groups].sort((a,b)=>b[1].length-a[1].length||a[0].localeCompare(b[0]))
}
function paperContent(p){
 checkScope()
 let doc=[],n=data.length,cc=data.filter(d=>d.c!=null),known=cc.length,mt=paperMetrics(data),[tp,ncp,tc,avg,cp,h,g]=mt
 let period=counts.filter(x=>x[1].length),first=period[0][0],last=period.at(-1)[0],span=last-first+1,peak=Math.max(...period.map(x=>x[1].length)),peakYears=period.filter(x=>x[1].length===peak).map(x=>x[0]).join(', ')
 let ak=rank(data,'ak'),byCountry=paperGroups(data,d=>d.country),byOrg=paperGroups(data,d=>d.org.filter(s=>! /^(department |faculty |college of business|school of )/i.test(s))),byAuthor=paperGroups(data,d=>d.a),bySource=paperGroups(data,d=>[d.s]),solo=data.filter(x=>x.a.length)
 let add=(text,kind='body')=>doc.push({text,kind}),major=t=>add(t,'major'),minor=t=>add(t,'minor')
 let fill=k=>p[k]?.trim()||'[Author input required: '+({title:'article title',author:'authors',aff:'affiliations',email:'corresponding email',purpose:'research aim',query:'exact search strategy',screen:'selection criteria and exclusions',intro:'background and problem statement',rq:'research questions',lit:'conceptual background with citations',past:'prior studies with citations',discuss:'interpret the findings against prior studies and answer each research question',value:'contribution and originality',limits:'limitations and implications',future:'future research',ack:'acknowledgement or declaration',refs:'add and verify the works cited in this manuscript',date:'search date',database:'database'}[k]||k)+']'
 let statNote='TP = publications, NCP = cited publications, TC = citations, C/P = citations per paper with known citation count, C/CP = citations per cited paper. h and g are calculated within each group.'
 let tbl=(i,t,r,note='')=>doc.push({kind:'tbl',i,label:'Table '+i+'. '+t,head:paperHeaders[i-1],rows:r.length?r:[['Not reported',...Array(paperHeaders[i-1].length-1).fill('—')]],note:r.length?note:'Unavailable in the active records or no item meets the threshold. '+note})
 let fig=(i,t,build)=>{let z=p.charts?build():null;doc.push({kind:'fig',i,label:'Figure '+i+'. '+t,height:z?.height,src:z?.src,note:z?.note||(!p.charts?'[Author input required: insert figure]':'Insufficient linked records at this threshold. Supply a verified figure or remove this item.')})}
 let dist=(fn,total=true)=>{let a=paperGroups(data,fn),r=a.map(([s,l])=>[s,l.length,paperNum(l.length*100/n)])
 if(total&&a.length)r.push(['Total assignments',sum(a.map(x=>x[1].length)),paperNum(sum(a.map(x=>x[1].length))*100/n)])
 return r}
 let one=a=>{let l=uniq(a);return l.length===1?l[0]:'—'}
 let result='The collection covers '+n+' documents published from '+first+' to '+last+'. Annual output peaked at '+peak+' publications in '+peakYears+'.'
 let cites=known?'Across '+known+' records with citation data, the collection received '+tc+' citations, averaging '+avg+' per paper. The h-index was '+h+' and the g-index was '+g+'.':'Citation counts were unavailable.'
 add((filename?'':'[SIMULATED DATA] ')+fill('title'),'title');add(fill('author'),'center');add(fill('aff'),'center');add('Corresponding author: '+fill('email'),'center')
 major('Abstract')
 add('Purpose – '+fill('purpose'));add('Design/methodology/approach – This bibliometric analysis used ATLAS Biblio to examine publication patterns, citation counts and research networks in '+fill('database')+'.')
 add('Findings – '+result+' '+cites+(ak.length?' The most frequent author keyword was “'+ak[0][0]+'” ('+ak[0][1]+' documents).':''))
 add('Research limitations/implications – '+fill('limits'));add('Originality/value – '+fill('value'));add('Keywords: '+(p.keywords?.trim()||ak.slice(0,5).map(x=>x[0]).join(', ')||'[Author input required: keywords]'))
 major('INTRODUCTION');add(fill('intro'));add(fill('purpose'));add(fill('rq'))
 major('LITERATURE REVIEW');minor('Bibliometric Analysis');add(fill('lit'));minor('Past Studies');add(fill('past'))
 major('METHODS');add('Data source: '+fill('database')+'. Search date: '+fill('date')+'.');add(fill('query'));add(fill('screen'))
 add('ATLAS Biblio 1.1.0 Beta processed the records. Deduplication used the DOI when available, followed by the EID or, if both were absent, the title and year. The selected publication window was '+start+'–'+end+'. The citation reference year was '+referenceYear+'. '+(ruleText?'The project thesaurus contained '+ruleText.split('\n').length+' rules.':'No project thesaurus was applied.'))
 if(ruleText){const th=thAuditSnapshot();add('Keyword cleaning: '+th.mode+'; original-to-cleaned unique terms '+th.metrics.before+' to '+th.metrics.after+'; affected documents '+th.metrics.affected+'. Lexical equivalence must be checked by researchers.')}
 if(ruleText)add('Thesaurus rules (source → replacement, blank replacement denotes removal): '+thRows(ruleText).map(r=>r.a+' → '+(r.b||'[removed]')).join('; ')+'.')
 add('Each country, institution and author received one count per contributing document. Missing citation counts were excluded from citation averages. Citation years include the publication year.')
 fig(1,'Flow of imported records and selection',()=>paperFlow())
 major('RESULTS');minor('Document Profiles');add('The selected corpus contains '+n+' records from '+bySource.length+' distinct source titles. Percentages use all selected records as the denominator.')
 tbl(1,'Document Type',dist(d=>[d.type||'Not reported']))
 tbl(2,'Source Type',data.some(d=>d.sourceType)?dist(d=>[d.sourceType||'Not reported']):[],'Source type requires an explicit metadata field.')
 tbl(3,'Languages',dist(d=>d.lang?splitList(d.lang):['Not reported']),'Multilingual records may contribute to several rows.')
 tbl(4,'Subject Area',dist(d=>d.subjects||[],false),'Multiple subject assignments are possible.')
 minor('Research Trends');add(result)
 if(span>=4){let cut=last-Math.floor(span/2)+1,recent=data.filter(d=>d.y>=cut).length;add('The period from '+cut+' to '+last+' accounted for '+recent+' publications ('+paperNum(100*recent/n)+'% of the corpus). The earlier period, from '+first+' to '+(cut-1)+', accounted for '+(n-recent)+'.')}
 tbl(5,'Year of Publication',[...counts.map(([y,ds])=>[y,...paperMetrics(ds)]),['Total',...mt]],statNote)
 fig(2,'Total publications and citations by year',()=>paperSeries())
 minor('Geographical and institutional distribution')
 if(byCountry.length)add(byCountry[0][0]+' contributed to '+byCountry[0][1].length+' publications. Country information was available for '+data.filter(d=>d.country.length).length+' documents.')
 tbl(6,'Top 20 contributing countries',byCountry.slice(0,20).map(([s,l])=>[s,...paperMetrics(l)]),statNote)
 tbl(7,'Institutions with at least five publications',byOrg.filter(x=>x[1].length>=5).map(([s,l])=>[s,one(l.flatMap(d=>d.country)),...paperMetrics(l)]),'Country is shown only when a single country is recorded across contributing documents. Generic department, faculty, business college and school labels are excluded. Verify parsed institutional identities.')
 minor('Authors and sources')
 if(bySource.length)add('The leading sources by output included '+bySource.slice(0,3).map(([s,l])=>s+' ('+l.length+' papers)').join(', ')+'. The source counts reflect publication volume. Aligned Scopus IDs distinguish author profiles. Names without IDs may remain ambiguous.')
 tbl(8,'Most productive authors',byAuthor.slice(0,20).map(([s,l])=>[s,one(l.flatMap(d=>d.org)),one(l.flatMap(d=>d.country)),...paperMetrics(l)]),'Affiliation and country are document-level indications only. Verify author links against the original records.')
 tbl(9,'Most active source titles',bySource.slice(0,20).map(([s,l])=>[s,l.length,paperMetrics(l)[2],...['publisher','citeScore','sjr','snip'].map(k=>one(l.map(d=>d[k])))]),'Journal metrics require supplied metadata. Verify the edition and year before submission.')
 minor('Citation Analysis');add(cites)
 let local=referenceIndex(data).stats,ids=authorSummary(data)
 add('Of '+local.total+' reference entries, ATLAS Biblio identified '+local.doi+' distinct local links by DOI and '+local.title+' additional candidate links by title and year. Of these, '+local.supported+' passed author and source checks and entered the network, while '+local.pending+' were withheld. Metadata matches need independent review. Global citations are separate. '+ids.identified+' Scopus IDs were linked. '+ids.unresolved+' author positions lacked a reliable ID match.')
 if(tc>0){let top=sum(cc.map(d=>d.c).sort((a,b)=>b-a).slice(0,20));add('The '+Math.min(20,known)+' most cited publications accounted for '+top+' citations ('+paperNum(100*top/tc)+'% of recorded citations). Publication age affects the time available to accumulate citations.')}
 tbl(10,'Citation metrics',[['Papers',n],['Number of citations',tc],['Years',span],['Citations per year',known?paperNum(tc/span):'—'],['Citations per paper',avg],['Fractional citation sum',cc.some(d=>d.a.length)?paperNum(sum(cc.filter(d=>d.a.length).map(d=>d.c/d.a.length))):'—'],['Fractional paper sum',solo.length?paperNum(sum(solo.map(d=>1/d.a.length))):'—'],['Authors per paper',solo.length?paperNum(avgF(solo.map(d=>d.a.length))):'—'],['h-index',h],['g-index',g]],'Years span the first and last publication years, inclusive. Fractional sums divide each paper or citation count by its author count.')
 tbl(11,'Top 20 most cited documents',[...cc].sort((a,b)=>b.c-a.c).slice(0,20).map((d,i)=>[i+1,d.a.length>3?d.a[0]+' et al.':d.a.join(', ')||'—',d.title,d.y,d.c,paperNum(d.c/(referenceYear-d.y+1))]),'Citations per year use the inclusive age through '+referenceYear+'.')
 minor('Authorship Analysis');add('Of the '+solo.length+' documents with author information, '+solo.filter(d=>d.a.length>1).length+' listed more than one author.')
 tbl(12,'Number of authors per document',dist(d=>[String(d.a.length||'Not reported')]))
 minor('Keywords');if(ak.length)add('The corpus contains '+ak.length+' distinct author keywords. The table reports document frequencies. The leading terms were '+ak.slice(0,5).map(([s,v])=>'“'+s+'” ('+v+')').join(', ')+'.')
 tbl(13,'Top author keywords',ak.slice(0,20).map(([s,v])=>[s,v,paperNum(v*100/n)]))
 minor('Visualisation Map')
 if(auditState.samples?.bootstrap?.test?.coverage){
 let r=auditState.samples.bootstrap.test,c=r.coverage
 add('The second bootstrap series (seed '+r.config.seed+') retained '+r.valid+' of '+r.rows.length+' samples under strict criteria. Median ARI was '+(r.medianARI?.toFixed(3)??'unavailable')+'. A separate coverage analysis retained '+c.n+' samples (median ARI '+c.median.toFixed(3)+'). It allowed isolated terms to stand alone when strict clustering failed. '+c.unrestricted+' samples required relaxation of size and cluster-count constraints. The series used the same corpus and is an internal check.')
 }
 if(auditState.contexts)add('Across ten document splits, '+auditState.contexts.groups[1][1]+' terms were flagged for substantive review on lexical grounds. This diagnostic does not establish semantic validity.')
 if(p.charts)add('The minimum frequency for template-generated keyword and text maps was '+p.min+'. ATLAS Biblio generated the following maps using the active collection. ATLAS Biblio starts with one group per item. It compares the observed strength of links to neighbouring groups with the strength expected from their total link weights. This local optimisation need not yield a global optimum or reproduce another program’s partition. Except for an active dashboard network in Figure 3, each map shows up to 40 items ranked by frequency and citations after thresholding. Edges show associations, not causal effects. Text maps use lowercase single words and a limited English stop list. Citation links match a unique DOI or, for references without a DOI, a unique normalized title (at least five words), publication year, first author and source, with volume and first page required for abbreviated matches. Verify these inferred links. Maps combine link directions.')
 paperNetworks(p,fig)
 major('DISCUSSION');add(fill('discuss'))
 major('CONCLUSION');add(result);add('Contribution – '+fill('value'));add('Limitations – '+fill('limits'));add('Future research – '+fill('future'))
 major('ACKNOWLEDGEMENT');add(fill('ack'));major('REFERENCES');add(fill('refs'))
 return doc
}
function paperCanvas(height,draw,note){
 const c=document.createElement('canvas');c.width=1560;c.height=2*height
 const g=c.getContext('2d');g.scale(2,2);g.fillStyle='white';g.fillRect(0,0,780,height);g.font='16px Arial';g.textBaseline='middle';draw(g)
 return {height,src:c.toDataURL('image/png'),note}
}
function paperFlow(){
 let raw=sum(fileset.map(f=>f.raw)),clean=cleanSet.length
 return paperCanvas(242,g=>{
 g.textAlign='center'
 ;[['Imported records',raw],['Unique valid records',clean],['Included in analysis',data.length]].forEach(([s,n],i)=>{
 let y=12+85*i;g.fillStyle='#155955';g.fillRect(26,y,344,48);g.fillStyle='white';g.fillText(s+'   ·   '+n,198,y+24)
 if(i<2){g.fillStyle='#3f5457';g.fillText('↓',198,y+66);g.fillText(i?'Excluded by filters   ·   '+(clean-data.length):'Invalid   ·   '+(raw-clean-duplicates)+'      Duplicates   ·   '+duplicates,566,y+24)}
 })
 },'Selection starts at import. Earlier database screening is not recorded by ATLAS Biblio.')
}
function paperSeries(){
 return paperCanvas(364,g=>{
 ;['Publications','Citations by publication year'].forEach((s,j)=>{
 let a=counts.map(([y,l])=>j?(l.length&&!l.some(d=>d.c!=null)?null:sum(l.map(d=>d.c||0))):l.length),m=Math.max(1,...a),top=32+j*160
 g.fillStyle='#263c42';g.textAlign='left';g.fillText(s,80,top-17)
 for(let f of [0,.5,1]){g.fillStyle='#e3eaec';g.fillRect(80,top+110*f,670,1);g.fillStyle='#364956';g.textAlign='right';g.fillText(String(m*(1-f)),70,top+110*f)}
 let prev
 a.forEach((v,i)=>{let x=80+670*i/Math.max(1,a.length-1),y=top+110-110*v/m
 if(j&&i%Math.ceil(a.length/9)===0){g.fillStyle='#263c42';g.textAlign='center';g.fillText(String(counts[i][0]),x,330)}
 if(v===null){prev=null;return}
 g.fillStyle=g.strokeStyle=j?'#a25726':'#136a66';g.lineWidth=2
 if(prev){g.beginPath();g.moveTo(...prev);g.lineTo(x,y);g.stroke()}
 g.beginPath();g.arc(x,y,3.4,0,7);g.fill();prev=[x,y]})
 })
 },'Citations refer to known cumulative counts for papers published in each year. Gaps indicate years with papers but no recorded citation counts.')
}
function paperNetworks(p,fig){
 function map(ds,type,unit,min,cit=0,count=0,fullTerms=false,active=null){
 let {nodes,edges,trace}=active?.graph||vosGraph(ds,{type,unit,min,minCitations:cit,count,fullTerms,limit:40,connected:false,norm:0,res:1,size:3,att:2,rep:1})
 if(!edges.length)return null
 if(active){nodes=nodes.map(n=>({...n}));edges=edges.map(e=>({...e,a:nodes[e.a.i],b:nodes[e.b.i]}))}
 let arr=active?nodes:nodes.filter(n=>n.t),color=n=>active?['#235eee','#0fb783','#fa9712','#e84ca9','#7459ed','#26a7bd','#ef5346','#8c9834'][n.g%8]:['#13665a','#ae5522','#744494','#b03259','#26658a','#79751c'][n.g%6]
 for(let k of ['x','y']){let a=arr.map(n=>n[k]),lo=Math.min(...a),span=Math.max(...a)-lo;for(let n of arr)n[k]=(k==='x'?96:36)+(span?(n[k]-lo)/span:.5)*(k==='x'?588:364)}
 return paperCanvas(440,g=>{
 for(let {a,b,w} of edges){g.strokeStyle=color(a)+'40';g.lineWidth=.45+4*Math.sqrt(w/edges[0].w);g.beginPath();g.moveTo(a.x,a.y);g.lineTo(b.x,b.y);g.stroke()}
 let labels=[]
 for(let n of arr){g.fillStyle=color(n);g.beginPath();g.arc(n.x,n.y,4+11*Math.sqrt(n.t/Math.max(...arr.map(q=>q.t))),0,7);g.fill()}
 g.font='15px Arial';g.textAlign='center'
 for(let n of arr){
 let s=unit==='doc'?(()=>{let d=ds[+n.s.split(' · ').at(-1)-1];return (d.a[0]||d.title).slice(0,17)+' ('+d.y+')'})():n.s
 if(s.length>31)s=s.slice(0,30)+'…'
 let w=g.measureText(s).width/2,x=Math.min(772-w,Math.max(w+8,n.x))
 for(let dy of [-17,18,-34,35]){let y=n.y+dy;if(y<10||y>430||labels.some(l=>Math.abs(l.y-y)<18&&Math.abs(l.x-x)<w+l.w+6))continue
 labels.push({x,y,w});g.lineWidth=4;g.strokeStyle='white';g.strokeText(s,x,y);g.fillStyle='#132e34';g.fillText(s,x,y);break}
 }
 },active?('Active ATLAS Biblio network. '+arr.length+' items, '+edges.length+' links, '+active.current.k+' clusters ('+active.current.sizes.join(', ')+'), Q = '+active.current.q.toFixed(4)+'. Unit '+unit+', minimum '+min+', minimum citations '+cit+', resolution '+active.options.res+', minimum group size setting '+active.options.size+', '+(+count?'fractional':'full')+' counting. '+(active.selection?'Restricted to comparator labels. ':'')+active.history.length+' recorded adjustments. Labels may be omitted. All links are drawn. '+Object.values(auditState.samples||{}).map(r=>r.config.method+' (seed '+r.config.seed+'): '+r.valid+'/'+r.rows.length+' usable samples, median ARI '+(r.medianARI?.toFixed(3)??'unavailable')+'.').join(' ')):'ATLAS Biblio · '+arr.length+' linked items, '+edges.length+' links. Minimum '+(fullTerms?'occurrences':'documents')+': '+min+(cit?', minimum citations: '+cit:'')+'. '+(fullTerms?'Pair weight = product of within-document frequencies.':count?'Fractional counting (1/(k − 1) per pair of k contributors).':'One contribution per document or citation pair.')+' The map shows '+new Set(arr.map(n=>n.g)).size+' clusters among linked items. Local moves at resolution 1 left '+trace.prior+' groups after '+trace.steps.length+' passes. Merging groups smaller than three with their strongest available neighbour left '+trace.final+' groups including isolates. Only linked items are drawn. Cluster count is not preset. Node size reflects total link strength. Some labels are omitted.')
 }
 function terms(titleOnly,full){
 let stop=new Set('with from they that this these those their have been were will into more also than such which between about through other study paper research results findings using based purpose implications design methodology approach analysis data authors rights reserved elsevier article'.split(' '))
 let ds=data.map(d=>{let termCounts=new Map;for(let w of ((d.title+' '+(titleOnly?'':d.abstract||'')).toLowerCase().match(/\p{L}{4,}/gu)||[]))if(!stop.has(w))termCounts.set(w,(termCounts.get(w)||0)+1)
 return {words:[...termCounts.keys()],termCounts,c:d.c,y:d.y}})
 return map(ds,0,'words',p.min,0,0,full)}
 let act=tuneCurrent()
 if(act){let o=act.options;fig(3,'Active dashboard network — '+['Co-occurrence','Co-authorship','Citation','Bibliographic coupling','Co-citation'][o.type],()=>map(data,+o.type,o.unit,o.min,o.minCitations||0,o.count,false,act))}
 else fig(3,'Author keyword co-occurrence',()=>map(data,0,'ak',p.min))
 fig(4,'Title and abstract terms, binary counting',()=>terms(false,false))
 fig(5,'Title and abstract terms, full counting',()=>terms(false,true))
 fig(6,'Title terms, binary counting',()=>terms(true,false))
 ;[[7,'Citation links between countries','country',1,5],[8,'Document citation links (≥5 citations)','doc',1,5],[9,'Document citation links (≥10 citations)','doc',1,10],[10,'International collaboration, fractional counting','country',3,5,1],[11,'International collaboration, full counting','country',3,5],[12,'Author collaboration (≥3 papers), fractional counting','a',3,3,1],[13,'Author collaboration (≥1 paper), fractional counting','a',1,5,1]].forEach(([i,s,u,m,c,f])=>fig(i,s,()=>map(data,i<10?2:1,u,m,c,f)))
}
function paperZip(files){
 const enc=new TextEncoder(),parts=[],central=[],lut=Array.from({length:256},(_,i)=>{for(let k=0;k<8;k++)i=(i>>>1)^((i&1)?0xedb88320:0);return i})
 let pos=0,head=(...v)=>{let bytes=[];for(let x of v){bytes.push(x&255,x>>>8&255);if(Array.isArray(x))bytes.push(x>>>16&255,x>>>24&255)}return Uint8Array.from(bytes)}
 for(let [path,raw] of Object.entries(files)){
 let a=typeof raw==='string'?enc.encode(raw):raw,name=enc.encode(path),crc=-1
 for(let x of a)crc=(crc>>>8)^lut[(crc^x)&255]
 let fields=[20,0,0,0,33,[~crc],[a.length],[a.length],name.length,0]
 let h=head([0x04034b50],...fields)
 parts.push(h,name,a);central.push(head([0x02014b50],20,...fields,0,0,0,[0],[pos]),name);pos+=h.length+name.length+a.length
 }
 let n=central.length/2
 return new Blob([...parts,...central,head([0x06054b50],0,0,n,n,[sum(central.map(x=>x.length))],[pos],0)])
}
function paperWord(doc){
 const xml='<?xml version="1.0" encoding="UTF-8" standalone="yes"?>',ns='http://schemas.openxmlformats.org/',rel=ns+'officeDocument/2006/relationships',base=ns+'drawingml/2006/',bin=s=>Uint8Array.from(atob(s),x=>x.charCodeAt(0)),rels=a=>xml+'<Relationships xmlns="'+ns+'package/2006/relationships">'+a.map(([id,t,path])=>'<Relationship Id="'+id+'" Type="'+rel+'/'+t+'" Target="'+path+'"/>').join('')+'</Relationships>'
 let files={'word/styles.xml':bin(paperStyle),'_rels/.rels':rels([['doc','officeDocument','word/document.xml']]),'[Content_Types].xml':xml+'<Types xmlns="'+ns+'package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="png" ContentType="image/png"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/><Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/></Types>'}
 let links=[['styles','styles','styles.xml']],body=''
 function para(t,k='body',keep=false){
 let style={title:'Heading4',major:'SAP-Level1HeadingSingleline',minor:'SAP-Paragraph',body:'IJOPCMBody',caption:'SAP-TableHeadingSingleline'}[k]||'Normal',bold=['major','minor','title','caption','head'].includes(k),size=({title:34,major:26,minor:23,head:16,cell:16,note:18,caption:20})[k]||22,cell=['cell','head'].includes(k)
 let text=esc(t).replace(/[\x00-\x08\x0b\x0c\x0e-\x1f\ufffe\uffff]/g,'').replace(/\r?\n/g,'</w:t><w:br/><w:t xml:space="preserve">')
 return '<w:p><w:pPr><w:pStyle w:val="'+style+'"/>'+(keep||bold&&!cell?'<w:keepNext/>':'')+'<w:spacing w:before="'+(cell?30:bold?140:50)+'" w:after="'+(cell?30:100)+'" w:line="260" w:lineRule="auto"/><w:ind w:left="0" w:firstLine="0"/><w:jc w:val="'+(['title','center'].includes(k)?'center':'left')+'"/></w:pPr><w:r><w:rPr><w:rFonts w:ascii="Times New Roman" w:hAnsi="Times New Roman"/>'+(bold?'<w:b/>':'')+'<w:color w:val="'+(k==='note'?'435955':'162626')+'"/><w:sz w:val="'+size+'"/></w:rPr><w:t xml:space="preserve">'+text+'</w:t></w:r></w:p>'
 }
 for(let x of doc.flatMap(b=>b.kind==='tbl'&&b.head.length>8?Array.from({length:Math.ceil((b.head.length-1)/7)},(_,j)=>{let a=[0,...Array.from({length:Math.min(7,b.head.length-1-j*7)},(_,k)=>1+j*7+k)];return {...b,i:1000+b.i,label:b.label+' ('+(j+1)+')',head:a.map(k=>b.head[k]),rows:b.rows.map(r=>a.map(k=>r[k]??'—'))}}):[b])){
 if(x.kind==='tbl'){
 let w=({5:[1300,1000,1150,1350,1150,1150,950,950],6:[2450,850,930,1150,1080,1080,730,730],7:[2150,1350,640,800,1080,940,940,550,550],8:[1460,1510,1110,560,690,970,850,850,500,500],9:[2360,670,910,2150,1010,900,1000],10:[6100,2900],11:[550,1720,4000,740,770,1220]})[x.i]||Array(x.head.length).fill(Math.floor(9000/x.head.length))
 if(w.length!==x.head.length)w=Array(x.head.length).fill(Math.floor(9000/x.head.length))
 w=w.map(v=>Math.floor(v*9000/w.reduce((a,b)=>a+b,0)))
 body+=para(x.label,'caption')+'<w:tbl><w:tblPr><w:tblW w:w="9000" w:type="dxa"/><w:tblLayout w:type="fixed"/><w:tblCellMar><w:left w:w="50" w:type="dxa"/><w:right w:w="50" w:type="dxa"/></w:tblCellMar></w:tblPr><w:tblGrid>'+w.map(v=>'<w:gridCol w:w="'+v+'"/>').join('')+'</w:tblGrid>'
 ;[x.head,...x.rows].forEach((r,j)=>{body+='<w:tr><w:trPr><w:cantSplit/>'+(j?'':'<w:tblHeader/>')+'</w:trPr>'+r.map((v,i)=>'<w:tc><w:tcPr><w:tcW w:w="'+w[i]+'" w:type="dxa"/><w:shd w:fill="'+(!j?'CFE4DF':j%2?'FFFFFF':'F0F5F4')+'"/></w:tcPr>'+para(v,j?'cell':'head',!j)+'</w:tc>').join('')+'</w:tr>'})
 body+='</w:tbl>'+para(x.note,'note')
 }else if(x.kind==='fig'){
 if(x.src){
 let id='fig'+x.i,path='media/'+id+'.png',dim='cx="5630000" cy="'+Math.round(5630000*x.height/780)+'"'
 files['word/'+path]=bin(x.src.split(',')[1]);links.push([id,'image',path])
 body+='<w:p><w:pPr><w:keepNext/><w:jc w:val="center"/></w:pPr><w:r><w:drawing><wp:inline><wp:extent '+dim+'/><wp:docPr id="'+x.i+'" name="'+id+'"/><a:graphic><a:graphicData uri="'+base+'picture"><pic:pic><pic:nvPicPr><pic:cNvPr id="'+x.i+'" name="'+id+'.png"/><pic:cNvPicPr/></pic:nvPicPr><pic:blipFill><a:blip r:embed="'+id+'"/><a:stretch><a:fillRect/></a:stretch></pic:blipFill><pic:spPr><a:xfrm><a:off x="0" y="0"/><a:ext '+dim+'/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></pic:spPr></pic:pic></a:graphicData></a:graphic></wp:inline></w:drawing></w:r></w:p>'
 }
 body+=para(x.label,'caption')+para(x.note,'note')
 }else body+=para(x.text,x.kind)
 }
 files['word/_rels/document.xml.rels']=rels(links)
 files['word/document.xml']=xml+'<w:document xmlns:w="'+ns+'wordprocessingml/2006/main" xmlns:r="'+rel+'" xmlns:wp="'+base+'wordprocessingDrawing" xmlns:pic="'+base+'picture" xmlns:a="'+base+'main"><w:body>'+body+'<w:sectPr><w:pgSz w:w="11907" w:h="16840"/><w:pgMar w:top="1440" w:right="1440" w:bottom="1440" w:left="1440" w:header="720" w:footer="720" w:gutter="0"/></w:sectPr></w:body></w:document>'
 return paperZip(files)
}

// Full report uses the active corpus and the existing analysis routines.
// The manuscript's exclusions never enter this builder.
function paperFullReport(base,p){
 const doc=[],en=p.lang==='en',tr=(a,b)=>en?b:a
 let t=0,f=0
 const add=(text,kind='body')=>doc.push({kind,text:String(text??'')})
 const h=(a,b)=>add(tr(a,b),'major')
 const tab=(name,head,rows,note='')=>{if(!rows.length){add(name+': '+tr('Belum tersedia.','Unavailable.'));return}doc.push({kind:'tbl',i:100+(++t),label:'Table '+t+'. '+name,head,rows:rows.map(r=>head.map((_,i)=>r[i]??'—')),note})}
 add((filename?'':'[SIMULASI / SIMULATED DATA] ')+tr('Laporan Lengkap Bibliometrik','Full Bibliometric Report'),'title')
 add('ATLAS Biblio 1.1.0 Beta · Reporting Standard v1.0','center')
 add(p.title||tr('Judul belum diisi','Title not entered'));add(p.author||tr('Penulis belum diisi','Author not entered'))
 add(tr('Dokumen kerja hasil aktif. Narasi teknis tabel templat dipertahankan dalam bahasa Inggris. Audit independen belum dinyatakan lulus.','Working report of active results. Technical template labels remain in English. No claim of completed independent audit.'))
 h('Sumber dan ruang lingkup','Sources and scope')
 tab('Sources',['Format','Imported records'],fileset.map(x=>[x.format,x.raw]),'File names omitted from publication output.')
 tab('Scope',['Parameter','Value'],[['Documents',data.length],['Publication window',start+'–'+end],['Citation reference year',referenceYear],['Filters',JSON.stringify(filters)],['Thesaurus',ruleText||'None'],['Template map frequency',p.min],['Search date',p.date||'—'],['Database',p.database||'—'],['Query',p.query||'—'],['Eligibility',p.screen||'—']])
 tab('Import and metadata audit',['Indicator','Value'],auditIntegrity())
 const th=thAuditSnapshot();tab('Thesaurus cleaning impact (current scope)',['Measure','Value'],Object.entries(th.metrics));add('Cleaning mode: '+th.mode+'; settings: '+JSON.stringify(th.options||{})+'. Scope: original deduplicated keyword fields versus current rules; document-level counts.');tab('Thesaurus session audit',['Time','Action','Rules before','Rules after','Period','Documents','Unique terms before','Unique terms after'],th.history.map(x=>[x.time,x.action,x.beforeRules,x.afterRules,x.years.join('–'),x.documents,x.metrics.before,x.metrics.after]),'Session history only, including previous scopes; not a validation of semantic equivalence.')
 h('Indikator, distribusi, dan peta','Indicators, distributions and maps')
 // Keep all base result tables and maps (including unavailable captions).
 let inResults=false
 for(let x of base){
 if(x.kind==='major'&&x.text==='RESULTS')inResults=true
 if(x.kind==='major'&&x.text==='DISCUSSION')break
 if(x.kind==='fig')doc.push({...x,i:++f,label:x.label.replace(/^Figure \d+\./,'Figure '+f+'.')})
 else if(inResults){if(x.kind==='tbl')doc.push({...x,label:x.label.replace(/^Table \d+\./,'Table '+(++t)+'.')});else doc.push(x)}
 }
 add(tr('Tabel templat memuat peringkat teratas sesuai judul. Rincian seluruh kelompok tercatat berikut ini.','Template tables retain their stated ranking limits. Full recorded group frequencies follow.'))
 for(let [name,fn] of [['Authors',d=>d.a],['Sources',d=>d.s?[d.s]:[]],['Institutions',d=>d.org],['Countries',d=>d.country],['Author keywords',d=>d.ak],['Index keywords',d=>d.ik]]){
 tab(name,['Group','Documents','Citation sum (known counts)'],paperGroups(data,d=>fn(d)||[]).map(([k,ds])=>[k,ds.length,paperMetrics(ds)[2]]),'Whole document counting; groups overlap. Missing citation counts excluded.')
 }
 h('Pertumbuhan dan referensi','Growth and reference analysis')
 tab('Annual production and citations',['Year','Documents','Cumulative','Known citations','Mean','Mean per year','Known records'],annualSeries(),'Citation mean uses records with known counts; age includes publication year.')
 if(counts.length<=200){let g=growthStats(counts.map(x=>x[1].length));tab('Growth statistics',['Measure','Value'],Object.entries(g).map(([k,v])=>[k,v==null||!Number.isFinite(v)?'—':v]),'CAGR and exponential growth are proportions; doubling and Sen slope follow the existing growth module. Mann–Kendall p reported only under the module conditions.')}
 else add('Growth statistics omitted: more than 200 annual intervals; use the dedicated growth view.')
 let ref=analyzeReferences(data)
 tab('RPYS — full reference-year range',['Year','References','Five-year median','Deviation'],ref.values,'Year extraction and local links follow the existing reference module; missing years excluded. Edge deviations unavailable.')
 tab('Referenced sources',['Source','References'],ref.sources,'Names inferred from reference text or matched local metadata. Verify source variants.')
 add('Reference entries: '+ref.total+'; valid reference years: '+ref.ages.length+'; recognized source entries: '+ref.matched+'.')
 h('Pemeriksaan dan reproduksibilitas','Checks and reproducibility')
 tab('Internal checks',['Check','ATLAS','Control','Status'],auditInternal())
 for(let k of [39,40,41,42]){
 let a=auditState[k];add(pages[k]+': '+(a?tr('Hasil sesi aktif tercatat; lihat rincian.','Active-session result recorded; review details.'):tr('Belum diuji pada ruang lingkup aktif.','Not run for current scope.')))
 if(a?.summary?.length)tab(pages[k]+' summary',['Measure','Value'],a.summary)
 if(a?.head&&a?.rows?.length)tab(pages[k],a.head,a.rows)
 }
 for(let k of ['subsample','bootstrap']){let a=auditState.samples?.[k];add(k+': '+(a?a.valid+' / '+a.rows.length+' valid; median ARI '+(a.medianARI??'—'):'Not run'))}
 let active=tuneCurrent()
 add(active?'Active map configuration: '+JSON.stringify(active.options):'No active tuned map. Template-generated maps have separate parameters.')
 if(active?.current)add('Active partition: '+active.current.k+' groups; Q '+active.current.q+'; sizes '+active.current.sizes.join(', '))
 h('Calon celah riset','Research gap candidates')
 let gap=window.biblioGapSnapshot?.()
 if(gap){add('N='+gap.N+'; terms='+gap.terms.length+'; pairs='+gap.pairs.length+'; candidates='+gap.candidates.length+'; field='+gap.field+'; min='+gap.min+'; max='+gap.max+'; correction='+gap.method+'; alpha='+gap.alpha)
 tab('Exploratory candidates',['Term A','Term B','Expected','Observed','O/E','p','q'],gap.candidates.map(r=>[r.a,r.b,r.expected,r.observed,r.ratio,r.p,r.q]),'One-sided hypergeometric deficit with multiplicity correction. Zero probability may indicate numerical underflow. Candidates require substantive verification.')
 if(!gap.candidates.length)add('No pair meets the selected candidate criteria.')
 }else add(tr('Belum tersedia untuk ruang lingkup aktif. Jalankan menu Calon Celah Riset.','No current-scope result. Run the Research Gap menu.'))
 h('Keterbatasan dan interpretasi','Limitations and interpretation')
 add(p.discuss||tr('Interpretasi peneliti belum diisi.','Researcher interpretation not entered.'))
 add(p.limits||tr('Keterbatasan spesifik belum diisi.','Study-specific limitations not entered.'))
 add(p.future||tr('Agenda riset belum diisi.','Future agenda not entered.'))
 add('Coverage note: this document includes template analyses, import audit, recorded validation comparisons, map summary and current gap candidates. Other dashboard analyses (e.g. projections, thematic evolution, three-field plots) require their individual exports. Bibliometric associations do not establish causality, quality or novelty.')
 add('References supplied by researcher: '+(p.refs||'—'))
 return doc
}
