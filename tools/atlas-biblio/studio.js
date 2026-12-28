const studioLinks=['esd','evolusi','konseptual','tiga-medan','historiograf','dunia','awan','galeri'],studioStart=studioLinks.indexOf(location.hash.slice(1))
const stColors=['#2460ed','#13b783','#f49a18','#df4ba4','#805fee','#07a9ca','#e45541','#7cb826','#a66c18','#62738c'],sc=i=>stColors[i%10]
const stTables={},stMark=i=>'<span class=stdot style="background:'+sc(i)+'"></span>',stEmpty='<article><p>Data belum mencukupi. Periksa metadata, rentang tahun, atau ambang yang dipilih.</p></article>'
function stSearch(i,q){
 let [h,r]=stTables[i],a=r.filter(x=>x.join(' ').toLowerCase().includes(q.toLowerCase()))
 fcTables[i]=[h,...a]
 let body=table(h,a.slice(0,500))
 if(i===71)body=body.replace(/<td>(10\.\d{4,9}\/[^<]+)<\/td><\/tr>/gi,(_,s)=>'<td><a href="https://doi.org/'+encodeURI(s.replaceAll('&amp;','&')).replaceAll('#','%23')+'" target="_blank" rel="noopener">'+s+'</a></td></tr>')
 return '<div class=sttable>'+body+'</div><div class=toolbar>'+['CSV','LaTeX','Salin'].map((s,j)=>'<button onclick="outputForecast('+i+','+j+',this)">'+s+'</button>').join('')+'<small>'+a.length+' baris'+(a.length>500?' · 500 ditampilkan, ekspor seluruh hasil':'')+'</small></div>'}
