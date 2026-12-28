pages[3]='Sumber & Hukum Bradford';pages[2]='Penulis, Hukum Lotka & Price'
let impactRows=[],impactHead=[],impactOrder='n',impactSearch='',impactPage=0
const val3=x=>Number.isFinite(x)?x.toLocaleString('id-ID',{maximumFractionDigits:3}):'—'
function impactData(ds,author,year){
 let groups=new Map
 for(let d of ds){
 let labels=author?d.a:d.s?[d.s]:[]
 labels.forEach((name,i)=>{
 if(!groups.has(name))groups.set(name,{name,n:0,first:0,frac:0,from:d.y,by:new Map,full:new Set,cites:[]})
 let row=groups.get(name)
 row.n++;row.first+=i===0?1:0;row.frac+=1/labels.length;row.from=Math.min(row.from,d.y)
 if(author&&d.full?.length===labels.length&&d.full[i])row.full.add(d.full[i])
 if(!row.by.has(d.y))row.by.set(d.y,{n:0,c:null})
 let cell=row.by.get(d.y);cell.n++
 if(d.c!=null){row.cites.push(d.c);cell.c=(cell.c||0)+d.c}
 })}
 let out=[...groups.values()]
 for(let x of out){
 let c=x.cites.sort((a,b)=>b-a),v=0,h=0,g=0
 c.forEach((z,j)=>{v+=z;if(z>=j+1)h=j+1;if(v>=(j+1)**2)g=j+1})
 Object.assign(x,{c:c.length?v:null,mean:c.length?v/c.length:null,h:c.length?h:null,g:c.length?g:null,m:c.length?h/(year-x.from+1):null,long:[...x.full].join(' / ')||'—'})
 }
 return out.sort((x,y)=>y.n-x.n||x.name.localeCompare(y.name,'id',{numeric:true}))}
function bradford(list){
 let total=sum(list.map(x=>x.n)),cum=0,z=[0,0,0],v=[0,0,0]
 list.forEach((x,i)=>{let j=Math.min(2,Math.floor(3*cum/total));cum+=x.n;x.cum=cum;x.zone=j+1;x.rank=i+1;z[j]++;v[j]+=x.n})
 return {z,v,total,k:z.every(Boolean)?Math.sqrt(z[2]/z[0]):null}}
function lotka(list){
 let N=list.length,max=list[0].n,counts=range(max).fill(0)
 list.forEach(x=>counts[x.n-1]++)
 let pairs=counts.flatMap((v,i)=>v?[[Math.log(i+1),Math.log(v)]]:[]),u=avgF(pairs.map(p=>p[0])),v=avgF(pairs.map(p=>p[1])),xx=0,xy=0,yy=0
 for(let [a,b] of pairs){xx+=sq(a-u);xy+=(a-u)*(b-v);yy+=sq(b-v)}
 let n=xx?-xy/xx:null,r2=xx&&yy?xy*xy/(xx*yy):null
 let C=null
 if(n>1){let m=1000;C=1/(sum(range(m-1).map(i=>(i+1)**-n))+m**(1-n)/(n-1)+.5*m**-n+n/12*m**(-n-1))}
 let obs=0,fit=0,D=0
 let dist=counts.map((v,i)=>{let x=i+1,y=C===null?null:C*x**-n;obs+=v/N;fit+=y||0;D=Math.max(D,Math.abs(obs-fit));return [x,v,100*v/N,y===null?null:100*y,600/(Math.PI*x)**2]})
 let cutoff=Math.ceil(.749*Math.sqrt(max)),core=list.filter(x=>x.n>=cutoff),top=Math.round(Math.sqrt(N)),total=sum(list.map(x=>x.n)),share=items=>sum(items.map(x=>x.n))/total
 return {n,C,r2,D:C===null?null:D,crit:1.63/Math.sqrt(N),dist,cutoff,core:core.length,coreShare:share(core),top,topShare:share(list.slice(0,top))}}
