function modName(h=P.mod){return h.col==null?P.nodes[h.m].code:P.cols[h.col]}
function modTitle(){return codes([P.mod.x,P.mod.y])+' · Moderator '+modName()}
function modEditor(){
 if(!P.edges.length)return modal('Moderasi','<p>Buat jalur X → Y terlebih dahulu. Gunakan konstruk ketiga sebagai moderator atau kolom kategori terpisah.</p>'+btn('Buka editor','closeBox();route(3)'))
 let h=P.mod,idx=h?P.edges.findIndex(([a,b])=>h.x===a&&h.y===b):0
 modal('Atur moderasi',`<div class=stack><label>Jalur yang diuji (X → Y)<select id=targetPath onchange="modChoices()">${P.edges.map((e,i)=>'<option value="'+i+'" '+(idx==i?'selected':'')+'>'+esc(codes(e))+'</option>').join('')}</select></label><label>Moderator (M)<select id=moderator onchange="referenceUI()"></select></label><div id=refField></div><small>Satu jalur sasaran per analisis. Moderator kontinu tambahan dapat dipilih jika jalur utamanya tersedia. Tahap 1 menghitung skor konstruk. Tahap 2 menguji X × M dengan mempertahankan semua prediktor Y. Setiap replikasi mengulang kedua tahap.</small><div class="row wrap">${h?btn('Hapus moderasi','clearMod()','danger'):''}${btn('Terapkan','setMod(false)')}${btn('Terapkan & jalankan','setMod(true)','primary')}</div></div>`)
 modChoices()
}
function chosen(){return P.edges[+$('#targetPath').value]}
function modChoices(){
 let [x,y]=chosen(),h=P.mod,sel=$('#moderator'),used=new Set(P.nodes.flatMap(n=>n.items))
 sel.replaceChildren()
 P.nodes.forEach((n,i)=>{if(i!==x&&i!==y)sel.add(new Option(n.code+' · '+n.name,'m'+i))})
 P.cols.forEach((c,i)=>{if(!used.has(i)){let n=categories(normalize(P),i).length;if(n>=2&&n<=8)sel.add(new Option(c+' · '+n+' kategori','c'+i))}})
 if(h&&h.x===x&&h.y===y)sel.value=h.col==null?'m'+h.m:'c'+h.col
 referenceUI()
}
function referenceUI(){
 let val=$('#moderator').value,box=$('#refField'),[x,y]=chosen(),m=+val.slice(1)
 if(!val){box.innerHTML='<p class=warn>Tambahkan konstruk lain atau kolom terpisah dengan 2–8 kategori.</p>';return}
 if(val[0]=='m'){
 let direct=P.edges.some(([a,b])=>a===m&&b===y)
 let other=P.nodes.map((n,i)=>[n,i]).filter(([n,i])=>![x,y,m].includes(i)&&P.edges.some(e=>e[0]==i&&e[1]==y))
 box.innerHTML='<small>'+(direct?'Efek utama '+esc(codes([m,y]))+' sudah ada.':'Saat diterapkan, jalur utama '+esc(codes([m,y]))+' akan ditambahkan dan tetap ada jika moderasi dihapus.')+' Kemiringan dihitung pada −1 SD, rata-rata dan +1 SD.</small>'+(other.length?'<details><summary>Moderator tambahan untuk X yang sama</summary>'+other.map(([n,i])=>'<label><input class=extraM type=checkbox value="'+i+'" '+(P.mod?.extra?.includes(i)?'checked':'')+'> '+esc(n.name)+'</label>').join('')+'<small>Kemiringan moderator utama menahan moderator tambahan pada rata-rata.</small></details>':'');return}
 box.innerHTML='<label>Kategori acuan<select id=refGroup></select></label><small>Setiap kategori lain dibandingkan dengan acuan. Gunakan kolom kategori yang sesuai secara teori.</small>'
 categories(normalize(P),m).forEach(c=>$('#refGroup').add(new Option(c,c)))
 if(P.mod?.col===m)$('#refGroup').value=P.mod.ref
}
function setMod(start){
 let val=$('#moderator').value;if(!val)return alert('Pilih moderator yang tersedia.')
 let [x,y]=chosen(),m=+val.slice(1),cat=val[0]=='c',mod=cat?{x,y,col:m,ref:$('#refGroup').value}:{x,y,m}
 if(!cat)mod.extra=Array.from(document.querySelectorAll('.extraM:checked'),e=>+e.value)
 let edges=P.edges.slice()
 if(!cat&&!edges.some(([a,b])=>a===m&&b===y))edges.push([m,y])
 try{setup({...P,edges,mod})}catch(e){return alert(e.message)}
 P.edges=edges;P.mod=mod
 changed('Moderasi '+modTitle());if(start)setTimeout(()=>run(),50)
}
function clearMod(){delete P.mod;changed('Moderasi dihapus. Jalur utama dipertahankan.')}
function modStrip(){
 if(!P.mod)return ''
 return '<div class="spread wrap modStrip"><div><b>'+esc(modTitle())+'</b><br><small>'+(page===5?'Diagram dan tabel jalur menampilkan tahap 1 tanpa interaksi. Lihat Moderasi untuk hasil tahap 2.':'Panah putus-putus menuju jalur yang dimoderasi · interaksi '+esc(P.nodes[P.mod.x].code)+' × '+esc(modName()))+'</small></div>'+ (page===5?btn('Hasil moderasi','route(5,8)','primary'):btn('Ubah moderasi','modEditor()'))+'</div>'
}
function modTables(){
 let z=R.interaction,h=P.mod,name=i=>P.nodes[i].code,cat=h.col!=null,levels=cat?z.levels:['−1 SD','Rata-rata','+1 SD'],m=modName(),x=name(h.x),y=name(h.y),base=z.parents.map(name),labels=cat?levels.slice(1).map(l=>m+' ['+l+' vs '+levels[0]+']'):[m,...(h.extra||[]).map(name)]
 if(cat)base.push(...labels)
 let terms=[...base,...labels.map(l=>x+' × '+l)],head=['b','SE','|t|','p (normal)','CI bawah '+P.opt.ci+'%','CI atas '+P.opt.ci+'%']
 let caption=modTitle()+'. Koefisien tahap 2 memakai skor standar dan produk '+(rule().scale==='z'&&!cat?'yang distandardisasi ulang':'tanpa standardisasi ulang')+'. '+(cat?'Acuan '+levels[0]+'. Setiap interaksi menguji selisih kemiringan terhadap acuan.':'Efek utama X berlaku pada rata-rata M. '+(rule().scale==='z'?'Perubahan kemiringan per SD moderator adalah koefisien interaksi dibagi SD produk.':'Koefisien interaksi menyatakan perubahan kemiringan per SD moderator.')+'')
 return [['Moderasi',[['Prediktor → '+y,...head],...terms.map((l,i)=>[l,...z.stats[i]])],caption],
 ['Simple slopes',[['Nilai '+m,...head,'Intersep garis',...(cat?['N']:[])],...levels.map((l,i)=>[l,...z.stats[terms.length+i],z.lines[i][0],...(cat?[z.counts[i]]:[])])],'Kemiringan bersyarat '+x+' → '+y+'. Prediktor lain ditahan pada rata-rata.'],
 ['Model interaksi',[['Parameter','Nilai'],['Jalur',codes([h.x,h.y])],['Moderator',m],['Acuan',cat?levels[0]:'Rata-rata'],['Intersep',z.intercept],['R² efek utama',z.r0],['R² dengan interaksi',z.r],['R² disesuaikan',z.adj],['ΔR²',z.r-z.r0],['f² interaksi',z.f2],['N',R.n],['Bootstrap berhasil',P.opt.boot-R.bad]],'f² = (R² dengan interaksi − R² efek utama) / (1 − R² dengan interaksi). Untuk moderator kategorikal, ukuran ini mencakup seluruh interaksi dummy.']]
}
function slopeSVG(){
 let z=R.interaction,h=P.mod,labs=z.levels.length?z.levels:['−1 SD','Rata-rata','+1 SD'],colors=['#316ac3','#007d74','#b14d24','#7644ac','#bc286e','#41586b','#906c00','#0282ac']
 let max=Math.max(.25,...z.lines.flatMap(([a,b])=>[Math.abs(a-2*b),Math.abs(a+2*b)]))*1.1
 let sx=x=>360+140*x,sy=y=>162-127*y/max
 let s='<svg id="slopeGraph" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 720 '+(362+labs.length*24)+'" style="width:100%;max-width:760px;display:block;margin:auto" font-family="Arial" font-size="15" fill="#193751"><rect width="100%" height="100%" fill="white"/>'
 for(let i=-2;i<=2;i++){
 let y=sy(i*max/2)
 s+='<path d="M80 '+y+'H640 M'+sx(i)+' 35V289" stroke="'+(i?'#e0e8ee':'#9baebb')+'"/><text x="70" y="'+(y+5)+'" text-anchor="end">'+(i*max/2).toFixed(2)+'</text><text x="'+sx(i)+'" y="311" text-anchor="middle">'+i+'</text>'
 }
 s+='<text x="80" y="19">Prediksi '+esc(P.nodes[h.y].code)+' (SD)</text><text x="360" y="335" text-anchor="middle">'+esc(P.nodes[h.x].code)+' (SD)</text>'
 z.lines.forEach(([a,b],i)=>{s+='<path stroke="'+colors[i]+'" stroke-width="3" fill="none" d="M80 '+sy(a-2*b)+'L640 '+sy(a+2*b)+' M80 '+(357+i*24)+'h30"/><text x="122" y="'+(362+i*24)+'">'+esc((modName()+' · '+labs[i]).slice(0,56))+'   (b = '+b.toFixed(3)+')</text>'})
 return s+'</svg>'
}
function modView(){
 let z=R.interaction,indices=z.stats.slice(z.k,z.k+(P.mod.col!=null?z.levels.length-1:1+(P.mod.extra||[]).length))
 return '<div class="stack modResults"><h2>'+esc(modTitle())+'</h2><div class=grid>'+[['R² utama',z.r0],['R² interaksi',z.r],['ΔR²',z.r-z.r0],['f² interaksi',z.f2]].map(([l,v])=>'<div class="modMetric"><small>'+l+'</small><br><strong>'+(v==null?'—':v.toFixed(4))+'</strong></div>').join('')+'</div><div>'+indices.map((a,i)=>'<p><b>'+esc(P.nodes[P.mod.x].code+' × '+(i&&!z.levels.length?P.nodes[P.mod.extra[i-1]].code:modName())+(z.levels.length?' ('+z.levels[i+1]+' vs '+z.levels[0]+')':''))+'</b> · b = '+a[0].toFixed(4)+' · CI '+P.opt.ci+'% ['+a[4].toFixed(4)+', '+a[5].toFixed(4)+']. '+(a[4]>0?'Kemiringan meningkat.':a[5]<0?'Kemiringan menurun.':'Interval mencakup nol. Bukti moderasi belum cukup.')+'</p>').join('')+'</div><div class="spread wrap"><h3>Grafik interaksi</h3>'+btn('Unduh grafik SVG','saveSlope()')+'</div>'+slopeSVG()+'<small>Garis prediksi pada rentang ilustratif −2 hingga +2 SD. Sebagian nilai dapat berada di luar rentang sampel. Prediktor lain berada pada rata-rata.</small></div>'
}
function saveSlope(){download(new Blob([slopeSVG()],{type:'image/svg+xml'}),'moderasi.svg')}
function modDemo(){if(P.rows.length&&P.source!=='Data sintetis'&&!confirm('Ganti proyek dengan contoh sintetis? Simpan terlebih dahulu jika diperlukan.'))return;demo(true)}