function stTable(i,title,h,r){stTables[i]=[h,r];return '<article><h2>'+title+'</h2><p><input type=search placeholder="Saring…" oninput="this.parentNode.nextElementSibling.innerHTML=stSearch('+i+',this.value)"></p><div>'+stSearch(i,'')+'</div></article>'}
const panelS=(i,t,chart,desc='',cls='')=>'<article><div class=row><h2>'+t+'</h2>'+chartTools(i)+'</div>'+(desc?'<p>'+desc+'</p>':'')+'<div id=ch'+i+' class="stfigure '+cls+'">'+chart+'</div></article>'
const stPair=(...a)=>'<div class=stpair>'+a.join('')+'</div>',stNote=s=>'<div class=stnote>'+s+'</div>',stFmt=n=>n.toLocaleString('id-ID',{useGrouping:false,maximumFractionDigits:3})
function studio(i){
 if(page!==36)history.replaceState(null,'',location.pathname+location.search+'#'+studioLinks[i-17])
 let fields={ak:'Kata kunci penulis',ik:'Kata kunci indeks',k:'Gabungan kata kunci'},extra={...fields,a:'Penulis',country:'Negara',s:'Sumber',org:'Institusi'}
 const sel=(k,t,a,d)=>'<label>'+t+'<select name="'+k+'">'+Object.entries(a).map(([x,s])=>'<option value="'+x+'" '+(x===d?'selected':'')+'>'+s+'</option>').join('')+'</select></label>',num=(k,t,d,m=350,l=1,step=1)=>'<label>'+t+'<input type=number min="'+l+'" max="'+m+'" step="'+step+'" value="'+d+'" name="'+k+'" '+(d===''?'placeholder="Otomatis"':'required')+'></label>',check=(k,t)=>'<label><span><input type=checkbox name='+k+' checked> '+t+'</span></label>'
 let unit=sel('unit','Unit',fields),min=num('min','Min. kemunculan',5,999999),size=num('size','Min. ukuran klaster',3),limit=num('limit','Maks. item',150),ys=counts.filter(a=>a[1].length).map(a=>a[0]),cuts=range(Math.min(2,Math.max(0,ys.length-1))).map(j=>ys[Math.floor((j+1)*ys.length/Math.min(3,ys.length))])
 let form=[
 unit+min+limit+num('res','Resolusi',1,10,.1,.1)+size+sel('cut','Ambang',{median:'Median',mean:'Rata-rata'})+sel('show','Titik',{top:'Topik utama per klaster dan kuadran',all:'Semua kata kunci'})+sel('scale','Skala sumbu',{log:'log₁₀',linear:'Linier'}),
 unit+'<label>Awal periode berikutnya<input name=cuts value="'+cuts.join(', ')+'" placeholder="2013, 2018"></label>'+num('min','Min. kemunculan per periode',3,999999)+size,
 unit+num('limit','Jumlah kata',50,120,3)+min+num('groups','Jumlah klaster','',20),
 sel('left','Kiri',extra,'country')+sel('middle','Tengah',extra,'ak')+sel('right','Kanan',extra,'s')+num('limit','Item per medan',15,35),
 num('limit','Jumlah dokumen',30,100),
 sel('metric','Ukuran',{n:'Dokumen',occ:'Kemunculan penulis',c:'Sitasi'})+sel('links','Garis kolaborasi',{none:'Tanpa garis',one:'≥ 1 dokumen',two:'≥ 2 dokumen',five:'≥ 5 dokumen',ten:'≥ 10 dokumen'},'two')+sel('scale','Skala warna',{log:'Logaritmik',lin:'Linier'})+sel('pal','Palet',{vir:'Viridis',blue:'Biru',warm:'Hangat'}),
 sel('unit','Medan',{...fields,title:'Judul',abstract:'Abstrak'})+num('limit','Jumlah kata',80,200)+sel('shape','Bentuk awan',{circle:'Lingkaran',rect:'Persegi panjang'})+check('drop','Buang satu kata teratas'),
 check('gg','Tema ggplot2')][i-17]
 $('#view').innerHTML='<div id=studio><form>'+form+'<button class=primary>Terapkan</button></form><div id=stout></div></div>'
 let f=$('#studio form');if(page===36)f.elements.shape.closest('label').hidden=true
 function render(){let p=Object.fromEntries(new FormData(f));for(let x of f.querySelectorAll('input[type=number]'))p[x.name]=+x.value
 $('#stout').innerHTML=data.length?[stESD,stEvolve,stCA,stThree,stHistory,stWorld,stWords,stGallery][i-17](p):stEmpty
 if(i===22&&$('#ch72 svg'))stZoom()}
 f.onsubmit=e=>{e.preventDefault();render()};if(i===24||i===22)f.onchange=render;render()
}
function stGraph(ds,p){return vosGraph(ds,{type:0,count:0,connected:false,norm:0,att:2,rep:1,limit:350,res:1,...p})}
function stScatter(rows,axis,marks,titles,log=false){
 let [xs,ys]=axis,trans=x=>log?Math.log10(Math.max(x,1e-3)):x
 function scale(a,lo,hi){let b=a.map(trans),m=Math.min(...b),M=Math.max(...b),pad=(M-m||1)*.13;m-=pad;M+=pad;return [v=>lo+(hi-lo)*(trans(v)-m)/(M-m),j=>stFmt(+(m+(M-m)*j/4).toFixed(2))]}
 let [X,tx]=scale([...xs,marks[0]],80,855),[Y,ty]=scale([...ys,marks[1]],555,55),s='',boxes=[]
 for(let j=0;j<=4;j++){let x=80+j*775/4,y=555-j*125;s+=line(x,55,x,555,'#e9eff4')+line(80,y,855,y,'#e9eff4')+txt(x,580,tx(j),'middle',17)+txt(69,y+5,ty(j),'end',17)}
 s+='<g stroke-dasharray="6 5">'+line(X(marks[0]),55,X(marks[0]),555,'#657388')+line(80,Y(marks[1]),855,Y(marks[1]),'#657388')+'</g>'+txt(465,618,titles[0],'middle',19)+'<g transform="translate(19 305)rotate(-90)">'+txt(0,0,titles[1],'middle',19)+'</g>'
 if(titles.length>2)s+=txt(80,32,titles[3],'start',18)+txt(855,32,titles[2],'end',18)+txt(86,547,titles[4],'start',16)+txt(850,547,titles[5],'end',16)
 let labels=''
 for(let a of rows){let x=X(a.x),y=Y(a.y),str=short(a.s,24),w=10*str.length,u=Math.min(880-w/2,Math.max(80+w/2,x))
 s+=dot(x,y,a.r||10,sc(a.g),a.tip||a.s)
 for(let dy of [-17,28,-41,52,-65,76]){let v=y+dy;if(v<60||v>530||boxes.some(([i,j,k])=>Math.abs(u-i)<(w+k)/2&&Math.abs(j-v)<21))continue
 boxes.push([u,v,w]);labels+=(Math.abs(dy)>30?line(x,y,u,v,'#b2bdc9'):'')+txt(u,v,str,'middle',18);break}}
 return svg(s+labels,640)}
