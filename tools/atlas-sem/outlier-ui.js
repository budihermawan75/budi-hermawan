/* Independent UI; no mutation of project, result, or original replication archive. */
let odSession=null,odJob=null;
const odSig=()=>JSON.stringify({cols:P.cols,rows:P.rows,nodes:P.nodes.map(({code,items,mode})=>({code,items,mode})),edges:P.edges,mod:P.mod,rules:P.rules,opt:P.opt});
function odCurrent(){
 const sig=odSig();
 if(!odSession||odSession.sig!==sig){if(odJob){odJob.terminate();odJob=null}odSession={sig,scan:null,result:null,ids:new Set(),reason:'',page:0,options:{z:3,mad:3.5,iqr:1.5,prob:.99,scope:P.nodes.length&&P.nodes.some(n=>n.items.length)?'model':'numeric'}}}
 return odSession;
}
const odFmt=x=>x==null||!Number.isFinite(x)?'n/a':Number(x.toPrecision(6)).toString();
function outlierOpen(){
 if(!P.rows.length)return modal('Pencilan & sensitivitas','<p>Impor data terlebih dahulu.</p>'+btn('Impor data','closeBox();route(1)','primary'));
 const s=odCurrent(),o=s.options;
 modal('Pencilan & sensitivitas','<div class=stack><p><b>Diagnostik, bukan keputusan penghapusan.</b> Data, model, dan hasil utama tidak diubah. Observasi bernomor menurut urutan impor (mulai 1). Ambang adalah sinyal eksplorasi, bukan tes untuk menyatakan data salah.</p>'+
 '<div class=stack><label>Cakupan <select id=odScope><option value=model'+(o.scope==='model'?' selected':'')+'>Indikator dalam model</option><option value=numeric'+(o.scope==='numeric'?' selected':'')+'>Semua kolom numerik</option></select></label>'+
 '<div class=row><label>|Z| > <input id=odZ type=number min=.1 step=.1 value="'+o.z+'"></label><label>|MAD-Z| > <input id=odMad type=number min=.1 step=.1 value="'+o.mad+'"></label><label>Pengali IQR <input id=odIqr type=number min=.1 step=.1 value="'+o.iqr+'"></label><label>Persentil χ² D² <select id=odProb>'+[.95,.975,.99,.999].map(v=>'<option value='+v+(v===o.prob?' selected':'')+'>'+100*v+'%</option>').join('')+'</select></label></div>'+
 '<small>Univariat: nilai numerik tersedia setelah kode hilang dikenali. D²: baris lengkap pada cakupan, kovarians sampel. Cook dan leverage: OLS skor konstruk tahap 1 (bukan persamaan interaksi), dengan aturan data analisis aktif. MAD/IQR nol atau rank tidak cukup dilaporkan sebagai tidak tersedia.</small>'+
 btn('Jalankan diagnostik','odStartScan()','primary')+'</div><div id=odProgress aria-live=polite></div><div id=odBody></div></div>');
 odRender();
 if(odJob)$('#odProgress').textContent='Pekerjaan berjalan. Buka kembali modul untuk melihat hasil.';
}
function odStartScan(){
 if(odJob)return alert('Pekerjaan masih berjalan. Batalkan terlebih dahulu.');
 const s=odCurrent(),o={scope:$('#odScope').value,z:+$('#odZ').value,mad:+$('#odMad').value,iqr:+$('#odIqr').value,prob:+$('#odProb').value};
 if(![o.z,o.mad,o.iqr].every(v=>Number.isFinite(v)&&v>0))return alert('Ambang harus positif.');
 if(s.ids.size&&!confirm('Diagnostik baru akan mengosongkan pilihan dan hasil sensitivitas sebelumnya. Lanjut?'))return;
 s.options=o;s.scan=null;s.result=null;s.ids=new Set();s.reason='';s.page=0;odRender();odRun({task:'scan',options:o});
}
function odRun(data){
 if(odJob)return alert('Pekerjaan masih berjalan. Batalkan terlebih dahulu.');
 const s=odCurrent(),w=new Worker('outlier-worker.js?v=9912');odJob=w;
 const update=t=>{const e=$('#odProgress');if(e)e.innerHTML=esc(t)+' '+btn('Batalkan','odCancel()')};
 update('Memproses…');
 w.onmessage=({data:d})=>{if(odJob!==w)return;if(d.phase){update(d.phase+' · bootstrap '+d.progress+' / '+P.opt.boot);return}w.terminate();odJob=null;if(s!==odSession||s.sig!==odSig())return;if(d.error){if($('#odProgress'))$('#odProgress').textContent='Tidak berhasil: '+d.error;return}if(data.task==='scan')s.scan=d.result;else {if(data.reason!==s.reason||JSON.stringify([...data.ids].sort((a,b)=>a-b))!==JSON.stringify([...s.ids].sort((a,b)=>a-b))){if($('#odProgress'))$('#odProgress').textContent='Pilihan/alasan berubah saat estimasi; hasil lama tidak diterapkan. Jalankan kembali.';return}s.result=d.result;}if($('#odBody')){odRender();$('#odProgress').textContent='Selesai.'}};
 w.onerror=e=>{if(odJob!==w)return;w.terminate();odJob=null;if($('#odProgress'))$('#odProgress').textContent='Worker gagal: '+e.message};
 w.postMessage({...data,project:JSON.parse(JSON.stringify(P))});
}
function odCancel(){if(odJob){odJob.terminate();odJob=null}if($('#odProgress'))$('#odProgress').textContent='Dibatalkan. Data dan hasil utama tidak berubah.'}
function odToggle(id,checked){const s=odCurrent();if(!s.scan.eligible.includes(id))return;if(checked)s.ids.add(id);else s.ids.delete(id);s.result=null;odRender()}
function odManual(){
 const s=odCurrent(),v=$('#odManual').value.trim(),a=v.split(/[\s,;]+/).filter(Boolean).map(Number);
 if(!a.length||a.some(i=>!Number.isInteger(i)||!s.scan.eligible.includes(i)))return alert('Masukkan nomor observasi yang termasuk sampel analisis, pisahkan dengan koma.');
 a.forEach(i=>s.ids.add(i));s.result=null;odRender();
}
function odSetReason(v){const s=odCurrent();if(s.reason!==v)s.result=null;s.reason=v;const e=$('#odComparison');if(e&&!s.result)e.innerHTML=''}
function odPage(n){const s=odCurrent();s.page=Math.max(0,n);odRender()}
function odBox(j){
 const c=odCurrent().scan.columns.find(c=>c.j===+j);if(!c)return;
 const box=$('#odBox');if(!box)return;
 if(!c.iqOK){box.textContent='IQR tidak tersedia untuk boxplot.';return}
 const span=c.max-c.min,at=x=>40+(x-c.min)/span*580;
 box.innerHTML='<svg role="img" aria-label="Boxplot '+esc(c.name)+'" viewBox="0 0 660 100" style="width:100%;max-width:660px"><line x1="'+at(c.whiskerLo)+'" x2="'+at(c.whiskerHi)+'" y1="40" y2="40" stroke="#315b88" stroke-width="2"/>'+[c.whiskerLo,c.whiskerHi].map(x=>'<line x1="'+at(x)+'" x2="'+at(x)+'" y1="28" y2="52" stroke="#315b88"/>').join('')+'<rect x="'+at(c.q1)+'" y="22" width="'+(at(c.q3)-at(c.q1))+'" height="36" fill="#d7e8fa" stroke="#315b88"/><line x1="'+at(c.median)+'" x2="'+at(c.median)+'" y1="22" y2="58" stroke="#315b88" stroke-width="3"/>'+[...new Set(odCurrent().scan.rows.flatMap(r=>r.flags.filter(f=>f.method==='IQR'&&f.column===c.j).map(f=>f.val)))].map(x=>'<circle cx="'+at(x)+'" cy="40" r="4" fill="#b14d24"/>').join('')+'<text x="40" y="83" font-size="12" fill="currentColor">'+esc(odFmt(c.min))+'</text><text x="620" y="83" text-anchor="end" font-size="12" fill="currentColor">'+esc(odFmt(c.max))+'</text></svg><small>Q1 '+odFmt(c.q1)+' · median '+odFmt(c.median)+' · Q3 '+odFmt(c.q3)+' · whisker '+odFmt(c.whiskerLo)+' / '+odFmt(c.whiskerHi)+' · titik di luar fence (nilai sama bertumpuk).</small>';
}
function odEffectRows(r){return [['Tahap','Efek','β/b semua','CI bawah semua','CI atas semua','p semua','β/b tanpa pilihan','CI bawah tanpa','CI atas tanpa','p tanpa','Δ estimasi'],...r.effects.map(e=>[e.stage,e.label,e.a[0],e.a[4],e.a[5],e.a[3],e.b[0],e.b[4],e.b[5],e.b[3],e.delta])]}
function odRender(){
 const s=odCurrent(),d=s.scan,e=$('#odBody');if(!e)return;if(!d){e.innerHTML='';return}
 const flagged=d.rows.filter(r=>r.flags.length),methods=['Z','MAD-Z','IQR','D²','Leverage','Cook'],selected=s.ids,eligible=new Set(d.eligible),totalPages=Math.max(1,Math.ceil(flagged.length/30));s.page=Math.min(s.page,totalPages-1);
 const counts=[['Metode','Observasi ditandai'],...methods.map(m=>[m,flagged.filter(r=>r.flags.some(f=>f.method===m)).length])];
 e.innerHTML='<div class=stack><h3>Ringkasan diagnostik</h3><p>'+d.n+' observasi · '+flagged.length+' unik ditandai · '+d.eligible.length+' masuk sampel model.</p>'+table(counts)+'<p>D²: '+esc(d.md.status)+' · N lengkap '+d.md.n+' · p '+d.md.p+' · ambang '+odFmt(d.md.cut)+'. OLS: '+esc(d.ols.status)+'.</p>'+
 (d.notes.length?'<details><summary>Catatan keterbatasan ('+d.notes.length+')</summary><ul>'+d.notes.map(n=>'<li>'+esc(n)+'</li>').join('')+'</ul></details>':'')+
 '<h3>Boxplot indikator</h3><select onchange="odBox(this.value)" id=odBoxSelect>'+d.columns.map(c=>'<option value="'+c.j+'">'+esc(c.name)+'</option>').join('')+'</select><div id=odBox></div>'+
 '<h3>Observasi untuk ditelaah</h3><small>Pilih sendiri setelah menelaah sumber data. Tidak ada pilihan otomatis. Klik kotak hanya jika alasan substantif tersedia. Pencilan data Likert tidak selalu kesalahan data.</small><div class=scroll><table><tr><th>Pilih</th><th>No. observasi</th><th>Sinyal dan nilai (ambang)</th></tr>'+flagged.slice(s.page*30,s.page*30+30).map(r=>'<tr><td><input type=checkbox aria-label="Pilih observasi '+r.id+'" '+(selected.has(r.id)?'checked ':'')+(!eligible.has(r.id)?'disabled ':'')+'onchange="odToggle('+r.id+',this.checked)"></td><td>'+r.id+(!eligible.has(r.id)?' · di luar sampel':'')+'</td><td>'+r.flags.map(f=>esc(f.method+' · '+f.label+': '+odFmt(f.val)+' ('+odFmt(f.threshold)+')')).join('; ')+'</td></tr>').join('')+'</table></div>'+
 '<div class=row>'+btn('Sebelumnya','odPage('+Math.max(0,s.page-1)+')')+'<span>Halaman '+(s.page+1)+' / '+totalPages+'</span>'+btn('Berikutnya','odPage('+Math.min(totalPages-1,s.page+1)+')')+'</div>'+
 '<label>Tambahkan nomor observasi (termasuk yang tidak ditandai)<input id=odManual placeholder="mis. 2, 17"></label>'+btn('Tambah pilihan','odManual()')+
 '<p><b>'+selected.size+' dipilih:</b> '+esc([...selected].sort((a,b)=>a-b).slice(0,70).join(', '))+(selected.size>70?' …':'')+'</p>'+btn('Kosongkan pilihan','odCurrent().ids.clear();odCurrent().result=null;odRender()')+
 '<label>Alasan substantif (wajib)<textarea id=odReason oninput="odSetReason(this.value)" rows=3>'+esc(s.reason)+'</textarea></label>'+
 '<small>Analisis pembanding mengulangi PLS/bootstrapping pada sampel asal dan salinan tanpa pilihan. Seed, jumlah bootstrap, CI, model, aturan data sama; bootstrap bukan berpasangan. Imputasi, bobot, skor dan skala dapat berubah; Δ deskriptif, bukan uji formal perbedaan. Jangan memilih berdasarkan signifikansi.</small>'+
 btn('Estimasi dua skenario','odStartCompare()','primary')+'<div id=odComparison></div><h3>Ekspor diagnostik</h3>'+btn('Excel · diagnostik dan perbandingan','odExport(false)')+btn('HTML · laporan ringkas','odReportHTML()')+btn('JSON · arsip privat lengkap','odExport(true)')+'<small>Arsip JSON memuat data asli, model, pilihan, alasan, hasil dan pengaturan. Simpan privat. Hasil diagnostik tidak ditambahkan ke arsip replikasi utama; ekspor secara terpisah.</small></div>';
 if(d.columns.length)odBox(d.columns[0].j);
 if(s.result){const r=s.result;$('#odComparison').innerHTML='<h3>Perbandingan sensitivitas</h3><p>N '+r.nA+' → '+r.nB+' · bootstrap '+r.boot+' · seed '+r.seed+' · CI '+r.ci+'% · gagal '+r.badA+' / '+r.badB+'.</p><p>Δ = tanpa pilihan − semua data. CI dan p dua sisi ditampilkan berdampingan tanpa keputusan otomatis. Koefisien standar tidak selalu sebanding secara skala bila skor berubah.</p>'+table(odEffectRows(r))+table([['Ukuran','Parameter','Semua data','Tanpa pilihan','Δ'],...r.metrics]);}
}
function odStartCompare(){if(odJob)return alert('Pekerjaan masih berjalan. Batalkan terlebih dahulu.');const s=odCurrent();if(!s.scan||!s.ids.size||!s.reason.trim())return alert('Pilih observasi dan masukkan alasan substantif.');if(!confirm('Jalankan dua estimasi penuh dengan '+P.opt.boot+' bootstrap per skenario? Data asli tidak diubah.'))return;s.result=null;odRender();odRun({task:'compare',ids:[...s.ids],reason:s.reason})}
function odExport(privateJSON){
 const s=odCurrent(),d=s.scan,r=s.result;if(!d)return;
 if(privateJSON){if(!confirm('Arsip berisi data responden asli. Simpan secara privat?'))return;return download(new Blob([JSON.stringify({format:'ATLAS-SEM-outlier-audit',version:ATLAS.version,module:d.version,project:P,selection:[...s.ids].sort((a,b)=>a-b),reason:s.reason,scan:d,comparison:r},null,2)],{type:'application/json'}),'outlier-audit.json')}
 const w=XLSX.utils.book_new(),add=(n,a)=>XLSX.utils.book_append_sheet(w,XLSX.utils.aoa_to_sheet(a),n);
 add('Metode',[['Parameter','Nilai'],['Versi',ATLAS.version],['Cakupan',d.options.scope],['Z',d.options.z],['MAD-Z',d.options.mad],['IQR',d.options.iqr],['D² persentil',d.options.prob],['D² ambang',d.md.cut],['D² N',d.md.n],['D² df',d.md.p],['D² status',d.md.status],['OLS status',d.ols.status],['N impor',d.n],['N analisis utama',d.eligible.length],['Pilihan', [...s.ids].sort((a,b)=>a-b).join(', ')],['Alasan',s.reason],['Catatan','Sinyal eksplorasi; tidak ada penghapusan otomatis. Δ bukan uji perbedaan. Bootstrap tidak berpasangan, skor dapat berubah.'],...d.notes.map(x=>['Keterbatasan',x])]);
 add('Indikator',[['Indikator','N','Hilang/tidak numerik','Min','Q1','Median','Q3','Maks','MAD','SD','Fence bawah','Fence atas','Whisker bawah','Whisker atas'],...d.columns.map(c=>[c.name,c.n,c.missing,c.min,c.q1,c.median,c.q3,c.max,c.mad,c.sd,c.lo,c.hi,c.whiskerLo,c.whiskerHi])]);
 const eligible=new Set(d.eligible);
 add('Observasi',[['No. impor','Masuk analisis','Dipilih','D²','Jumlah sinyal'],...d.rows.map(v=>[v.id,eligible.has(v.id),s.ids.has(v.id),v.md,v.flags.length])]);
 add('Sinyal',[['No. impor','Metode','Label','Nilai','Ambang'],...d.rows.flatMap(v=>v.flags.map(f=>[v.id,f.method,f.label,f.val,f.threshold]))]);
 add('OLS tahap 1',[['No. impor','Persamaan','Leverage','Cook D'],...d.rows.flatMap(v=>v.ols.map(f=>[v.id,f.label,f.h,f.cook]))]);
 if(r){add('Perbandingan N',[['N semua','N tanpa','Bootstrap tiap skenario','Seed','CI %','Gagal semua','Gagal tanpa'],[r.nA,r.nB,r.boot,r.seed,r.ci,r.badA,r.badB]]);add('Efek',odEffectRows(r));add('Ukuran',[['Ukuran','Parameter','Semua data','Tanpa pilihan','Δ'],...r.metrics])}
 XLSX.writeFile(w,'ATLAS-SEM-Outlier-Sensitivity.xlsx');
}

