pages[5]='Kata Kunci & Tren Topik'
let tabData={},tabQuery='',tabNum=0,tabOffset=0
function tabContent(id,query='',offset=0){
 tabNum=id;tabOffset=offset;tabQuery=query
 let [h,...r]=tabData[id],filtered=r.filter(x=>!query||x.join(' ').toLowerCase().includes(query.toLowerCase()))
 fcTables[id]=[h,...filtered]
 let part=filtered.slice(offset,offset+50),body=table(h,part)
 if(id===29||id===30)body=body.replace(/<td>(10\.\d{4,9}\/[^<]+)<\/td><\/tr>/gi,(_,doi)=>'<td><a target="_blank" rel="noopener noreferrer" href="https://doi.org/'+encodeURI(doi.replaceAll('&amp;','&')).replaceAll('#','%23')+'">'+doi+'</a></td></tr>')
 return '<div class="scrollY results">'+body+'</div><div class="row listFoot"><div class=toolbar>'+['CSV','LaTeX','Salin'].map((s,j)=>'<button onclick="outputForecast('+id+','+j+',this)">'+s+'</button>').join('')+'</div><span>'+fmt(filtered.length)+' hasil</span><div class=toolbar><button '+(offset?'':'disabled')+' onclick="filterTab(tabQuery,tabOffset-50)">‹</button>'+(offset/50+1)+' / '+Math.max(1,Math.ceil(filtered.length/50))+'<button '+(filtered.length>offset+50?'':'disabled')+' onclick="filterTab(tabQuery,tabOffset+50)">›</button></div></div>'}