function stESD(p){
 let {nodes}=stGraph(data,p);if(!nodes.length)return stEmpty
 let mid=k=>(p.cut==='mean'?avgF:median)(nodes.map(x=>x[k])),a=mid('t'),b=mid('v'),y=mid('year'),names=['Core','Emerging','Emerging','Basic','Mature','Isolated','Obsolete','Declining'].map((s,j)=>'Q'+(j+1)+' '+s)
 let groups=new Map()
 for(let x of nodes){x.q=(x.year>=y?0:4)+(x.v>=b?(x.t>=a?0:1):(x.t>=a?3:2));let key=x.g+'-'+x.q;if(!groups.has(key))groups.set(key,[]);groups.get(key).push(x)}
 let log=p.scale==='log'&&a>0&&nodes.every(x=>x.t>0),axes=[nodes.map(x=>x.t),nodes.map(x=>x.v)],sets=[...groups.values()].sort((x,z)=>x[0].g-z[0].g||x[0].q-z[0].q)
 function part(j){let arr=sets.filter(z=>Math.floor(z[0].q/4)===j),rows=(p.show==='all'?arr.flat():arr.map(z=>z[0])).map(x=>({...x,x:x.t,y:x.v,tip:x.s+' · '+names[x.q]+' · TLS '+x.t+' · OCC '+x.v+' · '+stFmt(x.year)}))
 return panelS(50+j,'Topik '+(j?'lama (< ':'baru (≥ ')+stFmt(y)+')',stScatter(rows,axes,[a,b],['Sentralitas '+(log?'log₁₀ ':'')+'TLS','Kemunculan '+(log?'log₁₀ ':'')+'OCC',...names.slice(4*j,4*j+4)],log),arr.map(z=>stMark(z[0].g)+'<b>'+names[z[0].q]+'</b> · Klaster '+(z[0].g+1)+' · '+esc(z.map(x=>x.s).join(', '))).join('<br>'))}
 return stNote('<b>Enhanced Strategic Diagram</b><p>Ambang '+(p.cut==='mean'?'rata-rata':'median')+' untuk kekuatan tautan total (TLS) '+stFmt(a)+', kemunculan '+stFmt(b)+' dan tahun '+stFmt(y)+'. Nilai setara ambang masuk kategori tinggi atau baru. '+(!log&&p.scale==='log'?'Skala linier dipakai karena ada TLS nol.':'')+'</p>')+stPair(part(0),part(1))+stNote('<b>Tafsiran</b>'+names.map((s,j)=>'<p><b>'+s+'</b> · '+['Sering, kuat','Sering, lemah','Jarang, lemah','Jarang, kuat'][j%4]+(j<4?', lebih baru':', lebih lama')+' — '+esc(nodes.filter(x=>x.q===j).slice(0,6).map(x=>x.s).join(', ')||'Tidak ada')+'</p>').join('')+'Kategori menunjukkan posisi relatif. Penurunan aktual perlu diperiksa pada deret waktu.')+stTable(50,'Data kata kunci',['Kata kunci','Klaster','Q','Kuadran','Kemunculan','TLS','Rerata tahun'],nodes.map(x=>[x.s,x.g+1,x.q+1,names[x.q].slice(3),x.v,x.t,stFmt(x.year)]))}

function stFlow(head,cols,edges,kind,extras=''){
 if(!edges.length)return stNote('Tidak ditemukan hubungan antarbidang atau antarperiode. Coba turunkan ambang atau ubah pilihan.')+extras
 let n=head.length,H=Math.max(450,Math.max(...cols.map(a=>a.length))*28+60),W=Math.max(960,n*315)
 let nodes=cols.map((a,i)=>a.map((s,j)=>({s,x:16+i*(W-200)/(n-1),left:0,right:0,c:sc(j+i*3)})))
 for(let [i,j,k,w] of edges){nodes[i][j].right+=w;nodes[i+1][k].left+=w}
 let a='',b=''
 let scale=Math.min(...nodes.map(col=>(H-60-14*col.length)/(sum(col.map(x=>Math.max(x.left,x.right)))||1)))
 nodes.forEach((col,i)=>{let y=48;b+=txt(16+i*(W-200)/(n-1),25,head[i],'start',16)
 for(let x of col){let h=Math.max(5,scale*Math.max(x.left,x.right));x.left=x.right=y;b+='<g><title>'+esc(x.s)+'</title><rect x="'+x.x+'" y="'+y+'" width="13" height="'+h+'" fill="'+x.c+'"/>'+txt(x.x+18,y+h/2+4,short(x.s,24),'start',12)+'</g>';y+=h+9}})
 for(let [i,j,k,w] of edges){let x=nodes[i][j],z=nodes[i+1][k],m=(x.x+z.x)/2,h=w*scale,u=x.right+h/2,v=z.left+h/2
 a+='<path d="M'+(x.x+13)+' '+u+' C'+m+' '+u+' '+m+' '+v+' '+z.x+' '+v+'" fill="none" stroke="'+x.c+'" stroke-width="'+h+'" opacity=".39"><title>'+esc(x.s+' → '+z.s+' · '+stFmt(w))+'</title></path>';x.right+=h;z.left+=h}
 let graph=svg(a+b,H).replace('0 0 900 ','0 0 '+W+' ')
 return panelS(52,head.join(' → '),graph,kind,'stlarge')+extras+stTable(52,'Rincian hubungan',['Medan','Dari','Ke','Bobot'],edges.map(([i,j,k,v])=>[head[i]+' → '+head[i+1],cols[i][j],cols[i+1][k],stFmt(v)]))}
