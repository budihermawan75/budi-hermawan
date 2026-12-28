function accessLabel(val){
 let v=(val||'').trim().toLowerCase()
 if(/^(no|n|0|false|closed|closed access|non[- ]?oa|not open access|subscription|tertutup|tidak)$/.test(v))return 'Tertutup'
 if(/^(y|yes|true|1|oa|terbuka|akses terbuka)$/.test(v)||/\b(gold|green|bronze|hybrid|open access|diamond|gratis)\b/.test(v))return 'Akses terbuka'
 return 'Tidak diketahui'
}
function collectionStats(ds,ref){
 let n=ds.length,cited=ds.filter(d=>Number.isFinite(d.c)),c=cited.map(d=>d.c).sort((a,b)=>b-a),cum=0,h=0,g=0
 c.forEach((v,j)=>{cum+=v;if(v>=j+1)h=j+1;if(cum>=(j+1)**2)g=j+1})
 let ys=ds.map(d=>d.y).sort((a,b)=>a-b),first=ys[0],last=ys.at(-1),span=last-first+1,age=d=>ref-d.y+1
 let authorDocs=ds.filter(d=>d.a.length),single=authorDocs.filter(d=>d.a.length===1),geoDocs=ds.filter(d=>d.country.length),intl=geoDocs.filter(d=>d.country.length>=2),refs=ds.flatMap(d=>d.refs)
 let size=(arr,k)=>new Set(arr.flatMap(d=>d[k])).size,na='—',authors=size(ds,'a'),ak=size(ds,'ak'),ik=size(ds,'ik'),ns=new Set(ds.map(d=>d.s).filter(Boolean)).size,nc=size(ds,'country')
 let growth=span>1?(ys.filter(y=>y===last).length/ys.filter(y=>y===first).length)**(1/(span-1))-1:null
 let coverage=k=>ds.filter(d=>Array.isArray(d[k])?d[k].length:d[k]!==null&&d[k]!==undefined&&d[k]!=='').length
 let meta=Object.entries({a:'Penulis',title:'Judul',y:'Tahun',s:'Sumber',abstract:'Abstrak',ak:'Kata kunci penulis',ik:'Kata kunci indeks',org:'Afiliasi',country:'Negara terdeteksi',refs:'Referensi',c:'Jumlah sitasi',doi:'DOI'}).map(([k,s])=>{let m=coverage(k),q=m/n;return [s,fmt(m),fmt(n-m),pct(q),q>=.95?'Sangat baik':q>=.8?'Baik':q>=.5?'Cukup':'Kurang']})
 let raw=new Map
 for(let d of ds)for(let term of d.rawAk||d.ak){let key=term.trim().toLowerCase().replace(/\s+/g,' ');if(!raw.has(key))raw.set(key,new Set);raw.get(key).add(term)}
 let variants=sum([...raw.values()].map(s=>s.size-1))
 let cards=[
 ['Rentang waktu',first===last?String(first):first+'–'+last],
 ['Dokumen',fmt(n)],['Sumber unik',ns?fmt(ns):na],['Pertumbuhan tahunan',growth===null?na:pct(growth),'CAGR'],
 ['Penulis unik',authors?fmt(authors):na],['Penulis per dokumen',authors?dec(avgF(authorDocs.map(d=>d.a.length))):na],
 ['Kolaborasi internasional',geoDocs.length?pct(intl.length/geoDocs.length):na,geoDocs.length?fmt(intl.length)+' dari '+fmt(geoDocs.length)+' dok.':'Negara tidak tersedia'],
 ['Negara',nc?fmt(nc):na],['Total sitasi',c.length?fmt(cum):na,c.length<n?fmt(c.length)+' dok. dengan data':''],
 ['Sitasi per dokumen',c.length?dec(cum/c.length):na,c.length?'Median '+fmt(median(c)):''],
 ['Sitasi per tahun per dok.',c.length?dec(avgF(cited.map(d=>d.c/age(d)))):na,'Acuan '+ref],
 ['Usia rata-rata dokumen',dec(avgF(ds.map(age)))+' th'],
 ['Indeks h koleksi',c.length?fmt(h):na,c.length?'g = '+g+' · m = '+dec(h/span):''],
 ['Referensi total',refs.length?fmt(refs.length):na,refs.length?fmt(new Set(refs.map(s=>s.toLowerCase().replace(/\s+/g,' ').trim())).size)+' unik · '+dec(refs.length/n)+'/dok.':''],
 ['Kata kunci penulis unik',ak?fmt(ak):na,ak?fmt(variants)+' varian ejaan disatukan':''],
 ['Kata kunci indeks unik',ik?fmt(ik):na],['Dokumen penulis tunggal',authors?fmt(single.length):na,authors?fmt(size(single,'a'))+' penulis unik':''],
 ['Dokumen per penulis',authors?(authorDocs.length/authors).toLocaleString('id-ID',{maximumFractionDigits:3}):na]]
 return {cards,meta}
}
function categoryRows(field){
 let groups=new Map
 for(let d of data){let s=field==='oa'?accessLabel(d.oa):d[field]||'Tidak diketahui';groups.set(s,(groups.get(s)||0)+1)}
 return [...groups].sort((a,b)=>b[1]-a[1])
}
function ringChart(field,title,i,raw=categoryRows(field),denom=data.length){
 let items=raw.length<=6?raw:raw.slice(0,5).concat([['Lainnya',sum(raw.slice(5).map(a=>a[1]))]])
 fcTables[i]=[[title,i===23?'Dokumen–negara':'Dokumen','Proporsi'],...raw.map(([s,v])=>[s,v,pct(v/denom)])]
 let hue=(s,j)=>s==='Tidak diketahui'?'#8296aa':s==='Tertutup'?'#3466d9':s==='Akses terbuka'?'#059a81':['#3569db','#099d8c','#d9853c','#835ec4','#b85473','#758549'][j],offset=0,body=''
 items.forEach(([s,v],j)=>{
 let f=v/denom,c=hue(s,j),angle=(offset+f/2)*Math.PI*2-Math.PI/2
 body+='<circle cx="210" cy="130" r="95" transform="rotate(-90 210 130)" fill="none" pathLength="100" stroke="'+c+'" stroke-width="40" stroke-dasharray="'+(100*f)+' '+(100-100*f)+'" stroke-dashoffset="'+(-100*offset)+'"><title>'+esc(s)+' · '+fmt(v)+' ('+pct(f)+')</title></circle>'
 if(f>=.075&&f<1)body+=txt(210+95*Math.cos(angle),135+95*Math.sin(angle),pct(f),'middle',15)
 offset+=f
 body+='<rect x="22" y="'+(267+26*j)+'" width="12" height="12" rx="3" fill="'+c+'"/>'+txt(43,279+26*j,short(s,30),'start',15)+txt(397,279+26*j,pct(f),'end',15)
 })
 body+=txt(210,132,fmt(denom),'middle',28)+txt(210,154,i===23?'dokumen–negara':'dokumen','middle',14,'#52677b')
 let graphic='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 420 '+(271+26*items.length)+'" font-family="Arial">'+body+'</svg>'
 return '<article id=ch'+i+'><h2>'+title+'</h2>'+graphic+'<div class=toolbar><button onclick="saveChart('+i+',true)">PNG</button><button onclick="saveChart('+i+',false)">SVG</button><button onclick="outputForecast('+i+',0,this)">CSV</button></div></article>'
}
function summaryView(){
 let {cards,meta}=collectionStats(data,referenceYear)
 fcTables[4]=[['Indikator','Nilai','Keterangan'],...cards.map(([s,v,k])=>[s,v,k||''])]
 let low=meta.filter(x=>x[4]==='Kurang').map(x=>x[0])
 let status=low.length?'Cakupan di bawah 50% untuk '+low.join(', ').toLowerCase()+'. Periksa berkas sumber sebelum menafsirkan analisis terkait.':'Periksa cakupan setiap kolom sebelum menafsirkan hasil.'
 let info=forecastTable(3,['Medan','Ada','Hilang','Cakupan','Mutu'],meta).replace(/<td>(Sangat baik|Baik|Cukup|Kurang)<\/td>/g,(_,s)=>'<td><span class="grade grade'+s.split(' ')[0]+'">'+s+'</span></td>')
 return '<div class="summaryLine row"><p>Informasi utama koleksi</p><button onclick="outputForecast(4,0,this)">'+icon(7)+'Unduh indikator</button></div><div class=collection>'+cards.map(([s,v,k])=>'<article><span>'+s+'</span><strong>'+v+'</strong>'+(k?'<small>'+k+'</small>':'')+'</article>').join('')+'</div><div class=rings>'+ringChart('type','Jenis dokumen',5)+ringChart('oa','Akses terbuka',6)+ringChart('lang','Bahasa',7)+'</div>'+
 '<article class="wide quality"><h2>Kelengkapan metadata</h2><p>'+status+'</p>'+info+'<details><summary>Cara membaca indikator</summary><p>Mutu mengukur keterisian kolom, bukan kebenaran isinya. Sangat baik mulai 95%, baik mulai 80%, cukup mulai 50%, dan kurang di bawah 50%. Tanda — berarti informasi belum tersedia atau tidak dapat dihitung. Nilai nol sitasi tetap dihitung.</p><p>Kolaborasi internasional menghitung dokumen dengan minimal dua negara di antara dokumen yang memiliki informasi negara. Perhitungan penulis memakai dokumen dengan penulis teridentifikasi. Nama, negara dan afiliasi bergantung pada penulisan di berkas sumber.</p><p>Usia dihitung dari tahun acuan dikurangi tahun terbit ditambah satu. Sitasi per tahun dirata-ratakan setelah membagi sitasi setiap dokumen dengan usianya. Indeks h dan g memakai dokumen dengan sitasi diketahui. Indeks m koleksi di sini adalah h dibagi rentang tahun terbit inklusif. CAGR menggunakan produksi tahun awal dan akhir.</p><p>Referensi unik mengabaikan kapitalisasi dan spasi berlebih. Rata-rata referensi memakai seluruh dokumen sebagai penyebut. Jumlah varian kata kunci menghitung perbedaan kapitalisasi dan spasi sebelum aturan thesaurus. Peta memakai kata kunci indeks hanya jika kata kunci penulis kosong. Diagram menggabungkan kategori kecil setelah lima kategori teratas jika kategori melebihi enam. CSV berisi semua kategori.</p></details></article>'
}