function impactCard(a){return '<div class=indicators>'+a.map(([k,v,s])=>'<div>'+k+'<b>'+v+'</b><small>'+s+'</small></div>').join('')+'</div>'}
function impactPanel(i,title,body,options=''){
 return '<article id="ch'+i+'" class=impactPanel><div class=row><h2>'+title+'</h2>'+options+'</div><div class=toolbar><button onclick="saveChart('+i+',true)">PNG</button><button onclick="saveChart('+i+',false)">SVG</button><button onclick="outputForecast('+i+',0,this)">CSV</button></div>'+body+'</article>'}
function sortedImpact(key){return [...impactRows].filter(x=>x[key]!=null).sort((a,b)=>b[key]-a[key]||b.n-a.n)}
function impactBars(id,key,limit,c){
 let items=sortedImpact(key).slice(0,limit),mx=items[0]?.[key]||1,delta=620/limit
 fcTables[id]=[[id===12?'Penulis':'Sumber',({n:'Dokumen',first:'Penulis pertama',frac:'Fraksional',h:'Indeks h',c:'Sitasi'})[key]],...items.map(a=>[a.name,val3(a[key])])]
 if(!items.length)return svg(txt(450,270,'Data sitasi tidak tersedia.'),700)
 let body=range(5).map(i=>line(353+i*114,15,353+i*114,645,'#e1e8ef')+txt(353+i*114,678,fp(mx*i/4),'middle',19)).join('')
 items.forEach((x,j)=>{let y=32+j*delta,w=456*x[key]/mx;body+='<g><title>'+esc(x.name)+' · '+val3(x[key])+'</title>'+txt(342,y+6,short(x.name,32),'end',18)+'<rect x="353" y="'+(y-delta*.31)+'" rx="4" width="'+w+'" height="'+(delta*.62)+'" fill="'+c+'"/>'+txt(361+w,y+6,val3(x[key]),'start',18)+'</g>'})
 return svg(body,700)}
function bradfordPlot(list,b){
 let X=x=>87+757*Math.log(x)/Math.log(Math.max(2,list.length)),Y=y=>615-550*y/b.total,body='',rank=0
 fcTables[9]=[['Peringkat','Sumber','Dokumen','Kumulatif','Zona'],...list.map(x=>[x.rank,x.name,x.n,x.cum,x.zone])]
 b.z.forEach((v,i)=>{if(!v)return;let l=rank?X(rank+.5):87;rank+=v;let r=rank===list.length?844:X(rank+.5)
 body+='<rect x="'+l+'" y="8" width="'+(r-l)+'" height="607" fill="'+['#e0f5ed','#fff0da','#e8eef8'][i]+'"/>'+txt((l+r)/2,37,r-l<80?'Z'+(i+1):'Zona '+(i+1),'middle',19)})
 for(let i=0;i<=4;i++){let v=Math.round(b.total*i/4);body+=line(87,Y(v),844,Y(v),'#cad6de')+txt(75,Y(v)+6,fmt(v),'end',18)}
 for(let t=1;t<=list.length;t*=10)body+=txt(X(t),643,fmt(t),'middle',18)
 body+='<polyline points="'+list.map(x=>X(x.rank)+','+Y(x.cum)).join(' ')+'" fill="none" stroke="#3466db" stroke-width="4"/>'
 for(let x of list)if(x.rank<80||x.rank%Math.ceil(list.length/150)===0)body+=dot(X(x.rank),Y(x.cum),4,'#3466db',x.name+' · '+x.cum)
 return svg(body+txt(455,687,'Peringkat sumber (skala log)','middle',20),700)}