function stThree(p){
 let names={country:'Negara',s:'Sumber',a:'Penulis',ak:'Kata kunci penulis',ik:'Kata kunci indeks',k:'Gabungan kata kunci',org:'Institusi'},fields=[p.left,p.middle,p.right],edges=[]
 if(new Set(fields).size!==3)return stNote('Pilih tiga medan yang berbeda.')
 let cols=fields.map(k=>(k==='s'?sources:rank(data,k)).slice(0,p.limit).map(x=>x[0]))
 for(let i=0;i<2;i++){let m=new Map()
 for(let d of data){let f=j=>[...new Set(fields[j]==='s'?[d.s]:d[fields[j]])].map(x=>cols[j].indexOf(x)).filter(x=>x>=0)
 let to=f(i+1);for(let j of f(i))for(let k of to){let key=j*100+k;m.set(key,(m.get(key)||0)+1)}}
 for(let [x,w] of m)edges.push([i,Math.floor(x/100),x%100,w])}
 return stFlow(fields.map(k=>names[k]),cols,edges,'Lebar pita menunjukkan jumlah dokumen yang memuat pasangan pada dua medan bersebelahan.')}
function stEvolve(p){
 let cuts=p.cuts.split(',').map(x=>+x.trim()),edges=[],head=[],cards=''
 if(cuts.length>5||cuts.some((v,i)=>!Number.isInteger(v)||v<=(cuts[i-1]||start)||v>end))return stNote('Isi 1–5 tahun awal periode berikutnya secara berurutan, setelah '+start+' dan hingga '+end+'.')
 let sets=[start,...cuts].map((lo,i)=>{
 let hi=(cuts[i]||end+1)-1,ds=data.filter(d=>d.y>=lo&&d.y<=hi),G=stGraph(ds,p)
 head.push(lo+'–'+hi)
 let themes=G.clusters.map(a=>{let x=0,y=0;for(let u of a)for(let [v,w] of u.links){let e=w*w/(u.v*v.v);if(u.g===v.g)y+=e/2;else x+=e}
 return {x,y:y/a.length,s:a.slice(0,3).map(x=>x.s).join(' · '),words:a.map(x=>x.s)}})
 let mx=median(themes.map(x=>x.x)),my=median(themes.map(x=>x.y))
 cards+='<article><h2>'+head[i]+' · '+ds.length+' dokumen</h2>'+themes.map((x,j)=>'<p>'+stMark(j+i*3)+'<b>'+esc(x.s)+'</b> · '+(x.x>=mx?x.y>=my?'Tema motor':'Tema dasar':x.y>=my?'Tema niche':'Baru muncul / menurun')+'<br>'+esc(x.words.slice(0,10).join(', '))+'</p>').join('')+'</article>'
 return themes})
 sets.slice(1).forEach((arr,i)=>sets[i].forEach((a,j)=>arr.forEach((b,k)=>{let w=a.words.filter(s=>b.words.includes(s)).length;if(w)edges.push([i,j,k,w/Math.min(a.words.length,b.words.length)])})))
 return stFlow(head,sets.map(a=>a.map(x=>x.s)),edges,'Indeks inklusi = jumlah kata bersama dibagi ukuran tema yang lebih kecil. Maksimal 350 kata per periode. Kategori memakai median sentralitas eksternal dan kepadatan internal.','<div class=stpair>'+cards+'</div>')}
