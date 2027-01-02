/* Report-only module; reads the current computed result, never estimates or changes PLS. */
const semArticleSettings=new WeakMap(), semArticlePictures=new WeakMap();
const semArtText=(x)=>String(x??'').replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\ufffe\uffff]/g,'');
const semArtXML=x=>semArtText(x).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&apos;');
const semArtNum=(x,d=3)=>typeof x==='number'&&Number.isFinite(x)?x.toFixed(d):'—';
function semArtCell(x,h='',d=3){
 if(x==null||typeof x==='number'&&!Number.isFinite(x))return '—';
 if(typeof x!=='number')return semArtText(x);
 if(/^p(?:\s|$)/i.test(h)&&x>=0&&x<10**(-d))return '< '+(10**(-d)).toFixed(d);
 if(/^(N(?:\s|$)|B valid|K$|Gagal$|Konvergen$|Percobaan$|Parameter$|Iterasi|Pasangan termasuk diagonal)/i.test(h)&&Number.isInteger(x))return String(x);
 return x.toFixed(d);
}
function semArticleConfig(){
 if(!semArticleSettings.has(P))semArticleSettings.set(P,{title:P.name,authors:'',context:'',sampling:'',measurement:'',hypotheses:'',discussion:'',limits:'',keywords:'',digits:3,figures:true,appendix:true});
 return semArticleSettings.get(P);
}
function semArticleRoute(id){
 if(!R){modal('Hasil belum tersedia','<p>Impor data, susun model, lalu jalankan analisis. Artikel dan laporan hanya menggunakan hasil aktual.</p>'+btn('Buka pengaturan analisis','closeBox();route(4)','primary'));return;}
 if(id===18){go(17);return semArticleExport();}
 go(id);
}
function semArticleCapture(){
 if(!R||!$('#graph'))return;
 const snap=(svg)=>{let clone=svg.cloneNode(true),view=clone.getAttribute('viewBox')?.split(/\s+/).map(Number);if(!view||view.length!==4||!view.every(Number.isFinite)||view[2]<=0||view[3]<=0)return null;clone.removeAttribute('style');clone.setAttribute('xmlns','http://www.w3.org/2000/svg');clone.setAttribute('width',view[2]);clone.setAttribute('height',view[3]);clone.querySelectorAll('*').forEach(el=>[...el.attributes].filter(a=>/^on/i.test(a.name)).forEach(a=>el.removeAttribute(a.name)));return {svg:new XMLSerializer().serializeToString(clone),width:view[2],height:view[3]};};
 let graph=null,slopes=null,multiSlopes=[];try{graph=snap($('#graph'));
 if(R.interaction){let t=document.createElement('template');t.innerHTML=slopeSVG();let svg=t.content.querySelector('svg');if(svg)slopes=snap(svg);if(R.interaction.multi)multiSlopes=R.interaction.links.map((_,i)=>{let q=document.createElement('template');q.innerHTML=multiSlopeSVG(i);return snap(q.content.querySelector('svg'))});}
 }catch(e){console.warn('Pratinjau gambar laporan:',e.message);}
 semArticlePictures.set(R,{graph,slopes,multiSlopes});
}
function semArticleChange(id,value){semArticleConfig()[id]=value;}
function semArticlePage(id){
 if(!R)return '<section class="card pad"><h2>Hasil belum tersedia</h2>'+btn('Jalankan analisis','route(22)','primary')+'</section>';
 let s=semArticleConfig(),actions='<div class="sem-report-actions">'+btn('Pengaturan','go(16)',id==16?'active':'')+btn('Pratinjau','go(17)',id==17?'active':'')+btn('Ekspor Word (.docx)','semArticleExport()','primary','save')+btn('Kembali ke hasil','go(5)')+'</div>';
 let heading='<div class="spread wrap"><h1>Artikel & Laporan PLS-SEM</h1><span class=tag>'+esc(ATLAS.version)+'</span></div>'+actions;
 if(id===17){let blocks=semArticleBuild();return heading+'<div class=sem-report-reportstatus>Pratinjau menggunakan hasil aktif (N = '+R.n+'). Tinjau semua penanda masukan penulis dan catatan metode sebelum publikasi.</div><article class=sem-report-paper>'+blocks.map(semArticleHTML).join('')+'</article>';}
 const fields=[['title','Judul penelitian'],['authors','Nama penulis dan afiliasi'],['keywords','Kata kunci'],['context','Latar belakang, tujuan dan alasan memilih PLS-SEM'],['sampling','Populasi, teknik sampling, profil responden, etika, justifikasi ukuran sampel'],['measurement','Sumber instrumen, skala, pengodean dan alasan reflektif/formatif'],['hypotheses','Hipotesis dan arah yang ditetapkan sebelum analisis'],['discussion','Pembahasan teoretis, perbandingan literatur, implikasi praktis'],['limits','Keterbatasan penelitian dan rekomendasi']];
 return heading+'<section class="card pad sem-report-form"><h2>Identitas dan konteks penelitian</h2><p>Angka bersumber dari analisis aktif. Informasi penelitian yang tidak dapat diketahui dari data harus diisi oleh penulis. Pengaturan laporan berlaku selama sesi proyek aktif, tidak mengubah estimasi.</p>'+fields.map(([k,t])=>'<label>'+esc(t)+(k==='title'||k==='authors'||k==='keywords'?'<input maxlength="500" value="'+esc(s[k])+'" oninput="semArticleChange(\''+k+'\',this.value)">':'<textarea maxlength="12000" oninput="semArticleChange(\''+k+'\',this.value)">'+esc(s[k])+'</textarea>')+'</label>').join('')+'<h2>Format luaran</h2><label>Desimal<select onchange="semArticleChange(\'digits\',+this.value)">'+[3,4,5].map(n=>'<option '+(s.digits===n?'selected':'')+'>'+n+'</option>').join('')+'</select></label><label><input type=checkbox '+(s.figures?'checked':'')+' onchange="semArticleChange(\'figures\',this.checked)"> Sertakan diagram model dan grafik moderasi yang tersedia</label><label><input type=checkbox '+(s.appendix?'checked':'')+' onchange="semArticleChange(\'appendix\',this.checked)"> Sertakan tabel diagnostik pelengkap (cross-loadings, CI indikator, dan lainnya)</label><small>Seluruh keluaran analisis lanjutan yang sudah dihitung masuk laporan. Tidak ada skor per responden, data mentah, atau log riwayat proyek pada dokumen.</small>'+btn('Buat pratinjau','go(17)','primary')+'</section>';
}
function semArticleBuild(){
 const s=semArticleConfig(),rows=collectResultReports(),blocks=[],refs=new Set(),taken=new Set(),pics=semArticlePictures.get(R)||{};
 const push=(type,text)=>blocks.push({type,text:semArtText(text)}),h=t=>push('h2',t),p=t=>push('p',t),note=t=>push('note',t),author=(k,t)=>push(s[k].trim()?'p':'missing',s[k].trim()||'[Masukan penulis diperlukan: '+t+']');
 const fmt=x=>semArtNum(x,s.digits),find=n=>rows.find(r=>r[0]===n);
 let count=0,figure=0;
 function derivedTable(title,head,body,caption){blocks.push({type:'table',title:'Tabel '+(++count)+'. '+title,head,rows:body.map(r=>r.map((v,i)=>semArtCell(v,head[i],s.digits))),note:caption});}
 function addTable(n){let q=find(n);if(!q||taken.has(n)||q[1].length<2)return;taken.add(n);const keys=refKeys(n);keys.forEach(k=>refs.add(k));let [name,data,caption]=q,head=data[0],body=data.slice(1);
 // Split wide tables with identifying columns repeated; all source cells are retained.
 let ident=n==='CI indikator'?3:n==='Efek'?2:n==='Indikator'?2:n==='MICOM'?1:1,parts=[];
 if(head.length<=8)parts=[head.map((_,i)=>i)];else for(let i=ident;i<head.length;i+=8-ident)parts.push([...Array.from({length:ident},(_,j)=>j),...Array.from({length:Math.min(8-ident,head.length-i)},(_,j)=>i+j)]);
 let id=++count;
 parts.forEach((indices,i)=>blocks.push({type:'table',title:'Tabel '+id+(parts.length>1?String.fromCharCode(97+i):'')+'. '+name,head:indices.map(j=>semArtText(head[j])),rows:body.map(r=>indices.map(j=>semArtCell(r[j],head[j],s.digits))),note:semArtText(caption)+' '+(keys.length?'Rujukan: '+keys.map(k=>literature[k][0]).join('; ')+'. ':'')+'— = tidak tersedia.'}));
 }
 function addFig(pic,title,noteText){if(!s.figures)return;if(pic)blocks.push({type:'fig',title:'Gambar '+(++figure)+'. '+title,note:noteText,...pic});else note('Gambar '+title+' tidak tersedia pada sesi ini; buka kembali Hasil untuk mengambil gambar atau ekspor diagram terpisah.');}
 push('title',s.title.trim()||P.name);push('center',s.authors.trim()||'[Masukan penulis: nama dan afiliasi]');
 note('Draf hasil analisis · '+ATLAS.name+' '+ATLAS.version+' · '+(P.source||'Sumber data belum dijelaskan')+'. '+(P.source==='Data sintetis'?'DATA SINTETIS — hanya ilustrasi, bukan temuan empiris.':'Periksa asal data dan izin penelitian.'))
 h('Ringkasan hasil');let e=R.effects.map(([t,path],i)=>({type:t,path,stat:R.stats[i]})),direct=e.filter(x=>x.type==='Langsung'&&!hierarchyEdge(P,...x.path)),indirect=e.filter(x=>x.type==='Tidak langsung'&&!x.path.slice(1).some((b,i)=>hierarchyEdge(P,x.path[i],b))),sig=x=>Array.isArray(x)&&Number.isFinite(x[4])&&Number.isFinite(x[5])&&(x[4]>0||x[5]<0),avail=x=>Array.isArray(x)&&Number.isFinite(x[4])&&Number.isFinite(x[5]);
 p('Model mencakup '+P.nodes.length+' konstruk dan '+P.edges.length+' jalur struktural. Dari '+direct.length+' jalur langsung, '+direct.filter(x=>sig(x.stat)).length+' memiliki interval persentil yang tidak memuat nol; '+direct.filter(x=>!avail(x.stat)).length+' tidak memiliki interval yang dapat dinilai. '+(R.interaction?'Ringkasan jalur langsung mengacu pada tahap 1 tanpa interaksi; moderasi dilaporkan terpisah.':''));
 author('keywords','kata kunci');
 h('1. Pendahuluan');author('context','latar belakang, tujuan, dan alasan memilih PLS-SEM');author('hypotheses','hipotesis dan arah yang ditetapkan a priori');
 h('2. Metode penelitian dan estimasi');author('sampling','populasi, sampling, karakteristik responden, etika, dan ukuran sampel');author('measurement','sumber instrumen, skala, pengodean, dan spesifikasi pengukuran');
 p('N awal = '+P.rows.length+'; N analisis utama = '+R.n+'; baris tidak dianalisis = '+(P.rows.length-R.n)+'. Estimasi PLS menggunakan path weighting. Bootstrap baris dengan pengembalian: '+P.opt.boot+' replikasi diminta, '+(P.opt.boot-R.bad)+' berhasil, '+R.bad+' gagal; seed '+P.opt.seed+'; CI persentil '+P.opt.ci+'%; p utama berdasarkan pendekatan normal dua sisi. Iterasi estimasi utama: '+R.t+'.');
 addTable('Spesifikasi');addTable('Metode');addTable('Perlakuan data');
 const clean=normalize(P);derivedTable('Statistik deskriptif indikator',['Indikator','N tersedia','N hilang','Mean','SD','Min','Maks'],R.J.map(j=>{let x=clean.rows.map(r=>r[j]).filter(Number.isFinite);return [P.cols[j],x.length,P.rows.length-x.length,x.length?mean(x):null,x.length>1?sd(x):null,x.length?x.reduce((a,b)=>Math.min(a,b)):null,x.length?x.reduce((a,b)=>Math.max(a,b)):null];}),'Deskripsi nilai numerik yang tersedia setelah normalisasi kode hilang, sebelum imputasi atau pengeluaran baris. N per indikator dapat berbeda dari N analisis utama. Profil demografis harus diisi oleh penulis.');
 h('3. Diagnostik common method bias');p('Skrining Full VIF dan Harman berbasis PCA tidak mendiagnosis ada atau tidaknya bias metode. '+scientificCMBNote+' Faktor desain dan sumber pengukuran harus dijelaskan oleh peneliti.');addTable('Common method bias');addTable('Harman · PCA');
 for(let [n] of rows)if(n.startsWith('CMB · '))addTable(n);
 if(!rows.some(r=>r[0]==='CMB · Sensitivitas jalur'))note('Sensitivitas measured marker belum tersedia pada hasil aktif; gunakan hanya jika tersedia marker yang dirancang dan terukur.');
 h('4. Evaluasi model pengukuran');let refl=P.nodes.filter(n=>n.mode!=='B'&&n.items.length>1),form=P.nodes.filter(n=>n.mode==='B'&&n.items.length>1);
 p('Blok reflektif multi-item: '+refl.length+'; blok formatif multi-item: '+form.length+'; indikator tunggal: '+P.nodes.filter(n=>n.items.length===1).length+'. Untuk reflektif, periksa loading, konsistensi internal, AVE serta validitas diskriminan. Untuk formatif, utamakan validitas isi, kolinearitas, bobot dan signifikansinya serta redundansi jika kriteria global tersedia. Ukuran reliabilitas internal dan AVE bukan kriteria bagi blok formatif.');
 for(let n of refl){let i=P.nodes.indexOf(n),q=R.quality[i];if(q)p(n.code+': α = '+fmt(q[0])+', ρA = '+fmt(q[1])+', ρC = '+fmt(q[2])+', AVE = '+fmt(q[3])+'. '+(q.slice(0,3).some(v=>!Number.isFinite(v)||v<.7||v>.95)||!Number.isFinite(q[3])||q[3]<.5||q[3]>1?'Periksa ukuran yang berada di luar pedoman umum; jangan menghapus indikator otomatis.':'Ukuran titik berada dalam pedoman umum; verifikasi validitas isi dan diskriminan.'));}
 ['Indikator','Konstruk','HTMT','Inferensi HTMT','VIF formatif','Redundansi'].forEach(addTable);
 if(form.length&&!find('Redundansi'))note('Redundansi formatif belum dihitung; diperlukan ukuran global yang sesuai secara teori.');
 h('5. Evaluasi model struktural dan hipotesis');
 addFig(pics.graph,'Diagram hasil PLS-SEM','Diagram saat hasil aktif; R² dan koefisien/p sesuai tampilan. Tabel merupakan sumber angka lengkap.');
 addTable('Jalur');for(let [i,n] of P.nodes.entries()){let q=R.quality[i];if(q&&P.edges.some(a=>a[1]===i))p('Daya jelas '+(R.interaction?'tahap 1 ':'')+n.code+': R² = '+fmt(q[5])+', R² disesuaikan = '+fmt(q[6])+'. Besarnya daya jelas dinilai berdasarkan konteks, bukan batas universal.');}
 for(let x of direct){let a=x.stat;p(x.path.map(i=>P.nodes[i].code).join(' → ')+': β = '+fmt(a[0])+', p (normal) = '+semArtCell(a[3],'p',s.digits)+', CI '+P.opt.ci+'% ['+fmt(a[4])+', '+fmt(a[5])+']. '+(!avail(a)?'Inferensi CI tidak tersedia.':sig(a)?'Interval tidak memuat nol; arah estimasi '+(a[0]>=0?'positif':'negatif')+'.':'Interval memuat nol; bukti efek belum memadai berdasarkan CI.')+' Cocokkan dengan hipotesis a priori; signifikansi bukan bukti kausalitas.');}
 derivedTable('Ringkasan bukti statistik jalur',['Jalur','β','p (normal)','CI bawah','CI atas','Bukti dari CI'],direct.map(x=>[x.path.map(i=>P.nodes[i].code).join(' → '),x.stat[0],x.stat[3],x.stat[4],x.stat[5],!avail(x.stat)?'Tidak tersedia':sig(x.stat)?'CI tidak memuat nol':'CI memuat nol']),'CI persentil '+P.opt.ci+'%. Keputusan menerima atau tidak mendukung hipotesis memerlukan arah hipotesis a priori dan konteks penelitian. p normal bisa berbeda dari keputusan CI.');addTable('Konsistensi inferensi');addTable('Uji arah');addTable('Kontrol');addTable('SRMR');if(!find('SRMR'))note('SRMR belum dihitung pada hasil aktif; bukan kriteria kelulusan universal PLS-SEM.');
 h('6. Efek tidak langsung dan total');addTable('Efek');addTable('Mediasi');
 for(let x of indirect){let a=x.stat;p(x.path.map(i=>P.nodes[i].code).join(' → ')+': efek tidak langsung = '+fmt(a[0])+', CI ['+fmt(a[4])+', '+fmt(a[5])+']. '+(!avail(a)?'CI tidak tersedia.':sig(a)?'Interval tidak memuat nol.':'Interval memuat nol.')+' Interpretasikan dengan desain penelitian.');}
 if(!indirect.length)note('Tidak ada jalur mediasi spesifik pada model aktif.');
 h('7. Moderasi dua tahap');if(R.interaction){p('Koefisien moderasi, simple slopes, dan perubahan R² dilaporkan pada tahap 2. Tabel jalur utama tahap 1 tidak boleh dicampur dengan inferensi interaksi.');['Moderasi','Simple slopes','Model interaksi','Slope tambahan','Mediasi termoderasi','Indeks mediasi termoderasi'].forEach(addTable);addFig(pics.slopes,'Grafik simple slopes','Kemiringan bersyarat; interpretasi sesuai skala interaksi dan kategori acuan.');}else note('Tidak ada moderator yang diestimasi pada hasil aktif.');
 h('8. Prediksi dan analisis lanjutan (jika tersedia)');
 const advanced=(R.extra||[]).map(r=>r[0]).filter(n=>!n.startsWith('CMB · ')&&!['Skor','Log perhitungan'].includes(n));
 addTable('Status metode');advanced.forEach(addTable);if(!advanced.length)note('Tidak ada keluaran analisis lanjutan pada hasil aktif. Jalankan prosedur yang sesuai dengan tujuan penelitian melalui menu Analisis lanjutan.');
 if(!find('PLSpredict'))note('Evaluasi prediksi di luar sampel belum tersedia; R² bukan pengganti Q²predict atau galat prediksi.');
 h('9. Pembahasan dan implikasi');author('discussion','pembahasan substantif, perbandingan penelitian terdahulu, kontribusi teoretis dan implikasi praktis');
 h('10. Keterbatasan dan kesimpulan');author('limits','keterbatasan penelitian, kesimpulan dan saran penelitian lanjutan');
 note('ATLAS SEM adalah perangkat lunak Beta. Hasil lanjutan eksperimental tidak dianggap setara dengan SmartPLS tanpa validasi eksternal. Periksa asumsi, data, spesifikasi, dan reproduksibilitas sebelum publikasi.');
 if(s.appendix){h('Lampiran diagnostik');['Fornell-Larcker','Cross-loadings','CI indikator','CI reliabilitas','Pemeriksaan','Replikasi'].forEach(addTable);}
 // Other non-sensitive results added by current or future procedures.
 const excluded=new Set(['Skor','Log perhitungan',...(!s.appendix?['Fornell-Larcker','Cross-loadings','CI indikator','CI reliabilitas','Pemeriksaan','Replikasi']:[])]);
 let remaining=rows.filter(([n,r])=>!taken.has(n)&&!excluded.has(n)&&r.length>1);
 if(remaining.length){h('Lampiran hasil tambahan');remaining.forEach(([n])=>addTable(n));}
 h('Daftar rujukan metodologis');p('Hair, J. F., Risher, J. J., Sarstedt, M., & Ringle, C. M. (2019). When to use and how to report the results of PLS-SEM. European Business Review, 31(1), 2–24. https://doi.org/10.1108/EBR-11-2018-0203');
 for(let k of refs){const [a,t,d]=literature[k];p(a+'. '+t+'. https://doi.org/'+d);}
 p(ATLAS.author+' & '+ATLAS.supportedBy+' ('+ATLAS.year+'). '+ATLAS.name+' ('+ATLAS.version+'). '+ATLAS.url+' · ORCID '+ATLAS.orcid+'; '+ATLAS.supportOrcid+'.');
 note('Lengkapi rujukan artikel, teori dan instrumen asli. Data mentah, skor individu dan log pekerjaan tidak disertakan. Tabel dibulatkan untuk pelaporan; Excel hasil tetap tersedia untuk nilai presisi penuh.');
 return blocks;
}
function semArticleHTML(b){
 if(b.type==='table')return '<h3>'+esc(b.title)+'</h3><div class=sem-tbl><table><thead><tr>'+b.head.map(v=>'<th>'+esc(v)+'</th>').join('')+'</tr></thead><tbody>'+b.rows.map(r=>'<tr>'+r.map(v=>'<td>'+esc(v)+'</td>').join('')+'</tr>').join('')+'</tbody></table></div><p class=sem-note>'+esc(b.note)+'</p>';
 if(b.type==='fig')return '<figure><img alt="'+esc(b.title)+'" src="data:image/svg+xml;charset=utf-8,'+encodeURIComponent(b.svg)+'"><figcaption>'+esc(b.title)+'</figcaption></figure><p class=sem-note>'+esc(b.note)+'</p>';
 let tag=b.type==='title'?'h1':b.type==='h2'?'h2':'p',c={note:'sem-note',missing:'sem-placeholder',title:'sem-title',center:'sem-center'}[b.type]||'';
 return '<'+tag+' class="'+c+'">'+esc(b.text)+'</'+tag+'>';
}
// Minimal standards-based, editable DOCX package; no third-party upload.
function semArticleZip(files){
 const enc=new TextEncoder(),parts=[],central=[],lut=Array.from({length:256},(_,i)=>{for(let k=0;k<8;k++)i=(i>>>1)^((i&1)?0xedb88320:0);return i;});
 const head=(...v)=>{let a=[];for(let x of v){a.push(x&255,x>>>8&255);if(Array.isArray(x))a.push(x>>>16&255,x>>>24&255);}return Uint8Array.from(a);};let pos=0;
 for(let [path,raw] of Object.entries(files)){let a=typeof raw==='string'?enc.encode(raw):raw,name=enc.encode(path),crc=-1;for(let x of a)crc=(crc>>>8)^lut[(crc^x)&255];let f=[20,0,0,0,33,[~crc],[a.length],[a.length],name.length,0],h=head([0x04034b50],...f);parts.push(h,name,a);central.push(head([0x02014b50],20,...f,0,0,0,[0],[pos]),name);pos+=h.length+name.length+a.length;}
 let n=central.length/2;return new Blob([...parts,...central,head([0x06054b50],0,0,n,n,[central.reduce((a,x)=>a+x.length,0)],[pos],0)],{type:'application/vnd.openxmlformats-officedocument.wordprocessingml.document'});
}
async function semArticlePNG(b){
 let url=URL.createObjectURL(new Blob([b.svg],{type:'image/svg+xml'}));try{let img=new Image();img.src=url;await img.decode();let c=document.createElement('canvas'),factor=Math.min(2,2400/Math.max(b.width,b.height));c.width=Math.max(1,Math.round(b.width*factor));c.height=Math.max(1,Math.round(b.height*factor));let ctx=c.getContext('2d');ctx.fillStyle='white';ctx.fillRect(0,0,c.width,c.height);ctx.drawImage(img,0,0,c.width,c.height);const blob=await new Promise(r=>c.toBlob(r,'image/png'));if(!blob)throw Error('Gambar gagal');return new Uint8Array(await blob.arrayBuffer());}finally{URL.revokeObjectURL(url);}
}
async function semArticleWord(blocks,landscape=false){
 const xml='<?xml version="1.0" encoding="UTF-8" standalone="yes"?>',ns='http://schemas.openxmlformats.org/',rel=ns+'officeDocument/2006/relationships',base=ns+'drawingml/2006/',rels=a=>xml+'<Relationships xmlns="'+ns+'package/2006/relationships">'+a.map(([id,t,path])=>'<Relationship Id="'+id+'" Type="'+rel+'/'+t+'" Target="'+path+'"/>').join('')+'</Relationships>';
 let files={'_rels/.rels':rels([['doc','officeDocument','word/document.xml']]),'[Content_Types].xml':xml+'<Types xmlns="'+ns+'package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="png" ContentType="image/png"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/></Types>'},links=[],body='',id=0;
 function para(t,k='p'){let bold=['title','h2','caption','head'].includes(k),cell=['head','cell'].includes(k),size={title:32,h2:25,caption:21,note:18,head:17,cell:17}[k]||22,text=semArtXML(t).replace(/\r?\n/g,'</w:t><w:br/><w:t xml:space="preserve">');return '<w:p><w:pPr>'+(bold&&!cell?'<w:keepNext/>':'')+'<w:spacing w:before="'+(cell?20:80)+'" w:after="'+(cell?20:100)+'"/><w:jc w:val="'+(['title','center'].includes(k)?'center':'left')+'"/></w:pPr><w:r><w:rPr><w:rFonts w:ascii="Times New Roman" w:hAnsi="Times New Roman"/>'+(bold?'<w:b/>':'')+'<w:color w:val="'+(k==='missing'?'9C5C19':'172E48')+'"/><w:sz w:val="'+size+'"/></w:rPr><w:t xml:space="preserve">'+text+'</w:t></w:r></w:p>';}
 for(let b of blocks){
 if(b.type==='table'){let n=b.head.length,w=landscape?13900:9000,weights=b.head.map(h=>/^(Item|Pernyataan|Statement)$/i.test(h)?3.5:/^(Path|Jalur|Construct|Konstruk|Decision|Keputusan)$/i.test(h)?1.6:1),total=weights.reduce((a,b)=>a+b,0),widths=weights.map(v=>Math.floor(w*v/total));
 body+=para(b.title,'caption')+'<w:tbl><w:tblPr><w:tblW w:w="'+w+'" w:type="dxa"/><w:tblBorders><w:top w:val="single" w:sz="8" w:color="36526B"/><w:bottom w:val="single" w:sz="8" w:color="36526B"/><w:insideH w:val="single" w:sz="2" w:color="D9E2EA"/></w:tblBorders><w:tblLayout w:type="fixed"/></w:tblPr><w:tblGrid>'+widths.map(x=>'<w:gridCol w:w="'+x+'"/>').join('')+'</w:tblGrid>';
 for(let [j,r] of [b.head,...b.rows].entries())body+='<w:tr><w:trPr><w:cantSplit/>'+(j===0?'<w:tblHeader/>':'')+'</w:trPr>'+r.map((v,i)=>'<w:tc><w:tcPr><w:tcW w:w="'+widths[i]+'" w:type="dxa"/>'+(j===0?'<w:shd w:fill="E3EDF4"/>':'')+'</w:tcPr>'+para(v,j===0?'head':'cell')+'</w:tc>').join('')+'</w:tr>';
 body+='</w:tbl>'+para(b.note,'note');
 }else if(b.type==='fig'){let data=await semArticlePNG(b),i=++id,name='fig'+i,path='media/'+name+'.png';files['word/'+path]=data;links.push([name,'image',path]);let cx=Math.min(5500000,7000000*b.width/b.height),cy=Math.round(cx*b.height/b.width),dim='cx="'+Math.round(cx)+'" cy="'+cy+'"';body+='<w:p><w:pPr><w:keepNext/><w:jc w:val="center"/></w:pPr><w:r><w:drawing><wp:inline><wp:extent '+dim+'/><wp:docPr id="'+i+'" name="'+name+'"/><a:graphic><a:graphicData uri="'+base+'picture"><pic:pic><pic:nvPicPr><pic:cNvPr id="'+i+'" name="'+name+'.png"/><pic:cNvPicPr/></pic:nvPicPr><pic:blipFill><a:blip r:embed="'+name+'"/><a:stretch><a:fillRect/></a:stretch></pic:blipFill><pic:spPr><a:xfrm><a:off x="0" y="0"/><a:ext '+dim+'/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></pic:spPr></pic:pic></a:graphicData></a:graphic></wp:inline></w:drawing></w:r></w:p>'+para(b.title,'caption')+para(b.note,'note');
 }else body+=para(b.text,b.type);
 }
 files['word/_rels/document.xml.rels']=rels(links);files['word/document.xml']=xml+'<w:document xmlns:w="'+ns+'wordprocessingml/2006/main" xmlns:r="'+rel+'" xmlns:wp="'+base+'wordprocessingDrawing" xmlns:pic="'+base+'picture" xmlns:a="'+base+'main"><w:body>'+body+'<w:sectPr><w:pgSz w:w="'+(landscape?16840:11907)+'" w:h="'+(landscape?11907:16840)+'"'+(landscape?' w:orient="landscape"':'')+'/><w:pgMar w:top="1440" w:right="1440" w:bottom="1440" w:left="1440" w:header="720" w:footer="720" w:gutter="0"/></w:sectPr></w:body></w:document>';return semArticleZip(files);
}
async function semArticleExport(){
 if(!R)return semArticleRoute(16);
 try{let blocks=semArticleBuild(),blob=await semArticleWord(blocks);download(blob,'Artikel-Laporan-PLS-SEM.docx');}catch(e){alert('Ekspor Word gagal: '+e.message+'. Coba lagi atau nonaktifkan gambar pada Pengaturan.');}
}
