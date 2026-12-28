Object.assign(pages,{6:'Peta Jaringan (VOS)',16:'Peta Tematik',17:'Plot ESD',18:'Evolusi Tematik',19:'Struktur Konseptual',20:'Plot Tiga Medan',21:'Historiograf',22:'Peta Dunia',23:'Awan Kata & Treemap',24:'Galeri ala bibliometrix',25:'Laporan',26:'Kode R & Python',27:'Cara Mengutip'})
$('footer').innerHTML='<b id="activeCount"></b>'+$('footer').innerHTML
const palette=[...colors,'#d55771','#2e87ac','#758935','#965744'],color=i=>palette[i%8],short=(s,n=23)=>s.length>n?s.slice(0,n-1)+'…':s
const svg=(body,height=460)=>'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 900 '+height+'" font-family="Arial" font-size="15" fill="#19364d">'+body+'</svg>'
const txt=(x,y,s,anchor='middle',size=15,c='#19364d')=>'<text x="'+x+'" y="'+y+'" text-anchor="'+anchor+'" font-size="'+size+'" fill="'+c+'" stroke="white" stroke-width="3" paint-order="stroke" pointer-events="none">'+esc(s)+'</text>'
const line=(x,y,u,v,c='#bccbd6',w=1,o=1)=>'<line x1="'+x+'" y1="'+y+'" x2="'+u+'" y2="'+v+'" stroke="'+c+'" stroke-width="'+w+'" opacity="'+o+'"/>'
const dot=(x,y,r,c,s)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+c+'" stroke="white" opacity=".88"><title>'+esc(s)+'</title></circle>'
const sum=a=>a.reduce((s,v)=>s+v,0),range=n=>Array.from({length:n},(_,j)=>j),median=a=>{let b=[...a].sort((x,y)=>x-y);return (b[Math.floor(b.length/2)]+b[Math.floor((b.length-1)/2)])/2}
function graph(ds,limit=40,field='k'){
let list=rank(ds,field).slice(0,limit),n=list.length,ix=new Map(list.map(([k],i)=>[k,i])),m=range(n).map(()=>range(n).fill(0)),yr=range(n).fill(0)
for(let d of ds){let ids=d[field].map(x=>ix.get(x)).filter(x=>x!==undefined);for(let j of ids){yr[j]+=d.y;for(let k of ids)if(j!==k)m[j][k]++}}
let deg=m.map(sum),total=sum(deg)||1,g=range(n),vol=[...deg]
for(let t=0;t<30;t++){let moved=false
for(let j=0;j<n;j++){let old=g[j],w=range(n).fill(0);vol[old]-=deg[j];m[j].forEach((v,k)=>w[g[k]]+=v)
let score=k=>w[k]-deg[j]*vol[k]/total,best=old
for(let k of g)if(score(k)>score(best)+1e-9)best=k
g[j]=best;vol[best]+=deg[j];if(best!==old)moved=true}
if(!moved)break}
let groups=[...new Set(g)],nodes=list.map(([s,v],i)=>({s,v,i,g:groups.indexOf(g[i]),year:yr[i]/v}))
let themes=groups.map((_,a)=>{let members=nodes.filter(x=>x.g===a),ext=0,int=0
for(let x of members)for(let y of nodes){let e=m[x.i][y.i]**2/(x.v*y.v);if(y.g!==a)ext+=e;else if(x.i<y.i)int+=e}
let v=sum(members.map(x=>x.v));return {s:members[0].s,members,x:10*ext,y:100*int/members.length,v,year:sum(members.map(x=>x.year*x.v))/v,g:a}})
return {nodes,m,themes,n}}
function position(G){
let {nodes,m,n}=G,xy=nodes.map((x,i)=>[Math.cos(i*2.4)*Math.sqrt(i+1),Math.sin(i*2.4)*Math.sqrt(i+1)])
let weights=m.map((row,i)=>row.map((v,j)=>v/(nodes[i].v*nodes[j].v))),max=Math.max(...weights.map(sum),1e-10)
for(let t=0;t<220&&n>1;t++){
let grad=nodes.map(()=>[0,0]),dist=0,cost=0
for(let i=0;i<n;i++)for(let j=0;j<i;j++){let d=Math.hypot(xy[i][0]-xy[j][0],xy[i][1]-xy[j][1]);dist+=d;cost+=d*d*weights[i][j]}
for(let i=0;i<n;i++)for(let j=0;j<i;j++){let dx=xy[i][0]-xy[j][0],dy=xy[i][1]-xy[j][1],k=(weights[i][j]-cost/(dist*Math.max(1e-7,Math.hypot(dx,dy))))*.27/max
grad[i][0]+=dx*k;grad[i][1]+=dy*k;grad[j][0]-=dx*k;grad[j][1]-=dy*k}
xy=xy.map(([x,y],i)=>[(x-grad[i][0])*n*(n-1)/(2*dist),(y-grad[i][1])*n*(n-1)/(2*dist)])}
return xy}
function project(a,lo,hi){let min=Math.min(...a),max=Math.max(...a);return a.map(x=>max===min?(hi+lo)/2:lo+(x-min)*(hi-lo)/(max-min))}
function mapChart(G,mode='network',small=false){
let {nodes,m,n}=G,xy=position(G),h=small?680:520,x=project(xy.map(p=>p[0]),110,790),y=project(xy.map(p=>p[1]),55,h-50),links='',dots='',labels='',boxes=[]
let ramp=project(nodes.map(d=>d.year),235,0)
let radius=nodes.map(d=>5+24*Math.sqrt(d.v/nodes[0].v))
for(let pass=0;pass<90;pass++)for(let i=1;i<n;i++)for(let j=0;j<i;j++){
let dx=x[i]-x[j],dy=y[i]-y[j],len=Math.hypot(dx,dy),min=radius[i]+radius[j]+(small?15:9)
if(len>=min)continue
if(len<.001){dx=Math.cos(i+j);dy=Math.sin(i+j);len=1}
let push=(min-len)*.51/len
for(let k of [i,j]){let sign=k===i?1:-1;x[k]=Math.min(825,Math.max(75,x[k]+sign*dx*push));y[k]=Math.min(h-33,Math.max(33,y[k]+sign*dy*push))}}
nodes.forEach((d,i)=>{let c=mode==='year'?'hsl('+ramp[i]+',72%,48%)':color(d.g),r=radius[i]
for(let j=0;j<i;j++)if(m[i][j])links+=line(x[i],y[i],x[j],y[j],c,Math.min(5,1+Math.sqrt(m[i][j])/3),.26)
dots+='<g data-n="'+i+'">'+dot(x[i],y[i],r,c,d.s+' · '+d.v+' dokumen · '+dec(d.year))+'</g>'
let size=small?20:15,s=short(d.s,21),w=s.length*size*.52
if(!boxes.some(([a,b,z])=>Math.abs(a-x[i])<(w+z)/2&&Math.abs(b-y[i])<size+3)){labels+=txt(Math.min(894-w/2,Math.max(w/2+6,x[i])),y[i]+5,s,'middle',size);boxes.push([x[i],y[i],w])}})
return svg(links+dots+labels,h)}
function overviewMap(){if(!keys.length){$('.chart').textContent='Kata kunci tidak tersedia.';return}
let G=graph(data,60);$('.chart').innerHTML=mapChart(G,'network',true)+'<div id=detail></div><div class=controls><button onclick="scale(1.25)">+</button><button onclick="scale(.8)">−</button><button onclick="scale(0)">↺</button></div>'
$('.legend').innerHTML=G.themes.slice(0,6).map(t=>'<span><i class=dot style="background:'+color(t.g)+'"></i>'+esc(t.s)+'</span>').join('')
document.querySelectorAll('[data-n]').forEach(e=>{let d=G.nodes[e.dataset.n];e.onmouseenter=e.onclick=()=>$('#detail').textContent=d.s+' · '+d.v+' dokumen';e.onmouseleave=()=>$('#detail').textContent=''});scale(0)}
function strategic(T,esd){
let mx=median(T.map(t=>t.x)),my=median(T.map(t=>t.y)),axis=(a,m)=>a.map(v=>(v-m)/(Math.max(...a.map(x=>Math.abs(x-m)))||1)),xs=axis(T.map(t=>t.x),mx),ys=axis(T.map(t=>t.y),my),hues=project(T.map(t=>t.year),235,0)
return svg(line(450,12,450,420)+line(63,218,865,218)+txt(100,32,'Tema khusus','start')+txt(840,32,'Tema motor','end')+txt(100,410,'Baru atau menurun','start')+txt(840,410,'Tema dasar','end')+txt(450,447,'Sentralitas →')+'<g transform="translate(25 210) rotate(-90)">'+txt(0,0,'Kepadatan →')+'</g>'+T.map((t,j)=>{let x=450+xs[j]*306,y=218-ys[j]*145;return dot(x,y,9+29*Math.sqrt(t.v/Math.max(...T.map(z=>z.v))),esd?'hsl('+hues[j]+',75%,48%)':color(t.g),t.s+' · '+dec(t.year))+txt(x,y+5,short(t.s))}).join(''))}
function flow(cols,heads,edges){
let labels='',paths='',mx=Math.max(...edges.map(e=>e[3]),1)
cols.forEach((a,j)=>{let x=150+300*j;labels+=txt(x,26,heads[j],'middle',18);a.forEach((s,i)=>{let y=68+i*42;labels+=line(x-102,y,x+102,y,color(i),28,.2)+txt(x,y+5,short(s,25))})})
for(let [j,a,b,v] of edges){let x=252+j*300,y=68+a*42,z=68+b*42;paths+='<path d="M'+x+' '+y+'c48 0 48 '+(z-y)+' 96 '+(z-y)+'" stroke="'+color(a)+'" stroke-width="'+(1+16*v/mx)+'" opacity=".52" fill="none"><title>'+esc(cols[j][a]+' → '+cols[j+1][b]+' · '+v)+'</title></path>'}
return svg(paths+labels,106+42*(Math.max(...cols.map(c=>c.length))-1))}
function pca(G){
let {nodes,m,n}=G,mat=m.map((r,i)=>r.map((v,j)=>((i===j?nodes[i].v:v)-nodes[i].v*nodes[j].v/data.length)/data.length)),trace=sum(mat.map((r,i)=>r[i]))
function component(k){let a=range(n).map(i=>Math.sin(i+k)),mul=x=>mat.map(r=>sum(r.map((v,i)=>v*x[i])))
for(let t=0;t<150;t++){let b=mul(a),norm=Math.hypot(...b);if(norm<1e-10)return [a.map(()=>0),0];a=b.map(x=>x/norm)}
let l=sum(mul(a).map((v,i)=>v*a[i]));mat=mat.map((r,i)=>r.map((v,j)=>v-l*a[i]*a[j]));return [a.map(x=>x*Math.sqrt(Math.max(0,l))),l/trace]}
return [component(1),component(2)]}
function bars(a){let mx=Math.max(...a.map(x=>x[1]),1)
return svg(a.map(([k,v],j)=>txt(10,38+j*44,short(String(k),28),'start',20)+line(338,31+j*44,338+480*v/mx,31+j*44,color(j),21)+txt(836,38+j*44,fmt(v),'start',18)).join(''),Math.max(65,a.length*44+20))}
function words(a,tree){let out=''
if(tree){function tile(z,x,y,w,h){if(!z.length)return;if(z.length===1){let [s,v]=z[0];out+='<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="'+color(a.indexOf(z[0]))+'" opacity=".76" stroke="white"><title>'+esc(s)+' · '+v+'</title></rect>';if(w>43&&h>20)out+=txt(x+w/2,y+h/2+4,short(s,Math.floor(w/8)), 'middle',14);return}
let tot=sum(z.map(p=>p[1])),s=z[0][1],j=1;while(s<tot*.46&&j<z.length-1)s+=z[j++][1]
let f=s/tot;if(w>h){tile(z.slice(0,j),x,y,w*f,h);tile(z.slice(j),x+w*f,y,w*(1-f),h)}else{tile(z.slice(0,j),x,y,w,h*f);tile(z.slice(j),x,y+h*f,w,h*(1-f))}}
tile(a,0,0,900,460)}
else{let boxes=[]
a.forEach(([s,v],i)=>{s=short(s,24);let size=12+31*Math.sqrt(v/a[0][1]),w=size*s.length*.54
for(let j=0;j<1800;j++){let x=450+Math.cos(j*.46)*j*.3,y=230+Math.sin(j*.46)*j*.16;if(x-w/2<4||x+w/2>896||y<size||y>445||boxes.some(([u,z,b,h])=>Math.abs(x-u)<(w+b)/2+7&&Math.abs(y-z)<(h+size)/2+4))continue
boxes.push([x,y,w,size]);out+=txt(x,y+size*.32,s,'middle',size,color(i));break}})}
return svg(out)}
function exportFig(){let el=$('.figure svg');if(el)save(pages[page]+'.svg',el.outerHTML,'image/svg+xml')}
function visualize(i,mode='network',limit=40){
let v=$('#view'),info='',chart='',tools='',html='',h=[],r=[],G,empty='Data belum mencukupi. Periksa kolom Author Keywords dan rentang tahun.',need=[6,16,17,19].includes(i)
let option=(s,m)=>'<button class="'+(mode===m?'primary':'')+'" onclick="visualize('+i+',\''+m+'\','+limit+')">'+s+'</button>'
if(need){G=graph(data,limit,mode==='author'?'a':'k');tools='<label>Jumlah maksimum <select onchange="visualize('+i+',\''+mode+'\',+this.value)">'+[20,40,60].map(x=>'<option '+(x===limit?'selected':'')+'>'+x+'</option>').join('')+'</select></label>'}
if(i===6){
tools+=option('Kata kunci','network')+option('Tahun rata-rata','year')+option('Penulis','author')
info='Pendekatan VOS lokal menggunakan kekuatan asosiasi cᵢⱼ/(fᵢ fⱼ) dan optimasi jarak berbobot. Warna menunjukkan komunitas dari optimasi modularitas lokal. Nomor klaster berlaku pada pilihan ini saja. Posisi disesuaikan agar simpul tidak bertumpuk. Posisi komponen terpisah tidak dapat dibandingkan.'
if(mode==='year')info+=' Biru menunjukkan tahun rata-rata lebih awal dan merah lebih baru pada pilihan aktif.'
if(mode==='author')empty='Isi kolom Authors dengan nama yang dipisahkan titik koma.'
if(G.n)chart=mapChart(G,mode)
h=['Istilah / nama','Dokumen','Klaster','Total kekuatan tautan','Tahun rata-rata'];r=G.nodes.map(d=>[d.s,d.v,d.g+1,sum(G.m[d.i]),dec(d.year)])}
if(i===16||i===17){
info='Setiap titik mewakili komunitas kata kunci. Sentralitas = 10 × jumlah bobot eksternal. Kepadatan = 100 × jumlah bobot pasangan internal unik / jumlah anggota. Bobot = cᵢⱼ²/(fᵢ fⱼ). Garis pembagi menunjukkan median. Ukuran mengikuti jumlah kemunculan.'
if(i===17)info+=' ESD versi temporal menggunakan tahun rata-rata tertimbang dari biru (lama) ke merah (baru).'
if(G.n)chart=strategic(G.themes,i===17)
h=['Tema','Sentralitas','Kepadatan','Tahun rerata','Anggota'];r=G.themes.map(t=>[t.s,dec(t.x),dec(t.y),dec(t.year),t.members.map(d=>d.s).join(', ')])}
if(i===18||i===20){
let cols,heads,edges=[]
if(i===18){let yearsActive=counts.filter(x=>x[1].length).map(x=>x[0]),n=Math.min(3,yearsActive.length)
let parts=range(n).map(j=>yearsActive.slice(Math.floor(j*yearsActive.length/n),Math.floor((j+1)*yearsActive.length/n)))
heads=parts.map(a=>a[0]===a.at(-1)?String(a[0]):a[0]+'–'+a.at(-1))
let sets=parts.map(a=>graph(data.filter(d=>a.includes(d.y))).themes.sort((a,b)=>b.v-a.v).slice(0,9))
cols=sets.map(a=>a.map(t=>t.s))
sets.slice(1).forEach((a,j)=>sets[j].forEach((b,u)=>a.forEach((c,w)=>{let v=b.members.filter(x=>c.members.some(y=>y.s===x.s)).length;if(v)edges.push([j,u,w,v])})))
info='Hingga tiga periode berdasarkan jumlah tahun aktif. Setiap periode memakai 40 kata kunci teratas dan maksimal sembilan tema. Lebar garis mengikuti jumlah istilah yang sama.';empty='Pilih minimal dua tahun aktif dengan kata kunci.';if(n<2)cols=[]}
else{heads=['Penulis','Kata kunci','Sumber'];cols=[authors,keys,sources].map(a=>a.slice(0,9).map(x=>x[0]))
for(let j=0;j<2;j++)cols[j].forEach((x,a)=>cols[j+1].forEach((y,b)=>{let v=data.filter(d=>j?d.k.includes(x)&&d.s===y:d.a.includes(x)&&d.k.includes(y)).length;if(v)edges.push([j,a,b,v])}))
info='Sembilan entitas teratas per medan. Garis menunjukkan jumlah dokumen yang memuat pasangan pada dua medan bersebelahan.';empty='Lengkapi Authors, Author Keywords dan Source title.'}
if(cols.length&&cols.every(a=>a.length))chart=flow(cols,heads,edges)
h=['Medan','Dari','Ke',i===18?'Istilah bersama':'Dokumen'];r=edges.map(([j,a,b,v])=>[heads[j]+' → '+heads[j+1],cols[j][a],cols[j+1][b],v])}
if(i===19){
info='Analisis komponen utama (PCA) atas matriks biner dokumen dan kata kunci yang dipusatkan. Kedekatan hanya mewakili dua komponen pertama.'
if(G.n>=2){let [[a,p],[b,q]]=pca(G),sx=Math.max(...a.map(Math.abs))||1,sy=Math.max(...b.map(Math.abs))||1
if(q>1e-8)chart=svg(line(450,10,450,424)+line(30,219,880,219)+txt(450,449,'PC1 · '+pct(p))+txt(65,22,'PC2 · '+pct(q))+G.nodes.map((d,j)=>{let x=450+337*a[j]/sx,y=220-170*b[j]/sy;return dot(x,y,7,color(d.g),d.s)+(j<13?txt(x,y-11,short(d.s)): '')}).join(''))
h=['Kata kunci','PC1','PC2'];r=G.nodes.map((d,j)=>[d.s,a[j].toFixed(5),b[j].toFixed(5)])}
empty='Diperlukan sedikitnya dua komponen dengan variasi yang cukup.'}
if(i===21){
let norm=s=>s.toLowerCase().replace(/^https?:\/\/(dx\.)?doi.org\//,'').replace(/^doi:\s*/,'').replace(/[.,;)]+$/,'').trim(),ids=new Map,links=[]
for(let d of data)if(d.doi)ids.set(norm(d.doi),d)
for(let d of data)for(let doi of new Set(d.refs.flatMap(s=>(s.match(/10\.\d{4,9}\/[^\s,;]+/gi)||[]).map(norm)))){let old=ids.get(doi);if(old&&old!==d&&old.y<=d.y)links.push([old,d])}
info='Sitasi lokal melalui pencocokan DOI pada References dan DOI dokumen aktif. Garis dibaca dari karya yang dirujuk ke karya yang mengutip. Diagram menampilkan hingga 12 pasangan dengan tahun berbeda. Tabel mencakup semua kecocokan.'
let subset=links.filter(([a,b])=>a.y<b.y).sort((a,b)=>a[1].y-b[1].y),chosen=[],seen=new Set
for(let pair of subset)if(!seen.has(pair[1].y)&&chosen.length<12){chosen.push(pair);seen.add(pair[1].y)}
for(let pair of subset)if(chosen.length<12&&!chosen.includes(pair))chosen.push(pair)
if(chosen.length){let x=d=>85+(d.y-start)*730/(end-start);chart=svg(chosen.map(([a,b],j)=>{let y=50+j*48;return line(x(a),y,x(b),y,'#86aaa9',3)+dot(x(a),y,7,color(0),a.title)+dot(x(b),y,7,color(1),b.title)+txt(x(a),y-13,a.y)+txt(x(b),y-13,b.y)+txt(26,y+4,j+1)}).join(''),chosen.length*48+30)}
empty='Tidak ditemukan sitasi lintas tahun dengan DOI yang cocok. Periksa DOI dan References.';h=['No.','Dirujuk','Tahun','Mengutip','Tahun'];r=[...chosen,...links.filter(z=>!chosen.includes(z))].map(([a,b],j)=>[j+1,a.title,a.y,b.title,b.y])}
if(i===22){
let countries=rank(data,'country'),points=''
h=['Negara','Dokumen','Lokasi tersedia'];r=countries.map(([s,n])=>{let p=Object.hasOwn(geo,s.toLowerCase())?geo[s.toLowerCase()]:null;if(p)points+=dot(...p,4+16*Math.sqrt(n/countries[0][1]),'#007f83',s+' · '+n);return [s,n,p?'Ya':'Tidak']})
info='Jumlah dokumen per negara afiliasi. Penanda memakai lokasi perkiraan negara atau perwakilan zona waktu IANA. Garis pantai disederhanakan dari VTK EarthSource. Nama yang tidak dikenali tetap muncul di tabel.'
if(points)chart=svg('<path d="'+land+'" fill="#d5e2e9" stroke="#b0c7d2"/>'+points,450)
empty='Tidak ada negara yang dikenali. Periksa Countries atau Affiliations.'}
if(i===23){tools=option('Awan kata','network')+option('Treemap','tree');info='Ukuran mengikuti frekuensi dokumen. Maksimal 40 istilah. Label yang tidak muat dapat disingkat atau disembunyikan.';if(keys.length)chart=words(keys.slice(0,40),mode==='tree');h=['Istilah','Dokumen'];r=keys.slice(0,40)}
if(i===24){
info='Pilih grafik untuk membuka analisis lengkap. Galeri ini menggunakan perhitungan ATLAS Biblio.'
html='<div class=gallery>'+[[4,'Produksi tahunan',plot(0,true)],[2,'Penulis produktif',bars(authors.slice(0,6))],[3,'Sumber teratas',bars(sources.slice(0,6))],[5,'Kata kunci',bars(keys.slice(0,6))],[22,'Negara',bars(rank(data,'country').slice(0,6))],[23,'Treemap',words(keys.slice(0,15),true)]].map(([j,s,p])=>'<button onclick="go('+j+')">'+s+p+'</button>').join('')+'</div>'}
if(i===25){
info='Laporan deskriptif untuk periode '+start+'–'+end+'. '+(filename?'Berkas aktif menggunakan hasil pembersihan terakhir.':'Data simulasi untuk demonstrasi. Angka ini tidak mewakili temuan penelitian.')
tools='<button class=primary onclick="window.print()">Cetak / Simpan PDF</button><button onclick="reportDownload()">Unduh HTML</button>'
let peak=counts.reduce((a,b)=>a[1].length>=b[1].length?a:b)
html='<div id=report><h2>ATLAS Biblio · '+start+'–'+end+'</h2><p>'+esc(filename||'Simulasi pariwisata')+'</p><p>'+info+'</p>'+table(['Indikator','Nilai'],['Dokumen','Penulis unik','Total sitasi tersedia','Sumber unik'].map((s,j)=>[s,fmt(metric(data,j))]))+'<h3>Produksi tahunan</h3><p>Jumlah tertinggi tercatat pada '+peak[0]+' dengan '+peak[1].length+' dokumen. Jika terdapat nilai yang sama, tahun paling awal ditampilkan.</p>'+plot(0,true)+['Kata kunci','Penulis','Sumber'].map((s,j)=>'<h3>'+s+' teratas</h3>'+table([s,'Dokumen'],[keys,authors,sources][j].slice(0,10))).join('')+'<h3>Catatan metode</h3><p>Setiap baris aktif dihitung sekali. Setiap penulis dan kata kunci memperoleh satu hitungan per dokumen. Sitasi tersedia pada '+data.filter(x=>x.c!==null).length+' dokumen. Periksa duplikat dan konsistensi nama sebelum mengutip hasil.</p></div>'}
if(i===26){
info='Unduh Dokumen.csv dan salah satu skrip ke folder yang sama. Jalankan skrip dari folder itu untuk mereproduksi jumlah dokumen per tahun, total sitasi tersedia dan frekuensi kata kunci. Skrip tidak mencakup algoritma pemetaan.'
tools='<button onclick="csv(1)">Unduh Dokumen.csv</button>'+option('R','network')+option('Python','py')
let code=mode==='py'?`import csv
from collections import Counter
with open("Dokumen.csv", encoding="utf-8-sig", newline="") as f:
    data = list(csv.DictReader(f))
years = Counter(int(d["Tahun"]) for d in data)
for y in range(min(years), max(years)+1):
    print(y, years[y])
cit = [int(d["Sitasi"]) for d in data if d["Sitasi"]]
print("Sitasi", sum(cit) if cit else None)
terms = Counter()
for d in data:
    terms.update({k.strip() for k in d["Kata kunci"].split(";") if k.strip()})
print(terms.most_common(20))`:`d <- read.csv("Dokumen.csv", fileEncoding="UTF-8-BOM",
              check.names=FALSE, colClasses="character", na.strings=NULL)
y <- as.integer(d[["Tahun"]])
print(table(factor(y, levels=seq(min(y), max(y)))))
cit <- as.numeric(d[["Sitasi"]])
print(if (all(is.na(cit))) NA else sum(cit, na.rm=TRUE))
terms <- unlist(lapply(strsplit(d[["Kata kunci"]], ";", fixed=TRUE),
                       function(x) unique(trimws(x))))
print(head(sort(table(terms[nzchar(terms)]), decreasing=TRUE), 20))`
html='<button onclick="save(\'analisis.'+(mode==='py'?'py':'R')+'\',$(\'pre\').textContent,\'text/plain\')">Unduh skrip</button><pre>'+esc(code)+'</pre>'}
headers=h;rows=r
v.innerHTML='<article class=wide><div class=toolbar>'+tools+(chart?'<button onclick="exportFig()">Unduh SVG</button>':'')+'</div><p>'+info+'</p>'+(chart?'<div class=figure>'+chart+'</div>':i<24?note(empty):'')+html+(h.length?'<div class=row><input placeholder="Cari…" oninput="show(this.value)"><button onclick="csv(page,true)">Unduh tabel CSV</button></div><div id=list></div>':'')+'</article>'
if(h.length)show('')}
function reportDownload(){save('Laporan-ATLAS-Biblio.html','<!doctype html><meta charset=utf-8><title>Laporan ATLAS Biblio</title><style>body{font:16px/1.6 Arial;margin:5% auto;max-width:850px;color:#163047}table{width:100%}td,th{text-align:left;border-bottom:1px solid #ccc;padding:6px}svg{width:80%}</style>'+$('#report').innerHTML,'text/html')}
for(let [codes,lon,lat] of [['au|australia',134,-25],['id|indonesia',117,-3],['us|usa|united states|amerika serikat',-98,39],['ca|canada',-106,55],['cn|china|tiongkok',105,35],['ru|russia',90,60],['br|brazil',-51,-10],['in|india',79,22],['jp|jepang|japan',138,36]])for(let key of codes.split('|'))geo[key]=[(180+lon)*2.5,(90-lat)*2.5]