function stCA(p){
 let words=rank(data,p.unit).filter(x=>x[1]>=p.min).slice(0,p.limit),n=words.length
 if(n<3||p.groups>n)return stEmpty
 let ix=new Map(words.map(([s],i)=>[s,i])),f=words.map(x=>x[1]),total=sum(f),M=range(n).map(i=>range(n).map(j=>-Math.sqrt(f[i]*f[j])/total))
 for(let d of data){let ids=[...new Set(d[p.unit])].map(x=>ix.get(x)).filter(x=>x!=null)
 for(let i of ids)for(let j of ids)M[i][j]+=1/(ids.length*Math.sqrt(f[i]*f[j]))}
 let trace=sum(M.map((r,i)=>r[i]))
 function axis(k){
 let u=range(n).map(i=>Math.sin((i+1)*k)),mul=u=>M.map(r=>sum(r.map((v,i)=>v*u[i])))
 for(let t=0;t<300;t++){let z=mul(u),len=Math.hypot(...z);if(len<1e-10)return null;let v=z.map(x=>x/len),diff=Math.hypot(...v.map((x,i)=>x-u[i]));u=v;if(diff<1e-9)break}
 let ev=sum(mul(u).map((x,i)=>x*u[i]));M.forEach((r,i)=>r.forEach((_,j)=>r[j]-=ev*u[i]*u[j]))
 return {v:u.map((x,i)=>x*Math.sqrt(ev*total/f[i])),pct:(100*ev/trace).toFixed(2)+'%'}}
 let a=axis(1),b=axis(2);if(!a||!b)return stEmpty
 let pts=words.map(([s,v],i)=>({s,v,x:a.v[i],y:b.v[i],r:4+10*Math.sqrt(v/f[0]),tip:s+' · '+v})),arr=pts.map((u,i)=>({x:u.x,y:u.y,ids:[i],h:0})),k=p.groups||Math.min(8,Math.round(Math.sqrt(n/2))+1,n)
 while(arr.length){
 if(arr.length===k)arr.forEach((g,j)=>g.ids.forEach(i=>pts[i].g=j))
 if(arr.length===1)break
 let best=Infinity,pair
 for(let i=1;i<arr.length;i++)for(let j=0;j<i;j++){let l=arr[i],r=arr[j],u=l.ids.length,v=r.ids.length,c=u*v/(u+v)*((l.x-r.x)**2+(l.y-r.y)**2)
 if(c<best){best=c;pair={l,r,x:(l.x*u+r.x*v)/(u+v),y:(l.y*u+r.y*v)/(u+v),h:Math.sqrt(2*c),ids:l.ids.concat(r.ids)}}}
 arr=arr.filter(x=>x!==pair.l&&x!==pair.r);arr.push(pair)}
 let root=arr[0],z='',pos=0,W=Math.max(900,n*18+60)
 function branch(t){let y=315-t.h/(root.h||1)*280,x
 if(!t.l){let u=pts[t.ids[0]];x=48+pos++*(W-80)/(n-1);z+=dot(x,y,5,sc(u.g),u.s)+'<g transform="translate('+x+' 325)rotate(90)">'+txt(0,4,short(u.s,26),'start',12,sc(u.g))+'</g>'}
 else{let [i,j]=branch(t.l),[m,h]=branch(t.r);x=(i+m)/2;z+=line(i,j,i,y,'#526b81')+line(i,y,m,y,'#526b81')+line(m,y,m,h,'#526b81')}
 return [x,y]}
 branch(root)
 for(let j=0;j<=4;j++)z+=txt(36,318-70*j,stFmt(+(root.h*j/4).toFixed(2)),'end',11)
 return panelS(53,'Peta faktorial',stScatter(pts,[a.v,b.v],[0,0],['Dim 1 · '+a.pct,'Dim 2 · '+b.pct]),'Analisis korespondensi atas matriks biner dokumen × kata. Inersia dimensi pertama '+a.pct+' dan kedua '+b.pct+'.<br>'+range(k).map(i=>stMark(i)+'Klaster '+(i+1)).join('　'))+panelS(54,'Dendrogram topik',svg(z,530).replace('0 0 900 ','0 0 '+W+' ').replace('<svg ','<svg style="min-width:'+W+'px" '),'Metode Ward pada dua koordinat faktorial. Jumlah klaster otomatis mengikuti √(jumlah kata/2) dibulatkan + 1, maksimal delapan.')+stTable(54,'Koordinat kata',['Kata','Kemunculan','Klaster','Dim 1','Dim 2'],pts.map(x=>[x.s,x.v,x.g+1,stFmt(x.x),stFmt(x.y)]))}

function stHistory(p){
 let {lcs,out:refOut}=referenceIndex(data),docs=[...lcs.keys()].sort((a,b)=>lcs.get(b)-lcs.get(a)||b.c-a.c).slice(0,p.limit)
 if(!docs.length)return stNote('Tidak ada sitasi lokal yang cocok. Periksa DOI dan daftar referensi.')
 let years=[...new Set(docs.map(d=>d.y))].sort((a,b)=>a-b),W=Math.max(900,years.length*128),h=Math.max(390,...years.map(y=>docs.filter(d=>d.y===y).length*83+90)),ids=new Map(),label=d=>(d.a[0]||d.title)+' ('+d.y+')'
 let s='',paths='<defs><marker id="stArrow" markerWidth="7" markerHeight="7" refX="6" refY="3" orient="auto"><path d="M0 0L6 3L0 6Z" fill="#637e9d"/></marker></defs>',links=0
 years.forEach((y,i)=>{let col=docs.filter(d=>d.y===y),x=(i+.5)*W/years.length;s+=line(x,18,x,h-42,'#e2eaf1')+txt(x,h-16,y)
 col.forEach((d,j)=>{let u=(h-50)/2+(j-(col.length-1)/2)*83,r=7+15*Math.sqrt(lcs.get(d)/lcs.get(docs[0]))
 ids.set(data.indexOf(d),{x,y:u,r,d});s+=dot(x,u,r,sc(i),d.title+' · LCS '+lcs.get(d))+txt(x,u+37,short(label(d),19),'middle',12)})})
 for(let [i,{x,y,d}] of ids)for(let j of refOut[i].keys()){let a=ids.get(j);if(!a||a.d===d||a.d.y>d.y)continue
 let dx=x-a.x,dy=y-a.y,l=Math.hypot(dx,dy),r=ids.get(i).r
 paths+='<path d="M'+a.x+' '+a.y+' Q'+((a.x+x)/2+(dx?0:45))+' '+((a.y+y)/2-(dx?30:0))+' '+(x-dx*r/l)+' '+(y-dy*r/l)+'" stroke="#637e9d" fill="none" opacity=".65" marker-end="url(#stArrow)"/>';links++}
 return panelS(70,'Historiograf',svg(paths+s,h).replace('0 0 900 ','0 0 '+W+' ').replace('<svg ','<svg style="min-width:'+W+'px" '),'Ukuran menunjukkan sitasi lokal (LCS) termasuk kandidat dengan dukungan metadata. Warna menunjukkan tahun. Ada '+links+' hubungan langsung dari dokumen yang dirujuk menuju pengutip di antara '+docs.length+' dokumen terpilih.')+stTable(71,'Dokumen',['Dokumen','Judul','Tahun','LCS','GCS','DOI'],docs.map(d=>[label(d),d.title,d.y,lcs.get(d),d.c??'—',d.doi]))}
