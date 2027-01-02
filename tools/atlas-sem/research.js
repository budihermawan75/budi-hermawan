const rule=()=>({...baseRules(),...P.rules})
const sel=(label,id,options,current)=>'<label>'+label+'<select id="'+id+'">'+options.map(([v,t])=>'<option value="'+esc(v)+'" '+(v==current?'selected':'')+'>'+esc(t)+'</option>').join('')+'</select></label>'
function treatment(){
 let a=rule(),d=normalize(P),{miss,text,outside}=d.audit
 return '<section class="card pad stack"><div class="spread wrap"><h2>Penanganan data</h2><span class=tag>'+sum(miss)+' sel hilang · '+sum(outside)+' di luar skala</span></div><div class=grid><label>Kode hilang, pisahkan dengan ;<input id=miss value="'+esc(a.missing)+'"></label>'+sel('Metode','method',[['drop','Keluarkan baris tidak lengkap'],['mean','Ganti dengan rerata indikator']],a.method)+'<label>Batas bawah indikator<input id=low type=number placeholder="Opsional" value="'+esc(a.min)+'"></label><label>Batas atas indikator<input id=high type=number placeholder="Opsional" value="'+esc(a.max)+'"></label></div><small>Kode berlaku untuk seluruh kolom. Kosong selalu dianggap hilang. Batas berlaku pada indikator terpilih dan menghentikan analisis jika dilanggar. Rerata dihitung sekali sebelum bootstrap setelah baris tanpa moderator kategori dikeluarkan. Imputasi rerata tunggal tidak memasukkan ketidakpastian imputasi ke CI; bandingkan dengan kasus lengkap bila layak dan dokumentasikan pola missingness. Tidak ada imputasi kategori. Periksa kode sebelum melanjutkan.</small><div class="row wrap">'+btn('Terapkan aturan','applyRules()','primary')+btn('Lihat data impor','go(1)')+'</div>'+table([['Kolom','Hilang','Teks','Di luar skala','Rerata tersedia'],...P.cols.map((c,j)=>[c,miss[j],text[j],outside[j],mean(d.rows.map(r=>r[j]).filter(Number.isFinite))])])+'</section>'
}
function applyRules(){
 let a={...rule(),missing:$('#miss').value,method:$('#method').value,min:$('#low').value,max:$('#high').value}
 if(a.min!==''&&a.max!==''&&+a.min>=+a.max)return alert('Batas bawah harus kurang dari batas atas.')
 P.rules=a;P.checked=true;P.log.push('Aturan data '+JSON.stringify(a));R=null;render()
}
function extras(){
 const a=rule()
 return '<div class="row wrap">'+btn('Awal · 1.000',"$('#boot').value=1000")+btn('Final · 10.000',"$('#boot').value=10000")+btn('Aturan data','go(2)')+'</div><div class=grid>'+sel('Produk interaksi kontinu','scale',[['z','Standardisasi ulang'],['raw','Tanpa standardisasi ulang']],a.scale)+sel('Uji koefisien jalur','tail',[['both','Dua sisi'],['pos','Satu sisi · positif'],['neg','Satu sisi · negatif']],a.tail)+sel('Ambang HTMT','limit',[[.85,'0,85'],[.9,'0,90']],a.limit)+'</div><small>Uji satu sisi tersedia di tabel Uji arah sebagai tambahan hasil dua sisi. Tetapkan arah hipotesis sebelum melihat data. CI utama selalu dua sisi. HTMT memakai batas atas satu sisi.</small>'
}
function extraReports(){
 let a=rule(),N=P.nodes,K=N.map(n=>n.code),name=i=>P.cols[R.J[i]],out=[],flags=[],ci=P.opt.ci,metrics=[],items=[],ht=[],direct=[],red=[],modes=[],controls=[],methods=report[7][1]
 const add=(t,r,c)=>out.push([t,r,c])
 methods.push(['Versi',ATLAS.version],['Aturan',JSON.stringify(a)],['Sel diimputasi',R.audit.imputed],['Iterasi maksimum bootstrap',R.maxT],['Kegagalan',JSON.stringify(R.fail)],['Satuan','Standardisasi sampel per kolom'],['Jumlah catatan',P.log.length])
 if(R.interaction&&R.interaction.counts.some(n=>n<10))flags.push(['Moderasi','Ada kategori dengan kurang dari 10 kasus. Tinjau kestabilan dan jumlah replikasi gagal.'])
 if(R.bad)flags.push(['Bootstrap',R.bad+' replikasi gagal dan dikeluarkan. '+JSON.stringify(R.fail)])
 if(P.opt.boot<10000)flags.push(['Replikasi','Untuk laporan akhir pertimbangkan minimal 10.000 replikasi.'])
 for(let {label:[kind,i,j],stat:s} of R.tests){
 let [v,se,t,p,l,h,upper,count]=s
 if(count<P.opt.boot-R.bad)flags.push([K[i],kind+' hanya terdefinisi pada '+count+' replikasi.'])
 if(kind=='HTMT'){ht.push([K[i],K[j],v,upper,a.limit,count,!Number.isFinite(upper)?'Tidak tersedia':upper<a.limit?'Memenuhi':'Tinjau']);if(!(upper!=null&&upper<a.limit))flags.push([K[i]+' × '+K[j],'Periksa validitas diskriminan.'])}
 else if(j!=null){
 items.push([K[i],name(j),kind,v,se,t,p,l,h,count])
 if(kind=='Loading'&&N[i].mode!='B'&&v<.708)flags.push([name(j),'Loading < 0,708. Tinjau isi dan pengodean balik.'])
 }else{
 metrics.push([K[i],kind,v,se,l,h,count])
 if(!Number.isFinite(v)||v<(kind=='AVE'?.5:.7)||v>1||kind!='AVE'&&v>.95)flags.push([K[i],kind+' di luar pedoman umum. Tinjau konteks dan redundansi.'])
 }
 }
 for(let [i,j,v] of R.iv)if(v>=3)flags.push([name(j),'VIF formatif ≥ 3. Periksa kolinearitas.'])
 R.struct.forEach((r,i)=>{if(r[1]>=3)flags.push([codes(P.edges[i]),'VIF struktural ≥ 3. Tinjau prediktor.'])})
 for(let [i,n] of N.entries()){
 modes.push([n.code,n.name,n.items.length===1?'Tunggal':n.mode=='B'?'Formatif B':'Reflektif A',n.items.map(j=>P.cols[j]).join(', '),n.control?'Kontrol':'Utama'])
 if(n.control)P.edges.filter(e=>e[0]==i).forEach(e=>controls.push([codes(e),R.struct[P.edges.indexOf(e)][0]]))
 }
 if(R.interaction){methods.push(['SD pembagi produk',R.interaction.scales.join(', ')],['Pusat produk',R.interaction.centers.join(', ')])}
 if(R.interaction?.additional?.length){
 let z=R.interaction
 add('Slope tambahan',[['Moderator','Posisi','b','SE','|t|','p (normal)','CI bawah','CI atas'],...P.mod.extra.flatMap((j,k)=>['−1 SD','Rata-rata','+1 SD'].map((v,i)=>[K[j],v,...z.stats[z.k+1+P.mod.extra.length+3+3*k+i]]))],'Kemiringan X → Y saat moderator lain ditahan pada rata-rata.')
 }
 let title=R.interaction?'Tahap 1 · ':''
 if(a.tail!='both'){
 R.effects.forEach(([t,p],i)=>{let s=R.direction[i];direct.push([t,codes(p),s[0],s[a.tail=='pos'?8:9]])})
 add('Uji arah',[['Jenis','Jalur','β','p satu sisi'],...direct],title+'Arah '+(a.tail=='pos'?'positif':'negatif')+' berdasarkan pendekatan normal. CI tabel lain tetap dua sisi.')
 }
 let sig=s=>s&&s[4]!=null&&(s[4]>0||s[5]<0)
 let med=[]
 R.effects.forEach(([t,p],i)=>{
 if(t!='Tidak langsung')return
 let j=R.effects.findIndex(([k,r])=>k=='Langsung'&&r[0]==p[0]&&r[1]==p.at(-1)),b=R.stats[i],c=R.stats[j]
 med.push([codes(p),b[0],c?.[0],j<0?'Jalur langsung belum dimodelkan':b[4]==null||c[4]==null?'CI tidak tersedia':sig(b)?sig(c)?b[0]*c[0]>0?'Komplementer':'Kompetitif':'Hanya tidak langsung':sig(c)?'Hanya langsung':'Tidak ada bukti efek'])
 })
 if(med.length)add('Mediasi',[['Jalur spesifik','Tidak langsung','Langsung','Pola CI'],...med],title+'Klasifikasi memakai CI persentil dua sisi tiap jalur. Interpretasikan sesuai desain penelitian.')
 add('CI indikator',[['Kode','Item','Parameter','Estimasi','SE','|t|','p','CI bawah','CI atas','B valid'],...items],'Bobot dan loading dengan CI '+ci+'%. Uji p normal dua sisi. Bobot formatif perlu dibaca bersama loading dan VIF.')
 if(metrics.length)add('CI reliabilitas',[['Kode','Ukuran','Estimasi','SE','CI bawah','CI atas','B valid'],...metrics],'CI persentil '+ci+'% untuk blok reflektif multi-item. Nilai di luar batas tidak dipotong.')
 if(ht.length)add('Inferensi HTMT',[['Konstruk','Pembanding','HTMT','Batas atas '+ci+'%','Ambang','B valid','Evaluasi'],...ht],'Batas atas bootstrap satu sisi. HTMT menggunakan korelasi absolut. Pilih ambang sesuai konteks.')
 if(R.iv.length)add('VIF formatif',[['Kode','Indikator','VIF'],...R.iv.map(([i,j,v])=>[K[i],name(j),v])],'VIF dihitung di dalam setiap blok Mode B.')
 if(controls.length)add('Kontrol',[['Jalur kontrol','β'],...controls],'Kontrol masuk sebagai prediktor pada jalur yang dipilih. Lihat tabel Jalur untuk inferensi.')
 cmbReports(N,R,add,flags)
 add('Pemeriksaan',[['Objek','Catatan'],...(flags.length?flags:[['Model','Tidak ada peringatan otomatis. Verifikasi teori tetap diperlukan.']])],'Peringatan membantu pemeriksaan. Atlas tidak menghapus indikator otomatis.')
 add('Spesifikasi',[['Kode','Nama','Tipe','Indikator','Peran'],...modes],'Jalur, spesifikasi, dan pengaturan perlu dipertahankan saat replikasi.')
 if(P.history99?.length)add('Log perhitungan',[['Waktu UTC','Versi','Prosedur','Status','Rincian'],...P.history99],'Waktu, pengaturan dan status untuk setiap proses sejak versi 0.99. Simpan paket replikasi untuk mengulang.')
 if(R.comparison)add('Replikasi',[['Komponen','Angka','Δ maks.','Evaluasi'],...R.comparison],'Toleransi absolut 10⁻⁹. Hasil dibandingkan dengan angka di dalam arsip. Pemeriksaan ini tidak membuktikan validitas metode atau keaslian arsip.')
 add('Perlakuan data',[['Indikator','Hilang','Rerata tersedia','Metode'],...R.J.map(j=>[P.cols[j],R.audit.miss[j],R.audit.means[j],a.method])],R.n+' dari '+P.rows.length+' baris dianalisis. '+R.audit.imputed+' sel diganti dengan rerata.')
 return out
}
function stageNote(){
 let b=normalize(P),j=P.nodes.flatMap(v=>v.items),q=sum(j.map(i=>b.audit.miss[i])),errs=sum(j.map(i=>b.audit.text[i]+b.audit.outside[i]))
 return !q&&!errs?'':'<div class="spread wrap modStrip"><b>'+q+' sel hilang · '+errs+' sel perlu diperiksa</b>'+btn('Periksa aturan data','go(2)')+'</div>'
}
function clearExtra(){
 if(P.mod?.extra?.some(j=>!P.edges.some(e=>e[0]===j&&e[1]===P.mod.y)))P.mod.extra=[]
}
function researchBar(){
 return '<div class="spread wrap"><h2>Hasil analisis</h2><div class="row wrap">'+btn('Analisis lanjutan','labs()','','gear')+btn('CMB · Marker','cmbOpen()')+btn('Bandingkan jalur','compare991()')+btn('Ekspor','exportsBox()','primary','save')+'</div></div>'
}
function labs(){
 if(!R)return modal('Analisis lanjutan','<p>Hitung model utama terlebih dahulu.</p>'+btn('Buka analisis','closeBox();route(4)','primary'))
 modal('Analisis lanjutan',`<div class=stack><small>Eksperimental · Perhitungan tambahan menggunakan model tahap pertama, tanpa interaksi. Tiap keluaran diberi status dan batas interpretasi. Jangan menganggapnya setara perangkat statistik lain. Tabel hasil ikut diekspor ke Excel.</small>${sel('Prosedur','procedure',[['cv','PLSpredict dan CVPAT'],['robust','Ketahanan jalur · satu kasus bergantian'],['hoc','Konstruk tingkat tinggi · dua tahap'],['plsc','Bootstrap PLSc · jalur'],['groups','MICOM dan MGA permutasi'],['redundancy','Redundansi formatif'],['ipma','IPMA'],['fit','SRMR jenuh, terestimasi dan PLSc'],['mix','Heterogenitas · campuran regresi'],['endo','Endogenitas · kopula Gaussian'],['scores','Skor konstruk dan tahap lanjutan']])}<div class=stack id=labFields></div>${btn('Hitung','labRun()','primary')}</div>`)
 $('#procedure').onchange=labFields;labFields()
}
function labFields(){
 let op=$('#procedure').value,active=P.nodes.map((v,i)=>[i,v.code]),data=normalize(P),free=P.cols.flatMap((s,j)=>R.J.includes(j)?[]:[[j,s]])
 let html=''
 if(['ipma','cv','redundancy','endo','mix'].includes(op))html=sel('Target','tg',active.filter(([i])=>op==='redundancy'?P.nodes[i].mode=='B':P.edges.some(e=>e[1]==i)))
 if(op==='endo')html+='<div id=pred></div><small>Untuk prediktor kontinu dan nonnormal. Pemeriksaan awal memakai Jarque–Bera.</small>'
 if(op==='cv')html+=sel('Lipatan','fold',[[5,5],[10,10]],10)+sel('Pengulangan','reps',[[1,1],[5,5],[10,10]],10)
 if(op==='groups')html=sel('Kolom kelompok terpisah','gcol',free.filter(([j])=>{let l=categories(data,j).length;return l>=2&&l<=40}))+'<div id=pair class=grid></div>'+sel('Permutasi','perm',[[100,'100 · uji coba'],[1000,1000],[5000,5000],[10000,10000]],1000)+'<label><input type=checkbox id=configured> Saya telah memeriksa kesetaraan konsep, indikator, pengodean dan prosedur antar kelompok.</label><small>Gunakan dua sampel independen. Pastikan ukuran setiap kelompok memadai. Kelompok lain tidak disertakan.</small>'
 if(op==='redundancy')html+=sel('Item global eksternal','gcol',free.filter(([j])=>!data.audit.text[j]))+'<small>Pilih konstruk Mode B dan item global terpisah yang mengukur konsep sama. Diperlukan item global lengkap.</small>'
 if(op==='scores')html='<p>Gunakan skor konstruk tingkat pertama untuk menyusun konstruk tingkat tinggi pada proyek terpisah. Ketidakpastian tahap pertama tidak diteruskan melalui ekspor.</p>'
 if(op==='ipma')html+='<small>Gunakan rentang skala teoretis yang sama dan semua item searah. Tetapkan batas skala di Pemeriksaan.</small>'
 if(op==='robust')html='<small>Setiap baris dikeluarkan bergantian dan model diestimasi ulang. Memerlukan kasus lengkap. Waktu proses meningkat seiring jumlah baris.</small>'
 if(op==='mix')html+=sel('Cakupan persamaan','scope',[['one','Target terpilih'],['all','Semua target endogen']], 'one')+sel('Jumlah segmen maksimum','segments',[[2,2],[3,3],[4,4]],3)+sel('Inisialisasi per model','starts',[[10,10],[20,20],[40,40]],20)+'<small>Bandingkan satu sampai K segmen pada skor tetap. Semua target memakai satu keanggotaan bersama dan mengabaikan pilihan target tunggal. Hasil eksploratif. Periksa AIC, BIC, entropi, ukuran segmen dan stabilitas EM.</small>'
 if(op==='hoc')html='<label>Kode baru<input id=hcode maxlength=10 value=HOC></label>'+sel('Pengukuran tingkat tinggi','hmode',[['B','Formatif B'],['A','Reflektif A']],'B')+'<b>Dimensi tingkat pertama</b>'+active.map(([i,t])=>'<label><input type=checkbox class=dimension value="'+i+'"> '+esc(t)+'</label>').join('')+'<small>Pilih dua dimensi atau lebih dengan jalur masuk dan keluar identik. Skor dimensi menjadi indikator konstruk baru. Kedua tahap diulang di setiap bootstrap. Diagram tetap menampilkan tahap pertama.</small>'
 if(op==='plsc')html='<small>Khusus blok reflektif multi-item tanpa interaksi. Estimasi ulang jalur terkoreksi pada setiap bootstrap. CI ditahan jika lebih dari 5% replikasi tidak layak.</small>'
 if(op==='fit')html='<small>Hanya untuk blok reflektif multi-item. SRMR tetap tersedia bila koreksi jalur PLSc gagal.</small>'
 $('#labFields').innerHTML=html
 if(op==='endo'){
 let update=()=>$('#pred').innerHTML=sel('Prediktor','pr',active.filter(([j])=>P.edges.some(([u,v])=>u===j&&v===+$('#tg').value)))
 $('#tg').onchange=update;update()
 }
 if(op=='groups'){
 let update=()=>{let opts=$('#gcol').value===''?[]:categories(data,+$('#gcol').value).map(v=>[v,v]);$('#pair').innerHTML=opts.length?sel('A','ga',opts)+sel('B','gb',opts,opts[1][0]):'<small>Tidak ada kolom kelompok. Impor kolom kategori tambahan di luar indikator model.</small>'}
 $('#gcol').onchange=update;update()
 }
}
function labRun(){
 let task=$('#procedure').value,get=id=>$('#'+id)?.value
 if(get('tg')===''||get('gcol')==='')return alert('Tidak ada target atau kolom yang memenuhi syarat.')
 if(task==='groups'&&!$('#configured').checked)return alert('Konfirmasi kesetaraan konfigurasi terlebih dahulu.')
 let analysis={scope:get('scope'),dim:Array.from(document.querySelectorAll('.dimension:checked'),e=>+e.value),code:get('hcode')?.trim().toUpperCase(),hmode:get('hmode'),segments:+get('segments'),starts:+get('starts'),predictor:+get('pr'),target:+get('tg'),col:+get('gcol'),folds:+get('fold'),reps:+get('reps'),perm:+get('perm'),g1:get('ga'),g2:get('gb')}
 modal('Menghitung analisis','<progress max="'+(task==='robust'?R.n:task=='mix'?(analysis.segments-1)*analysis.starts:['endo','hoc','plsc'].includes(task)?P.opt.boot:analysis.perm||analysis.folds*analysis.reps||1)+'"></progress>'+btn('Batalkan','closeBox()'))
 event99(task,'Mulai',analysis);let w=new Worker('engine.js?v=996');dlg.onclose=()=>{w.terminate();event99(task,'Dibatalkan',analysis)}
 w.onmessage=({data:d})=>{
 if(d.progress!=null){$('progress').value=d.progress;return}
 w.terminate();dlg.onclose=null
 if(d.error){event99(task,'Gagal',d.error);return modal('Periksa spesifikasi',esc(d.error))}
 event99(task,'Selesai',{analysis,tables:d.out.map(z=>z[0])})
 R.runs=[...(R.runs||[]).filter(v=>v.task!==task),{task,analysis}];delete R.comparison
 closeBox();R.extra=[...(R.extra||[]).filter(r=>!d.out.some(z=>z[0]===r[0])&&!(task==='hoc'&&r[0]==='VIF dimensi')&&!(task==='mix'&&['Segmen','Segmen sistem'].includes(r[0]))),...d.out]
 P.log.push(task+' '+JSON.stringify(analysis));go(5);tab=report.length-d.out.length;showTab();$('.bottom').scrollIntoView()
 }
 w.onerror=e=>{w.terminate();dlg.onclose=null;event99(task,'Gagal',e.message);modal('Analisis gagal',esc(e.message))};w.postMessage({...P,task,analysis})
}
function useScores(){
 if(!confirm('Buat proyek tahap kedua dari skor? Simpan proyek saat ini terlebih dahulu.'))return
 let t=R.extra.find(r=>r[0]=='Skor')[1]
 P={...defaults(),name:P.name+' · tahap kedua',cols:t[0].slice(1),rows:t.slice(1).map(r=>r.slice(1)),source:'Skor tahap pertama'}
 reset(2)
}
function compare991(){
 modal('Bandingkan jalur',`<div class=stack oninput="$('#diff991').innerHTML=''">
 <small>Masukkan β terstandardisasi dari laporan lain. Kosongkan jalur yang belum tersedia. Perbandingan lokal ini tidak mengubah status validasi.</small>
 ${sel('Sumber','source991',['SmartPLS','WarpPLS linear','SEMinR','cSEM'].map(s=>[s,s]),'SmartPLS')}
 ${sel('Desimal laporan','digits991',[2,3,4,5,6].map(v=>[v,v]),3)}
 ${P.edges.map((e,i)=>'<label>'+esc(codes(e))+' · Atlas '+R.struct[i][0].toFixed(6)+'<input id="ref991_'+i+'" inputmode="decimal" placeholder="β pembanding"></label>').join('')}
 <label><input type=checkbox id=same991> Data, model linear, metode, orientasi tanda dan skala sudah disamakan.</label>
 ${btn('Periksa selisih','check991()','primary')}<div id=diff991 aria-live=polite></div></div>`)
}
function diff991Value(b,s,d){
 s=s.trim().replace(',','.')
 if(!s)return ['—','—','Kosong']
 if(!/^[+-]?(?:\d+\.?\d*|\.\d+)$/.test(s)||!Number.isFinite(+s)||(s.split('.')[1]||'').length>d)return [s,'—','Periksa angka / desimal']
 const delta=Math.abs(b-Number(s))
 return [s,delta.toPrecision(5),delta<=.5*10**(-d)+1e-14?'Cocok':'Berbeda']
}
function check991(){
 let el=$('#diff991'),d=+$('#digits991').value
 if(!$('#same991').checked){el.textContent='Periksa kesetaraan pengaturan lebih dahulu.';return}
 let rows=P.edges.map((e,i)=>[codes(e),R.struct[i][0].toFixed(8),...diff991Value(R.struct[i][0],$('#ref991_'+i).value,d)])
 el.innerHTML='<p>'+rows.filter(v=>v[4]==='Cocok').length+' cocok dari '+rows.length+' jalur model. Toleransi absolut '+(.5*10**(-d)).toFixed(d+1)+'.</p>'+table([['Jalur','Atlas',$('#source991').value,'|Δ|','Status'],...rows])
}

