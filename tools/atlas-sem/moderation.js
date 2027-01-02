function modName(h=P.mod){return h.col==null?P.nodes[h.m].code:P.cols[h.col]}
function modTitle(){if(P.mod?.links)return continuousLinks(P).map(h=>codes([h.x,h.y])+' · '+P.nodes[h.m].code).join('; ');return codes([P.mod.x,P.mod.y])+' · Moderator '+modName()}
function modEditor(){
 if(P.mod?.links)return multiEditor();
 if(!P.edges.length)return modal('Moderasi','<p>Buat jalur X → Y terlebih dahulu. Gunakan konstruk ketiga sebagai moderator atau kolom kategori terpisah.</p>'+btn('Buka editor','closeBox();route(3)'))
 let h=P.mod,idx=h?P.edges.findIndex(([a,b])=>h.x===a&&h.y===b):0
 modal('Atur moderasi',`<div class=stack><label>Jalur yang diuji (X → Y)<select id=targetPath onchange="modChoices()">${P.edges.map((e,i)=>'<option value="'+i+'" '+(idx==i?'selected':'')+'>'+esc(codes(e))+'</option>').join('')}</select></label><label>Moderator (M)<select id=moderator onchange="referenceUI()"></select></label><div id=refField></div><small>Mode tunggal mendukung moderator kontinu atau kategori. Untuk lebih dari satu jalur, buka Moderasi beberapa jalur. Tahap 1 menghitung skor konstruk. Tahap 2 menguji X × M dengan mempertahankan semua prediktor Y. Setiap replikasi mengulang kedua tahap.</small><div class="row wrap">${h?btn('Hapus moderasi','clearMod()','danger'):''}${btn('Moderasi beberapa jalur','multiEditor()','primary')}${btn('Terapkan','setMod(false)')}${btn('Terapkan & jalankan','setMod(true)','primary')}</div></div>`)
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
 return '<div class="spread wrap modStrip"><div><b>'+esc(modTitle())+'</b><br><small>'+(page===5?'Diagram dan tabel jalur menampilkan tahap 1 tanpa interaksi. Lihat Moderasi untuk hasil tahap 2.':'Panah putus-putus menuju jalur yang dimoderasi · interaksi '+(P.mod.links?'simultan':esc(P.nodes[P.mod.x].code)+' × '+esc(modName())))+'</small></div>'+ (page===5?btn('Hasil moderasi','route(5,8)','primary'):btn('Ubah moderasi','modEditor()'))+'</div>'
}
function modTables(){
 if(R.interaction?.multi)return multiTables();
 let z=R.interaction,h=P.mod,name=i=>P.nodes[i].code,cat=h.col!=null,levels=cat?z.levels:['−1 SD','Rata-rata','+1 SD'],m=modName(),x=name(h.x),y=name(h.y),base=z.parents.map(name),labels=cat?levels.slice(1).map(l=>m+' ['+l+' vs '+levels[0]+']'):[m,...(h.extra||[]).map(name)]
 if(cat)base.push(...labels)
 let terms=[...base,...labels.map(l=>x+' × '+l)],head=['b','SE','|t|','p (normal)','CI bawah '+P.opt.ci+'%','CI atas '+P.opt.ci+'%']
 let caption=modTitle()+'. Koefisien tahap 2 memakai skor standar dan produk '+(rule().scale==='z'&&!cat?'yang distandardisasi ulang':'tanpa standardisasi ulang')+'. '+(cat?'Acuan '+levels[0]+'. Setiap interaksi menguji selisih kemiringan terhadap acuan.':'Efek utama X berlaku pada rata-rata M. '+(rule().scale==='z'?'Perubahan kemiringan per SD moderator adalah koefisien interaksi dibagi SD produk.':'Koefisien interaksi menyatakan perubahan kemiringan per SD moderator.')+'')
 return [['Moderasi',[['Prediktor → '+y,...head],...terms.map((l,i)=>[l,...z.stats[i]])],caption],
 ['Simple slopes',[['Nilai '+m,...head,'Intersep garis',...(cat?['N']:[])],...levels.map((l,i)=>[l,...z.stats[terms.length+i],z.lines[i][0],...(cat?[z.counts[i]]:[])])],'Kemiringan bersyarat '+x+' → '+y+'. Prediktor lain ditahan pada rata-rata.'],
 ['Model interaksi',[['Parameter','Nilai'],['Jalur',codes([h.x,h.y])],['Moderator',m],['Acuan',cat?levels[0]:'Rata-rata'],['Intersep',z.intercept],['R² efek utama',z.r0],['R² dengan interaksi',z.r],['R² disesuaikan',z.adj],['ΔR²',z.r-z.r0],['f² interaksi',z.f2],['N',R.n],['Bootstrap berhasil',P.opt.boot-R.bad]],'f² = (R² dengan interaksi − R² efek utama) / (1 − R² dengan interaksi). Untuk moderator kategorikal, ukuran ini mencakup seluruh interaksi dummy.']]
}
function slopeSVG(){
 if(R.interaction?.multi)return multiSlopeSVG();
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
 if(R.interaction?.multi)return multiView();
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

// Multi-link editor is additive; legacy single/categorical projects remain readable.
function multiEditor(){
 if(!P.edges.length)return alert('Buat jalur struktural terlebih dahulu.');
 if(P.mod?.col!=null)return alert('Moderasi simultan versi ini hanya mendukung konstruk kontinu. Hapus moderator kategori dahulu jika ingin beralih.');
 const L=continuousLinks(P);
 modal('Moderasi beberapa jalur', '<div class=stack><p>Pilih satu atau beberapa pasangan X → Y dan moderator kontinu. Semua produk untuk Y yang sama diestimasi bersama. Efek utama M → Y ditambahkan bila belum tersedia dan dipertahankan jika interaksi dihapus.</p>'+
 (L.length?table([['Jalur','Moderator','Tindakan'],...L.map((h,i)=>[codes([h.x,h.y]),P.nodes[h.m].code+(h.only?' (moderator saja)':''),'Hapus lewat tombol '+(i+1)])]):'<p>Belum ada interaksi.</p>')+
 '<div class="row wrap">'+L.map((h,i)=>btn((i+1)+': '+(h.only?'Jadikan prediktor juga':'Tandai moderator saja'),'toggleMultiOnly('+i+')')+btn('Hapus '+(i+1),'removeMulti('+i+')','danger')).join('')+'</div>'+
 '<label>Jalur X → Y<select id=multiPath onchange="multiChoices()">'+P.edges.map((e,i)=>'<option value="'+i+'">'+esc(codes(e))+'</option>').join('')+'</select></label><label>Moderator kontinu M<select id=multiM></select></label><label><input type=checkbox id=multiOnly checked> M hanya moderator; efek utama M → Y tetap dihitung tetapi bukan hipotesis langsung.</label><div class="row wrap">'+btn('Tambah hubungan','addMulti()','primary')+btn('Jalankan analisis','closeBox();run()')+btn('Contoh BF dua jalur','multiDemo()')+btn('Tutup','closeBox()')+'</div><small>Maksimum 12 interaksi; kategori tetap tersedia melalui editor moderasi tunggal. Jalur utama bukan otomatis hipotesis substantif.</small></div>');
 multiChoices();
}
function multiChoices(){
 let [x,y]=P.edges[+$('#multiPath').value],s=$('#multiM');s.replaceChildren();
 P.nodes.forEach((n,i)=>{if(i!==x&&i!==y)s.add(new Option(n.code+' · '+n.name,i))});
}
function addMulti(){
 let [x,y]=P.edges[+$('#multiPath').value],v=$('#multiM').value;
 if(v==='')return alert('Pilih moderator kontinu.');let m=+v,L=[...continuousLinks(P),{x,y,m,only:$('#multiOnly').checked}],edges=P.edges.slice();
 if(!edges.some(e=>e[0]===m&&e[1]===y))edges.push([m,y]);
 const mod=packMulti(L);
 try{setup({...P,edges,mod})}catch(e){return alert(e.message)}
 P.edges=edges;P.mod=mod;changed('Tambah moderasi '+codes([x,y])+' oleh '+P.nodes[m].code);multiEditor();
}
function removeMulti(i){
 const L=continuousLinks(P).filter((_,j)=>i!==j);
 if(L.length)P.mod=packMulti(L);else delete P.mod;
 changed('Hapus interaksi; efek utama dipertahankan.');multiEditor();
}
function multiDemo(){
 if(P.rows.length&&P.source!=='Data sintetis'&&!confirm('Ganti proyek dengan contoh sintetis? Simpan dulu jika diperlukan.'))return;
 closeBox();demo('multi');
}
function multiTables(){
 const z=R.interaction,n=i=>P.nodes[i].code,stat=i=>z.stats[i],head=['b','SE','|t|','p (normal)','CI bawah '+P.opt.ci+'%','CI atas '+P.opt.ci+'%'];
 const terms=z.equations.flatMap(e=>[...e.parents.map((p,i)=>[n(e.y),n(p)+(hierarchyEdge(P,p,e.y)?' (efek utama pendamping)':''),...stat(e.mainIdx[i])]),...e.terms.map(t=>[n(e.y),n(t.x)+' × '+n(t.m),...stat(t.idx)])]);
 const slopes=z.links.flatMap(t=>['−1 SD','Rata-rata','+1 SD'].map((v,i)=>[codes([t.x,t.y]),n(t.m),v,...stat(t.slopeIdx[i]),t.lines[i][0]]));
 const metrics=z.equations.map(e=>[n(e.y),e.r0,e.r,e.adj,e.r-e.r0,e.f2,e.intercept,R.n,P.opt.boot-R.bad]);
 const out=[['Moderasi',[['Tujuan','Prediktor',...head],...terms],'Tahap 2: semua efek utama dan produk untuk tujuan sama diestimasi bersama. Koefisien produk memakai skala pilihan; efek utama pada moderator rata-rata.'],
 ['Simple slopes',[['Jalur','Moderator','Nilai',...head,'Intersep garis'],...slopes],'Kemiringan bersyarat setiap interaksi pada −1, 0, +1 SD; semua prediktor lain pada rata-rata.'],
 ['Model interaksi',[['Tujuan','R² utama','R² interaksi','R² adj.','ΔR²','f² blok','Intersep','N','B valid'],...metrics],'ΔR² dan f² berlaku untuk blok seluruh interaksi pada persamaan tujuan; bukan f² per produk.']];
 if(z.conditional.length)out.push(['Mediasi termoderasi',[['Jalur spesifik','Moderator','Nilai',...head.map((v,i)=>i===0?'Efek tidak langsung':v)],...z.conditional.flatMap(t=>['−1 SD','Rata-rata','+1 SD'].map((v,i)=>[codes(t.path),n(t.w),v,...stat(t.idx[i])]))],'Efek tidak langsung bersyarat spesifik dua-jalur; memakai koefisien tahap 2 bila tersedia, tahap 1 bila tidak. Moderator lain ditahan pada rerata; bukan bukti kausal.']);
 if(z.indices.length)out.push(['Indeks mediasi termoderasi',[['Jalur spesifik','Moderator','Indeks per SD',...head.slice(1)],...z.indices.map(t=>[codes(t.path),n(t.w),...stat(t.idx)])],'Indeks linear = koefisien interaksi pada skala produk mentah × koefisien jalur mediator lain. CI bootstrap persentil berpasangan. Jika kedua tautan dimoderasi W, hubungan kuadratik; indeks konstan tidak dilaporkan.']);
 return out;
}
function multiSlopeSVG(only=null){
 const z=R.interaction,chosen=only===null?z.links:[z.links[only]],colors=['#316ac3','#007d74','#b14d24'],labs=['−1 SD','Rata-rata','+1 SD'],ht=420;
 let s='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 720 '+(ht*chosen.length)+'" width="720" height="'+(ht*chosen.length)+'" style="width:100%;max-width:760px;display:block;margin:auto" font-family="Arial" font-size="15" fill="#193751">';
 chosen.forEach((t,k)=>{
  const max=Math.max(.25,...t.lines.flatMap(([a,b])=>[Math.abs(a-2*b),Math.abs(a+2*b)]))*1.15,sx=x=>360+140*x,sy=y=>175-125*y/max;
  s+='<g transform="translate(0 '+(ht*k)+')"><rect width="720" height="'+ht+'" fill="white"/><text x="80" y="23" font-weight="bold">'+esc(codes([t.x,t.y])+' · Moderator '+P.nodes[t.m].code)+'</text>';
  for(let i=-2;i<=2;i++){let y=sy(i*max/2);s+='<path d="M80 '+y+'H640 M'+sx(i)+' 50V300" stroke="'+(i?'#e0e8ee':'#9baebb')+'"/><text x="70" y="'+(y+5)+'" text-anchor="end">'+(i*max/2).toFixed(2)+'</text><text x="'+sx(i)+'" y="321" text-anchor="middle">'+i+'</text>'}
  s+='<text x="80" y="42">Prediksi '+esc(P.nodes[t.y].code)+' (SD)</text><text x="360" y="343" text-anchor="middle">'+esc(P.nodes[t.x].code)+' (SD)</text>';
  t.lines.forEach(([a,b],i)=>s+='<path stroke="'+colors[i]+'" stroke-width="3" fill="none" d="M80 '+sy(a-2*b)+'L640 '+sy(a+2*b)+' M80 '+(360+i*18)+'h30"/><text x="122" y="'+(365+i*18)+'">'+esc(P.nodes[t.m].code+' · '+labs[i])+' (b = '+b.toFixed(3)+')</text>');
  s+='</g>';
 });
 return s+'</svg>';
}
function multiView(){
 return '<div class=stack><h2>Moderasi simultan · '+R.interaction.links.length+' hubungan</h2><p>Grafik dihitung dari persamaan tahap kedua yang sama dengan tabel. Efek utama moderator dipertahankan dalam estimasi.</p>'+btn('Unduh semua grafik SVG','saveSlope()')+R.interaction.links.map((t,i)=>'<h3>'+esc(codes([t.x,t.y])+' · '+P.nodes[t.m].code)+'</h3>'+btn('Unduh grafik '+(i+1),'saveMultiSlope('+i+')')+multiSlopeSVG(i)).join('')+'</div>';
}

function saveMultiSlope(i){download(new Blob([multiSlopeSVG(i)],{type:'image/svg+xml'}),'moderasi-'+(i+1)+'.svg')}

function toggleMultiOnly(i){let L=continuousLinks(P).map((t,j)=>j===i?{...t,only:!t.only}:t);P.mod=packMulti(L);changed('Perbarui peran moderator pada hubungan '+(i+1));multiEditor()}
