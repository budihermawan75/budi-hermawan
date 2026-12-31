Object.assign(pages,{0:'Ringkasan Data',1:'Analisis Sitasi',2:'Penulis',3:'Sumber Publikasi',4:'Tren Publikasi',5:'Kata Kunci',7:'Ekspor Hasil',9:'Impor Data',10:'Tesaurus & Pembersihan Data',11:'Prediksi Publikasi',13:'Negara',23:'Awan Kata',24:'Galeri Grafik',25:'Laporan Analisis',28:'Beranda',29:'Tentang ATLAS Biblio',30:'Manajemen Data',31:'Pemeriksaan Kualitas Data',32:'Afiliasi',33:'Hukum Bibliometrik',34:'Dokumen',35:'Interpretasi Hasil',36:'Treemap',49:'Calon Celah Riset'})
const syncMenu=(()=>{
 const rail=$('#rail'),nav=$('nav'),toggle=$('#railToggle'),open=$('#menu'),mobile=matchMedia('(max-width:900px)')
 const groups=[
 ['01 · Data','#ebd09a','M4 6c0-4 16-4 16 0s-16 4-16 0v12c0 4 16 4 16 0V6M4 12c0 4 16 4 16 0',[9,30,31,10]],
 ['02 · Analisis Deskriptif','#7bdacf','M3 3v18h18M8 16v-5m5 5V5m5 11V8',[0,4,3,2,32,13,34,5]],
 ['03 · Analisis Lanjutan','#c8b4ff',paths[11],[33,1,12,14,15,11]],
 ['04 · Pemetaan Sains','#ffa28e','M8 7l7 4m-7 6 7-4M8 6a3 3 0 1 1-6 0 3 3 0 1 1 6 0M8 18a3 3 0 1 1-6 0 3 3 0 1 1 6 0M21 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0',[6,16,17,18,19,21,20,22,49]],
 ['05 · Visualisasi','#bce6a3',paths[0],[23,36,24]],
 ['06 · Keluaran','#cfbdf1','M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5',[35,7,25,26,27]],['07 · Validasi & Reproduksibilitas','#f4d89f','M12 2 3 6v6c0 5 5 8 9 10 4-2 9-5 9-10V6Z M8 12l3 3 5-6',[45,37,38,39,40,41,42,43,44]],
 ['08 · Artikel & Laporan','#f5c9b4',paths[1],[46,50,47,48,51,52]]]
 const glyph=d=>'<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+d+'"/></svg>'
 const home=glyph('M3 11 12 3l9 8M5 10v11h5v-7h4v7h5V10'),info=glyph('M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0M11 11h1v6m-1 0h3M12 7h.01')
 const arrow=glyph('M9 6l6 6-6 6')
 const item=i=>'<button data-id="'+i+'">'+(i===28?home:i===29?info:arrow)+'<span>'+esc(pages[i])+'</span></button>'
 nav.innerHTML='<div class=railMain>'+item(28)+item(29)+'<button id=railHelp>'+info+'Panduan</button></div><div class=railFind>'+glyph('M17 17l5 5M18 10A8 8 0 1 1 2 10a8 8 0 1 1 16 0')+'<input type=search id=railQuery placeholder="Cari menu…" aria-label="Cari menu" autocomplete=off></div><div class=railGroups>'+groups.map(([name,c,path,ids],j)=>'<div class=railGroup style="--tint:'+c+'"><button class=railTitle aria-expanded="'+(!j)+'" aria-controls="railList'+j+'"><span>'+glyph(path)+'</span>'+name+arrow+'</button><div class=railList id=railList'+j+(j?' hidden':'')+'>'+ids.map(item).join('')+'</div></div>').join('')+'<div id=railEmpty role=status hidden>Menu tidak ditemukan.</div></div>'
 $('footer').innerHTML='<span class=railLive></span><b id=activeCount></b>'
 const query=$('#railQuery'),sets=[...nav.querySelectorAll('.railGroup')],items=[...nav.querySelectorAll('button[data-id]')],expanded=new Set()
 function showMenu(on){
 rail.classList.toggle('open',on&&mobile.matches)
 document.body.classList.toggle('railOff',!on&&!mobile.matches)
 document.body.classList.toggle('railModal',on&&mobile.matches)
 $('main').inert=mobile.matches&&on
 open.setAttribute('aria-expanded',String(on))
 if(on)toggle.focus();else open.focus()}
 open.onclick=()=>showMenu(true);toggle.onclick=$('#railShade').onclick=()=>showMenu(false)
 mobile.addEventListener('change',()=>{document.body.classList.remove('railOff','railModal');rail.classList.remove('open');$('main').inert=false})
 function filter(){
 let q=query.value.trim().toLowerCase()
 for(let b of items)b.hidden=!!q&&!b.textContent.toLowerCase().includes(q)&&!b.closest('.railGroup')?.querySelector('.railTitle').textContent.toLowerCase().includes(q)
 $('#railHelp').hidden=!!q&&!('panduan info'.includes(q))
 sets.forEach((s,i)=>{
 let title=s.firstElementChild,list=s.lastElementChild,visible=!!list.querySelector('button:not([hidden])')
 s.hidden=!visible;list.hidden=!q&&!expanded.has(i);title.setAttribute('aria-expanded',String(!list.hidden))
 })
 $('#railEmpty').hidden=items.some(b=>!b.hidden)||!$('#railHelp').hidden
 }
 sets.forEach((s,j)=>s.firstElementChild.onclick=()=>{
 if(query.value){query.value='';expanded.add(j)}
 else if(expanded.has(j))expanded.delete(j);else expanded.add(j)
 filter()})
 query.oninput=filter
 query.onkeydown=e=>{if(e.key==='Enter'&&query.value.trim())(items.find(b=>!b.hidden)||$('#railHelp:not([hidden])'))?.click()}
 document.addEventListener('keydown',e=>{if(e.key!=='Escape'||$('dialog').open)return
 if(query.value&&document.activeElement===query){e.preventDefault();query.value='';filter()}
 else if(rail.classList.contains('open'))showMenu(false)})
 $('#railHelp').onclick=()=>{if(mobile.matches)showMenu(false);popup(1)}
 for(let b of items)b.onclick=()=>{if(+b.dataset.id===7){query.value='';filter()}if(mobile.matches)showMenu(false);go(+b.dataset.id)}
 return i=>{
 if(document.body.classList.contains('railModal'))showMenu(false)
 query.value=''
 if(i===28){expanded.clear();nav.scrollTop=0}
 sets.forEach((s,j)=>{let here=groups[j][3].includes(i);s.classList.toggle('current',here)
 if(here){expanded.clear();expanded.add(j)}})
 filter()
 items.forEach(b=>{let active=+b.dataset.id===i;b.classList.toggle('active',active);if(active)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current')})
 let active=nav.querySelector('.active')
 if(active&&active.offsetHeight){let a=active.getBoundingClientRect(),r=nav.getBoundingClientRect()
 if(a.top<r.top||a.bottom>r.bottom)nav.scrollTop+=a.top-r.top-80}
 }
})()

function welcome(i){
 const active=all.length>0
 let pts=Array.from({length:58},(_,j)=>{
 let k=j%4,t=j*2.4,r=8+Math.sqrt(j)*8
 return [[99,220,173,312][k]+r*Math.cos(t),[129,71,196,146][k]+r*Math.sin(t),['#f2d299','#89d8bc','#b7e7dc','#eeaf96'][k]]})
 let art='<svg aria-hidden="true" viewBox="0 0 400 270">'+pts.map(([x,y],j)=>pts.slice(j+1).map(([u,v])=>Math.hypot(x-u,y-v)<74?line(x,y,u,v,'#d6f7df',1,.32):'').join('')).join('')+pts.map(([x,y,c],j)=>'<circle cx="'+x+'" cy="'+y+'" r="'+(j<4?11:2+j%4)+'" fill="'+c+'"/>').join('')+'</svg>'
 $('section').innerHTML='<div class=atlasHero><div><small>ATLAS RESEARCH ANALYTICS SUITE</small><h1>'+(i===28?'ATLAS Biblio':'Tentang ATLAS Biblio')+'</h1><p><strong>Bibliometric Analysis &amp; Science Mapping</strong></p><p>Telusuri tren publikasi, jejaring kolaborasi, dan perkembangan tema dari koleksi ilmiah Anda.</p>Developed by <b>'+developerName+'</b>　·　Versi '+edition+'<br><span style="font-size:14px">Supported by <b>'+supportName+'</b></span></div>'+art+'</div>'+
 (i===29?'<article class=wide><h2>Pengembangan dan penggunaan</h2><p>ATLAS Biblio dikembangkan oleh <b>'+developerName+'</b> '+orcidAnchor+' sebagai bagian dari ATLAS Research Analytics Suite. Supported by <b>'+supportName+'</b> '+supportOrcidAnchor+'. ATLAS merupakan singkatan dari Advanced Tools for Learning, Analytics, and Scholarship.</p><p>Analisis berjalan di peramban. Simpan data bersih sebelum menutup atau memuat ulang halaman.</p><div class=toolbar><button onclick="aboutCite(true)">Privasi data</button><button onclick="aboutCite(false)">Riwayat versi</button><button onclick="go(27)">Cara Mengutip</button><a href="keterbatasan.html" target="_blank" rel="noopener">Dokumentasi keterbatasan ↗</a></div></article>':
 (active?'<article class="wide row"><div><h2>'+esc(filename||'Data contoh · Pariwisata dan keberlanjutan')+'</h2><p>'+fmt(data.length)+' dokumen aktif</p></div><button class=primary onclick="go(0)">Lanjutkan analisis →</button></article>':'')+
 '<h2 class=startHeading>'+(active?'Pilihan proyek':'Mulai penelitian')+'</h2><div class=startCards>'+
 [[9,'Impor Data','Gunakan ekspor Scopus, Web of Science, PubMed, atau berkas RIS.','go(9)'],[1,'Buka Proyek','Buka kembali CSV data bersih dari ATLAS Biblio. Filter dan pengaturan diatur ulang.','openSaved()'],[4,'Coba Data Contoh','Jelajahi simulasi penelitian pariwisata dan keberlanjutan.','trySample()']].map(([id,label,detail,fn])=>'<button onclick="'+fn+'">'+icon(id)+'<strong>'+label+'　↗</strong><span>'+detail+'</span></button>').join('')+'</div><input type=file accept=".csv" hidden id=savedCSV onchange="addFiles([...this.files],true)"><p class=startNote>Data diproses di peramban. Simpan CSV melalui Manajemen Data sebelum memuat ulang atau menutup halaman.</p>')
}
function allowSwitch(){return !filename||confirm('Ganti proyek aktif? Data yang belum disimpan akan hilang.')}
function openSaved(){if(allowSwitch())$('#savedCSV').click()}
function trySample(){if(!busy&&allowSwitch()){notice='';sample()}}
function extraPage(i){
 let v=$('#view')
 if(i===36)return studio(23)
 if(i===32){countryData=aggregatePlaces(data);placeQueries={};placePages={};v.innerHTML='<div class="growthGrid impact placeGrid">'+impactPanel(24,'Institusi paling produktif',geoBars(24))+placeTable(25)+'</div>';return}
 if(i===34){v.innerHTML=stTable(95,'Daftar dokumen',['Judul','Tahun','Penulis','Sumber','DOI'],data.map(d=>[d.title,d.y,d.a.join('; '),d.s,d.doi]));return}
 const card=(title,t,id)=>'<article class=wide><h2>'+title+'</h2><p>'+t+'</p><button onclick="go('+id+')">'+pages[id]+' →</button></article>'
 if(i===33){
 const a=impactData(data,true,end),s=impactData(data,false,end),l=a.length&&lotka(a),b=s.length&&bradford(s)
 v.innerHTML=card('Hukum Bradford',b?'Zona inti mencakup '+fmt(b.z[0])+' sumber dengan '+fmt(b.v[0])+' dokumen.':'Kolom sumber belum terisi.',3)+card('Hukum Lotka',l?'Eksponen estimasi untuk distribusi produktivitas penulis — '+fp(l.n)+'.':'Nama penulis belum tersedia.',2)+card('Hukum Price',l?fmt(l.core)+' penulis inti menyumbang '+pct(l.coreShare)+' dari seluruh kontribusi penulis.':'Nama penulis belum tersedia.',2)+card('Hukum Zipf','Bandingkan peringkat dan frekuensi kata kunci pada skala logaritmik.',5);return}
 const peak=counts.reduce((a,b)=>b[1].length>a[1].length?b:a),known=data.filter(d=>d.c!=null)
 v.innerHTML=card('Produksi ilmiah','Pada periode '+start+'–'+end+', jumlah publikasi tertinggi mencapai '+fmt(peak[1].length)+' dokumen ('+counts.filter(x=>x[1].length===peak[1].length).map(x=>x[0]).join(', ')+').',4)+card('Fokus penelitian',keys.length?'Kata kunci “'+esc(keys[0][0])+'” muncul dalam '+fmt(keys[0][1])+' dokumen ('+pct(keys[0][1]/data.length)+'). Frekuensi menunjukkan seberapa sering istilah digunakan dalam koleksi ini.':'Kata kunci belum tersedia.',5)+card('Cakupan sitasi',known.length?'Sebanyak '+fmt(known.length)+' dari '+fmt(data.length)+' dokumen memiliki data sitasi, dengan total '+fmt(sum(known.map(d=>d.c)))+' sitasi. Pertimbangkan usia publikasi saat membandingkan dokumen.':'Data sitasi belum tersedia.',1)
}