function odReportHTML(){
 const s=odCurrent(),d=s.scan,r=s.result;if(!d)return;
 const methods=['Z','MAD-Z','IQR','D²','Leverage','Cook'];
 const tab=rows=>'<table>'+rows.map((row,i)=>'<tr>'+row.map(x=>{const t=i?'td':'th';return '<'+t+'>'+esc(x==null?'n/a':typeof x==='number'?odFmt(x):x)+'</'+t+'>'}).join('')+'</tr>').join('')+'</table>';
 const selected=[...s.ids].sort((a,b)=>a-b);
 const body='<h1>ATLAS SEM · Pencilan dan sensitivitas</h1><p>'+esc(ATLAS.version)+' · '+esc(P.name)+'</p><p>Prosedur eksplorasi. Pemilihan observasi manual; data asli dan hasil utama tidak berubah. Ambang tidak membuktikan respons tidak sah.</p>'+
 tab([['Parameter','Nilai'],['N impor',d.n],['N analisis',d.eligible.length],['Cakupan',d.options.scope],['|Z|',d.options.z],['|MAD-Z|',d.options.mad],['IQR',d.options.iqr],['Persentil D²',d.options.prob],['D² N / df',d.md.n+' / '+d.md.p],['D² ambang',d.md.cut],['D² status',d.md.status],['OLS tahap 1',d.ols.status],['Jumlah dipilih',selected.length],['Alasan',s.reason]])+
 '<h2>Ringkasan sinyal</h2>'+tab([['Metode','Observasi unik'],...methods.map(m=>[m,d.rows.filter(v=>v.flags.some(f=>f.method===m)).length])])+ '<p>'+esc(d.notes.join(' | '))+'</p>'+
 (r?'<h2>Analisis sensitivitas</h2><p>N '+r.nA+' → '+r.nB+'; bootstrap '+r.boot+' per skenario; seed '+r.seed+'; CI '+r.ci+'%; gagal '+r.badA+' / '+r.badB+'. Δ = tanpa pilihan − semua data. CI persentil, p normal dua sisi. Bootstrap tidak berpasangan dan Δ bukan uji formal. Skor/ukuran standar dapat bergeser. Tidak ada keputusan hipotesis otomatis.</p>'+tab(odEffectRows(r))+tab([['Ukuran','Parameter','Semua data','Tanpa pilihan','Δ'],...r.metrics]):'<p>Perbandingan belum dijalankan.</p>')+
 '<p>Nomor individu, data dan sinyal per observasi berada pada Excel diagnostik atau arsip replikasi privat. Periksa alasan dan nama proyek sebelum membagikan dokumen.</p>';
 download(new Blob(['<!doctype html><html lang="id"><meta charset="utf-8"><title>ATLAS SEM · Outlier &amp; sensitivity</title><style>body{font:14px Arial;margin:30px;color:#193751}table{border-collapse:collapse;width:100%;margin:12px 0}td,th{border:1px solid #b7c7d8;text-align:left;padding:7px;overflow-wrap:anywhere}th{background:#e7eff8}h2{margin-top:24px}@media print{body{margin:10mm}tr{break-inside:avoid}}</style>'+body+'</html>'],{type:'text/html'}),'outlier-report.html');
}
