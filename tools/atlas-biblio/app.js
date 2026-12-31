const $=s=>document.querySelector(s),esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;'),fmt=n=>n.toLocaleString('id-ID')
const paths=['M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z','M5 2h10l4 4v16H5zM14 2v6h5M9 12h6M9 16h6','M15 8a4 4 0 1 1-8 0 4 4 0 0 1 8 0M3 21a8 7 0 0 1 16 0M18 5q5 3 0 6M20 15l2 5','M4 3h16v18H4zM8 3v18M12 8h5','M3 21V3M3 21h19M7 15l5-6 4 3 6-9','M3 3h9l10 10-9 9L3 12zM8 7v1','M8 5a3 3 0 1 1-6 0 3 3 0 1 1 6 0M22 10a3 3 0 1 1-6 0 3 3 0 1 1 6 0M12 19a3 3 0 1 1-6 0 3 3 0 1 1 6 0M8 6l8 3M6 8l2 8M17 13l-6 4','M12 2v14M6 10l6 6 6-6M3 16v5h18v-5','M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M12 11v6M12 7v1','M12 16V2M6 8l6-6 6 6M3 15v6h18v-6','M3 13V5h7v8l-4 6H3l3-6zM14 13V5h7v8l-4 6h-3l3-6z','M3 9V3h6M15 3h6v6M21 15v6h-6M9 21H3v-6']
const icon=i=>'<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="'+paths[i]+'"/></svg>'
const pages=['Ringkasan','Dokumen','Penulis','Sumber','Tren publikasi','Kata kunci','Peta jaringan','Ekspor hasil','Panduan'],colors=['#059b91','#557be4','#ef9841','#9562d9']
$('footer').innerHTML='<button onclick="popup(1)">'+icon(8)+'Panduan</button>'
$('#upload').insertAdjacentHTML('afterbegin',icon(9))
let all=[],data,years,counts,keys,authors,sources,page=0,start,end,filename='',rows,headers
function sample(){
let seed=37,r=()=>((seed=seed*16807%2147483647)/2147483647),pick=a=>a[Math.floor(r()*a.length)]
let groups=['Sustainable tourism|Ecotourism|Sustainability|Local community|Conservation|Green travel|Resilience|Climate|Rural tourism|Biodiversity|Carrying capacity|Nature|Green hotels|Heritage|Livelihood|Waste|Environment|Culture|Local food|Participation|Policy|Community tourism|Agrotourism','Digital marketing|Social media|Artificial intelligence|Online reviews|eWOM|Digital platforms|Influencers|Smart tourism|Big data|Technology|Virtual reality|Instagram|TikTok|Content|Chatbots|Engagement|Branding|Analytics|Adoption|Innovation|Mobile apps|Metaverse|Travel apps','Tourist behavior|Satisfaction|Loyalty|Destination image|Motivation|Trust|Experience|Revisit intention|Perception|Emotion|Quality|Attitude|Value|Decision|Service|Memory|Authenticity|Risk|Choice|Expectations|Demand|Hospitality|Brand equity','Wellness tourism|Well-being|Mindfulness|Spiritual tourism|Health|Relaxation|Meditation|Retreat|Yoga|Spa|Happiness|Recovery|Leisure|Healing|Therapy|Lifestyle|Pilgrimage|Balance|Fitness|Mental health|Self-care|Peace|Recreation'].map(s=>s.split('|'))
let names=Array.from({length:920},(_,i)=>'Penulis '+(i+1))
all=[];filename='';[31,49,68,95,87,139,165,221,249,318].forEach((n,t)=>{for(let j=0;j<n;j++){
let g=pick(groups),k=new Set([g[0],g[1+Math.floor(r()**2*22)],pick(g),pick(g)]);if(r()<.24)k.add(pick(groups)[0])
all.push({title:[...k].slice(0,2).join(' & ')+' — Studi '+(all.length+1),y:t+2016,a:[...new Set([pick(names),pick(names),pick(names)])],s:'Jurnal Simulasi '+(1+Math.floor(r()*42)),c:Math.floor(r()*29),k:[...k]})}})
all.forEach((d,i)=>{d.doi='10.0000/demo.'+i;d.country=['Indonesia','Malaysia','Thailand','Jepang','Australia'].slice(i%4,i%4+1+(i%3===0));d.org=['Universitas Simulasi '+(i%23+1)];d.refs=[1985+i%30,1998+i%12,i%3?2001:1990+i%21].map(y=>'Studi contoh ('+y+'), Jurnal Simulasi '+(1+y%11)+', V2, P5');if(i>30)d.refs.push('doi:10.0000/demo.'+Math.floor(i/3))})
all.forEach((d,j)=>{let u=r(),size=u<.19?1:u<.53?2:u<.79?3:u<.92?4:u<.98?5:6+Math.floor(4*r());if(d.y>=2022&&r()<.24)size++
d.a=d.a.slice(0,size);while(d.a.length<size){let name=pick(names);if(!d.a.includes(name))d.a.push(name)}
let pool=['Indonesia','Malaysia','Thailand','Japan','Australia','India','United States','United Kingdom','South Korea','China','France','Canada','Germany','Netherlands','Brazil','South Africa','New Zealand','Singapore','Italy','Spain']
let chooseCountry=()=>pool[Math.floor(r()**1.65*pool.length)]
d.country=[chooseCountry()];if(size>1&&r()<.19+(d.y-2016)*.03){let nc=size>2&&r()<.16?3:2;while(d.country.length<nc){let country=chooseCountry();if(!d.country.includes(country))d.country.push(country)}}
d.country=d.country.map(countryName);d.cor=d.country[j%d.country.length];d.occ={};d.a.forEach((a,u)=>{let k=d.country[u%d.country.length];d.occ[k]=(d.occ[k]||0)+1});d.ak=[...d.k];d.ik=j%4===0?d.k.slice(1,3):[];d.abstract=j%47?'Abstrak simulasi '+(j+1):'';d.oa=j%4===0?'Gold':j%12===1?'':'Closed';d.type=j%5?'Article':'Review';d.lang=j%7?'English':'Indonesian'})
fileset=[{name:'Pariwisata dan keberlanjutan',format:'Simulasi',records:all,raw:all.length,size:0,demo:true}];rebuild(0)}
function reset(){original=all;rebuild(0)}
function rank(d,f){let m=new Map;for(let x of d)for(let v of x[f])m.set(v,(m.get(v)||0)+1);return [...m].sort((a,b)=>b[1]-a[1])}
function go(i){if(studioLinks.includes(location.hash.slice(1)))history.replaceState(null,"",location.pathname+location.search);$('aside').classList.remove('open');if(i===7&&all.length)return popup(2);if(!all.length&&(i<37||i===49)&&![27,28,29,9,30,31].includes(i))i=9;page=i;window.scrollTo(0,0)
syncMenu(i)
if(i!==6&&location.hash==="#vos")history.replaceState(null,"",location.pathname+location.search);if(i===27)return citationPage();if(location.hash==="#cite")history.replaceState(null,"",location.pathname+location.search);
$('#crumb').textContent=pages[i];$('#tag').textContent=!all.length?'Proyek kosong':filename?'●　Data lokal':'●　Data contoh'
if(typeof auditState!=='undefined'&&auditState.scope)checkScope()
data=all.filter(d=>d.y>=start&&d.y<=end);years=[...new Set(all.map(d=>d.y))].sort((a,b)=>a-b)
let buckets=new Map;for(let d of data){if(!buckets.has(d.y))buckets.set(d.y,[]);buckets.get(d.y).push(d)}counts=Array.from({length:end-start+1},(_,j)=>[start+j,buckets.get(start+j)||[]])
keys=rank(data,'k');authors=rank(data,'a');sources=rank(data.map(d=>({s:d.s?[d.s]:[]})),'s')
let sel=(v,from)=>'<select aria-label="'+(from?'Tahun awal':'Tahun akhir')+'" onchange="'+(from?'start':'end')+'=+this.value;go(page)">'+years.filter(y=>from?y<=end:y>=start).map(y=>'<option '+(v===y?'selected':'')+'>'+y+'</option>').join('')+'</select>'
$('section').innerHTML='<div class=row><div><h1>'+pages[i]+'</h1><p>'+esc(filename||'Pariwisata dan keberlanjutan')+'　·　'+fmt(data.length)+' dokumen</p></div><div class=row>'+sel(start,true)+' – '+sel(end,false)+'</div></div><div id=view></div>'
let v=$('#view')
if(ruleText&&ruleText===greenRules&&i!==10)v.insertAdjacentHTML('beforebegin','<p class="thWarning">Tesaurus Green Marketing aktif · green products → green product · Greece, India dan China dikeluarkan dari kata kunci. <button onclick="go(10)">Tinjau 6 aturan</button></p>')
$('#activeCount').textContent=fmt(data.length)+' dokumen aktif';if(i===28||i===29)return welcome(i)
if(i===30||i===31)return importsView()
if(i===49)return researchGapView()
if(i>=46)return paperView(i)
if(i>=37)return validationView(i)
if(i>=32)return extraPage(i)
if(i===1)return docView();if(i===5)return topicView();if(i===14)return referenceView();if(i===15)return statsView();if(i===12)return collaborationView();if(i===13)return countryView();if(i===2||i===3)return impactView(i);if(i===9)return importsView();if(i===4)return growthView();if(i===11)return forecastView();if(i>=17&&i<=24)return studio(i);if(i===6)return vosPage();if(i>=16)return visualize(i);if(i)return moduleView(i);if(!i)v.innerHTML=(notice?note(esc(notice)):'')+summaryView()+'<div class=grid>'+network()+'<article><div class=row><h2>Tren publikasi</h2><button class=link onclick="go(4)">Detail ↗</button></div>'+plot(0,true)+'</article><article><div class=row><h2>Kata kunci teratas</h2><button class=link onclick="go(5)">Lihat semua ↗</button></div>'+table(['Kata kunci','Dokumen'],keys.slice(0,5),true)+'</article></div>'
else if(i===6)v.innerHTML=network()
else{[headers,rows]=dataset(i);v.innerHTML='<article class=wide>'+(i===4?plot(0,true):'')+'<div class=row><input placeholder="Cari…" oninput="show(this.value)"><button onclick="csv(page)">'+icon(7)+'Unduh CSV</button></div><div id=list></div></article>';show('')}
if(!i)overviewMap()
}
function metric(d,j){return j===0?d.length:j===1?new Set(d.flatMap(x=>x.a)).size:j===2?d.some(x=>x.c!==null)?d.reduce((s,x)=>s+x.c,0):'—':new Set(d.map(x=>x.s).filter(Boolean)).size}
function dataset(i){return [null,[['Judul','Tahun','Sumber','Penulis','Kata kunci','Sitasi'],data.map(d=>[d.title,d.y,d.s,d.a.join('; '),d.k.join('; '),d.c??''])],[['Penulis','Dokumen'],authors],[['Sumber','Dokumen'],sources],[['Tahun','Dokumen'],counts.map(([y,d])=>[y,d.length])],[['Kata kunci','Dokumen'],keys]][i]}
function table(h,r,bars=false){return '<table><tr>'+h.map(x=>'<th>'+x+'</th>').join('')+'</tr>'+r.map(a=>'<tr>'+a.map((x,i)=>'<td>'+(bars&&i?'<span style="display:inline-block;height:6px;border-radius:4px;background:#18ad9f;margin-right:10px;width:'+x/r[0][1]*45+'%"></span>':'')+esc(x)+'</td>').join('')+'</tr>').join('')+'</table>'+(r.length?'':'<p>Data tidak tersedia.</p>')}
function show(q,n=0){let r=rows.filter(a=>a.join(' ').toLowerCase().includes(q.toLowerCase()));$('#list').innerHTML=table(headers,r.slice(n,n+50))+'<div class=row><button '+(n?'':'disabled')+' onclick="show((page===10?$(\'#thActive\') : $(\'#view input\')).value,'+(n-50)+')">Sebelumnya</button>'+Math.min(n+1,r.length)+'–'+Math.min(n+50,r.length)+' / '+r.length+'<button '+(n+50>=r.length?'disabled':'')+' onclick="show((page===10?$(\'#thActive\') : $(\'#view input\')).value,'+(n+50)+')">Berikutnya</button></div>'}
function plot(j,b=false){let a=counts.map(([y,d])=>+metric(d,j)||0),m=Math.max(...a,1),step=Math.ceil(m/4),c=colors[j],id='g'+j+b,x=i=>a.length===1?178:34+i*304/(a.length-1),y=v=>144-v*32/step,pts=a.map((v,i)=>x(i)+','+y(v)).join(' ')
return '<svg class="'+(b?'trend':'spark')+'" viewBox="0 0 350 172"><defs><linearGradient id="'+id+'" x2="0" y2="1"><stop stop-color="'+c+'" stop-opacity=".26"/><stop offset="1" stop-color="'+c+'" stop-opacity=".015"/></linearGradient></defs>'+(b?[0,1,2,3,4].map(i=>'<path d="M32 '+y(i*step)+'h310" stroke="#dce6eb" stroke-dasharray="4 3"/><text x="27" y="'+(y(i*step)+4)+'" text-anchor="end" font-size="11" fill="#708195">'+i*step+'</text>').join(''):'')+'<polygon points="'+x(0)+',144 '+pts+' '+x(a.length-1)+',144" fill="url(#'+id+')"/><polyline fill="none" points="'+pts+'" stroke="'+c+'" stroke-width="'+(b?2.7:8)+'" stroke-linejoin="round"/>'+a.map((v,i)=>'<circle cx="'+x(i)+'" cy="'+y(v)+'" r="'+(b?3.7:4)+'" fill="'+c+'" stroke="white"><title>'+counts[i][0]+' · '+v+'</title></circle>'+(b&&i%Math.ceil(a.length/6)===0?'<text x="'+x(i)+'" y="165" font-size="11" fill="#708195" text-anchor="middle">'+counts[i][0]+'</text>':'')).join('')+'</svg>'}
function network(){return '<article class="map '+(page?'wide':'')+'"><div class=row><h2>Jaringan kata kunci</h2><button class=icon title="Ubah tampilan" onclick="go('+(page?0:6)+')">'+icon(11)+'</button></div><p>Ko-kemunculan kata kunci dalam dokumen</p><div class=chart></div><div class=legend></div></article>'}
let zoom=1
function scale(f){zoom=f?Math.min(4,Math.max(.6,zoom*f)):1;$('.chart svg').style.transform='scale('+zoom+')'}
function save(name,body,type){let a=document.createElement('a');a.href=URL.createObjectURL(new Blob([body],{type}));a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)}
function csvSafe(value){let s=String(value??'');return (typeof value==='number'&&Number.isFinite(value)||/^-\d+(?:[.,]\d+)?$/.test(s))?s:/^[\s\u0000-\u001f\u007f-\u009f\u200b-\u200f\u202a-\u202e\u2060-\u206f\ufeff]*[=+@＝＋＠－-]|^[\t\r\n]/u.test(s)?"'"+s:s}
function csvCell(value){return '"'+csvSafe(value).replaceAll('"','""')+'"'}
function csv(i,custom=false){let [h,r]=custom?[headers,rows]:dataset(i);save((i===1?'Dokumen':pages[i])+'.csv','\uFEFF'+[h,...r].map(a=>a.map(csvCell).join(',')).join('\r\n'),'text/csv')}
function popup(i){let d=$('dialog');d.innerHTML='<div class=row><h2>'+['Impor data','Panduan analisis','Ekspor hasil'][i]+'</h2><button onclick="$(\'dialog\').close()">×</button></div>'+[
'<p>Pilih CSV Scopus berformat UTF-8 dengan kolom Title dan Year. Sertakan Authors, Source title, Cited by, dan Author Keywords untuk hasil lengkap. Pisahkan penulis dan kata kunci dengan titik koma.</p><input type=file accept=".csv" onchange="read(this.files[0])"><p id=error></p><p>Data diproses di peramban. Impor mengganti data aktif. Memuat ulang halaman akan mengembalikan contoh.</p><button onclick="sample();$(\'dialog\').close()">Gunakan data contoh</button>',
'<p>Mulai dari Beranda dengan mengimpor berkas atau mencoba data simulasi. Ringkasan Data tersedia di Analisis Deskriptif. Simpan data bersih melalui Manajemen Data sebelum memuat ulang halaman. Pilih rentang tahun untuk menyaring semua analisis. Grafik kecil menunjukkan nilai per tahun yang tersedia.</p><p>Setiap baris bertahun valid dan berjudul dihitung sekali. Duplikat disisihkan otomatis saat impor. Penulis dan sumber dibedakan berdasarkan ejaan. Sitasi dijumlahkan dari nilai yang tersedia.</p><p>Peta memuat maksimal 60 kata kunci teratas. Ukuran simpul menunjukkan frekuensi dokumen. Garis menghubungkan kata yang muncul bersama. Sentuh simpul untuk melihat jumlahnya.</p><p>Warna menunjukkan komunitas berdasarkan modularitas. Tata letak menggunakan pendekatan VOS lokal. Lihat Peta Jaringan untuk rincian.</p>',
'<p>Unduh data sesuai periode aktif dalam format CSV.</p>'+[1,2,3,4,5].map(j=>'<button style="margin:4px" onclick="csv('+j+')">'+icon(7)+pages[j]+'</button>').join('')+($('.chart svg')?'<p><button onclick="save(\'Jaringan.svg\',$(\'.chart svg\').outerHTML.replace(/style=&quot;.*?&quot;/,\'\'),\'image/svg+xml\')">Unduh peta SVG</button></p>':'')][i];d.showModal()}
function parse(t){
t=t.replace(/^\uFEFF/,'').replace(/\r\n?/g,'\n');
let counts={',':0,';':0,'\t':0},q=false,seen=false;
for(let i=0;i<t.length;i++){let c=t[i];if(c==='"'){if(q&&t[i+1]==='"')i++;else q=!q;seen=true}else if(!q&&c==='\n'){if(seen)break}else if(!q&&Object.hasOwn(counts,c)){counts[c]++;seen=true}else if(c.trim())seen=true}
let sep=['\t',',',';'].sort((a,b)=>counts[b]-counts[a])[0],a=[],r=[],v='',state=0;
function cell(){r.push(v.trim());v='';state=0}
function row(){cell();if(r.some(Boolean))a.push(r);r=[]}
for(let i=0;i<t.length;i++){let c=t[i];if(state===1){if(c==='"'){if(t[i+1]==='"'){v+='"';i++}else state=2}else v+=c;continue}
if(c===sep){cell();continue}if(c==='\n'){row();continue}
if(state===2){if(!c.trim())continue;throw Error('Karakter setelah penutup kutip CSV tidak valid.')}
if(c==='"'){if(v.trim())throw Error('Tanda kutip CSV tidak valid.');v='';state=1}else v+=c}
if(state===1)throw Error('Tanda kutip CSV tidak lengkap.');if(r.length||v||state===2)row();return a}
let original
Object.assign(pages,{1:'Dokumen & Sitasi',2:'Penulis, Lotka & Price',3:'Sumber & Bradford',4:'Produksi & Pertumbuhan',5:'Kata Kunci & Tren',9:'Data & Impor',10:'Thesaurus & Pembersihan',11:'Proyeksi',12:'Kolaborasi',13:'Negara & Institusi',14:'Referensi & RPYS',15:'Uji Statistik'})
const dec=x=>x.toLocaleString('id-ID',{maximumFractionDigits:2,useGrouping:false}),pct=x=>dec(x*100)+'%',note=t=>'<div class=note>'+t+'</div>'
function moduleView(i){
let title='',info='',body='',h=[],r=[],extra='',v=$('#view')
let annual=counts.map(([y,d])=>d.length),n=annual.length,known=data.filter(d=>d.a.length),multi=known.filter(d=>d.a.length>1)
switch(i){
case 10:return thView()
case 15:{
title='Uji binomial eksak dua sisi';info='Apakah proporsi dokumen dengan beberapa penulis berbeda dari 50%? H₀ menetapkan p = 0,5. H₁ menetapkan p ≠ 0,5. Taraf signifikansi 5%. Dokumen tanpa nama penulis dikeluarkan.'
let N=known.length,K=multi.length
if(!N){body=note('Isi kolom Authors.');break}
let p=binom(N,K)
body=note('Proporsi kolaborasi '+pct(K/N)+' ('+K+' dari '+N+'). Nilai p '+(p<.0001?'&lt; 0,0001':p.toFixed(4).replace('.',','))+'. '+(p<.05?'Tolak H₀.':'Bukti belum cukup untuk menolak H₀.'))+'<p>Uji mengasumsikan pengamatan independen dengan peluang kolaborasi yang sama. Tim yang berulang dapat melanggar asumsi ini. Ambang 50% adalah contoh pembanding. Hindari generalisasi dari data simulasi atau koleksi yang tidak representatif.</p>';break}
}
headers=h;rows=r
v.innerHTML='<article class=wide><h2>'+title+'</h2><p>'+info+'</p>'+body+(h.length?'<div class=row><input placeholder="Cari…" oninput="show(this.value)"><button onclick="csv(page,true)">'+icon(7)+'Unduh tabel CSV</button></div><div id=list></div>':'')+'</article>'
if(h.length)show('')
}
function binom(n,k){let log=-n*Math.LN2,s=0;for(let j=0;j<=Math.min(k,n-k);j++){if(j)log+=Math.log((n-j+1)/j);s+=Math.exp(log)}return Math.min(1,2*s)}