function cmbReports(nodes,r,add,flags){
 const {full,included,p,why,first,share}=r.cmb
 const flagged=full.filter(v=>v[1]>3.3).length,missing=full.filter(v=>v[1]===null).length
 const msg=flagged+' dari '+nodes.length+' konstruk memiliki Full VIF > 3,3.'+(missing?' '+missing+' nilai tidak dapat ditafsirkan.':'')
 if(flagged||missing)flags.push(['Common method bias',msg])
 add('Common method bias',[['Konstruk','Pengukuran','R² bantu','Full VIF','Sinyal'],...full.map((row,i)=>[nodes[i].code,nodes[i].control?'Kontrol':nodes[i].mode==='B'?'Formatif':'Reflektif',...row])],
 msg+' N = '+r.n+'. Setiap skor konstruk diregresikan pada semua skor lain, termasuk kontrol bila ada, tanpa produk interaksi. Batas 3,3 mengikuti Kock (2015) dan diterapkan sebelum pembulatan. VIF tinggi juga dapat mencerminkan tumpang tindih konsep. Nilai rendah tidak menjamin bebas bias. Periksa sumber data, waktu pengukuran dan kesamaan redaksi item. Gunakan menu CMB · Marker dan sensitivitas jika marker terukur tersedia.')
 const scope=included.map(i=>nodes[i].code).join(', ')||'tidak ada'
 if(share>50)flags.push(['Harman','Komponen pertama menjelaskan lebih dari separuh varians. Tinjau desain pengukuran.'])
 add('Harman · PCA',[['N','Indikator','Eigenvalue pertama','Varians pertama (%)','Interpretasi'],[r.n,p,first,share,why?'Tidak dihitung':share>50?'Mayoritas varians':'Tidak melebihi 50%']],
 (why?why+' ':'')+'PCA tanpa rotasi atas korelasi indikator reflektif dari konstruk '+scope+'. Kontrol dan blok formatif dikecualikan. Pastikan item berasal dari metode pengumpulan yang sama. Acuan 50% hanya deskriptif. Persentase ini tidak mengukur besarnya bias dan tidak membuktikan ada atau tidaknya bias. Jangan gunakan sebagai satu-satunya uji CMB (tinjauan 2024).')
}
