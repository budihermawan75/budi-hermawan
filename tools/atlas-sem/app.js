const $=s=>document.querySelector(s),esc=x=>String(x).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'","&#39;"),colors=['#316ac3','#7954bb','#00877d','#c37130','#ad4277','#466179'],co=i=>colors[i%colors.length],icons={play:'M6 4L20 12 6 20Z',add:'M12 4V20M4 12H20',edit:'M4 16L16 4 20 8 8 20H4ZM13 7L17 11',link:'M3 18h5v-6h8V6h5M3 16v4h4v-4zM17 4v4h4V4z',save:'M4 3H17L21 7V21H3V3ZM8 3V9H16V3M7 21V14H17V21',open:'M3 19V5H10L12 8H21V19ZM3 19L6 11H21',help:'M22 12A10 10 0 1 1 2 12A10 10 0 1 1 22 12M9 9Q9 6 12 6T15 9Q15 11 12 12V14M12 17V18',gear:'M3 7H8M12 7H21M3 17H13M17 17H21M8 4H12V10H8ZM13 14H17V20H13Z',fit:'M4 9V4H9M15 4H20V9M20 15V20H15M9 20H4V15',close:'M5 5L19 19M19 5L5 19'}
const ic=k=>k?'<svg width="18" height="18" viewBox="0 0 24 24" stroke="currentColor" fill="'+(k=='play'?'currentColor':'none')+'" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="'+icons[k]+'"/></svg>':'',btn=(s,a,c='',i='',title=s)=>`<button title="${esc(title)}" aria-label="${esc(title)}" class="${c}" onclick="${a}">${ic(i)+s}</button>`,dlg=$('dialog'),closeBox=()=>dlg.close()
function modal(name,body){dlg.innerHTML='<div class=spread><h2>'+esc(name)+'</h2>'+btn('','closeBox()','plain','close','Tutup')+'</div>'+body;if(!dlg.open)dlg.showModal()}
const defaults=()=>({name:'Proyek baru',cols:[],rows:[],nodes:[],edges:[],opt:{boot:10000,seed:2026,tol:1e-7,max:3000,ci:95},log:[]})
let showP=false,P,R,page=3,detail=false,link=false,from=-1,zoom=1,tab=0,worker,report=[],printing=false
function demo(moderated=false){
 P=defaults();P.name='Social Media Marketing & Purchase Intention';P.source='Data sintetis';P.edges=[[0,2],[1,2],[2,3],[0,3],[1,3]]
 const u=rng(75),g=()=>Math.sqrt(-2*Math.log(u()))*Math.cos(6.283185*u())
 ;[['SMM','Social Media Marketing',4,173,112],['BF','Brand Familiarity',4,173,514],['BI','Brand Image',3,395,313],['PI','Purchase Intention',3,800,313]].forEach(([code,name,m,x,y])=>P.nodes.push({code,name,x,y,items:range(m).map(j=>P.cols.push(code+(j+1))-1)}))
 P.rows=range(240).map(()=>{let a=g(),b=.3*a+.954*g(),c=.43*a+.34*b+.76*g()+(moderated==='multi'?.42*a*b:0),d=.16*a+.14*b+.52*c+.69*g()+(moderated?.48*a*b:0);return P.nodes.flatMap((v,i)=>v.items.map(()=>Math.max(1,Math.min(5,Math.round(3+[a,b,c,d][i]+.62*g())))))})
 if(moderated==='multi'){P.mod=packMulti([{x:0,y:2,m:1,only:true},{x:0,y:3,m:1,only:true}]);P.opt.boot=1000;P.name='Contoh BF · dua hubungan moderasi'}else if(moderated){P.mod={x:0,y:3,m:1}}
 reset(3)
}
function reset(i){R=null;tab=0;zoom=1;detail=false;go(i)}
function changed(msg){delete P.archive;clearExtra();P.log.push(new Date().toLocaleString('id-ID')+' · '+msg);R=null;closeBox();go(3)}
function go(i){if(i===6)i=P.rows.length?3:0;document.body.classList.remove('opened');window.scrollTo(0,0);page=i;from=-1;link=false;render()}
function render(){
 if(shell())return;
 let names=['Proyek','Impor data','Pemeriksaan','Model','Analisis','Hasil'],done=[true,!!P.rows.length,!!P.checked||P.source=='Data sintetis',!!P.edges.length,!!R,!!R]
 $('nav').innerHTML=names.map((s,i)=>`<button class="${i==page?'now':done[i]?'done':''}" onclick="go(${i})" ${(i>1&&!P.rows.length||i==5&&!R)?'disabled':''}><b>${i!=page&&done[i]?'✓':i+1}</b>${s}</button>`).join('')
 $('#head').innerHTML=btn('Proyek','go(0)','plain','open')+btn('Simpan','save()','','save')+btn('','guide()','plain','help','Panduan')
 $('main').innerHTML=`<div class="spread project"><div><div class="row wrap"><h1>${esc(P.name)}</h1>${btn('','renameP()','plain','edit','Ubah nama')}${P.source?'<span class=tag>'+esc(P.source)+'</span>':''}</div><div class=muted>${P.rows.length} responden &nbsp; · &nbsp; ${P.cols.length} kolom &nbsp; · &nbsp; ${P.nodes.length} konstruk &nbsp; · &nbsp; ${P.edges.length} jalur</div></div><div class=row>${page==3?btn('','go(4)','','gear','Pengaturan analisis')+btn('Jalankan analisis','run()','primary','play'):page==5?btn('Edit model','go(3)')+btn('Artikel & laporan','route(16)')+btn('Ekspor','exportsBox()','primary','save'):''}</div></div>`+[projects,importUI,screenUI,model,settings,results][page]() +globalFooter()
 if($('#graph')){draw();if(page===5){semArticleCapture();semAcademicRemember()}}
}
function projects(){return '<div class="card pad stack"><h2>Kelola proyek</h2><p>Simpan pekerjaan saat ini sebelum mengganti proyek. File JSON memuat seluruh data, model, pengaturan, dan riwayat perubahan. Jalankan ulang untuk memperoleh hasil.</p><div class="row wrap">'+btn('Proyek baru','replaceProject(false)','primary','add')+btn('Buka JSON','pick(true)','','open')+btn('Contoh SMM dan niat beli','replaceProject(true)')+btn('Contoh moderasi','modDemo()')+btn('Contoh BF dua jalur','multiDemo()')+btn('Lanjutkan',P.rows.length?'go(3)':'go(1)')+'</div><h3>Riwayat sesi proyek</h3>'+P.log.map(x=>'<small>'+esc(x)+'</small>').join('')+'</div>'}
function renameP(){modal('Nama proyek','<div class=stack><input maxlength=90 id=pn value="'+esc(P.name)+'">'+btn('Simpan',"P.name=$('#pn').value.trim()||P.name;closeBox();render()",'primary')+'</div>')}
function download(blob,name){let a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='Atlas-SEM-'+name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),8000)}
function save(){download(new Blob([JSON.stringify({...P,archive:undefined})],{type:'application/json'}),'proyek.json')}
function table(rows){return '<div class=scroll><table>'+rows.map((r,i)=>'<tr>'+r.map((x,column)=>{let t=i?'td':'th';return '<'+t+'>'+esc(typeof x=='number'&&/^p(?: |$)/i.test(rows[0][column])&&x<.001?' <0,001':typeof x=='number'?Number.isFinite(x)?Number.isInteger(x)?x:x.toFixed(4):'n/a':x??'—')+'</'+t+'>'}).join('')+'</tr>').join('')+'</table></div>'}
function importUI(){return '<div class="card pad stack"><h2>Impor data</h2><div class=drop tabindex=0 role=button onclick="pick(false)" onkeydown="if(event.key===\'Enter\')pick(false)" ondragover="event.preventDefault()" ondrop="event.preventDefault();readFile(event.dataTransfer.files[0],false)"><b>Pilih atau letakkan file CSV / XLSX di sini</b><br><small>Baris pertama berisi nama kolom unik. Gunakan lembar pertama dan satu baris per responden.</small></div><small>Impor mengganti data dan model saat ini. Sel kosong dianggap hilang. Teks disimpan untuk kategori dan tidak dihitung sebagai indikator numerik. XLSX harus berisi nilai, bukan rumus. Batas 50.000 responden, 1.000 kolom atau 2 juta sel; baca berkas hanya dari sumber tepercaya. Periksa kolom sebelum analisis.</small>'+(P.rows.length?'<div class="spread"><b>Pratinjau · maksimal 20 baris</b>'+(P.source=='Data sintetis'?btn('Unduh contoh CSV','sampleCSV()'):'')+btn('Periksa data','P.checked=true;go(2)','primary')+'</div>'+table([P.cols,...P.rows.slice(0,20)]):'')+'</div>'}
function pick(json){let f=$('#file');f.accept=json?'.json':'.csv,.xlsx';f.value='';f.onchange=()=>readFile(f.files[0],json);f.click()}
async function importDataFile(f){
 const buffer=await f.arrayBuffer()
 return new Promise((resolve,reject)=>{
 const w=new Worker('data-import-worker.js?v=995')
 const finish=(err,value)=>{clearTimeout(timer);w.terminate();err?reject(Error(err)):resolve(value)}
 const timer=setTimeout(()=>finish('Impor melampaui 30 detik. Kurangi ukuran file atau simpan sebagai CSV.'),30000)
 w.onmessage=({data})=>finish(data.error,data)
 w.onerror=()=>finish('Pembaca data gagal. Periksa dukungan browser dan format file.')
 w.postMessage({buffer,name:f.name},[buffer])
 })
}
async function readFile(f,json){if(!f)return;try{
 if(f.size>(json?100000000:25000000))throw Error(json?'JSON melebihi 100 MB.':'Ukuran file melebihi 25 MB.')
 if(json){
 let q=JSON.parse(await f.text()),o=q.opt
 validateProjectShape(q,validOpt)
 if(q.nodes.map(v=>[v.code,v.x,v.y].join()).join('|')==='DCQ,148,115|SC,148,385|DT,423,250|BL,710,250')q.nodes.forEach((v,i)=>{[v.x,v.y]=[[173,112],[173,514],[395,313],[800,313]][i]})
 if(!q.rules)q.rules={...baseRules(),scale:'raw'};delete q.task;delete q.analysis;validateMod(normalize(q));if(q.archive)checkedRuns(q.archive.runs);if(!Array.isArray(q.history99)||q.history99.some(v=>!Array.isArray(v)||v.length!==5||v.some(x=>typeof x!=='string')))q.history99=[];P=q;reset(P.rows.length?3:1);if(q.archive)askReplay();return}
 const {cols,rows}=await importDataFile(f)

 P={...defaults(),name:P.name=='Proyek baru'||P.source?f.name.replace(/\.[^.]+$/,''):P.name,cols,rows,source:'Data impor'};reset(1)
 }catch(e){alert('Gagal membuka file. '+e.message)}}