function lotkaPlot(b){
 let a=b.dist,N=a.length,X=i=>75+(i+.5)*790/N,Y=v=>620-5.55*v,body=''
 fcTables[13]=fcTables[17]
 for(let i=0;i<6;i++)body+=line(75,Y(i*20),865,Y(i*20),'#e0e7ed')+txt(64,Y(i*20)+6,i*20+'%','end',18)
 let hues=['#3869df','#059779','#e3991b']
 ;['Observasi',b.C?'Lotka n = '+fp(b.n):'Estimasi tidak tersedia','Lotka klasik (n = 2)'].forEach((s,j)=>body+=dot(43+280*j,24,9,hues[j],s)+txt(61+280*j,30,s,'start',18))
 a.forEach(([k,v,p],j)=>{body+=line(X(j),620,X(j),Y(p),hues[0],Math.min(90,560/N)).replace('/>','><title>'+v+' penulis · '+fp(p)+'%</title></line>');if(j%Math.ceil(N/12)===0)body+=txt(X(j),650,k,'middle',18)})
 for(let k of [3,4])if(a[0][k]!=null){body+='<polyline points="'+a.map((p,i)=>X(i)+','+Y(p[k])).join(' ')+'" fill="none" stroke="'+hues[k-2]+'" stroke-width="4" stroke-dasharray="'+(k===4?'10 5':'none')+'"/>';if(N<=100)a.forEach((p,i)=>body+=dot(X(i),Y(p[k]),6,hues[k-2],fp(p[k])+'%'))}
 return svg(body+txt(450,692,'Dokumen per penulis','middle',19),710)}
function impactTime(author){
 let items=impactRows.slice(0,author?12:6),n=counts.length,X=j=>n===1?530:(author?205:75)+j*(author?600:765)/(n-1),body='',mx=0,mc=0
 let rows=items.map(x=>{let cum=0;return counts.map(([y])=>{let cell=x.by.get(y),v=cell?.n||0;cum+=v;mx=Math.max(mx,author?v:cum);mc=Math.max(mc,cell?.c||0);return [x.name,y,v,cum,cell?.c??null]})})
 fcTables[author?14:10]=[[author?'Penulis':'Sumber','Tahun','Dokumen','Kumulatif','Sitasi'],...rows.flat().map(a=>a.map(v=>v??'—'))]
 let bottom=author?items.length*34+30:428
 counts.forEach(([y],j)=>{if(j%Math.ceil(n/8)===0)body+=txt(X(j),bottom+25,y,'middle',author?14:18)})
 if(author){
 let heat=c=>c===null?'#9daab5':'hsl('+(263-210*c/(mc||1))+',65%,44%)'
 rows.forEach((r,i)=>{let y=28+i*34,active=r.map((x,j)=>x[2]?j:-1).filter(x=>x>=0)
 body+=txt(178,y+5,short(items[i].name,22),'end',14)+line(X(active[0]),y,X(active.at(-1)),y,'#b9c7d2',1.6)
 active.forEach(j=>{let [s,yr,v,,c]=r[j];body+=dot(X(j),y,14*Math.sqrt(v/mx),heat(c),s+' · '+yr+' · '+v+' dokumen · '+fp(c)+' sitasi')})})
 if(mc){body+=txt(858,30,'Sitasi')+txt(858,54,fmt(mc))+txt(858,Math.min(170,bottom)+24,'0');for(let j=0;j<36;j++)body+=line(850,66+j*(Math.min(170,bottom)-66)/36,866,66+j*(Math.min(170,bottom)-66)/36,heat(mc*(1-j/35)),4)}
 }else{
 let Y=v=>bottom-380*v/mx
 for(let j=0;j<5;j++)body+=line(75,Y(mx*j/4),845,Y(mx*j/4),'#d7e2eb')+txt(65,Y(mx*j/4)+5,fp(mx*j/4),'end',18)
 rows.forEach((r,i)=>{body+='<polyline fill="none" stroke="'+color(i)+'" stroke-width="3" points="'+r.map((v,j)=>X(j)+','+Y(v[3])).join(' ')+'"/>';r.forEach(([name,y,,v],j)=>body+=dot(X(j),Y(v),5,color(i),name+' · '+y+' · '+v));body+=dot(38+(i%2)*435,495+Math.floor(i/2)*30,8,color(i),items[i].name)+txt(54+(i%2)*435,501+Math.floor(i/2)*30,short(items[i].name,39),'start',17)})}
 return svg(body,author?bottom+50:590)}