function stWorld(p){
 let {countries:c,pairs,missing}=aggregatePlaces(data,Infinity),lookup=new Map(isoPairs.map(k=>[countryName(k.slice(0,2)),k])),index=new Map(),pts=new Map()
 if(!c.length)return stEmpty
 let pal={vir:['#440154','#453781','#30678d','#23898d','#20a486','#55c667','#a2da37','#f9e524'],blue:['#e1ebff','#9fc7fb','#6299ea','#4277d3','#183984'],warm:['#ffedb6','#ffc769','#fc8e49','#d94233','#8c1f39']}[p.pal],mx=Math.max(1,...c.map(x=>x[p.metric]||0)),threshold={none:Infinity,one:1,two:2,five:5,ten:10}[p.links],metric={n:'Dokumen',occ:'Kemunculan penulis',c:'Sitasi'}[p.metric]
 for(let x of c){let k=lookup.get(x.name)?.slice(0,2);if(k&&atlasBorders[k]){index.set(k,x);pts.set(x.name,atlasBorders[k][1])}}
 let out='',cnt=0
 for(let [k,[path]] of Object.entries(atlasBorders)){let x=index.get(k),num=x?.[p.metric],z=p.scale==='log'?Math.log1p(num)/Math.log1p(mx):num/mx
 out+='<path fill-rule="evenodd" stroke="white" stroke-width=".38" d="'+path+'" fill="'+(num==null?'#e7edf3':pal[Math.round(z*(pal.length-1))])+'"><title>'+esc(x?x.name+' · '+metric+' '+(num??'—')+' · '+x.n+' dokumen':countryName(k)||k)+'</title></path>'}
 for(let [a,b,n] of pairs)if(n>=threshold&&pts.has(a)&&pts.has(b)){let [x,y]=pts.get(a),[u,v]=pts.get(b);cnt++;out+='<path d="M'+x+' '+y+' Q'+(x+u)/2+' '+(Math.max(3,(y+v)/2-Math.abs(u-x)*.19))+' '+u+' '+v+'" stroke="#e94a46" stroke-width="'+(.5+3*Math.sqrt(n/pairs[0][2]))+'" opacity=".58" fill="none"><title>'+esc(a+' ↔ '+b+' · '+n+' dokumen')+'</title></path>'}
 out+=txt(15,414,metric,'start',12)+pal.map((s,i)=>line(16+i*21,430,37+i*21,430,s,10)).join('')+txt(18,448,0,'start',12)+txt(16+pal.length*21,448,mx,'end',12)
 return impactCard([['Negara',c.length,index.size+' wilayah dipetakan'],['Pasangan kolaborasi',pairs.length,cnt+' garis tampil'],['Tanpa negara',missing,'dokumen'],['Negara teratas',esc(c[0].name),c[0].n+' dokumen']])+panelS(72,'Produksi ilmiah negara',svg(out,460),'Gulir untuk memperbesar, seret untuk menggeser. Warna abu-abu menunjukkan data tidak tersedia. Batas disederhanakan dari Natural Earth melalui QGIS. <button id=stReset>Atur ulang</button>','stmap')+stPair(stTable(73,'Kolaborasi antarnegara',['Negara A','Negara B','Dokumen bersama'],pairs),stTable(74,'Produksi per negara',['Negara','ISO','Kemunculan penulis','Dok','Sitasi','Rasio MCP'],c.map(x=>[x.name,lookup.get(x.name)?.slice(2)||'—',x.occ??'—',x.n,x.c??'—',x.cor?stFmt(x.mcp/x.cor):'—'])))}