// Geometric annotation only. The endpoint belongs to the structural edge X → Y.
function modArrowGeometry(nodes,h,r,k=0,count=1){
 const A=nodes[h.x],B=nodes[h.y],M=h.col==null?nodes[k===0?h.m:h.extra[k-1]]:null
 if(!A||!B)return null
 const dx=B.x-A.x,dy=B.y-A.y,len=Math.hypot(dx,dy)
 if(len<=2*(r+7))return null
 const ux=dx/len,uy=dy/len,edgeEnd={x:B.x-(r+7)*ux,y:B.y-(r+7)*uy}
 const point=t=>({x:A.x+(edgeEnd.x-A.x)*t,y:A.y+(edgeEnd.y-A.y)*t})
 const candidates=k===0?[.79,.86,.43,.53,.68]:[.36,.47,.68,.85]
 const clearance=(a,b,c)=>{
 const x=b.x-a.x,y=b.y-a.y,den=x*x+y*y
 const t=den?Math.max(0,Math.min(1,((c.x-a.x)*x+(c.y-a.y)*y)/den)):0
 return Math.hypot(c.x-a.x-t*x,c.y-a.y-t*y)
 }
 let end=point(candidates[0]),start
 if(M){
  const others=nodes.filter(n=>n!==M)
  let best=-Infinity
  for(const t of candidates){
   const p=point(t),d=Math.hypot(p.x-M.x,p.y-M.y)
   if(d<r+10)continue
   const s={x:M.x+(r+6)*(p.x-M.x)/d,y:M.y+(r+6)*(p.y-M.y)/d}
   const margin=Math.min(...others.map(n=>clearance(s,p,n)))-r
   const score=Math.min(margin,75)-(candidates.indexOf(t)*5)
   if(score>best){best=score;end=p;start=s}
  }
  if(!start)return null
 }else{
  // Categorical moderator is a column, so draw an independent labeled box.
  const side=uy>0?-1:1
  let p={x:end.x-uy*side*100,y:end.y+ux*side*100}
  if(p.y<65||p.y>Math.max(612,...nodes.map(n=>n.y+98))-65)p={x:end.x+uy*side*100,y:end.y-ux*side*100}
  start={x:Math.max(90,Math.min(870,p.x)),y:p.y}
 }
 return {start,end,category:!M}
}
