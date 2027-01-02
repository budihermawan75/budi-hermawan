function cmbOpen(){
 const q=R?.runs?.find(r=>r.task==='cmb')?.analysis,used=new Set(P.nodes.flatMap(v=>v.items)),free=P.cols.map((v,j)=>[v,j]).filter(v=>!used.has(v[1])&&v[1]!==P.mod?.col)
 if(!R)return modal('Common method bias · CMB','<p>Jalankan analisis utama dahulu. Full VIF dan Harman tersedia pada hasil. Modul marker hanya menggunakan kolom terukur di luar model.</p>'+btn('Pengaturan analisis','closeBox();route(4)','primary')+btn('Unduh contoh sintetis','cmbDemoDownload()'))
 modal('Common method bias · evaluasi dan sensitivitas', '<div class="stack"><p>Full collinearity VIF dan Harman PCA bukan diagnosis CMB. Sinyal di atas/bawah acuan tidak membuktikan adanya atau ketiadaan CMB; CLC/ILC hanya sensitivitas jika marker terukur sesuai teori. Dalam simulasi tanpa CMV, Harman PCA &gt; 50% pada 39/40 dataset. Koreksi marker Beta memakai konstruk reflektif multi-item dan kasus lengkap yang identik; moderasi hanya tahap pertama tanpa interaksi. CLC merupakan varian skor tetap, bukan CLC augmented asli.</p><div class="row wrap">'+btn('Full VIF','closeBox();route(5,-1)')+btn('Harman · PCA','closeBox();route(5,-2)')+btn('Unduh contoh CMB (JSON)','cmbDemoDownload()')+'</div><h3>1. Pencegahan dalam desain penelitian</h3><p>Pilih berdasarkan kondisi nyata; tidak ada skor lulus/gagal.</p>'+cmbChecklistQuestions.map((x,i)=>sel(x,'cmbcheck'+i,['Ya','Tidak','Tidak diterapkan','Belum diketahui'].map(v=>[v,v]),q?.checks[i]||'Belum diketahui')).join('')+'<h3>2. Variabel penanda terukur (opsional)</h3><p>Pilih 2–12 indikator marker yang direncanakan dan diukur bersama item penelitian, tetapi tidak secara teoritis mengukur konstruk utama. Jangan memilih variabel demografis atau indikator penelitian secara otomatis.</p>'+ (free.length?'<div class="grid" style="max-height:190px;overflow:auto">'+free.map(([v,j])=>'<label style="display:flex;gap:8px;align-items:center"><input class=cmb-marker type=checkbox value="'+j+'" '+(q?.markers?.includes(j)?'checked':'')+'>'+esc(v)+'</label>').join('')+'</div>':'<p>Tidak ada kolom bebas. Simpan checklist saja atau impor data dengan indikator marker terukur. Contoh sintetis tersedia.</p>')+'<label><textarea id=cmbwhy maxlength=500 rows=3 placeholder="Alasan teoretis marker, metode pengukuran, sumber bias yang ingin dicakup">'+esc(q?.rationale||'')+'</textarea></label><label><input type=checkbox id=cmbconfirm '+(q?.confirm?'checked':'')+'> Saya mengonfirmasi marker benar-benar diukur, memiliki dasar teori, dan bukan bagian model substantif.</label><div class=grid><label>Bootstrap CMB (100–10.000)<input type=number id=cmbboot min=100 max=10000 value="'+(q?.boot||Math.min(1000,P.opt.boot))+'"></label><label>Seed CMB<input type=number id=cmbseed min=0 max=4294967295 value="'+(q?.seed??P.opt.seed)+'"></label></div><small>100–1.000 untuk pemeriksaan awal; 10.000 untuk konfirmasi. Estimasi ILC menambahkan noise terkontrol oleh seed; ganti seed untuk analisis sensitivitas. Hasil utama tidak ditimpa.</small><div class="row wrap">'+btn('Hitung CMB / simpan checklist','cmbLaunch()','primary')+btn('Keterbatasan','closeBox();go(15)')+'</div></div>')
}
function cmbLaunch(){
 const a={markers:[...document.querySelectorAll('.cmb-marker:checked')].map(x=>+x.value),checks:cmbChecklistQuestions.map((_,i)=>$('#cmbcheck'+i).value),confirm:$('#cmbconfirm').checked,rationale:$('#cmbwhy').value.trim(),boot:$('#cmbboot').valueAsNumber,seed:$('#cmbseed').valueAsNumber}
 try{cmbInput(P,a)}catch(e){return alert(e.message)}
 modal('Menghitung sensitivitas CMB','<progress value=0 max="'+(a.markers.length?a.boot:1)+'"></progress><p id=progress>Estimasi pada kasus lengkap…</p>'+btn('Batalkan','closeBox()'))
 event99('cmb','Mulai',a);const w=new Worker('engine.js?v=996')
 dlg.onclose=()=>{w.terminate();event99('cmb','Dibatalkan',a)}
 w.onmessage=({data:d})=>{
  if(d.progress!=null){$('progress').value=d.progress;$('#progress').textContent='Bootstrap berpasangan '+d.progress+' / '+a.boot;return}
  w.terminate();dlg.onclose=null
  if(d.error){event99('cmb','Gagal',d.error);return modal('CMB tidak dihitung','<p>'+esc(d.error)+'</p>'+btn('Kembali ke CMB','cmbOpen()','primary'))}
  event99('cmb','Selesai',{analysis:a,tables:d.out.map(v=>v[0])})
  R.runs=[...(R.runs||[]).filter(v=>v.task!=='cmb'),{task:'cmb',analysis:a}]
  R.extra=[...(R.extra||[]).filter(v=>!v[0].startsWith('CMB · ')),...d.out]
  delete R.comparison;delete P.archive;P.log.push('CMB · '+JSON.stringify(a))
  closeBox();go(5);tab=report.findIndex(v=>v[0]===(a.markers.length?'CMB · Sensitivitas jalur':'CMB · Desain'));showTab();$('.bottom').scrollIntoView()
 }
 w.onerror=e=>{w.terminate();dlg.onclose=null;event99('cmb','Gagal',e.message);modal('Analisis gagal',esc(e.message))}
 w.postMessage({...P,task:'cmb',analysis:a})
}
function cmbDemoDownload(){
 const rand=rng(87321),g=()=>cmbNormal(rand),rows=range(240).map(()=>{let x=g(),m=.5*x+Math.sqrt(.75)*g(),y=.25*x+.5*m+.7*g(),u=g();return [...[x,m,y].flatMap(v=>range(3).map(()=>v+.5*u+.55*g())),...range(3).map(()=>.8*u+.6*g())]})
 const cols=['X1','X2','X3','M1','M2','M3','Y1','Y2','Y3','Marker1','Marker2','Marker3']
 const p={...defaults(),name:'CMB · contoh sintetis',source:'Data sintetis',cols,rows,nodes:['X','M','Y'].map((code,i)=>({code,name:code,mode:'A',items:[i*3,i*3+1,i*3+2],x:[160,480,800][i],y:230})),edges:[[0,1],[0,2],[1,2]],opt:{...defaults().opt,boot:1000},rules:baseRules(),log:['Data sintetis: bias bersama disimulasikan; bukan data penelitian.']}
 download(new Blob([JSON.stringify(p)],{type:'application/json'}),'CMB-contoh.json')
}