function filterTab(q,n=0){$('#tabBody').innerHTML=tabContent(tabNum,q,n)}
function tabBox(id){return '<input placeholder="Saring…" type=search oninput="filterTab(this.value)"><div id=tabBody>'+tabContent(id)+'</div>'}
function docTabs(id){return '<div class=toolbar>'+['Sitasi global','Sitasi lokal','Referensi paling dirujuk'].map((s,i)=>'<button class="'+(i+29===id?'primary':'')+'" onclick="switchDocs('+(i+29)+')">'+s+'</button>').join('')+tabBox(id)}
function switchDocs(i){$('#docTabs').innerHTML=docTabs(i)}
function readDoi(s){
 let x=(s.match(/10\.\d{4,9}\/[^\s,;<>"]+/i)?.[0]||'').toLowerCase().replace(/[.\]}]+$/,'')
 while(x.endsWith(')')&&x.split(')').length>x.split('(').length)x=x.slice(0,-1)
 return x
}
function localLinks(ds){
 const {lcs,out,stats}=referenceIndex(ds),refs=new Map()
 for(let d of ds){
 let seen=new Set
 for(let s of d.refs){let doi=readDoi(s),k=doi||normGeo(s).replace(/\s+/g,' ')
 if(!k||seen.has(k))continue;seen.add(k)
 if(!refs.has(k))refs.set(k,[s,0,doi]);refs.get(k)[1]++
 }}
 return {lcs,out,stats,any:lcs.size>0,refs:[...refs.values()].sort((a,b)=>b[1]-a[1])}}
function citationNumbers(a){
 let c=[...a].sort((a,b)=>b-a),n=c.length,total=sum(c),h=0,g=0,cum=0,G=0,lorenz=[[0,0]]
 c.forEach((v,j)=>{cum+=v;if(v>=j+1)h=j+1;if(cum>=(j+1)**2)g=j+1;G+=(n-2*j-1)*v})
 let s=0;if(total)for(let j=1;j<=n;j++){s+=c[n-j];lorenz.push([j/n,s/total])}
 let share=p=>total?percentText(sum(c.slice(0,Math.ceil(n*p)))/total):'—'
 return {h,g,G:total?G/(n*total):null,lorenz,share}}
function docView(){
 let c=data.filter(d=>d.c!==null).map(d=>d.c),n=c.length,{h,g,G,lorenz,share}=citationNumbers(c)
 let buckets=[0,1,5,10,25,50,100,250,Infinity],hist=['0','1–4','5–9','10–24','25–49','50–99','100–249','≥250'].map((v,i)=>[v,c.filter(x=>x>=buckets[i]&&x<buckets[i+1]).length])
 let bar=collabPlot(hist,false).replace('Penulis per dokumen','Sitasi')
 bar=bar.replace('</svg>',hist.map(([,v],i)=>txt(80+740*(i+.5)/8,445-400*v/(4*Math.ceil(Math.max(1,...hist.map(x=>x[1]))/4)),fmt(v),'middle',18)).join('')+'</svg>')
 let grid=range(6).map(j=>line(80,465-82*j,850,465-82*j,'#dae4eb')+txt(65,472-82*j,20*j+'%','end',18)+txt(80+154*j,498,20*j+'%','middle',18)).join('')
 let L=G===null?svg(txt(450,220,'Perlu sedikitnya satu sitasi positif.'),545):svg(grid+line(80,465,850,55,'#8192a2',2).replace('/>',' stroke-dasharray="9 6"/>')+'<polygon points="850,465 '+lorenz.map(([x,y])=>(80+770*x)+','+(465-410*y)).join(' ')+'" fill="#dbeaff"/><polyline points="'+lorenz.map(([x,y])=>(80+770*x)+','+(465-410*y)).join(' ')+'" stroke="#3067d8" stroke-width="3" fill="none"/>'+txt(450,530,'Proporsi dokumen','middle',19)+txt(80,27,'Proporsi sitasi','start',19),545)
 fcTables[27]=[['Sitasi','Dokumen'],...hist];fcTables[28]=[['Proporsi dokumen','Proporsi sitasi'],...(G===null?[]:lorenz)]
 let {lcs,refs,any}=localLinks(data),means=new Map(counts.map(([y,ds])=>[y,avgF(ds.filter(d=>d.c!==null).map(d=>d.c))]))
 let header=['Dokumen','Judul','Sumber','Sitasi (GCS)','Sitasi/th','Ternormalisasi','LCS','DOI']
 let items=data.map(d=>[(d.a[0]||'Anonim')+(d.a.length>1?' dkk.':'')+' ('+d.y+')',d.title,d.s,d.c??'—',d.c===null?'—':fp(d.c/(referenceYear-d.y+1)),d.c===null||!means.get(d.y)?'—':fp(d.c/means.get(d.y)),any?(lcs.get(d)||0):'—',d.doi])
 for(let j of [29,30]){let k=j===29?3:6;tabData[j]=[header,...[...items].sort((a,b)=>(Number(b[k])||0)-(Number(a[k])||0)||Number(a[k]==='—')-Number(b[k]==='—'))]}
 tabData[31]=[['Referensi','Dokumen pengutip','DOI'],...refs]
 let cards=[['Indeks h',h],['Indeks g',g],['i10',fmt(c.filter(v=>v>=10).length)],['i100',fmt(c.filter(v=>v>=100).length)],['Tanpa sitasi',n?pct(hist[0][1]/n):'—'],['Gini sitasi',val3(G)],['Top 10% dokumen',share(.1)],['Top 20% dokumen',share(.2)]]
 $('#view').innerHTML=referencePanel(data)+'<div class="collection citationCards">'+cards.map(([k,v],j)=>'<article><span>'+k+'</span><strong>'+(n?v:'—')+'</strong>'+(j>=6?'<small>Pangsa sitasi</small>':'')+'</article>').join('')+'</div><div class="growthGrid impact">'+impactPanel(27,'Distribusi sitasi',bar)+impactPanel(28,'Kurva Lorenz sitasi',L)+'</div><article class=wide id=docTabs>'+docTabs(29)+'</article>'+note(fmt(n)+' dari '+fmt(data.length)+' dokumen memiliki jumlah sitasi. GCS berasal dari berkas. Sitasi ternormalisasi dibagi rerata sitasi dokumen pada tahun terbit yang sama. LCS mencakup pasangan DOI dan kandidat dengan dukungan metadata, satu kali per dokumen pengutip. Tinjau kandidat sebelum publikasi. Kelompok teratas dibulatkan ke atas.')}
function keywordSet(field){
 let map=new Map,dict=ruleText?thCompile(thRows(ruleText)):new Map()
 for(let d of data){
 let raw=field==='ak'?d.rawAk:field==='ik'?d.rawIk:[...d.rawAk,...d.rawIk]
 let terms=field==='all'?uniq([...d.ak,...d.ik]):d[field]
 let seen=new Set
 for(let s of terms){let k=s.toLowerCase().replace(/[-‐‑–]+/g,' ').replace(/[‘’'“”"]/g,'').replace(/\s+/g,' ').trim()
 if(!k)continue
 if(!map.has(k))map.set(k,{s,ys:[],variants:new Set})
 let e=map.get(k);if(!seen.has(k))e.ys.push(d.y);seen.add(k)
 for(let v of raw){let u=v.toLowerCase().replace(/\s+/g,' ').trim();if((dict.get(u)??u).toLowerCase()===s.toLowerCase())e.variants.add(v)}
 }}
 let a=[...map.values()].sort((a,b)=>b.ys.length-a.ys.length||a.s.localeCompare(b.s))
 for(let e of a){e.ys.sort((a,b)=>a-b);e.n=e.ys.length;let q=p=>{let t=p*(e.n-1),i=Math.floor(t);return e.ys[i]+(t-i)*((e.ys[i+1]??e.ys[i])-e.ys[i])};e.q=[q(.25),q(.5),q(.75)]}
 return a}
function zipfFit(a){
 let xs=a.map((e,j)=>Math.log(j+1)),ys=a.map(e=>Math.log(e.n)),u=avgF(xs),v=avgF(ys),xx=0,yy=0,xy=0
 xs.forEach((x,j)=>{xx+=sq(x-u);yy+=sq(ys[j]-v);xy+=(x-u)*(ys[j]-v)})
 return {b:xx?-xy/xx:null,r2:xx&&yy?sq(xy)/(xx*yy):null}}
function zipfChart(a){
 let X=Math.max(1,Math.ceil(Math.log10(a.length))),Y=Math.max(1,Math.ceil(Math.log10(a[0].n)))
 let out=range(X+1).map(i=>line(90+i*760/X,40,90+i*760/X,450,'#dfe6ef')+txt(90+i*760/X,480,fmt(10**i),'middle',17)).join('')+range(Y+1).map(i=>line(90,450-410*i/Y,850,450-410*i/Y,'#dfe6ef')+txt(80,456-410*i/Y,fmt(10**i),'end',17)).join('')
 let prev=''
 a.forEach((e,j)=>{let x=Math.round(90+760*Math.log10(j+1)/X),y=450-410*Math.log10(e.n)/Y,k=x+'-'+y;if(k!==prev)out+=dot(x,y,4,'#3066dd',e.s+' · '+e.n);prev=k})
 return svg(out+txt(450,525,'Peringkat (log)','middle',20)+txt(90,22,'Frekuensi (log)','start',18),545)}
function topicPlot(items){
 if(!items.length)return svg(txt(450,75,'Tidak ada topik yang memenuhi ambang. Turunkan frekuensi minimum.'),150)
 let X=y=>start===end?560:240+(y-start)*610/(end-start),bottom=items.length*26+25,mx=Math.max(...items.map(e=>e.n))
 let grid=counts.filter((_,j)=>j%Math.ceil(counts.length/10)===0).map(([y])=>line(X(y),8,X(y),bottom,'#dce5ea')+txt(X(y),bottom+21,y)).join('')
 return svg(grid+items.map(({s,n,q},i)=>{let y=25+i*26;return txt(226,y+4,short(s,30),'end',13)+line(X(q[0]),y,X(q[2]),y,'#a9c6f5',3)+dot(X(q[1]),y,3+10*Math.sqrt(n/mx),'#3265dd',s+' · '+n+' dokumen · median '+q[1])}).join(''),bottom+40)}
function topicView(){
 $('#view').innerHTML='<article class="wide forecastForm"><label>Medan<select id=kwField><option value=ak>Kata kunci penulis</option><option value=ik>Kata kunci indeks</option><option value=all>Gabungan</option></select></label><label>Frekuensi minimum<input type=number min=1 id=kwMin value=5></label><label>Kata per tahun<input type=number min=1 max=20 id=kwEach value=3></label><button class=primary onclick="topicRender()">Terapkan</button></article><div id=kwResult></div>'
 topicRender('ak',5,3)}
function topicRender(f=$('#kwField').value,min=+$('#kwMin').value,each=+$('#kwEach').value){
 let target=$('#kwResult')
 if(!Number.isInteger(min)||!Number.isInteger(each)||min<1||each<1||each>20)return target.innerHTML=note('Masukkan frekuensi minimal 1 dan 1–20 kata per tahun.')
 let a=keywordSet(f)
 if(!a.length)return target.innerHTML=note('Medan ini kosong. Pilih medan lain atau periksa metadata impor.')
 let z=zipfFit(a),freq=a.map(e=>[e.s,e.n]),annual=new Map,selected=a.filter(e=>{let y=Math.round(e.q[1]),n=annual.get(y)||0;if(n>=each||e.n<min)return false;annual.set(y,n+1);return true}).sort((a,b)=>b.q[1]-a.q[1])
 let used=a.slice(0,6).map(e=>{let by=new Map;for(let y of e.ys)by.set(y,{n:(by.get(y)?.n||0)+1});return {name:e.s,by}})
 let old=impactRows,backup=fcTables[10];impactRows=used;let cumulative=impactTime(false);fcTables[34]=[['Kata kunci','Tahun','Dokumen','Kumulatif'],...fcTables[10].slice(1).map(x=>x.slice(0,4))];fcTables[10]=backup;impactRows=old
 fcTables[32]=[['Kata kunci','Frekuensi'],...freq.slice(0,20)];fcTables[33]=[['Kata kunci','Frekuensi'],...freq.slice(0,60)];fcTables[35]=[['Peringkat','Istilah','Frekuensi'],...freq.map(([s,n],i)=>[i+1,s,n])];fcTables[36]=[['Topik','Frekuensi','Q1','Median','Q3'],...selected.map(e=>[e.s,e.n,...e.q])]
 tabData[37]=[['Kata kunci','Frekuensi','Varian digabung','Rerata tahun','Median','Terakhir'],...a.map(e=>[e.s,e.n,e.variants.size>1?[...e.variants].join(' · '):'',fp(avgF(e.ys)),fp(e.q[1]),e.ys.at(-1)])]
 let hist=bars(freq.slice(0,20)).replace(/stroke="#[0-9a-f]+"/gi,'stroke="#3267d9"')
 target.innerHTML=impactCard([['Kata kunci unik',fmt(a.length),''],['Kata teratas',esc(a[0].s),fmt(a[0].n)+' dokumen'],['Eksponen Zipf',val3(z.b),'R² = '+val3(z.r2)],['Varian digabung',fmt(a.filter(e=>e.variants.size>1).length)+' grup','']])+'<div class="growthGrid impact">'+impactPanel(32,'Kata kunci paling sering',hist)+impactPanel(33,'Treemap kata kunci',words(freq.slice(0,60),true))+impactPanel(34,'Pertumbuhan kata kumulatif',cumulative)+impactPanel(35,'Hukum Zipf · peringkat dan frekuensi',zipfChart(a))+'</div><div class="wide impact">'+impactPanel(36,'Topik tren','<p>Garis menunjukkan kuartil pertama hingga ketiga. Titik menunjukkan median tahun, dengan ukuran mengikuti frekuensi. Filter hanya berlaku pada grafik ini. Pemilihan per tahun memakai median yang dibulatkan.</p>'+topicPlot(selected))+'</div><article class=wide><h2>Tabel kata kunci</h2><p>Frekuensi dihitung satu kali per dokumen. Halaman ini menyatukan kapitalisasi, spasi, tanda hubung dan tanda kutip setelah aturan thesaurus. Eksponen Zipf diperoleh dari kemiringan negatif regresi log frekuensi terhadap log peringkat.</p>'+tabBox(37)+'</article>'}
let refState
function analyzeReferences(ds){
 let years=new Map,src=new Map,ages=[],total=0,matched=0,lookup=referenceIndex(ds).targets
 for(let [i,d] of ds.entries())for(let ref of d.refs){
 total++
 let hit=lookup[i].get(ref),t=ref.replace(/(?:https?:\/\/)?(?:dx\.)?doi\.org\/\S+|10\.\d{4,9}\/\S+/gi,'')
 let y=hit?.y||Number(t.match(/\(((?:1[5-9]|20)\d\d)[a-z]?\)/)?.[1]||t.match(/\b(?:1[5-9]|20)\d\d\b/)?.[0])
 if(y&&y<=d.y){years.set(y,(years.get(y)||0)+1);ages.push(d.y-y)}
 let parts=t.split(/,\s*/).map(s=>s.trim()),pos=parts.findIndex(s=>/^(?:V\d+|\d+\s*(?:\(\d+\))?)$/i.test(s))
 let s=hit?.s||t.match(/\(\d{4}[a-z]?\)[,. ]+([^,]+)/i)?.[1]||t.match(/,\s*\d{4},\s*([^,]+)/)?.[1]||(pos>0?parts[pos-1]:'')
 if(s&&/[a-zA-Z]{2}/.test(s)&&s.length<150&&!/^doi\b/i.test(s)){let key=s.trim().toLowerCase();if(!src.has(key))src.set(key,[s.trim(),0]);src.get(key)[1]++;matched++}}
 let lo=Math.min(...years.keys()),hi=Math.max(...years.keys()),values=[]
 for(let y=lo;y<=hi;y++){let n=years.get(y)||0,m=y>=lo+2&&y<=hi-2?median([-2,-1,0,1,2].map(k=>years.get(y+k)||0)):null;values.push([y,n,m,m===null?null:n-m])}
 return {lo,hi,values,ages,total,matched,sources:[...src.values()].sort((a,b)=>b[1]-a[1])}}
function rpChart(a){
 let min=Math.min(0,...a.map(x=>x[3])),max=Math.max(1,...a.map(x=>x[1])),Y=v=>328-290*(v-min)/(max-min),X=i=>65+(i+.5)*805/a.length,body='',pts=[]
 for(let j=0;j<=4;j++){let v=min+(max-min)*j/4;body+=line(65,Y(v),870,Y(v),'#dce6ec')+txt(57,Y(v)+5,fp(v),'end',13)}
 a.forEach(([y,n,m,z],j)=>{let x=X(j);body+=line(x,Y(0),x,Y(n),'#b3cdf9',Math.min(50,665/a.length)).replace('/>','><title>'+y+' · '+n+' referensi</title></line>')
 if(z!==null)pts.push([x,Y(z),y,z]);if(j%Math.ceil(a.length/12)===0)body+=txt(x,352,y,'middle',13)})
 return svg(body+line(65,Y(0),870,Y(0),'#7f8fa5')+'<polyline fill="none" stroke="#db6045" stroke-width="2" points="'+pts.map(p=>p.slice(0,2).join(',')).join(' ')+'"/>'+pts.map(([x,y,t,z])=>dot(x,y,3,'#db6045',t+' · deviasi '+z)).join('')+txt(450,20,'Biru · Frekuensi referensi      Merah · Deviasi dari median lima tahun')+txt(450,380,'Tahun terbit referensi'),395)}
function referenceView(){
 let s=refState=analyzeReferences(data)
 if(!s.ages.length){$('#view').innerHTML=note('Tidak ada tahun referensi yang valid. Periksa kolom References atau CR.');return}
 $('#view').innerHTML='<div id=refResult></div>'
 renderRP(s.hi>=1980?Math.max(1980,s.lo):s.lo,s.hi)}
function renderRP(lo,hi){
 let s=refState,a=s.values.filter(v=>v[0]>=lo&&v[0]<=hi),peaks=a.filter(v=>v[3]>0).sort((x,y)=>y[3]-x[3]).slice(0,8)
 fcTables[38]=[['Tahun','Referensi','Median lima tahun','Deviasi'],...a.map(r=>r.map(x=>x??'—'))]
 let pick='<select aria-label="Tahun awal RPYS" onchange="renderRP(+this.value,'+hi+')">'+s.values.filter(x=>x[0]<=hi).map(([y])=>'<option value="'+y+'" '+(y===lo?'selected':'')+'>≥ '+y+'</option>').join('')+'</select>'
 let slider='<div class=rpRange><label>Dari '+lo+'<input aria-label="Dari tahun referensi" type=range min='+s.lo+' max='+hi+' value='+lo+' onchange="renderRP(+this.value,'+hi+')"></label><label>Sampai '+hi+'<input aria-label="Sampai tahun referensi" type=range min='+lo+' max='+s.hi+' value='+hi+' onchange="renderRP('+lo+',+this.value)"></label><button onclick="renderRP('+s.lo+','+s.hi+')">Semua tahun</button></div>'
 $('#refResult').innerHTML=impactCard([['Indeks Price',pct(s.ages.filter(x=>x<=5).length/s.ages.length),'Usia 0–5 tahun'],['Usia median',fp(median(s.ages))+' th',''],['Usia rata-rata',fp(avgF(s.ages))+' th',''],['Puncak RPYS utama',peaks[0]?.[0]||'—',peaks.slice(1,4).map(x=>x[0]).join(' · ')]])+
 '<div class="wide impact">'+impactPanel(38,'RPYS · Tahun publikasi referensi','<p>Deviasi positif menunjukkan tahun yang lebih sering dirujuk dibandingkan median dua tahun sebelum, tahun itu sendiri, dan dua tahun sesudahnya. Dua tahun di tiap ujung deret penuh tidak diberi nilai deviasi.</p>'+rpChart(a)+slider,pick)+'</div><div class="growthGrid analysisTables"><article><h2>Puncak RPYS</h2>'+forecastTable(39,['Tahun','Deviasi dari median 5 tahun'],peaks.map(r=>[r[0],r[3]]))+'</article><article><h2>Sumber paling banyak dirujuk</h2>'+forecastTable(40,['Nama sumber','Rujukan'],s.sources.slice(0,25))+'</article></div>'+note('Usia dihitung dari tahun artikel pengutip dikurangi tahun referensi. '+fmt(s.ages.length)+' dari '+fmt(s.total)+' rujukan memiliki tahun valid. Filter grafik hanya mengubah kurva dan puncak. Nama sumber dikenali pada '+fmt(s.matched)+' rujukan melalui pencocokan lokal atau pembacaan teks. Periksa variasi nama dan singkatan sebelum mengutip peringkat.')}
function midrank(values){
 let a=values.map((v,i)=>[v,i]).sort((x,y)=>x[0]-y[0]),r=[],ties=0
 for(let i=0;i<a.length;){let j=i+1;while(j<a.length&&a[j][0]===a[i][0])j++;let t=j-i;ties+=t**3-t;for(let k=i;k<j;k++)r[a[k][1]]=(i+j+1)/2;i=j}
 return {r,ties}}
function lnGamma(z){
 let a=[676.5203681218851,-1259.1392167224028,771.3234287776531,-176.6150291621406,12.507343278686905,-.13857109526572012,9.984369578019572e-6,1.5056327351493116e-7],x=.9999999999998099
 z--;for(let j=0;j<a.length;j++)x+=a[j]/(z+j+1)
 return .5*Math.log(2*Math.PI)+(z+.5)*Math.log(z+7.5)-z-7.5+Math.log(x)}
function betaI(x,a,b){
 if(x<=0||x>=1)return x<=0?0:1
 if(x>(a+1)/(a+b+2))return 1-betaI(1-x,b,a)
 let fix=v=>Math.abs(v)<1e-30?1e-30:v,c=1,d=1/fix(1-(a+b)*x/(a+1)),h=d
 for(let m=1;m<250;m++){let k=a+2*m,delta=1;for(let f of [m*(b-m)*x/((k-1)*k),-(a+m)*(a+b+m)*x/(k*(k+1))]){d=1/fix(1+f*d);c=fix(1+f/c);delta=d*c;h*=delta}if(Math.abs(delta-1)<1e-13)break}
 return Math.exp(lnGamma(a+b)-lnGamma(a)-lnGamma(b)+a*Math.log(x)+b*Math.log1p(-x))*h/a}
function rhoStat(pairs){
 let n=pairs.length,x=midrank(pairs.map(p=>p[0])).r,y=midrank(pairs.map(p=>p[1])).r,m=(n+1)/2,xx=0,yy=0,xy=0
 x.forEach((v,i)=>{xx+=sq(v-m);yy+=sq(y[i]-m);xy+=(v-m)*(y[i]-m)})
 let rho=xx&&yy?Math.min(1,Math.max(-1,xy/Math.sqrt(xx*yy))):null
 return {rho,n,p:n>2&&rho!==null?betaI(1-rho*rho,(n-2)/2,.5):null}}
function mwStat(a,b){
 let n=a.length,m=b.length,N=n+m
 if(!n||!m)return {u:null,p:null,effect:null}
 let {r,ties}=midrank(a.concat(b)),u=sum(r.slice(0,n))-n*(n+1)/2,sd=Math.sqrt(n*m/12*(N+1-ties/(N*(N-1))))
 if(!sd)return {u,p:null,effect:null}
 let z=Math.max(0,Math.abs(u-n*m/2)-.5)/sd,t=1/(1+.2316419*z)
 let p=Math.min(1,2*Math.exp(-z*z/2)/Math.sqrt(2*Math.PI)*t*(.31938153+t*(-.356563782+t*(1.781477937+t*(-1.821255978+t*1.330274429)))))
 return {u,p,effect:z/Math.sqrt(N)}}
const pText=p=>p===null?'—':p<.001?'< 0,001':p.toFixed(4).replace('.',','),conclusion=p=>p===null?'Tidak tersedia':p<.05?'Signifikan':'Tidak signifikan'
function statsView(){
 let ds=data.filter(d=>d.c!=null),vars=[['Usia artikel (tahun)',d=>referenceYear-d.y+1],['Jumlah penulis',d=>d.a.length],['Jumlah referensi',d=>d.refs.length],['Jumlah kata kunci',d=>d.k.length],['Jumlah negara',d=>d.country.length],['Panjang judul (kata)',d=>d.title.trim().split(/\s+/).length]]
 let metrics=vars.map(([label,f])=>({label,...rhoStat(ds.map(d=>[f(d),d.c]).filter(p=>p[0]>0))}))
 let plot=range(5).map(i=>line(221+150*i,15,221+150*i,246,'#d4dee8')+txt(221+150*i,272,dec((i-2)/2))).join('')
 metrics.forEach(({label,rho,p},i)=>{let y=36+38*i,X=521+300*rho;plot+=txt(208,y+5,label,'end')+line(521,y,X,y,p===null||p>=.05?'#abb9c4':rho>0?'#079c82':'#db5041',19)+txt(X+(rho<0?-6:6),y+5,val3(rho),rho<0?'end':'start')})
 let headings=['Variabel','ρ Spearman','p','n','Kesimpulan (α = 0,05)'],rows=metrics.map(x=>[x.label,val3(x.rho),pText(x.p),x.n,conclusion(x.p)])
 let comparisons=[]
 function compare(title,l1,l2,f){
 let a=ds.filter(d=>f(d)===1).map(d=>d.c),b=ds.filter(d=>f(d)===2).map(d=>d.c),{u,p,effect}=mwStat(a,b)
 let med=x=>x.length?fp(median(x)):'—'
 comparisons.push([title,a.length,b.length,med(a),med(b),fp(u),pText(p),val3(effect)])
 return '<article><h2>'+title+'</h2>'+impactCard([['Median '+l1,med(a),'n = '+fmt(a.length)],['Median '+l2,med(b),'n = '+fmt(b.length)],['Mann–Whitney U',fp(u),'p '+pText(p)],['Ukuran efek |r|',val3(effect),conclusion(p)]])+'<p>'+fmt(ds.length-a.length-b.length)+' dokumen dengan kategori tidak diketahui dikeluarkan.</p></article>'}
 let panels=compare('Kolaborasi internasional vs domestik','internasional','domestik',d=>d.country.length>1?1:d.country.length?2:0)+compare('Akses terbuka vs tertutup','terbuka','tertutup',d=>({'Akses terbuka':1,Tertutup:2})[accessLabel(d.oa)]||0)
 let known=data.filter(d=>d.a.length),k=known.filter(d=>d.a.length>1).length
 $('#view').innerHTML='<div class="wide impact">'+impactPanel(41,'Korelasi Spearman dengan jumlah sitasi','<p>Hijau dan merah menunjukkan korelasi positif dan negatif dengan p &lt; 0,05. Abu-abu menandai hasil yang tidak signifikan. Sitasi nol disertakan. Kolom metadata tanpa entri dikeluarkan untuk variabel terkait sehingga n dapat berbeda.</p>'+svg(plot,295)+forecastTable(41,headings,rows))+'</div><div class="growthGrid comparisons">'+panels+'</div><article class=wide><h2>Perbandingan distribusi sitasi</h2>'+forecastTable(42,['Kelompok A vs B','n A','n B','Median A','Median B','U (A)','p','|r|'],comparisons)+'<p>Uji dua sisi. Spearman menggunakan peringkat rata-rata untuk nilai sama dan pendekatan t. Mann–Whitney memakai pendekatan normal dengan koreksi ikatan dan kontinuitas. Ukuran efek |r| = |z|/√N. U menguji distribusi peringkat dan tidak dengan sendirinya membuktikan perbedaan median.</p><p>Kolom kosong dikecualikan. Nilai p bersifat eksploratif tanpa koreksi pengujian berganda. Pendekatan asimtotik kurang andal untuk sampel kecil. Hubungan statistik tidak menunjukkan sebab akibat.</p><details><summary>Uji binomial eksak · proporsi multipenulis 50%</summary><p>'+(known.length?k+' dari '+known.length+' dokumen, p '+esc(pText(binom(known.length,k))):'Tidak ada data penulis.')+'</p></details></article>'}