function impactTable(author){
 let id=author?16:15
 let list=(author?sortedImpact(impactOrder).concat(impactRows.filter(x=>x[impactOrder]==null)):impactRows).filter(x=>(x.name+' '+x.long).toLowerCase().includes(impactSearch.toLowerCase()))
 let r=list.map(x=>[x.name,...(author?[x.long]:[]),x.n,...(author?[val3(x.frac),x.first]:[]),x.c??'—',...(!author?[fp(x.mean)]:[]),x.h??'—',x.g??'—',val3(x.m),x.from,...(!author?[x.zone]:[])])
 fcTables[id]=[impactHead,...r]
 let p=impactPage*60
 return '<div class=scrollY>'+table(impactHead,r.slice(p,p+60))+'</div><div class="row listFoot"><div class=toolbar>'+['CSV','LaTeX','Salin'].map((s,j)=>'<button onclick="outputForecast('+id+','+j+',this)">'+s+'</button>').join('')+'</div><p>'+fmt(r.length)+' baris · Ekspor seluruh hasil tersaring</p><div class=toolbar><button '+(p?'':'disabled')+' onclick="changeImpact(-1)">‹</button> '+(impactPage+1)+' / '+Math.max(1,Math.ceil(r.length/60))+' <button '+(p+60>=r.length?'disabled':'')+' onclick="changeImpact(1)">›</button></div></div>'}
function changeImpact(step,q,key){
 if(q!==undefined)impactSearch=q
 if(key){impactOrder=key;$('#ch12 svg').outerHTML=impactBars(12,key,20,'#3167db')}
 impactPage=step?impactPage+step:0
 $('#impactList').innerHTML=impactTable(page===2)}
