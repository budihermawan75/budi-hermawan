/* ATLAS Biblio: exploratory research-gap view. No network or data mutations. */
(() => {
  'use strict';
  const defaults={field:'ak',min:5,max:80,alpha:.05,method:'BH'};
  let settings={...defaults},result=null,scope=null,offset=0,source=null;
  const size=30;
  const fieldName={ak:'Kata kunci penulis',ik:'Kata kunci indeks',all:'Gabungan penulis dan indeks'};
  const number=v=>Number(v).toLocaleString('id-ID',{maximumFractionDigits:3});
  const prob=v=>v===0?'di bawah batas numerik':v<.001?v.toExponential(2).replace('.',','):v.toLocaleString('id-ID',{maximumFractionDigits:6});
  const title='Calon Celah Riset';
  const latexEsc=s=>String(s).replace(/[\\{}$&#_%~^]/g,c=>({'\\':'\\textbackslash{}','{':'\\{','}':'\\}','$':'\\$','&':'\\&','#':'\\#','_':'\\_','%':'\\%','~':'\\textasciitilde{}','^':'\\textasciicircum{}'}[c]));
  const opt=(v,label,sel)=>'<option value="'+esc(v)+'"'+(String(v)===String(sel)?' selected':'')+'>'+esc(label)+'</option>';
  function render(){
    const v=$('#view');
    v.innerHTML='<article class="wide"><p>Temukan pasangan kata kunci yang sama-sama sering diteliti, tetapi muncul bersama lebih jarang daripada yang diharapkan jika keduanya bebas secara statistik. Temuan merupakan kandidat eksplorasi, bukan bukti otomatis kebaruan. <b>Modul eksperimental v1.0.</b></p><div class="gap-controls"><label>Sumber istilah<select id="gapField">'+Object.entries(fieldName).map(([k,l])=>opt(k,l,settings.field)).join('')+'</select></label><label>Kemunculan minimum<input id="gapMin" type="number" min="1" max="30000" step="1" value="'+settings.min+'"></label><label>Istilah maksimum<input id="gapMax" type="number" min="2" max="120" step="1" value="'+settings.max+'"></label><label>Ambang q<select id="gapAlpha">'+[.01,.05,.1].map(a=>opt(a,number(a),settings.alpha)).join('')+'</select></label><label>Koreksi pengujian<select id="gapMethod">'+opt('BH','Benjamini–Hochberg (BH)',settings.method)+opt('BY','Benjamini–Yekutieli (BY)',settings.method)+'</select></label><button id="gapRun" class="primary">Jalankan analisis</button></div><p id="gapStatus" role="status" aria-live="polite"></p><div id="gapData"></div></article><article class="wide gap-method"><details><summary>Metode, asumsi &amp; keterbatasan</summary><p><b>Unit analisis:</b> dokumen aktif setelah deduplikasi, filter tahun dan tesaurus. Satu istilah dihitung maksimal sekali per dokumen; kapitalisasi dan spasi diseragamkan. Dokumen tanpa istilah pada medan terpilih dikeluarkan dari N; jumlah yang dikeluarkan dilaporkan.</p><p><b>Hipotesis:</b> H₀ menyatakan dua istilah bebas dengan frekuensi marginal tetap. Ekspektasi E = nA × nB / N. Nilai p adalah peluang satu sisi P(X ≤ O) dari distribusi hipergeometrik (uji Fisher eksak satu sisi untuk asosiasi negatif). Semua pasangan istilah terpilih, termasuk O = 0 dan pasangan di atas ekspektasi, masuk keluarga uji. Urutan istilah adalah frekuensi menurun lalu urutan leksikografis deterministik.</p><p><b>Seleksi:</b> q adalah p terkoreksi BH (Benjamini–Hochberg, 1995) atau BY (Benjamini–Yekutieli, 2001). Kandidat harus memiliki O &lt; E dan q &lt; ambang. BH dipakai untuk eksplorasi; ketergantungan antar pasangan dapat melanggar asumsi BH. BY lebih konservatif untuk dependensi umum. Rasio O/E lebih kecil menunjukkan defisit relatif lebih besar; bukan ukuran kepentingan substantif. Seleksi menggunakan nilai q tidak dibulatkan; nilai 0 pada ekspor menandakan probabilitas berada di bawah presisi floating-point, bukan nol eksak.</p><p><b>Istilah penghubung:</b> maksimal tiga istilah lain dari himpunan istilah terpilih yang masing-masing berko-kemunculan positif dengan A dan B. Peringkat menggunakan minimum dari dua nilai cosine co-occurrence: min(cAC/√(nA nC), cBC/√(nB nC)). Ini konteks jaringan, bukan mediator atau bukti hubungan kausal.</p><p><b>Interpretasi:</b> kata kunci dapat dipengaruhi disiplin, bahasa, periode, strategi pencarian, metadata yang hilang, jumlah kata kunci per dokumen dan thesaurus. Uji mengasumsikan pertukaran dokumen bersyarat pada margin; perbedaan panjang daftar kata kunci, dokumen saling berkaitan, dan heterogenitas tema dapat melanggar model nol. Verifikasi kandidat dengan kajian literatur, pencarian lanjutan, analisis sensitivitas dan teori. Modul eksperimental v1.0; tidak menjamin orisinalitas atau novelty.</p></details></article>';
    $('#gapRun').onclick=run;
    for(const id of ['gapField','gapMin','gapMax','gapAlpha','gapMethod'])$('#'+id).onchange=()=>{$('#gapStatus').textContent='Parameter berubah. Jalankan analisis untuk memperbarui hasil.';$('#gapData').replaceChildren();result=null;};
    run();
  }
  function run(){
    const status=$('#gapStatus'),output=$('#gapData');
    if(!status||!output)return;
    result=null;offset=0;output.replaceChildren();
    const next={field:$('#gapField').value,min:Number($('#gapMin').value),max:Number($('#gapMax').value),alpha:Number($('#gapAlpha').value),method:$('#gapMethod').value};
    try {
      if(!$('#gapMin').reportValidity()||!$('#gapMax').reportValidity())throw Error('Masukkan angka bulat pada rentang yang tersedia.');
      const started=performance.now();
      result=AtlasGapCore.analyze(data||[],next);settings=next;
      source=all;scope={project:filename||'Data contoh (simulasi)',from:start,to:end,thesaurus:ruleText||'',filters:JSON.stringify(filters||{}),elapsed:performance.now()-started};
      status.className='';
      status.textContent=fmt(result.pairs.length)+' pasangan diuji; '+fmt(result.candidates.length)+' kandidat di bawah harapan (q < '+number(result.alpha)+').';
      if(!result.N)status.textContent='Tidak ada dokumen dengan kata kunci pada medan terpilih. Pilih medan lain atau periksa metadata.';
      if(result.N&&result.terms.length<2)status.textContent='Kurang dari dua istilah memenuhi ambang. Turunkan kemunculan minimum.';
      output.innerHTML='<div class="gap-summary">'+[['Dokumen aktif',result.total],['Dokumen beristilah (N)',result.N],['Istilah diuji',result.terms.length],['Pasangan diuji',result.pairs.length],['Calon celah',result.candidates.length]].map(([l,n])=>'<div><span>'+l+'</span><strong>'+fmt(n)+'</strong></div>').join('')+'</div><p>Dokumen tanpa istilah: '+fmt(result.excluded)+' · Istilah yang memenuhi frekuensi: '+fmt(result.eligible)+' · '+(result.eligible>result.max?'Dibatasi ke '+fmt(result.max)+' istilah teratas.':'Semua istilah yang memenuhi ambang disertakan.')+(filename?'':' · Data simulasi, bukan hasil penelitian nyata.')+'</p><div class="gap-tools"><h2>Pasangan istilah</h2><div class="toolbar"><label>Tampilkan <select id="gapShow"><option value="candidates">Kandidat saja</option><option value="all">Seluruh pasangan diuji</option></select></label><button id="gapCsv">CSV</button><button id="gapLatex">LaTeX</button><button id="gapCopy">Salin</button></div></div><div id="gapTable"></div><div id="gapPager" class="gap-pager"></div><p id="gapExportStatus" role="status" aria-live="polite"></p>';
      $('#gapShow').onchange=()=>{offset=0;tableView();};
      $('#gapCsv').onclick=()=>exportRows('csv');
      $('#gapLatex').onclick=()=>exportRows('tex');
      $('#gapCopy').onclick=()=>exportRows('copy');
      tableView();
    }catch(e){status.className='gap-error';status.textContent=e.message||'Analisis tidak dapat diselesaikan.';}
  }
  function selected(){return $('#gapShow')?.value==='all'?result.pairs:result.candidates;}
  function tableView(){
    const rows=selected(),a=rows.slice(offset,offset+size),empty=result.pairs.length?'Tidak ada pasangan yang memenuhi kriteria kandidat. Tampilkan seluruh pasangan atau tinjau ambang.':'Tidak ada pasangan yang dapat diuji.';
    const heads=['Istilah A (nA)','Istilah B (nB)','Istilah penghubung','Diharapkan (E)','Teramati (O)','O/E','p','q','Status'];
    $('#gapTable').innerHTML=a.length?'<div class="gap-table" tabindex="0" aria-label="Tabel pasangan istilah"><table><thead><tr>'+heads.map((h,i)=>'<th scope="col"'+(i>=3&&i<8?' class="gap-num"':'')+'>'+h+'</th>').join('')+'</tr></thead><tbody>'+a.map(r=>'<tr><td class="gap-term">'+esc(r.a)+' ('+fmt(r.nA)+')</td><td class="gap-term">'+esc(r.b)+' ('+fmt(r.nB)+')</td><td class="gap-bridges">'+(r.bridges.length?r.bridges.map(x=>esc(x.label)).join(', '):'—')+'</td><td class="gap-num">'+number(r.expected)+'</td><td class="gap-num">'+fmt(r.observed)+'</td><td class="gap-num">'+number(r.ratio)+'</td><td class="gap-num">'+esc(prob(r.p))+'</td><td class="gap-num">'+esc(prob(r.q))+'</td><td>'+(r.candidate?'<span class="gap-tag">Kandidat</span>':'—')+'</td></tr>').join('')+'</tbody></table></div>':'<p class="note">'+empty+'</p>';
    $('#gapPager').innerHTML='<button id="gapPrev" '+(!offset?'disabled':'')+'>Sebelumnya</button><span>'+fmt(rows.length?offset+1:0)+'–'+fmt(Math.min(offset+size,rows.length))+' / '+fmt(rows.length)+'</span><button id="gapNext" '+(offset+size>=rows.length?'disabled':'')+'>Berikutnya</button>';
    $('#gapPrev').onclick=()=>{offset=Math.max(0,offset-size);tableView();};
    $('#gapNext').onclick=()=>{offset+=size;tableView();};
    for(const id of ['gapCsv','gapLatex','gapCopy'])$('#'+id).disabled=!rows.length;
  }
  const headers=['Istilah A','nA','Istilah B','nB','Istilah penghubung','E','O','O/E','p','q','Kandidat','N','Dokumen aktif','Dokumen tanpa istilah','Sumber istilah','Min kemunculan','Maks istilah','Istilah diuji','Jumlah pasangan','Koreksi','Ambang q','Tahun awal','Tahun akhir','Proyek','Filter proyek','Tesaurus','Modul'];
  function exportData(){
    return selected().map(r=>[r.a,r.nA,r.b,r.nB,r.bridges.map(x=>x.label).join('; '),r.expected,r.observed,r.ratio,r.p,r.q,r.candidate?'Ya':'Tidak',result.N,result.total,result.excluded,result.field,result.min,result.max,result.terms.length,result.pairs.length,result.method,result.alpha,scope.from,scope.to,scope.project,scope.filters,scope.thesaurus,'1.0']);
  }
  async function exportRows(type){
    const status=$('#gapExportStatus');
    try{
      const rows=exportData(),allRows=[headers,...rows];
      if(type==='csv')save('ATLAS-Biblio-Calon-Celah-Riset.csv','\uFEFF'+allRows.map(r=>r.map(csvCell).join(',')).join('\r\n'),'text/csv;charset=utf-8');
      else if(type==='copy')await navigator.clipboard.writeText(allRows.map(r=>r.map(v=>csvSafe(v).replace(/[\t\r\n]/g,' ')).join('\t')).join('\n'));
      else {
        const h=['Istilah A (n)','Istilah B (n)','Penghubung','E','O','O/E','p','q'];
        const body=selected().map(r=>[r.a+' ('+r.nA+')',r.b+' ('+r.nB+')',r.bridges.map(x=>x.label).join(', ')||'--',r.expected.toPrecision(5),r.observed,r.ratio.toPrecision(5),r.p.toExponential(5),r.q.toExponential(5)]);
        const meta='N='+result.N+', pasangan='+result.pairs.length+', medan='+result.field+', minimum='+result.min+', maksimum='+result.max+', koreksi='+result.method+', alpha='+result.alpha+', periode='+scope.from+'--'+scope.to;
        const tex=['% ATLAS Biblio - calon celah riset; gunakan XeLaTeX/LuaLaTeX untuk Unicode','% Tambahkan paket longtable pada dokumen','% '+meta,'\\begin{longtable}{p{.15\\linewidth}p{.15\\linewidth}p{.20\\linewidth}rrrrr}',h.map(latexEsc).join(' & ')+' \\\\', '\\hline',...body.map(r=>r.map(latexEsc).join(' & ')+' \\\\'),'\\end{longtable}','\\par '+latexEsc(meta)+'.'].join('\n');
        save('ATLAS-Biblio-Calon-Celah-Riset.tex',tex,'text/plain;charset=utf-8');
      }
      status.textContent=type==='copy'?'Tabel disalin.':'Ekspor disiapkan ('+fmt(rows.length)+' baris).';
    }catch(e){status.textContent='Ekspor atau salin tidak berhasil. Gunakan tombol CSV jika clipboard dibatasi.';}
  }
  window.researchGapView=render;
  window.biblioGapSnapshot=()=>result&&source===all&&scope.from===start&&scope.to===end&&scope.thesaurus===(ruleText||'')&&scope.filters===JSON.stringify(filters||{})?result:null;
})();