function stZoom(){
 let el=$('#ch72 svg'),box=[0,0,900,460],d,update=()=>el.setAttribute('viewBox',box.join(' '))
 $('#stReset').onclick=()=>{box=[0,0,900,460];update()}
 el.onwheel=e=>{e.preventDefault();let pt=new DOMPoint(e.clientX,e.clientY).matrixTransform(el.getScreenCTM().inverse()),k=e.deltaY>0?1.2:1/1.2;if(box[2]*k<45||box[2]*k>901)return;box=[pt.x+(box[0]-pt.x)*k,pt.y+(box[1]-pt.y)*k,box[2]*k,box[3]*k];update()}
 el.onpointerdown=e=>{d=[e.clientX,e.clientY,...box];el.setPointerCapture(e.pointerId)}
 el.onpointermove=e=>{if(!d)return;let k=el.getScreenCTM().a;box[0]=d[2]-(e.clientX-d[0])/k;box[1]=d[3]-(e.clientY-d[1])/k;update()}
 el.onpointerup=el.onpointercancel=()=>d=null}
function stLolli(a,c,gg=false,axis='Dokumen',dual=false){
 if(!a.length)return svg(txt(450,70,'Data tidak tersedia'),145)
 let mx=Math.max(1,...a.map(x=>x[1])),L=310,H=36*a.length+24,s='<rect x="310" y="4" width="560" height="'+H+'" fill="'+(gg?'#ebebeb':'#fafcfe')+'"/>'
 for(let j=0;j<=5;j++){let x=L+106*j;s+=line(x,4,x,H+4,gg?'white':'#dae5ee',2)+txt(x,H+30,stFmt(+(mx*j/5).toFixed(1)),'middle',18)}
 a.forEach(([t,n,m],i)=>{let y=32+i*36,x=L+530*n/mx;s+='<g><title>'+esc(t+' · '+(dual?'SCP '+(n-m)+' · MCP '+m:n))+'</title>'+txt(L-10,y+6,short(t,31),'end',17)
 s+=dual?line(L,y,x-530*m/mx,y,sc(0),24)+line(x-530*m/mx,y,x,y,sc(1),24):line(L,y,x,y,'#a0aebd',3)+dot(x,y,15,c,t+' · '+n)+'<text x="'+x+'" y="'+(y+5)+'" text-anchor="middle" font-size="'+(String(n).length>3?10:14)+'" fill="white">'+n+'</text>'
 s+='</g>'})
 return svg(s+txt(580,H+62,axis,'middle',18),H+79)}
function stTiles(a){
 let z='',total=sum(a.map(x=>x[1]))
 function draw(items,x,y,w,h){
 if(items.length===1){let [s,v]=items[0],c=sc(a.indexOf(items[0])),n=Math.floor(w/10)
 z+='<g><title>'+esc(s)+' · '+v+' ('+stFmt(v*100/total)+'%)</title><rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="'+c+'" stroke="white" stroke-width="2"/>'
 if(n>=4&&h>22)z+='<text text-anchor="middle" x="'+(x+w/2)+'" y="'+(y+h/2+(h>45?-3:5))+'" font-size="17" fill="white">'+esc(short(s,n-1))+(h>45?'<tspan x="'+(x+w/2)+'" dy="20">'+v+'</tspan>':'')+'</text>'
 z+='</g>';return}
 let all=sum(items.map(x=>x[1])),i=1,v=items[0][1]
 while(i<items.length-1&&v+items[i][1]/2<all/2)v+=items[i++][1]
 let f=v/all,row=w>h
 draw(items.slice(0,i),x,y,row?w*f:w,row?h:h*f)
 draw(items.slice(i),x+(row?w*f:0),y+(row?0:h*f),row?w*(1-f):w,row?h:h*(1-f))}
 draw(a,0,0,900,720);return svg(z,720)}