function impactView(id){
 let author=id===2,year=counts.at(-1)[0]
 impactRows=impactData(data,author,year);impactOrder='n';impactPage=0;impactSearch=''
 let list=impactRows,N=list.length
 if(!N){$('#view').innerHTML=note('Tidak ada '+(author?'nama penulis. Lengkapi Authors.':'sumber. Lengkapi Source title.'));return}
 let body='',after='',explain=''
 if(!author){
 let b=bradford(list)
 body=impactCard([['Sumber',fmt(N),fmt(b.total)+' dokumen bersumber'],...b.z.map((v,i)=>[i?'Zona '+(i+1):'Sumber inti (zona 1)',fmt(v)+' sumber',fmt(b.v[i])+' dokumen']),['Pengali Bradford k',fp(b.k),'1 ∶ k ∶ k²']])+
 '<div class="growthGrid impact">'+impactPanel(8,'Sumber paling produktif',impactBars(8,'n',15,'#3466da'))+impactPanel(9,'Hukum Bradford',bradfordPlot(list,b))+impactPanel(10,'Dinamika sumber kumulatif',impactTime(false))+impactPanel(11,'Dampak sumber · indeks h koleksi',impactBars(11,'h',15,'#df8615'))+'</div>'
 impactHead=['Sumber','Dok.','Sitasi','Sitasi/dok.','h','g','m','Mulai','Zona']
 explain='Sumber diurutkan berdasarkan jumlah dokumen. Setelah sepertiga dan dua pertiga jumlah dokumen bersumber tercapai, sumber berikutnya masuk zona berikutnya. Satu sumber tetap utuh. Pengali k = √(jumlah sumber zona 3 / jumlah sumber zona 1) jika ketiga zona terisi. Kurva menggunakan peringkat logaritmik dan jumlah dokumen kumulatif.'
 }else{
 let b=lotka(list),ok=b.D!==null,decision=ok?(b.D<b.crit?'D < ambang':'D ≥ ambang'):'Tidak tersedia'
 let h=['Dokumen (x)','Penulis','Observasi %',ok?'Lotka n = '+fp(b.n)+' %':'Lotka estimasi %','Klasik n = 2 %'],r=b.dist.map(([x,v,...p])=>[x,v,...p.map(val3)])
 after='<article class=wide><h2>Distribusi Lotka</h2>'+forecastTable(17,h,r)+'</article>'
 let options='<select aria-label="Peringkat penulis" onchange="changeImpact(0,undefined,this.value)"><option value=n>Jumlah dokumen</option><option value=frac>Fraksional</option><option value=first>Penulis pertama</option><option value=c>Sitasi</option><option value=h>Indeks h</option></select>'
 body=impactCard([['Penulis',fmt(N),'Nama unik'],['Eksponen Lotka n',fp(b.n),'C = '+val3(b.C)+' · R² = '+fp(b.r2)],['K–S · acuan 1%',decision,'D = '+(ok?b.D.toFixed(4).replace('.',','):'—')+' · batas '+b.crit.toFixed(4).replace('.',',')],['Penulis inti Price',fmt(b.core),'≥ '+b.cutoff+' dok. · '+pct(b.coreShare)+' kontribusi'],['√N penulis teratas',fmt(b.top),pct(b.topShare)+' kontribusi · acuan 50%']])+
 '<div class="growthGrid impact">'+impactPanel(12,'Penulis paling produktif',impactBars(12,'n',20,'#3466da'),options)+impactPanel(13,'Hukum Lotka',lotkaPlot(b))+'</div>'+
 note((ok?'Ambang K–S 1,63/√N hanya pembanding deskriptif karena produktivitas diskret dan eksponen diestimasi dari koleksi ini.':'Distribusi Lotka tak terbatas memerlukan n > 1 dan beberapa tingkat produktivitas. Kurva estimasi dan D tidak tersedia untuk data ini.')+' Persentase Price menggunakan jumlah kontribusi penulis pada dokumen. Satu artikel dengan tiga penulis memberi tiga kontribusi.')+
 '<div class="wide impact">'+impactPanel(14,'Produksi penulis teratas dari waktu ke waktu','<p>Luas titik menunjukkan jumlah karya. Warna menunjukkan total sitasi yang diperoleh karya terbitan tahun itu. Abu-abu menandai sitasi yang tidak diketahui.</p>'+impactTime(true))+'</div>'
 impactHead=['Penulis','Nama lengkap','Dok.','Fraksional','Penulis pertama','Sitasi','h','g','m','Mulai']
 explain='Setiap penulis mendapat 1/k untuk karya dengan k penulis. Urutan penulis mengikuti berkas. Nama lengkap hanya dicocokkan jika jumlah nama sama. Nama yang sama dapat mewakili orang berbeda. Lotka memakai regresi log frekuensi terhadap log produktivitas untuk frekuensi positif, dengan C = 1/ζ(n). Ambang Price dibulatkan ke atas dari 0,749 × √(produktivitas maksimum). Ukuran kelompok √N dibulatkan ke bilangan terdekat. Jika seri, urutan nama menentukan pilihan.'}
 $('#view').innerHTML=(author?authorPanel(data):'')+body+'<article class=wide><div class=row><h2>Tabel '+(author?'penulis':'sumber')+'</h2><input type=search placeholder="Saring nama…" oninput="changeImpact(0,this.value)"></div><div id=impactList>'+impactTable(author)+'</div><details open><summary>Dasar perhitungan</summary><p>'+explain+'</p><p>Indeks h dan g hanya mencakup karya di koleksi aktif dengan sitasi yang diketahui. Sitasi berasal dari kolom jumlah sitasi dalam berkas, bukan hasil pencocokan sitasi antarartikel. Indeks m = h / ('+year+' − tahun pertama + 1). Tanda — berarti data tidak tersedia.</p></details></article>'+after
}
