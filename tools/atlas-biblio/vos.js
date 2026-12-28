const initialVos=location.hash==='#vos'
function vosGraph(ds,opt,selected){
 const type=+opt.type,field=opt.unit,refs=d=>[...new Set(d.refs.map(s=>readDoi(s)||s.trim().toLowerCase()).filter(Boolean))],idx=new Map(),items=new Map(),bags=[]
 ds.forEach((d,i)=>{
 let bag=[...new Set((field==='doc'?[d.title+' · '+(i+1)]:field==='refs'?refs(d):field==='s'?[d.s]:d[field]||[]).filter(Boolean))]
 bags.push(bag)
 if(d.doi)idx.set(readDoi(d.doi)||d.doi.toLowerCase(),i)
 for(let s of bag){if(!items.has(s))items.set(s,{s,v:0,c:0,known:0,year:0});let x=items.get(s);let mult=opt.fullTerms?d.termCounts.get(s):1;x.v+=mult;x.year+=d.y*mult;if(d.c!=null){x.known++;x.c+=d.c}}
 })
 let nodes=[...items.values()].filter(x=>x.v>=opt.min&&x.c>=(opt.minCitations||0)).sort((a,b)=>b.v-a.v||b.c-a.c).slice(0,opt.limit||350)
 if(selected)nodes=nodes.filter(x=>selected.has(auditNorm(x.s)))
 nodes.forEach((x,i)=>{x.i=i;x.year/=x.v;x.avgC=x.known?x.c/x.known:null;x.links=new Map()})
 let lookup=new Map(nodes.map(x=>[x.s,x])),frac=+opt.count
 function pair(a,b,w){if(a===b)return;a.links.set(b,(a.links.get(b)||0)+w);b.links.set(a,(b.links.get(a)||0)+w)}
 function group(arr,index){let keep=arr.map(k=>lookup.get(k)).filter(Boolean);keep.forEach((x,i)=>{for(let j=0;j<i;j++)pair(x,keep[j],opt.fullTerms?ds[index].termCounts.get(x.s)*ds[index].termCounts.get(keep[j].s):frac?1/(arr.length-1):1)})}
 if(type===2||type===3){
 let shared=new Map()
 let pool=type===2?referenceIndex(ds).out:null
 ds.forEach((d,i)=>{for(let r of (pool?pool[i].keys():refs(d))){
 if(type===2){let j=r;if(j===undefined||j===i||ds[j].y>d.y)continue
 for(let a of bags[i])for(let b of bags[j])if(lookup.has(a)&&lookup.has(b))pair(lookup.get(a),lookup.get(b),frac?1/(bags[i].length*bags[j].length):1)}
 else{if(!shared.has(r))shared.set(r,new Set());for(let a of bags[i])shared.get(r).add(a)}
 }})
 for(let b of shared.values())group([...b])
 }else bags.forEach(group)
 if(opt.connected&&nodes.length){
 let seen=new Set(),big=[]
 for(let x of nodes)if(!seen.has(x)){let part=[x];seen.add(x);for(let a of part)for(let b of a.links.keys())if(!seen.has(b)){seen.add(b);part.push(b)}
 if(part.length>big.length)big=part}
 nodes=big.length>1?nodes.filter(a=>big.includes(a)):[]
 }
 let edges=[],n=nodes.length
 nodes.forEach((a,i)=>{a.i=a.g=i;a.t=sum([...a.links.values()])})
 for(let a of nodes)for(let [b,w] of a.links)if(a.i<b.i)edges.push({a,b,w,f:w/(opt.norm==0?a.v*b.v:opt.norm==1?Math.sqrt(a.v*b.v):1)})
 edges.sort((a,b)=>b.w-a.w)
 let vol=nodes.map(x=>x.t),total=sum(vol)||1
 let steps=[],stop=false
 for(let t=0;t<35;t++){
 let changes=0
 for(let x of nodes){
 let old=x.g,ws=new Map([[old,0]]);vol[old]-=x.t
 for(let [y,w] of x.links)ws.set(y.g,(ws.get(y.g)||0)+w)
 let best=-Infinity
 for(let [g,w] of ws){let q=w-opt.res*x.t*vol[g]/total;if(q>best+1e-10){best=q;x.g=g}}
 vol[x.g]+=x.t;if(old!==x.g)changes++}
 steps.push({moved:changes,groups:new Set(nodes.map(x=>x.g)).size})
 if(!changes){stop=true;break}}
 function groups(){let m=new Map();for(let x of nodes){if(!m.has(x.g))m.set(x.g,[]);m.get(x.g).push(x)}return [...m.values()].sort((a,b)=>b.length-a.length)}
 let prior=groups().length
 for(let group of groups().reverse())if(group.length<opt.size){
 let ws=new Map(),g=group[0].g
 for(let x of group)for(let [y,w] of x.links)if(y.g!==g)ws.set(y.g,(ws.get(y.g)||0)+w)
 if(ws.size){let m=[...ws].sort((a,b)=>b[1]-a[1])[0][0];nodes.filter(x=>x.g===g).forEach(x=>x.g=m)}}
 let clusters=groups();clusters.forEach((arr,j)=>arr.forEach(x=>x.g=j))
 let q=2*sum(edges.map(e=>e.a.g===e.b.g?e.w:0))/total-opt.res*sum(clusters.map(a=>(sum(a.map(x=>x.t))/total)**2))
 
 if(opt.noLayout)return {nodes,edges,clusters,q,n,trace:{n,res:opt.res,minSize:opt.size,weight:sum(edges.map(e=>e.w))}}
 let factor=edges.reduce((s,e)=>s+e.f,0)||1
 nodes.forEach((x,i)=>{let a=6.283*x.g/clusters.length;x.x=Math.cos(a)+.6*Math.cos(i*2.4);x.y=Math.sin(a)+.6*Math.sin(i*2.4)})
 for(let t=0;t<145&&n>1;t++){
 for(let a of nodes){a.dx=-a.x*.01;a.dy=-a.y*.01}
 function force(a,b,k){let x=(a.x-b.x)*k,y=(a.y-b.y)*k;a.dx+=x;a.dy+=y;b.dx-=x;b.dy-=y}
 for(let i=0;i<n;i++)for(let j=0;j<i;j++){let a=nodes[i],b=nodes[j];force(a,b,Math.pow(.0001+(a.x-b.x)**2+(a.y-b.y)**2,(opt.rep-2)/2)/n)}
 for(let {a,b,f} of edges)force(a,b,-f*n/factor*Math.pow(.0001+(a.x-b.x)**2+(a.y-b.y)**2,(opt.att-2)/2))
 for(let x of nodes){let k=(1-t/150)*.13/Math.max(.35,Math.hypot(x.dx,x.dy));x.x+=x.dx*k;x.y+=x.dy*k}}
 // Separate crowded marks in screen space, preserving local neighborhoods.
 let xx=project(nodes.map(a=>a.x),220,740),yy=project(nodes.map(a=>a.y),145,575)
 let spacing=Math.min(46,500/Math.sqrt(n||1))
 for(let t=0;t<110;t++){
 for(let i=0;i<n;i++)for(let j=0;j<i;j++){
 let dx=xx[i]-xx[j],dy=yy[i]-yy[j],dist=Math.hypot(dx,dy)
 if(dist>=spacing)continue
 if(dist<.0001){dx=Math.cos(i+j);dy=Math.sin(i+j);dist=1}
 let k=.42*(spacing-dist)/dist
 xx[i]+=dx*k;xx[j]-=dx*k;yy[i]+=dy*k;yy[j]-=dy*k}
 for(let i=0;i<n;i++){xx[i]=Math.max(70,Math.min(890,xx[i]));yy[i]=Math.max(35,Math.min(685,yy[i]))}}
 nodes.forEach((x,i)=>{x.x=xx[i];x.y=yy[i]})
 let trace={n,edges:edges.length,steps,stop,prior,final:clusters.length,sizes:clusters.map(x=>x.length),minSize:opt.size,res:opt.res,min:opt.min,limit:opt.limit||350,connected:!!opt.connected,q:edges.length?q:null,internal:sum(edges.filter(e=>e.a.g===e.b.g).map(e=>e.w)),weight:sum(edges.map(e=>e.w))}
 return {nodes,edges,clusters,q,n,trace}
}
function vosPage(){
 history.replaceState(null,'',location.pathname+location.search+'#vos')
 const select=(k,l,a)=>'<label>'+l+'<select id="v_'+k+'">'+a.split('|').map((s,i)=>'<option value="'+i+'">'+s+'</option>').join('')+'</select></label>',num=(k,l,v,min=0,max=100000,step=1)=>'<label>'+l+'<input type=number placeholder="Semua" id=v_'+k+' value="'+v+'" min='+min+' max='+max+' step='+step+'></label>',check=(k,l)=>'<label><input type=checkbox checked id=v_'+k+'> '+l+'</label>',slider=(k,l)=>'<label>'+l+'<output>1</output><input id=v_'+k+' type=range min=.2 max=3 step=.1 value=1></label>',v=k=>$('#v_'+k),get=k=>+v(k).value
 const units={ak:'Kata kunci penulis',ik:'Kata kunci indeks',k:'Semua kata kunci',a:'Penulis',country:'Negara',org:'Institusi',s:'Sumber',doc:'Dokumen',refs:'Referensi'}
 $('#view').innerHTML=`<div class="vos"><div class="vhead"><span>Pemetaan dan klasterisasi jaringan bibliometrik</span><button id=v_tune class=primary>Pengaturan Klaster</button><button id=v_param>☰ Parameter</button><button id=v_info>ⓘ Info</button><button id=v_png>↓ PNG</button><button id=v_svg>↓ SVG</button><button id=v_file>↓ VOSviewer</button></div>
 <div class="vwrap"><form id=v_form><h3>Analisis</h3>${select('type','Jenis analisis','Ko-kemunculan|Ko-kepengarangan|Sitasi|Kopling bibliografis|Ko-sitasi')}<label>Unit analisis<select id=v_unit></select></label><div class=vp>${select('count','Penghitungan','Penuh|Fraksional')+num('min','Min. kemunculan',5,1)+num('limit','Maks. item', '',1,350)+num('lines','Maks. garis',1000)}</div><small>Hingga 350 item</small>${check('connected','Hanya komponen terhubung terbesar')}<h3>Normalisasi, tata letak, klaster</h3>${select('norm','Normalisasi','Kekuatan asosiasi (VOS)|Cosine|Tanpa normalisasi')}<div class=vp>${num('att','Attraction',2,1,3,.1)+num('rep','Repulsion',1,-1,1,.1)+num('res','Resolusi',1,.1,10,.1)+num('size','Min. ukuran klaster',3,1,350)}</div><button class=primary>Buat peta</button><small id=v_status></small></form>
 <div id=v_display><h3>Tampilan</h3>${select('layout','Susunan','VOS (jarak disesuaikan)|Lingkaran per klaster')+select('weight','Ukuran node menurut','Kemunculan|Kekuatan tautan|Sitasi|Seragam')+select('score','Skor overlay','Rata-rata tahun terbit|Rata-rata sitasi|Kemunculan|Kekuatan tautan')}<div class=vp>${select('palette','Palet','Viridis|Plasma|Biru–merah')+select('density','Kepadatan','Item|Klaster')}</div>${slider('radius','Ukuran node')+slider('font','Ukuran label')+slider('width','Tebal garis')+slider('kernel','Lebar kernel kepadatan')+check('curve','Garis lengkung')+check('labels','Label')}</div></div>
 <div class=vcenter><div class=vtools><button id=v_net>Jaringan</button><button id=v_over>Overlay</button><button id=v_heat>Kepadatan</button><button id=v_fit>⤢ Pas</button><input id=v_search type=search placeholder="Cari item…" aria-label="Cari item"></div><div id=v_map></div><div id=v_legend></div></div><div id=v_side></div></div>`
 let G,mode=0,chosen=null,box,shown,options
 const colors=['#235eee','#0fb783','#fa9712','#e84ca9','#7459ed','#26a7bd','#ef5346','#8c9834'],col=i=>colors[i%colors.length]
 function change(){
 let t=get('type');v('unit').innerHTML=[['ak','ik','k'],['a','country','org'],['doc','s','a','org','country'],['doc','s','a','org','country'],['refs']][t].map(k=>'<option value="'+k+'">'+units[k]+'</option>').join('')
 v('min').value=t===0?5:t===1?2:1}
 change();v('type').onchange=change
 v('param').onclick=()=>$('.vos').classList.toggle('vhide')
 v('info').onclick=()=>{let d=$('dialog');d.innerHTML='<div class=row><h2>Metode peta</h2><button onclick="this.closest(\'dialog\').close()">×</button></div><p>Ko-kemunculan, ko-kepengarangan dan ko-sitasi menghitung pasangan unik dalam satu dokumen. Kopling menghubungkan item dengan referensi yang sama. Referensi dicocokkan melalui DOI atau teks huruf kecil. Sitasi lokal memakai DOI atau kandidat dengan dukungan metadata dan ditampilkan tanpa arah.</p><p>Bobot fraksional per pasangan adalah 1/(jumlah item dalam kelompok − 1). Untuk sitasi, bobot dibagi hasil kali jumlah item pada kedua dokumen. Sitasi pada unit referensi mengacu pada dokumen yang merujuk.</p><p>Jarak minimum antarnode disesuaikan agar terbaca. Posisi adalah pendekatan lokal dengan gaya tarik dan tolak. Kekuatan asosiasi menggunakan bobot dibagi hasil kali frekuensi. Klaster diperoleh dari optimasi modularitas lokal dengan resolusi dan penggabungan kelompok kecil yang bertautan. Hasil dapat berbeda dari VOSviewer.</p><p>Batas item diterapkan sebelum pemilihan komponen. Batas garis hanya memengaruhi gambar. Klik item untuk melihat rincian, gulir untuk memperbesar, seret untuk menggeser. Ekspor VOSviewer menghasilkan berkas peta dan jaringan terpisah.</p>';d.showModal()}
 function fit(){box=[0,0,960,720];draw()}
 function make(force=false){
 if(force&&tuneCurrent()&&(tuneCurrent().history.length||tuneCurrent().batches.length||tuneCurrent().selection)&&!confirm('Membuat peta mandiri baru akan menghapus riwayat uji dan seleksi pembanding. Sudah mengunduh audit yang diperlukan?'))return
 options=Object.fromEntries('type count min limit lines norm att rep res size'.split(' ').map(k=>[k,get(k)]))
 options.unit=v('unit').value;options.connected=v('connected').checked
 let previous=tuneCurrent()?.graph;G=tuneOpenGraph(options,force);if(previous!==G)rememberMap(options);renderMap()}
 function renderMap(){chosen=null;v('search').value='';v('status').textContent=''
 let {nodes,n,clusters,edges,q}=G;shown=edges.slice(0,options.lines)
 v('side').innerHTML='<h3>Ringkasan peta</h3>'+[['Item',n],['Tautan',fmt(edges.length)+(edges.length>shown.length?' ('+fmt(shown.length)+' tampil)':'')],['Bobot tautan unik',fmt(sum(edges.map(e=>e.w)))],['Jumlah TLS item',fmt(sum(nodes.map(x=>x.t)))],['Klaster',clusters.length],['Modularitas Q',edges.length?fmt(q):'—'],['Kepadatan',n>1?fmt(2*edges.length/(n*(n-1))):'—']].map(([s,x])=>'<div class=vstat>'+s+'<b>'+x+'</b></div>').join('')+'<div id=v_detail></div><h3>Klaster</h3>'+clusters.map((a,i)=>'<div class=vgroup style="--dot:'+col(i)+'"><b>Klaster '+(i+1)+'</b> · '+a.length+' item · '+(sum(a.map(x=>x.year))/a.length).toFixed(1).replace('.',',')+'<br>'+esc(a.slice(0,5).map(x=>x.s).join(', '))+'</div>').join('')
 v('side').insertAdjacentHTML('afterbegin',(tuneCurrent()?.selection?'<p class=clusterWhy>Hanya label pembanding. Filter komponen terbesar dinonaktifkan. Buat peta baru untuk kembali ke peta mandiri.</p>':'')+clusterPanel(G.trace))
 v('tune').disabled=!G.edges.length
 v('tune').onclick=()=>tuneDialog(renderMap)
 for(let k of ['png','svg','file'])v(k).disabled=!n
 fit()}
 v('form').oninput=()=>v('status').textContent='Klik Buat peta untuk menerapkan.'
 v('form').onsubmit=e=>{e.preventDefault();make(true)}
 v('display').oninput=e=>{if(e.target.type==='range')e.target.previousElementSibling.value=e.target.value;draw()}
 ;['net','over','heat'].forEach((k,j)=>v(k).onclick=()=>{mode=j;draw()})
 v('fit').onclick=()=>{chosen=null;v('search').value='';fit()}
 v('search').oninput=()=>{chosen=null;draw()}
 v('search').onkeydown=e=>{if(e.key==='Enter'){chosen=G.nodes.find(x=>x.s.toLowerCase().includes(v('search').value.toLowerCase()));draw()}}
 function draw(){
 let {nodes,n,clusters}=G
 ;['net','over','heat'].forEach((k,j)=>v(k).classList.toggle('primary',mode===j))
 let term=v('search').value.toLowerCase().trim(),matches=nodes.filter(x=>x.s.toLowerCase().includes(term))
 v('detail').innerHTML='<h3>Item terpilih</h3>'+(chosen?'<b>'+esc(chosen.s)+'</b><br>Klaster '+(chosen.g+1)+' · '+chosen.v+' kemunculan<br>'+chosen.links.size+' tautan · Kekuatan '+fmt(chosen.t)+'<br>Tahun rata-rata '+fmt(chosen.year)+'<br>Sitasi '+(chosen.known?fmt(chosen.c):'—')+' ('+chosen.known+' dokumen dengan data)':term?matches.length+' hasil':'Klik node untuk melihat rincian.')
 if(!n){v('map').innerHTML='<p>Belum ada jaringan. Kurangi batas minimum, periksa metadata, atau nonaktifkan pilihan komponen terbesar.</p>';v('legend').innerHTML='';return}
 let pal=[['#440154','#3b528b','#21918c','#5ec962','#fde725'],['#0d0887','#7e03a8','#cc4778','#f89540','#f0f921'],['#2545b9','#4c9ade','#67c8b7','#ffb042','#ce2938']][get('palette')]
 let score=x=>[x.year,x.avgC,x.v,x.t][get('score')],weight=x=>[x.v,x.t,x.c,1][get('weight')],scores=nodes.map(score).filter(Number.isFinite),low=Math.min(...scores),high=Math.max(...scores),max=Math.max(...nodes.map(weight),1)
 let X=project(nodes.map(x=>x.x),88,872),Y=project(nodes.map(x=>x.y),48,672)
 let ordered=clusters.flat()
 for(let x of nodes){
 let a=ordered.indexOf(x)*2*Math.PI/n
 x.X=get('layout')?480+365*Math.sin(a):X[x.i];x.Y=get('layout')?360-300*Math.cos(a):Y[x.i]
 x.r=3+15*Math.sqrt(weight(x)/max);x.color=mode===1?score(x)==null?'#94a3b8':pal[Math.round(4*(score(x)-low)/(high-low||1))]:col(x.g)
 x.on=chosen?x===chosen||chosen.links.has(x):matches.includes(x)}
 let out='<rect x="-10000" y="-10000" width="20000" height="20000" fill="white"/>',labels='',areas=[]
 if(mode===2){
 let r=get('kernel')*48,grid=[],peak=0
 for(let j=0;j<720;j+=8)for(let i=0;i<960;i+=8){
 let z=0,best=0,g=0
 for(let x of nodes){let w=weight(x)*Math.exp(-((i-x.X)**2+(j-x.Y)**2)/(2*r*r));z+=w;if(w>best){best=w;g=x.g}}
 peak=Math.max(peak,z);grid.push([i,j,z,g])}
 out+='<defs><filter id="vblur"><feGaussianBlur stdDeviation="6"/></filter></defs><g filter="url(#vblur)">'+grid.map(([i,j,z,g])=>'<rect x="'+i+'" y="'+j+'" width="9" height="9" fill="'+(get('density')?col(g):pal[Math.round(4*Math.sqrt(z/(peak||1)))])+'" opacity="'+(get('density')?Math.sqrt(z/(peak||1)):1)+'"/>').join('')+'</g>'
 }else for(let {a,b,w} of shown){
 let bend=v('curve').checked?.09:0
 out+='<path d="M'+a.X+' '+a.Y+' Q'+((a.X+b.X)/2+bend*(a.Y-b.Y))+' '+((a.Y+b.Y)/2+bend*(b.X-a.X))+' '+b.X+' '+b.Y+'" fill="none" stroke="'+a.color+'" stroke-width="'+get('width')*(.55+2*Math.sqrt(w/shown[0].w))+'" opacity="'+(chosen?chosen===a||chosen===b?.75:.04:term&&!matches.includes(a)&&!matches.includes(b)?.02:.2)+'"/>'}
 for(let x of [...nodes].sort((a,b)=>Number(b===chosen)-Number(a===chosen)||Number(b.on)-Number(a.on)||b.r-a.r)){
 let f=(13+x.r*.56)*get('font'),s=short(x.s,32),w=s.length*f*.55,xx=Math.min(955-w/2,Math.max(5+w/2,x.X)),yy=x.Y+f*.35
 out+='<circle data-node="'+x.i+'" cx="'+x.X+'" cy="'+x.Y+'" r="'+Math.max(4,x.r*get('radius'))+'" fill="'+x.color+'" fill-opacity="'+(mode===2?.09:x.on?.94:.12)+'" stroke="'+(x===chosen||term&&matches.includes(x)?'#132736':'none')+'" stroke-width="2"><title>'+esc(x.s)+' · '+x.v+' · Klaster '+(x.g+1)+'</title></circle>'
 if(x.on&&v('labels').checked&&!areas.some(([u,v,l,h])=>Math.abs(xx-u)<(w+l)/2&&Math.abs(yy-v)<(f+h)*.51)){areas.push([xx,yy,w,f]);labels+=txt(xx,yy,s,'middle',f,mode?'#122c45':['#123c99','#00684b','#934b00','#9f2278','#5032a1','#156779','#ac3727','#61631e'][x.g%8])}}
 let legend=mode===1?[v('score').selectedOptions[0].text,low.toLocaleString('id-ID',{useGrouping:false,maximumFractionDigits:2}),high.toLocaleString('id-ID',{useGrouping:false,maximumFractionDigits:2})]:mode===2&&!get('density')?['Kepadatan','Rendah','Tinggi']:null
 v('legend').innerHTML=legend?legend[0]+'　'+legend[1]+' <i style="background:linear-gradient(90deg,'+pal.join(',')+')"></i> '+legend[2]:'Gulir untuk zoom · Seret untuk menggeser'
 if(mode===1&&scores.length<n)v('legend').innerHTML=(!scores.length?'':v('legend').innerHTML+' · ')+'Abu-abu = sitasi tidak tersedia'
 v('map').innerHTML='<svg xmlns="http://www.w3.org/2000/svg" viewBox="'+box.join(' ')+'" font-family="Arial" aria-label="Peta jaringan">'+out+labels+'</svg>'
 }
 let drag
 const map=v('map'),surface=()=>$('#v_map svg'),update=()=>surface().setAttribute('viewBox',box.join(' '))
 map.onwheel=e=>{if(!surface())return;e.preventDefault();let pt=new DOMPoint(e.clientX,e.clientY).matrixTransform(surface().getScreenCTM().inverse()),k=e.deltaY>0?1.18:1/1.18;if(box[2]*k<80||box[2]*k>2800)return;box=[pt.x+(box[0]-pt.x)*k,pt.y+(box[1]-pt.y)*k,box[2]*k,box[3]*k];update()}
 map.onpointerdown=e=>{if(!surface())return;drag=[e.clientX,e.clientY,...box,e.target.dataset.node];map.setPointerCapture(e.pointerId)}
 map.onpointermove=e=>{if(!drag)return;let k=surface().getScreenCTM().a;box[0]=drag[2]-(e.clientX-drag[0])/k;box[1]=drag[3]-(e.clientY-drag[1])/k;update()}
 map.onpointercancel=()=>drag=null
 map.onpointerup=e=>{if(drag&&Math.hypot(e.clientX-drag[0],e.clientY-drag[1])<4){chosen=G.nodes[drag[6]];draw()}drag=null}
 function xml(){let el=surface().cloneNode(true);el.setAttribute('width',2880);el.setAttribute('height',2160);return new XMLSerializer().serializeToString(el)}
 v('svg').onclick=()=>save('ATLAS-Biblio.svg',xml(),'image/svg+xml')
 v('png').onclick=()=>{let im=new Image();im.onload=()=>{let c=document.createElement('canvas');c.width=2880;c.height=2160;c.getContext('2d').drawImage(im,0,0);c.toBlob(blob=>save('ATLAS-Biblio.png',blob,'image/png'));URL.revokeObjectURL(im.src)};im.src=URL.createObjectURL(new Blob([xml()],{type:'image/svg+xml'}))}
 v('file').onclick=()=>{let d=$('dialog');d.innerHTML='<h2>Ekspor VOSviewer</h2><p>Unduh kedua berkas. Buka berkas peta bersama berkas jaringan di VOSviewer. Semua tautan disertakan.</p><div class=row><button id=v_nodes>↓ Peta (.txt)</button><button id=v_edges>↓ Jaringan (.txt)</button><button id=v_why>↓ Alasan klaster (.txt)</button><button onclick="this.closest(\'dialog\').close()">Tutup</button></div>'
 v('why').onclick=()=>save('ATLAS-Biblio-Metode-Klaster.txt',['ATLAS Biblio · '+start+'–'+end,tuneCurrent()?.selection?'Hanya label pembanding, tanpa filter komponen terbesar':'Peta mandiri',clusterText(G.trace),'Putaran (perpindahan → sisa kelompok)',...G.trace.steps.map((x,i)=>(i+1)+'. '+x.moved+' → '+x.groups),'Parameter peta',JSON.stringify(options),'Tesaurus (tujuan kosong = dikecualikan)',ruleText||'Tidak ada aturan','Anggota klaster',...G.clusters.map((a,i)=>(i+1)+'. '+a.map(x=>x.s).join(' · '))].join('\r\n'),'text/plain;charset=utf-8')
 v('nodes').onclick=()=>save('map.txt','id\tlabel\tx\ty\tcluster\tweight<Occurrences>\tscore<Avg. pub. year>\n'+G.nodes.map(x=>[x.i+1,x.s.replace(/[\t\r\n"]/g,' '),(x.X-480)/300,(360-x.Y)/300,x.g+1,x.v,x.year].join('\t')).join('\n'),'text/plain')
 v('edges').onclick=()=>save('network.txt',G.edges.map(({a,b,w})=>[a.i+1,b.i+1,w].join('\t')).join('\n'),'text/plain');d.showModal()}
 let resume=tuneSelection?auditOptions():tuneCurrent()?.options
 if(resume){
 v('type').value=resume.type;change()
 for(let k of ['unit','count','min','limit','lines','norm','att','rep','res','size'])if(resume[k]!=null)v(k).value=resume[k]
 v('connected').checked=resume.connected
 }
 make()
}
function clusterText(t){
 if(t.adjusted)return 'Otomatis awal: '+t.previous+' klaster. Keputusan: '+t.adjusted+'. Hasil aktif: '+t.final+' klaster dengan ukuran '+t.sizes.join(', ')+'. Q = '+t.q.toFixed(4)+' pada resolusi '+t.res+'. Posisi dasar dipertahankan. Riwayat putaran di bawah merujuk pada hasil otomatis awal.'
 if(!t.n)return 'Tidak ada item yang lolos seleksi.'
 if(!t.edges)return 'Tidak ada tautan. Kelompok beranggota tunggal tidak menunjukkan tema yang saling terhubung.'
 let fmtNum=x=>x.toLocaleString('id-ID',{maximumFractionDigits:4})
 return 'Urutan jumlah kelompok: '+[t.n,...t.steps.map(x=>x.groups)].join(' → ')+'. ATLAS Biblio memulai dengan satu kelompok untuk setiap item ('+t.n+'). Pada resolusi '+fmtNum(t.res)+', tiap item dievaluasi menurut bobot hubungannya dengan kelompok tetangga, dikurangi bobot yang diharapkan berdasarkan kekuatan tautan. Setelah '+t.steps.length+' putaran '+(t.stop?'tidak ada lagi perpindahan':'batas iterasi tercapai')+' dan tersisa '+t.prior+' kelompok. ATLAS Biblio kemudian mencoba menggabungkan kelompok berukuran kurang dari '+t.minSize+' item ke tetangga dengan bobot hubungan terbesar. Jumlah berkurang '+(t.prior-t.final)+', sehingga hasilnya '+t.final+' klaster. Ukuran klaster sesuai urutan nomor: '+t.sizes.join(', ')+'. Bobot di dalam klaster '+fmtNum(t.internal)+' dari '+fmtNum(t.weight)+' (Q akhir '+fmtNum(t.q)+'). Jumlah klaster tidak ditentukan di awal. Ini hasil satu optimasi lokal, tanpa jaminan solusi terbaik. Warna dan nomor hanya penanda.'
}
function clusterPanel(t){
 return '<details class="clusterWhy" open><summary>Mengapa '+t.final+' klaster?</summary><p>'+esc(clusterText(t))+'</p><details><summary>Riwayat putaran</summary><p>'+t.steps.map((x,i)=>(i+1)+' · '+x.moved+' perpindahan → '+x.groups+' kelompok').join('<br>')+'</p></details></details>'
}