function stWords(p){
 let a
 if(['title','abstract'].includes(p.unit)){
 let stop=new Set('in of the an and at by for from to with are on into this that was were not its dan yang dari untuk dalam pada dengan oleh atau ini sebagai'.split(' '))
 a=rank(data.map(d=>({tokens:[...new Set(((d[p.unit]||'').toLowerCase().match(/\p{L}{3,}/gu)||[]).filter(x=>!stop.has(x)))]})),'tokens')
 }else a=rank(data,p.unit)
 let omitted=p.drop?a.shift()?.[0]:null;a=a.slice(0,p.limit)
 if(!a.length)return stEmpty
 let boxes=[],z='',ctx=document.createElement('canvas').getContext('2d')
 a.forEach(([s,v],i)=>{let str=short(s,26),size=12+55*Math.pow(v/a[0][1],.85)
 for(let pass=0;pass<3;pass++){ctx.font='bold '+size+'px Arial';let w=ctx.measureText(str).width+9,h=size+5
 for(let j=0;j<2200;j++){let t=j*.42,r=9*Math.sqrt(j),x=r*Math.cos(t),y=.82*r*Math.sin(t),u=Math.abs(x)+w/2,l=Math.abs(y)+h/2
 if((p.shape==='circle'?(u/445)**2+(l/355)**2>1:u>445||l>355)||boxes.some(([a,b,c,d])=>Math.abs(a-x)<(c+w)/2&&Math.abs(b-y)<(d+h)/2))continue
 boxes.push([x,y,w,h]);z+='<text x="'+(450+x)+'" y="'+(360+y+.33*size)+'" font-size="'+size+'" font-weight="bold" fill="'+sc(i)+'" text-anchor="middle"><title>'+esc(s)+' · '+v+'</title>'+esc(str)+'</text>';return}
 size*=.76}})
 return (page===36?panelS(76,'Treemap',stTiles(a),'Luas mengikuti frekuensi dokumen.'):panelS(75,'Awan kata',svg(z,720),boxes.length+' dari '+a.length+' istilah muat pada awan.'+(omitted?' Istilah dikeluarkan · '+esc(omitted):'')))+panelS(77,'Kata paling sering',stLolli(a.slice(0,25),sc(0),false,'Kemunculan'))+stTable(77,'Frekuensi kata',['Kata','Dokumen'],a)}
function stGallery(p){
 let gg=!!p.gg,d=aggregatePlaces(data),top=(a,i,axis)=>stLolli(a.slice(0,12),sc(i),gg,axis)
 function annual(cite){
 let a=counts.map(([y,ds])=>{let v=ds.filter(x=>x.c!=null);return cite?v.length?sum(v.map(x=>x.c))/v.length/Math.max(1,referenceYear-y+1):null:ds.length}),max=Math.max(...a,1),X=i=>76+783*i/Math.max(1,a.length-1),Y=v=>447-v/max*410,s='<rect x="66" y="16" width="812" height="431" fill="'+(gg?'#ebebeb':'#f9fbfe')+'"/>',grid=gg?'white':'#d9e3ec'
 for(let j=0;j<=5;j++){let n=max*j/5;s+=line(66,Y(n),878,Y(n),grid,2)+txt(58,Y(n)+5,stFmt(+n.toFixed(2)),'end',17)}
 a.forEach((v,i)=>{if(i%Math.ceil(a.length/9)===0)s+=line(X(i),16,X(i),447,grid,2)+txt(X(i),474,counts[i][0],'middle',17)})
 a.forEach((v,i)=>{if(v==null)return;if(i&&a[i-1]!=null)s+=line(X(i-1),Y(a[i-1]),X(i),Y(v),sc(0),4);s+=dot(X(i),Y(v),6,sc(0),counts[i][0]+' · '+stFmt(v))})
 return svg(s+txt(460,506,'Year','middle',18),520)}
 let country=d.countries.filter(x=>x.cor).sort((a,b)=>b.cor-a.cor).slice(0,12).map(x=>[x.name,x.cor,x.mcp]),tr=keywordSet('ak').slice(0,30).sort((a,b)=>b.q[1]-a.q[1])
 return stPair(panelS(80,'Annual Scientific Production',annual(false)),panelS(81,'Average Citations per Year',annual(true),'Rerata sitasi per dokumen dibagi usia hingga '+referenceYear+' (inklusif).'),panelS(82,'Most Relevant Sources',top(sources,0)),panelS(83,'Most Relevant Authors',top(authors,1)),panelS(84,'Most Relevant Affiliations',top(d.orgs.map(x=>[x.name,x.n]),2)),panelS(85,"Corresponding Author’s Countries",stLolli(country,sc(0),gg,'Dokumen',true),stMark(0)+'SCP　'+stMark(1)+'MCP'),panelS(86,'Most Global Cited Documents',top(data.filter(d=>d.c!=null).sort((a,b)=>b.c-a.c).map(d=>[(d.a[0]||d.title)+' ('+d.y+')',d.c]),3,'Global citations')),panelS(87,'Most Frequent Words',top(keys,4,'Occurrences')))+panelS(88,'Trend Topics',topicPlot(tr).replace('<svg ','<svg style="background:'+(gg?'#ebebeb':'white')+'" '),'Rentang kuartil 1–3, titik median tahun, ukuran sesuai frekuensi. Maksimal 30 kata kunci penulis teratas.')}

window.addEventListener('hashchange',()=>{
 let n=studioLinks.indexOf(location.hash.slice(1))
 if(n>=0)go(n+17)
 else if(location.hash==='#cite')go(27)
 else if(location.hash==='#vos')go(6)
})