function screenUI(){return treatment()+baseScreen(normalize(P))}
function baseScreen(P){
 let dup=P.rows.length-new Set(P.rows.map(r=>JSON.stringify(r))).size
 let stats=P.cols.map((x,j)=>{let v=P.rows.map(r=>r[j]).filter(Number.isFinite),m=mean(v),s=sd(v);if(P.rows.some(r=>typeof r[j]=="string")){let n=P.rows.filter(r=>r[j]!=null).length;return [x,n,P.rows.length-n,null,null,null,null,null,"Teks/campuran · "+categories(P,j).length+" nilai"]}return [x,v.length,P.rows.length-v.length,m,s,v.reduce((a,b)=>Math.min(a,b),Infinity),v.reduce((a,b)=>Math.max(a,b),-Infinity),v.filter(y=>Math.abs(y-m)>3*s).length,!isValid(P,j)?'Tidak dapat dipakai':'Numerik']})
 return '<div class="card pad stack"><div class=spread><h2>Pemeriksaan data</h2>'+btn('Pencilan & sensitivitas','outlierOpen()')+btn('Susun model','P.checked=true;go(3)','primary')+'</div><p>'+dup+' baris identik. Periksa data asli sebelum menghapus respons. Pencilan ditandai jika |z| > 3. Hanya baris lengkap untuk indikator dan moderator terpilih yang dihitung. Perubahan berlaku pada salinan analisis dan file asli tetap utuh.</p>'+table([['Kolom','N','Hilang','Mean','SD','Min','Maks','Pencilan','Status'],...stats])+'</div>'
}
function valid(j){return isValid(normalize(P),j)}function isValid(P,j){if(P.rows.some(r=>typeof r[j]=="string"))return false;let a=P.rows.map(r=>r[j]).filter(Number.isFinite);return a.length>=3&&sd(a)>0}
function model(){
 let result=page==5
 return (result?'':stageNote())+modStrip()+`<div class=layout><div class=card><div class=bar><div class=row>${result?'<h2>'+(P.mod?'Tahap 1':'Diagram hasil')+'</h2>'+btn(showP?'Tampilkan β':'Tampilkan p','showP=!showP;render()'):btn('Konstruk','edit()','','add')+btn('Buat jalur','link=!link;from=-1;render()',link?'active':'','link')+btn('Moderasi','modEditor()')}</div><div class=group>${['Ringkas','Detail'].map((s,i)=>btn(s,'detail='+!!i+';render()',detail==i?'sel':'')).join('')}</div></div><div class=canvas><svg id=graph xmlns="http://www.w3.org/2000/svg"></svg></div><div class="spread foot"><span>${result?(showP?'p · dua sisi':'β · koefisien jalur')+' &nbsp; / &nbsp; R² · daya jelas':link?from<0?'Pilih konstruk asal':'Pilih konstruk tujuan dari '+esc(P.nodes[from].code):'Geser konstruk untuk menata · Klik untuk mengedit'}</span><div class=row>${btn('−','resizeGraph(-.2)','plain','', 'Perkecil')}<span id=percent></span>${btn('+','resizeGraph(.2)','plain','', 'Perbesar')+btn('','zoom=1;draw()','plain','fit','Pas di layar')}</div></div></div>
 <aside class=card><div class=spread><h2>${result?'Ringkasan estimasi':'Konstruk'}</h2><span class=pill>${result?'PLS':P.nodes.length}</span></div>
 ${result?'<div class="section stack">'+['N analisis|'+R.n,'Iterasi|'+R.t,'Bootstrap berhasil|'+(P.opt.boot-R.bad),'Replikasi gagal|'+R.bad,'Seed|'+P.opt.seed].map(x=>'<div class=spread style="padding:0;border:0">'+x.replace('|','<b>')+'</b></div>').join('')+'<small>Klik konstruk atau jalur untuk melihat estimasinya.</small></div>':P.nodes.map((v,i)=>`<button class=list onclick="edit(${i})"><span class=badge style="background:${co(i)}">${esc(v.code)}</span><span style="flex:1"><b>${esc(v.name)}</b><small>${v.items.length} indikator · ${v.items.length===1?'Tunggal':v.mode==='B'?'Formatif':'Reflektif'}</small></span>${ic('edit')}</button>`).join('')||'<div class=pad>Pilih indikator untuk membuat konstruk pertama.</div>'}
 <div class=section><h3>${result?'Inferensi':'Spesifikasi model'}</h3><small>${result?'CI '+P.opt.ci+'% persentil · dua sisi':'PLS linear · Path weighting'}</small><small>${result?'Baca tabel di bawah diagram.':P.opt.boot.toLocaleString('id-ID')+' sampel bootstrap · CI '+P.opt.ci+'%'}</small>${result?btn('Lihat tabel',"$('.bottom').scrollIntoView({behavior:'smooth'})"):btn('Pengaturan analisis','go(4)','','gear')}</div></aside></div>`
}
function resizeGraph(z){zoom=Math.min(3,Math.max(.6,zoom+z));draw()}
let drag
function draw(){
 const svg=$('#graph'),N=P.nodes,res=page==5,d=detail,W=960,H=Math.max(612,...N.map(v=>v.y+98)),r=d?33:45
 svg.setAttribute('viewBox','0 0 '+W+' '+H);svg.style.width=zoom*100+'%';svg.style.margin='auto';$('#percent').textContent=Math.round(zoom*100)+'%'
 const label=(x,y,s,size=15,fill='#243d57',weight=600)=>`<text x="${x}" y="${y}" text-anchor="middle" font-family="Segoe UI,Arial" font-size="${size}" fill="${fill}" font-weight="${weight}">${esc(s)}</text>`
 let out='<defs><marker id="arr" markerWidth="9" markerHeight="9" refX="8" refY="4" orient="auto"><path d="M0 0L8 4 0 8Z" fill="#617a93"/></marker><marker id="modArr" markerWidth="9" markerHeight="9" refX="8" refY="4" orient="auto"><path d="M0 0L8 4 0 8Z" fill="#7954bb"/></marker></defs>'
 if(!N.length)out+=label(480,270,'Tambahkan konstruk pertama',22)+label(480,305,'Klik + Konstruk dan pilih minimal satu indikator.',16,'#60778e',400)
 P.edges.forEach(([a,b],k)=>{
 let A=N[a],B=N[b],dx=B.x-A.x,dy=B.y-A.y,angle=Math.atan2(dy,dx)
 let ex=B.x-(r+7)*Math.cos(angle),ey=B.y-(r+7)*Math.sin(angle),path='M'+A.x+' '+A.y+' L'+ex+' '+ey
 let fraction=Math.abs(dx)>480?.63:dy< -150?.6:.5
 let prob=res?R.stats[R.effects.findIndex(([t,p])=>t=='Langsung'&&p[0]==a&&p[1]==b)][3]:0,tx=A.x+fraction*dx,ty=A.y+fraction*dy
 out+=`<g style="cursor:pointer" onclick="edge(${k})">${hierarchyEdge(P,a,b)?'<title>Efek utama pendamping (diperlukan untuk interaksi; bukan hipotesis langsung)</title>':''}<path d="${path}" stroke="transparent" stroke-width="17" fill="none"/><path d="${path}" stroke="#617a93" stroke-width="${hierarchyEdge(P,a,b)?1.5:2.2}" ${hierarchyEdge(P,a,b)?'stroke-dasharray="3 4"':''} fill="none" marker-end="url(#arr)"/>${res?'<rect x="'+(tx-41)+'" y="'+(ty-13)+'" width="82" height="25" rx="7" fill="white" stroke="#cedde7"/>'+label(tx,ty+5,showP?(prob<.001?'p < .001':'p '+prob.toFixed(3)):'β '+R.struct[k][0].toFixed(3),14):''}</g>`
 })
 if(P.mod){
 for(const h of P.mod.links||[P.mod]){
 const count=h.col==null?1+(h.extra||[]).length:1
 for(let k=0;k<count;k++){
 const g=modArrowGeometry(N,h,r,k,count)
 if(!g)continue
 const {start,end,category}=g,code=category?P.cols[h.col]:N[k===0?h.m:h.extra[k-1]].code
 const title='Moderasi '+code+' pada '+N[h.x].code+' → '+N[h.y].code
 const open=res?'route(5,8)':'modEditor()'
 out+=`<g role="img" aria-label="${esc(title)}" data-moderation="${h.x}-${h.y}-${k}" style="cursor:pointer" onclick="${open}"><title>${esc(title)}</title><path d="M${start.x} ${start.y} L${end.x} ${end.y}" stroke="transparent" stroke-width="14" fill="none"/><path d="M${start.x} ${start.y} L${end.x} ${end.y}" stroke="#7954bb" stroke-width="2.6" stroke-dasharray="7 4" marker-end="url(#modArr)" fill="none"/>${category?'<rect x="'+(start.x-77)+'" y="'+(start.y-16)+'" width="154" height="32" rx="8" fill="white" stroke="#7954bb"/>'+label(start.x,start.y+5,code.length>18?code.slice(0,16)+'…':code,13,'#7954bb'):''}</g>`
 }
 }
 }
 N.forEach(({x,y,name,code,items},i)=>{
 let color=co(i),targets=P.edges.filter(e=>e[0]===i).map(e=>N[e[1]]),upper=targets.some(v=>v.x>x&&v.y<y-70),lower=targets.some(v=>v.x>x&&v.y>y+70),middle=targets.length&&P.edges.some(e=>e[1]===i)
 out+=`<g style="cursor:${res||link?'pointer':'grab'}" data-i="${i}"><circle cx="${x}" cy="${y}" r="${r+6}" fill="white" stroke="${color}" stroke-opacity="${i==from?1:.25}" stroke-width="${i==from?4:1.5}"/><circle cx="${x}" cy="${y}" r="${r}" fill="${color}"/>`+label(x,y+(res&&R.r2[i]!=null?0:7),code,Math.min(21,95/code.length),'white',700)+(res&&R.r2[i]!=null?label(x,y+18,'R² '+R.r2[i].toFixed(2),12,'white'):'')+label(lower?Math.max(110,x-48):middle?x+(P.mod?-25:31):x,y+r+31,name.length>27?name.slice(0,25)+'…':name,16)
 out+='</g>'
 if(d&&items.length>4)out+='<g style="cursor:pointer" onclick="'+(res?'inspectItems('+i+')':'edit('+i+')')+'"><rect x="'+(x-70)+'" y="'+(y-95)+'" width="140" height="34" rx="6" fill="white" stroke="'+color+'"/>'+label(x,y-73,items.length+' indikator',14,color)+'</g>';else if(d)items.forEach((j,h)=>{let cx=x+(middle?37:0)-(upper?Math.min(38,x-122):0)+(h-(items.length-1)/2)*Math.min(62,238/items.length),cy=Math.max(16,y-(upper?99:middle?71:84));let ends=[x+' '+(y-r-6),cx+' '+(cy+15)];if(N[i].mode=='B')ends.reverse();out+='<g style="cursor:pointer" onclick="indicator('+i+','+j+')"><path d="M'+ends.join(' L')+'" marker-end="url(#arr)" stroke="'+color+'" fill="none"/><rect x="'+(cx-29)+'" y="'+(cy-14)+'" width="58" height="29" rx="5" fill="white" stroke="'+color+'"/>'+label(cx,cy+(res?0:5),P.cols[j].slice(0,7),12,color)+(res?label(cx,cy+11,R.L[i][R.J.indexOf(j)].toFixed(3),11):'')+'</g>'})
 })
 svg.innerHTML=out
 const pos=e=>new DOMPoint(e.clientX,e.clientY).matrixTransform(svg.getScreenCTM().inverse())
 svg.onpointerdown=e=>{let g=e.target.closest('[data-i]');if(!g)return;let i=+g.dataset.i,p=pos(e);drag={i,p,x:N[i].x,y:N[i].y};svg.setPointerCapture(e.pointerId)}
 svg.onpointermove=e=>{if(!drag||link||res)return;let p=pos(e),{x,y,i,p:q}=drag;if(Math.hypot(p.x-q.x,p.y-q.y)>4){drag.moved=true;N[i].x=Math.max(120,Math.min(W-125,x+p.x-q.x));N[i].y=Math.max(104,Math.min(H-99,y+p.y-q.y));draw()}}
 svg.onpointercancel=()=>drag=null
 svg.onpointerup=e=>{if(!drag)return;let {i,moved}=drag;drag=null;if(moved)return;if(res)return inspect(i);if(!link)return edit(i);if(from<0){from=i;render();return}if(i==from||P.edges.some(([a,b])=>a==from&&b==i))return alert('Pilih tujuan berbeda atau jalur baru.')
 let reaches=j=>j==from||P.edges.some(([a,b])=>a==j&&reaches(b));if(reaches(i))return alert('Jalur ini membentuk siklus.')
 P.edges.push([from,i]);changed('Tambah jalur '+N[from].code+' → '+N[i].code)}
}
const codes=path=>path.map(i=>P.nodes[i].code).join(' → ')
function edge(i){let e=P.edges[i];if(page==5){let k=R.effects.findIndex(([t,p])=>t=='Langsung'&&p[0]==e[0]&&p[1]==e[1]);modal(codes(e),table([['Ukuran','Nilai'],...statHead().map((s,j)=>[s,R.stats[k][j]])]));return}
 modal(codes(e),btn('Hapus jalur',"discardPath("+i+");changed('Hapus jalur '+codes(["+e+"]))",'danger'))}
function edit(i=-1){
 let prepared=normalize(P),v=P.nodes[i],used=P.nodes.flatMap((n,k)=>i==k?[]:n.items)
 modal(v?'Edit konstruk':'Tambah konstruk',`<div class=stack><label>Nama konstruk<input maxlength=70 id=nm value="${esc(v?.name||'')}"></label><label>Kode singkat<input maxlength=7 id=cd value="${esc(v?.code||'')}"></label><div class=grid>${sel('Pengukuran','measure',[['A','Reflektif · Mode A'],['B','Formatif · Mode B']],v?.mode||'A')}<label><input type=checkbox id=control ${v?.control?'checked':''}> Variabel kontrol</label></div><b>Indikator</b><div class=checks>${P.cols.map((x,j)=>used.includes(j)?'':'<label><input type=checkbox value="'+j+'" '+(v?.items.includes(j)?'checked':'')+(isValid(prepared,j)?'':' disabled')+'> '+esc(x)+'</label>').join('')}</div><small>Pilih minimal satu indikator. Satu item menggunakan skor baku tunggal. Hubungkan kontrol ke setiap tujuan secara manual. Kolom konstan atau kurang dari tiga nilai numerik dinonaktifkan. Indikator konstruk lain disembunyikan.</small><div class=spread>${v?btn('Hapus','removeNode('+i+')','danger'):''}${btn('Terapkan','applyNode('+i+')','primary')}</div></div>`)
}
function discardPath(i){let [a,b]=P.edges.splice(i,1)[0],h=P.mod;if(h?.links){let L=h.links.filter(t=>!(t.y===b&&(t.x===a||t.m===a)));P.mod=packMulti(L);return}if(h&&h.y===b){if(h.x===a||h.m===a)delete P.mod;else if(h.extra)h.extra=h.extra.filter(j=>j!==a)}}
function removeNode(i){if(!confirm('Hapus konstruk dan semua jalur terkait?'))return;let h=P.mod;if(h?.links){P.mod=packMulti(h.links.filter(t=>![t.x,t.y,t.m].includes(i)).map(t=>Object.fromEntries(Object.entries(t).map(([k,v])=>[k,k==='only'?v:v>i?v-1:v]))));h=null}if(h){if([h.x,h.y,h.m].includes(i))delete P.mod;else for(let k of ['x','y','m'])if(h[k]>i)h[k]--}if(h?.extra)h.extra=h.extra.filter(j=>j!==i).map(j=>j>i?j-1:j);let n=P.nodes.splice(i,1)[0];P.edges=P.edges.filter(e=>!e.includes(i)).map(e=>e.map(j=>j>i?j-1:j));changed('Hapus '+n.code)}
function applyNode(i){
 let name=$('#nm').value.trim(),code=$('#cd').value.trim().toUpperCase(),items=Array.from(document.querySelectorAll('.checks input:checked'),e=>+e.value)
 if(items.includes(P.mod?.col))return alert('Kolom moderator tidak dapat digunakan sebagai indikator.');if(!name||!code||items.length<1||P.nodes.some((v,k)=>k!=i&&v.code==code))return alert('Lengkapi nama, kode unik, dan minimal satu indikator.')
 let k=P.nodes.length,v={name,code,items,mode:items.length>1?$('#measure').value:'A',control:$('#control').checked}
 if(i<0)P.nodes.push({...v,x:145+k%3*282,y:120+Math.floor(k/3)*250});else Object.assign(P.nodes[i],v)
 changed('Atur '+code+' · '+items.map(j=>P.cols[j]).join(', '))
}
function settings(){
 let n;try{n=setup(P).n}catch(e){return '<div class="card pad stack"><h2>Model belum siap</h2>'+esc(e.message)+btn('Edit model','go(3)')+'</div>'}
 return '<div class="card pad stack"><h2>Analisis PLS-SEM linear</h2>'+modStrip()+'<p>Mode A / B · Path weighting · Indikator terstandardisasi · Uji dua sisi · Bootstrap persentil</p><b>'+n+' baris analisis dari '+P.rows.length+' responden</b>'+extras()+'<div class=grid>'+Object.entries({boot:'Replikasi bootstrap (100–50.000)',seed:'Seed (0–4294967295)',ci:'Kepercayaan (90–99%)',max:'Batas iterasi (10–10.000)',tol:'Toleransi (1e-12 hingga 0,001)'}).map(([k,v])=>'<label>'+v+'<input type=number id="'+k+'" value="'+P.opt[k]+'"></label>').join('')+'</div><small>Taraf signifikansi mengikuti tingkat kepercayaan. Gunakan sedikit replikasi hanya untuk uji coba. Setelan berlaku setelah disimpan atau dijalankan.</small><div class="row wrap">'+btn('Simpan pengaturan','if(options())go(3)')+btn('Jalankan analisis','if(options())run()','primary','play')+'</div></div>'
}
function validOpt(o){return [['boot',100,50000],['seed',0,4294967295],['ci',90,99],['max',10,10000],['tol',1e-12,.001]].every(([k,l,h])=>Number.isFinite(o[k])&&o[k]>=l&&o[k]<=h&&(k=='tol'||Number.isInteger(o[k])))}
function options(){let o=Object.fromEntries(Object.keys(defaults().opt).map(k=>[k,$('#'+k).valueAsNumber]));if(!validOpt(o)){alert('Pengaturan di luar batas. Gunakan bilangan bulat kecuali untuk toleransi.');return false}let a={...rule(),tail:$('#tail').value,scale:$('#scale').value,limit:+$('#limit').value};if(JSON.stringify(o)!=JSON.stringify(P.opt)||JSON.stringify(a)!=JSON.stringify(P.rules)){P.opt=o;P.rules=a;R=null;P.log.push('Pengaturan '+JSON.stringify(o))}return true}
function run(ok=false,replay=false){if(!P.rules)P.rules=baseRules();
 try{let {n,data}=setup(P);if((n<P.rows.length||data.audit.imputed)&&!ok)return modal('Data tidak lengkap','<p>'+ (P.rows.length-n)+' baris dikeluarkan. '+data.audit.imputed+' sel diimputasi. Lanjutkan dengan '+n+' baris?</p>'+btn('Lanjutkan','run(true)','primary'))}catch(e){return modal('Periksa model','<p>'+esc(e.message)+'</p>')}
 modal('Menghitung estimasi','<progress value=0 max='+P.opt.boot+'></progress><p id=progress>Menyiapkan bootstrap…</p>'+btn('Batalkan','closeBox()'))
 event99(replay?'Replikasi':'PLS','Mulai',{opt:P.opt,rules:P.rules,edges:P.edges,blocks:P.nodes.map(v=>[v.code,v.mode||'A',v.items]),mod:P.mod})
 worker=new Worker('engine.js?v=9911');let local=worker,phase='';dlg.onclose=()=>{local.terminate();event99('PLS','Dibatalkan',phase)}
 worker.onerror=e=>{local.terminate();dlg.onclose=null;event99('PLS','Gagal',e.message);modal('Analisis gagal',esc(e.message||'Periksa dukungan browser.'))}
 worker.onmessage=({data:d})=>{if(d.phase){phase=d.phase;$('#progress').textContent='Replikasi · '+phase;$('progress').removeAttribute('value');return}if(d.progress!=null){if(phase)return;$('progress').value=d.progress;$('#progress').textContent='Bootstrap '+d.progress+' / '+P.opt.boot;return}worker.terminate();dlg.onclose=null;if(d.error){event99('PLS','Gagal',d.error);return modal('Analisis gagal',esc(d.error))}R=d;event99(replay?'Replikasi':'PLS','Selesai',{n:R.n,iterations:R.t,bad:R.bad,fail:R.fail,replayed:R.runs?.map(v=>v.task),comparison:R.comparison});delete P.archive;P.log.push('Estimasi N='+R.n+' · '+JSON.stringify(P.opt));tab=P.mod?8:0;closeBox();go(5);if(R.comparison){tab=report.findIndex(v=>v[0]==='Replikasi');showTab()}if(P.mod||R.comparison)document.querySelector(".bottom").scrollIntoView()}
 worker.postMessage({...P,task:replay?'replay':null})
}
const statHead=()=>['β','SE','|t|','p (normal)','CI bawah '+P.opt.ci+'%','CI atas '+P.opt.ci+'%']
function tables(){
 let {J,B,L,C,quality:Q,ht,struct,effects,stats}=R,N=P.nodes,K=N.map(v=>v.code),mat=M=>[['Konstruk',...K],...M.map((r,i)=>[K[i],...r])]
 let eff=effects.map(([t,p],i)=>[t,codes(p),...stats[i]])
 return [
 ['Jalur',[['Jalur','β','VIF','f²','SE','|t|','p (normal)','CI bawah','CI atas'],...P.edges.map((e,i)=>[codes(e),...struct[i],...eff.find(r=>r[0]=='Langsung'&&r[1]==codes(e)).slice(3)])],'Efek utama moderator pendamping tetap dilaporkan di tabel ini, meskipun bukan hipotesis substantif. VIF mengukur kolinearitas prediktor. f² = (R² penuh − R² tanpa prediktor) / (1 − R² penuh), dengan skor tetap.'],
 ['Konstruk',[['Kode','Alpha','ρA','ρC','AVE','Full VIF','R²','R² adj.'],...Q.map((r,i)=>[K[i],...r])],'Alpha terstandardisasi, ρA dan ρC mengukur konsistensi internal. Periksa nilai di luar 0–1. AVE merangkum kuadrat loading. Full VIF memakai seluruh konstruk lain sebagai prediktor.'],
 ['Indikator',[['Konstruk','Indikator','Loading','Bobot','Loading²'],...B.flatMap((b,i)=>b.map((j,h)=>[K[i],P.cols[J[j]],L[i][j],R.W[i][h],sq(L[i][j])]))],'Loading adalah korelasi indikator dengan skor konstruk. Periksa pengodean item negatif sebelum mempertimbangkan penghapusan.'],
 ['HTMT',mat(ht),'Rasio rerata korelasi absolut antarkonstruk terhadap rerata geometrik korelasi absolut di dalam konstruk. Nilai tinggi perlu ditelaah bersama teori.'],
 ['Fornell-Larcker',mat(C.map((r,i)=>r.map((x,j)=>i==j?(Q[i][3]==null?null:Math.sqrt(Q[i][3])):x))),'Diagonal menunjukkan akar AVE. Sel lain berisi korelasi antarskor. Gunakan sebagai pelengkap HTMT.'],
 ['Cross-loadings',[['Item',...K],...J.map((j,h)=>[P.cols[j],...L.map(r=>r[h])])],'Korelasi setiap indikator dengan seluruh skor konstruk.'],
 ['Efek',[['Jenis','Jalur',...statHead()],...eff],'Efek tidak langsung spesifik adalah hasil kali koefisien sepanjang jalur. Efek total menjumlahkan jalur langsung dan seluruh jalur perantara. Periksa CI bootstrap terhadap nol.'],
 ['Metode',[['Parameter','Nilai'],...Object.entries({Proyek:P.name,Sumber:P.source,Versi:ATLAS.name+' '+ATLAS.version,Metode:'PLS · path weighting',N:R.n,Dikeluarkan:P.rows.length-R.n,Iterasi:R.t,...P.opt,Gagal:R.bad,Inferensi:'CI persentil · p normal dua sisi',Data:rule().method,Orientasi:'Jumlah loading positif · bootstrap disejajarkan dengan bobot awal'})],'Prototipe untuk evaluasi. Verifikasi hasil pada perangkat pembanding sebelum digunakan dalam publikasi.']]
}
function inspect(i){modal(P.nodes[i].name,table([['Ukuran','Estimasi'],...report[1][1][0].slice(1).map((x,j)=>[x,report[1][1][i+1][j+1]])]))}
function indicator(i,j){if(page!=5)return edit(i);modal(P.cols[j],table([['Konstruk','Loading'],...P.nodes.map((n,h)=>[n.code,R.L[h][R.J.indexOf(j)]])]))}
function collectResultReports(){
 report=tables();if(R.interaction){report.push(...modTables());for(let i of [0,1,6])report[i][2]='Tahap 1 tanpa interaksi. '+report[i][2];report[7][1].push(['Moderasi',modTitle()])}report.push(...extraReports());if(R.extra)report.push(...R.extra);if(R.htmt2?.length)report.push(semAcadHTMT2Source());report=scientificReports(P,R,report);return report
}
function results(){
 collectResultReports();return model()+'<div class="card pad bottom stack">'+researchBar()+btn('Pencilan & sensitivitas','outlierOpen()')+'<div class=tabs>'+report.map(([s],i)=>btn(s,'tab='+i+';showTab()',i==tab?'active':'')).join('')+'</div><div id=panel>'+panel()+'</div><small>CI '+P.opt.ci+'% persentil · p dua sisi berdasarkan pendekatan normal (|β| / SE bootstrap). Nilai p kecil ditampilkan sebagai &lt; 0,001. n/a berarti tidak terdefinisi. '+(R.bad?R.bad+' replikasi gagal dikeluarkan.':'')+' Verifikasi sebelum publikasi.</small></div>'
}
function panel(){return (R.interaction&&(tab==8||printing)?modView():"")+report.filter((_,i)=>printing||tab==i).map(([s,r,t])=>'<h2>'+s+'</h2><p>'+esc(t)+'</p>'+table(r)+'<small>'+refsHTML(refKeys(s))+'</small>'+(s==='Skor'&&!printing?btn('Buat proyek tahap kedua','useScores()'):'')).join('')}
function showTab(){$('#panel').innerHTML=panel();document.querySelectorAll('.tabs button').forEach((e,i)=>e.classList.toggle('active',tab==i))}
function exportsBox(){modal('Ekspor hasil','<div class=stack>'+'<b>Tabel publikasi</b><small>Tabel bernomor dengan catatan dan rujukan. Skor individu dan log proyek dikecualikan. Periksa judul proyek dan nama indikator sebelum berbagi.</small>'+btn('Excel · tabel publikasi','publicationFile()','primary')+btn('HTML · tabel siap cetak','publicationFile(true)')+btn('Artikel & laporan Word','closeBox();route(16)')+'<b>Replikasi privat</b><small>Paket memuat data asli, model, pengaturan, riwayat dan hasil. Muat melalui Proyek → Buka JSON untuk membandingkan perhitungan. Jangan sebarkan data responden.</small>'+btn('Paket replikasi JSON','exportReplica()')+'<b>Hasil lengkap</b>'+btn('Excel · semua tabel','excel()')+btn('CSV · tabel aktif','excel(true)')+btn('SVG · diagram','picture()')+btn('PNG · diagram','picture(true)')+btn('Cetak / Simpan PDF','pdf()')+'</div>')}
function excel(csv=false){
 let w=XLSX.utils.book_new();report.forEach(([s,r],i)=>{if(csv&&i!=tab)return;let ws=XLSX.utils.aoa_to_sheet(r.map(row=>row.map(x=>typeof x=='number'&&!Number.isFinite(x)?'n/a':csv?safeCSVCell(x):x)));ws['!cols']=r[0].map((_,j)=>({wch:j<2?32:18}));XLSX.utils.book_append_sheet(w,ws,safeSheetName(w,s))})
 if(csv)download(new Blob(['\ufeff'+XLSX.utils.sheet_to_csv(w.Sheets[w.SheetNames[0]])],{type:'text/csv'}),report[tab][0]+'.csv');else {let ws=XLSX.utils.aoa_to_sheet([['Tabel','Catatan'],...report.map(([n,r,t])=>[n,t])]);ws['!cols']=[{wch:35},{wch:120}];XLSX.utils.book_append_sheet(w,ws,safeSheetName(w,'Catatan tabel'));XLSX.writeFile(w,'Atlas-SEM.xlsx')}
}
function picture(png=false){
 let svg=$('#graph').cloneNode(true),h=svg.viewBox.baseVal.height;svg.removeAttribute('style');svg.setAttribute('width',960);svg.setAttribute('height',h);svg.querySelectorAll('*').forEach(e=>e.removeAttribute('onclick'))
 let b=new Blob([new XMLSerializer().serializeToString(svg)],{type:'image/svg+xml'});if(!png)return download(b,'diagram.svg')
 let im=new Image();im.onload=()=>{let c=document.createElement('canvas');c.width=2880;c.height=h*3;let ctx=c.getContext('2d');ctx.fillStyle='white';ctx.fillRect(0,0,c.width,c.height);ctx.drawImage(im,0,0,c.width,c.height);c.toBlob(blob=>download(blob,'diagram.png'));URL.revokeObjectURL(im.src)};im.src=URL.createObjectURL(b)
}
function pdf(){closeBox();printing=true;showTab();window.print();printing=false;showTab()}
demo(true)

function sampleCSV(){download(new Blob([csvRows([P.cols,...P.rows])],{type:'text/csv'}),'contoh.csv')}
function inspectItems(i){modal(P.nodes[i].name,table(report[2][1].filter((r,j)=>!j||r[0]===P.nodes[i].code)))}function initialPanel(){const infoLink=identityLinks.find(row=>location.hash==='#'+row[1]);if(infoLink)return go(infoLink[2]);if(location.hash==='#tentang')return go(7);if(location.hash==='#referensi')go(14);if(location.hash==='#batas')go(15);if(location.hash==='#validasi')go(10);if(location.hash==='#analisis')go(3)}
window.addEventListener('hashchange',initialPanel);initialPanel()

// Update displayed version without replacing deployed HTML or theme assets.
document.title='ATLAS SEM · PLS-SEM Linear · '+ATLAS.version;
const releaseVersion=document.querySelector('.atlas-release-notice .release-text strong');if(releaseVersion)releaseVersion.textContent='ATLAS SEM · Versi '+ATLAS.version;
