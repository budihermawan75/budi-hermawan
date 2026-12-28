const checkpoints=[
['Integritas perhitungan','Kode data hilang|Imputasi dan kasus lengkap|Pemeriksaan tipe dan rentang|Standardisasi|Path weighting|Interaksi dan kemiringan|Stabilitas numerik|Bootstrap dan orientasi tanda'],
['Pengukuran','ρA|CI loading|CI bobot|Alpha terstandardisasi|ρC|AVE|HTMT absolut|HTMT satu sisi|Validitas diskriminan|Peringatan pengukuran'],
['Model struktural','10.000 replikasi|Uji satu dan dua sisi|CI persentil|Nilai p|Efek langsung|Efek tidak langsung|Efek total|Pola mediasi|Moderasi|Pedoman f²|VIF dan R²'],
['Spesifikasi','Indikator tunggal|Mode B|Model campuran|VIF formatif|Redundansi|Bobot formatif|Moderasi berganda|Kontrol'],
['Pengujian','SEMinR|SmartPLS|WarpPLS|cSEM|Monte Carlo|Ketahanan|Keterulangan|Regresi perangkat lunak'],
['Lanjutan','PLSpredict|CVPAT|Konstruk tingkat tinggi|MICOM|MGA permutasi|IPMA|Koreksi PLSc|Kopula Gaussian|Heterogenitas|SRMR jenuh'],
['Dokumentasi','Formula|Referensi per parameter|Pengaturan|Perlakuan data|Log perhitungan|Hasil validasi|Versi|Replikasi|Tabel ekspor|Keterbatasan']]
function benchmark(){
 let i=0
 let rows=checkpoints.map(([name,s])=>'<details class=checkpoint><summary>'+name+'</summary>'+s.split('|').map(title=>{
 let j=++i,t=auditStatus(j)
 return '<div class=spread><span>'+j+'. '+title+'</span><span class="'+(t==='Belum diuji'?'warn':t==='Sebagian'||t==='Eksperimental'?'pill':'tag')+'">'+t+'</span></div>'
 }).join('')+'</details>').join('')
 return report99()+'<section class="card pad"><h2>Common method bias · pemeriksaan numerik</h2><p>Wellness Tourism sintetis, N = 240. Pada model reflektif, Full VIF maksimum 1,669 dan varians komponen pertama 42,97% untuk 14 item. Saat DCQ diubah menjadi formatif untuk pengujian, 10 item masuk PCA. Pada kedua model, empat Full VIF, nilai eigen pertama dan persentase varians cocok dengan NumPy hingga toleransi absolut 10⁻¹⁰. Pemeriksaan ini menguji perhitungan, bukan kemampuan mendeteksi bias.</p></section>'+diagnosticsPage()+stabilityPanel()+'<section class="card pad"><div class="spread wrap"><h2>Perbandingan dengan SEMinR</h2><span class=tag>Tol. 10⁻⁹</span></div><p>Data Corporate Reputation · 344 responden · kode −99 diganti dengan rerata indikator. Iterasi maksimum 3.000, toleransi 10⁻⁹. Hasil berikut berasal dari uji pengembangan, terpisah dari proyek aktif.</p>'+table([['Model buku','Δ β maks.','Δ loading maks.','Δ bobot maks.','Bootstrap berhasil'],['Bab 4 · reflektif','2,00 × 10⁻¹⁵','1,33 × 10⁻¹⁵','6,66 × 10⁻¹⁶','10.000'],['Bab 6 · campuran','1,83 × 10⁻¹¹','3,04 × 10⁻¹¹','4,97 × 10⁻¹¹','10.000'],['Bab 8 · efek utama','1,82 × 10⁻¹¹','3,03 × 10⁻¹¹','4,96 × 10⁻¹¹','10.000']])+'<p>Selisih absolut terhadap fungsi simplePLS pada kode R SEMinR 2.6.0. Fungsi calculateWeightsPLS dari cSEM 0.7.1 juga menghasilkan bobot yang berbeda kurang dari 5 × 10⁻¹¹ dari SEMinR. Dengan skor berbobot cSEM, hasil regresi lm di R berbeda kurang dari 2 × 10⁻¹¹ dari jalur SEMinR. Perbandingan terbatas pada spesifikasi tersebut. Kolom bootstrap menghitung keberhasilan di Atlas dengan seed 2026. Belum ada uji langsung SmartPLS atau WarpPLS.</p><h3>Moderasi Bab 8</h3><p>CUSA × SC → CUSL, produk mentah b = −0,071071. CI persentil Atlas 95% [−0,13673, −0,01333] dengan seed 2026. Produk baku b = −0,084194. Kemiringan pada −1, 0 dan +1 SD masing-masing 0,5379, 0,4668 dan 0,3958. Interval buku memakai sampel ulang berbeda.</p><p><a target=_blank rel=noopener href="https://doi.org/10.1007/978-3-030-80519-7">Hair dkk. (2021)</a> · <a target=_blank rel=noopener href="https://github.com/sem-in-r/seminr">SEMinR dan data</a> · <a target=_blank rel=noopener href="https://github.com/cran/cSEM">cSEM</a></p></section><section class="card pad"><h2>Simulasi awal · indikator tunggal</h2><p>Dua variabel Gaussian berindikator tunggal, koefisien populasi 0 dan 0,5. Setiap kondisi memakai 100 simulasi dan 199 replikasi bootstrap per simulasi. Angka ini hanya untuk pemeriksaan awal. Penolakan saat β = 0 mengukur galat tipe I dan saat β = 0,5 mengukur daya.</p>'+table([['N','β','Bias','Bias relatif','MAE','RMSE','Cakupan %','Tolak H₀ %','Gagal'],...simulation])+'</section><section class="card pad"><h2>65 butir pemeriksaan</h2><p>Tersedia berarti fungsi telah dibuat. Dibandingkan berarti hasil tertentu telah dicocokkan dengan perhitungan lain. Fitur eksperimental memerlukan verifikasi silang sebelum dipakai dalam penelitian.</p>'+rows+'</section>'
}
const simulation=[[50,0,0.0054021537205249485,null,0.1104070357719655,0.1390042253866205,95,5,0],[50,0.5,-0.005538440937069816,-0.011076881874139632,0.07971960257375393,0.10360483138082684,93,96,0],[100,0,0.00652467950468626,null,0.08272227937993834,0.10465848837388965,93,7,0],[100,0.5,-0.006484040491614325,-0.01296808098322865,0.062153159661723835,0.0774017019077372,93,100,0],[200,0,-0.0003324412282023992,null,0.054313787318762075,0.06774680993837462,95,5,0],[200,0.5,0.0008622178351001397,0.0017244356702002795,0.04685291090673074,0.05826860802255245,90,100,0],[300,0,0.001586724921985558,null,0.044805058643335165,0.05720585194087613,93,7,0],[300,0.5,0.004320306101820146,0.008640612203640293,0.03178377188598208,0.03823005165229115,98,100,0],[500,0,-0.0019993459492090105,null,0.03409209916096124,0.043451866213724336,95,5,0],[500,0.5,-0.0007054956355979097,-0.0014109912711958194,0.025430568222648678,0.03134565636685968,96,100,0],[1000,0,-0.0009840979248446234,null,0.02224526708131906,0.02892934703060627,94,6,0],[1000,0.5,-0.00046653372740784293,-0.0009330674548156859,0.019399039265386046,0.024644422924515092,93,100,0]]
function stabilityPanel(){
 return `<section class="card pad">
 <div class="spread wrap"><h2>Validasi inti · pengujian versi 0.95</h2><button class="primary" onclick="checkHere(this)">Jalankan uji mandiri</button></div>
 <p>Periksa mesin analisis di peramban ini dengan 49 nilai acuan dari NumPy dan SciPy. Uji memakai 120 baris sintetis dengan indikator tunggal. Data proyek Anda tidak digunakan atau diubah.</p>
 <div id="localChecks" role="status" aria-live="polite"></div>
 <div class="evidence95">
 <div><strong>30.000 / 30.000</strong>Replikasi selesai pada tiga model buku</div>
 <div><strong>200</strong>Sampel ulang identik untuk perbandingan dengan R</div>
 <div><strong>1.200</strong>Simulasi baru dengan dua prediktor dan satu interaksi</div>
 </div>
 <h3>Bootstrap pada sampel yang sama</h3>
 <p>Model Bab 4, seed 2026. Atlas dan fungsi simplePLS di R menggunakan 200 set indeks baris identik. Dibandingkan SE dan kedua batas CI persentil 95% untuk lima jalur, satu efek tidak langsung, loading dan bobot COMP1 serta ρA COMP. Selisih absolut maksimum 2,64 × 10⁻¹¹. Uji ini terpisah dari 10.000 replikasi per model.</p>
 <p><b>Batas validasi.</b> Hasil numerik ini berlaku untuk data dan model yang diuji. SmartPLS dan WarpPLS belum diuji langsung. Uji mandiri tidak menetapkan kelayakan model penelitian Anda.</p>
 </section>
 <section class="card pad"><h2>Stabilitas moderasi · tiga indikator per konstruk</h2>
 <p>Semua estimasi konvergen. Pada data ordinal dengan N = 80, arah interaksi berbalik pada 17 dari 100 simulasi. Konvergensi saja tidak menjamin arah atau besar efek akurat.</p>
 <details class="checkpoint"><summary>Lihat 12 kondisi simulasi</summary>
 <p>Koefisien interaksi laten −0,20, loading 0,80, seed 8026. Setiap kondisi memuat 100 simulasi. Data miring menggunakan kuadrat normal yang dibakukan, data ordinal dibulatkan ke skala 1–5, dan kondisi hilang memakai peluang 5% per sel dengan imputasi rerata. RMSE terhadap parameter laten mencakup galat pengukuran. Perbedaan kemiringan antara kedua skala produk di bawah 10⁻¹². Simulasi ini menguji estimasi titik.</p>
 ${table([['N','Kondisi','Konvergen','Gagal','Rerata b','RMSE','Arah terbalik','Iterasi maks.'],...stressData.map(v=>v.slice(0,8))])}</details></section>`
}
function checkHere(button){
 const box=$('#localChecks')
 button.disabled=true
 box.textContent='Mencocokkan hasil dengan acuan…'
 let w
 function done(html){button.disabled=false;box.innerHTML=html;w?.terminate()}
 try{
 w=new Worker('engine.js?v=992')
 w.onerror=()=>done('Uji tidak dapat dijalankan. Periksa dukungan Web Worker.')
 w.onmessage=({data})=>{
 if(data.error)return done(esc(data.error))
 if(!data.checks)return
 const rows=data.checks,ok=rows.filter(r=>r[3]==='Lulus').length
 done('<h3>'+ok+' dari '+rows.length+' kelompok uji lulus</h3>'+table([['Pengujian','Nilai acuan','Selisih maks.','Status'],...rows])+'<p>Toleransi absolut 10⁻⁹. Regresi kuadrat terkecil, lima lipatan × dua pengulangan, uji t berpasangan dan 199 permutasi untuk dua kelompok berisi 40 kasus. MICOM diperiksa pada statistik observasi saja. Hasil hanya mencakup contoh uji ini.</p>')
 }
 w.postMessage({task:'verify95'})
 }catch(e){done(esc(e.message))}
}
const stressData=[[80,"Normal",100,0,-0.15744308269145585,0.11833580522096644,8,17,3.0531133177191805e-16],[80,"Miring",100,0,-0.16019183945625698,0.14231405928855426,10,38,6.661338147750939e-16],[80,"Ordinal",100,0,-0.11137742138199302,0.13408393842076752,17,18,2.220446049250313e-16],[80,"Hilang",100,0,-0.14433260963872366,0.13623481662183168,9,41,2.220446049250313e-16],[250,"Normal",100,0,-0.15447171994241377,0.07313041145276603,0,11,2.220446049250313e-16],[250,"Miring",100,0,-0.14813905257323226,0.09310574948331053,5,12,3.3306690738754696e-16],[250,"Ordinal",100,0,-0.14550414879251533,0.08048166880365233,0,13,2.220446049250313e-16],[250,"Hilang",100,0,-0.14975160888127437,0.07788282779507506,0,10,2.220446049250313e-16],[500,"Normal",100,0,-0.15051123468157313,0.06418272002365114,0,8,2.220446049250313e-16],[500,"Miring",100,0,-0.14818201768768688,0.07160537537970631,0,9,2.498001805406602e-16],[500,"Ordinal",100,0,-0.14324207545209172,0.06997758401750215,1,9,2.220446049250313e-16],[500,"Hilang",100,0,-0.14877649276669547,0.06361775020706113,0,8,2.220446049250313e-16]]
function diagnosticsPage(){
 return '<section class="card pad"><div class="spread wrap"><h2>Diagnostik dan pelaporan</h2><span class=tag>Uji versi 0.98</span></div><p>Setelah menjalankan model, buka Analisis lanjutan untuk menghitung SRMR atau heterogenitas. Pilih Ekspor untuk menyusun tabel publikasi.</p><div class="row wrap">'+btn('Referensi per parameter','go(14)')+btn('Keterbatasan metodologis','go(15)')+'</div></section><section class="card pad"><h2>Validasi SRMR pada tiga model sintetis</h2><p>320 observasi, empat konstruk reflektif dan 12 indikator. Fungsi fit.cSEMResults_default dan calculateSRMR dari cSEM 0.7.1 menerima matriks hasil estimasi Atlas yang sama. Selisih absolut maksimum dari enam perbandingan di bawah 10⁻¹⁰. Pengujian ini memeriksa rekonstruksi matriks dan perhitungan SRMR.</p>'+table([['Spesifikasi','Jenuh','Terestimasi'],['Mediasi tanpa dua jalur langsung',0.03333527,0.06112895],['Semua jalur langsung',0.03331978,0.03331978],['Rantai terbalik',0.03338607,0.17681417]])+'<h3>Campuran regresi · eksploratif</h3><p>Tiga sampel sintetis, masing-masing 450 observasi dengan satu prediktor. Sepuluh inisialisasi untuk setiap K di atas satu. Pada contoh dua dan tiga segmen, BIC terendah sesuai jumlah segmen simulasi. Pada contoh homogen, alternatif K = 2 dan K = 3 tidak konvergen sehingga perbandingan tidak dapat disimpulkan. Perhitungan ulang log L, AIC, BIC dan entropi pada solusi acuan dengan SciPy berbeda kurang dari 10⁻⁸. Ini belum membuktikan kemampuan memilih segmen pada data riil.</p></section>'
}
function auditStatus(j){
 if(j===40)return 'Belum diuji'
 if([39,47].includes(j))return 'Sebagian'
 if(j===54)return 'Eksperimental'
 if(prior991[j])return 'Dibandingkan'
 return [5,6,9,21,24,25,30,31,32,36,44,45,55,63].includes(j)?'Dibandingkan':'Tersedia'
}
function report99(){
 const counts={}
 checkpoints.flatMap(c=>c[1].split('|')).forEach((_,i)=>{let k=auditStatus(i+1);counts[k]=(counts[k]||0)+1})
 return `<section class="card pad"><div class="spread wrap"><h2>Status 65 prioritas</h2><span class=tag>${ATLAS.version}</span></div><div class="evidence95">${['Tersedia','Dibandingkan','Sebagian','Eksperimental','Belum diuji'].map(k=>'<div><strong>'+counts[k]+'</strong>'+k+'</div>').join('')}</div>
 <p>Status menunjukkan cakupan kerja. Perbandingan hanya berlaku pada spesifikasi yang diuji. Daftar bernomor tersedia di bagian bawah halaman.</p>
${priorReport991()}
 <div class="row wrap">${btn('Panduan replikasi','go(8)')}${btn('Formula dan referensi','go(14)')}</div></section>
 <section class="card pad"><h2>Perbandingan terbitan SmartPLS</h2>
 <p>Corporate Reputation, model campuran, 344 observasi. Seluruh 36 estimasi titik dari <a href="https://www.smartpls.com/primer-book-case-studies/primer_3e_chap6_case_new.pdf#page=4" target="_blank" rel="noopener">Bab 6</a> dan Bab 7 cocok setelah pembulatan tiga desimal. Empat contoh di bawah mengacu pada <a href="https://www.smartpls.com/primer-book-case-studies/primer_3e_chap7_case_new.pdf#page=4" target="_blank" rel="noopener">Exhibit A7.2, Bab 7</a>. Belum ada eksekusi langsung SmartPLS atau pembandingan interval pada sampel ulang yang sama.</p>
 ${table([['Efek','Atlas','Terbitan'],['COMP → CUSL','0,005665','0,006'],['COMP → CUSA → CUSL','0,073501','0,074'],['LIKE → CUSL','0,344025','0,344'],['LIKE → CUSA → CUSL','0,220013','0,220']])}</section>
 <section class="card pad"><h2>Uji multi-indikator dan replikasi</h2><p>Empat skenario sintetis, masing-masing 240 baris, tiga konstruk reflektif dengan masing-masing tiga indikator. Perhitungan pembanding di Python menggunakan skor individual, NumPy dan SciPy. Seluruh 466 angka cocok pada toleransi absolut 10⁻⁸.</p>
 ${table([['Komponen','Angka dibandingkan'],['Prediksi dan rerata lipatan',68],['CVPAT berpasangan',24],['MICOM',108],['MGA',32],['Konstruk tingkat tinggi A dan B',80],['IPMA',88],['PLSc',26],['Kopula Gaussian',40]])}
 <p>Tiga skenario PLSc menghasilkan 199/199 replikasi layak, satu menghasilkan 178 dari 199 replikasi layak. Atlas menahan SE dan CI ketika lebih dari 5% gagal. Uji terpisah pada contoh Wellness Tourism membandingkan 1.042 angka sebelum dan sesudah pemuatan ulang JSON, tanpa selisih. Perubahan sengaja pada satu koefisien terdeteksi.</p></section>
 <section class="card pad"><h2>400 simulasi model campuran</h2><p>Blok formatif dua indikator menuju blok reflektif tiga indikator. Koefisien laten 0,50. Sebanyak 50 percobaan per kondisi dengan 199 bootstrap dan seed data 3456. Pada kondisi pencilan, satu indikator dinaikkan 10 unit dengan peluang 5% per baris. Estimasi dapat bergeser meskipun algoritma konvergen.</p>
 <details class=checkpoint><summary>Lihat delapan kondisi</summary>${table([['N awal','Kondisi','Berhasil','Gagal','Rerata β','RMSE','CI memuat 0,50','Bootstrap gagal','N rerata'],...mixed99])}<p>Kolinear berarti korelasi populasi indikator formatif 0,97. Hilang berarti peluang 5% per sel dengan seleksi baris lengkap. Cakupan terhadap parameter laten mencakup pengaruh pengukuran. Ini bukan jaminan tingkat cakupan populasi.</p></details></section>`
}
const mixed99=[[100,"Dasar",50,0,0.4924469079994238,0.06285776508259813,48,0,100],[100,"Kolinear",50,0,0.5002878228618604,0.08078095797173915,47,0,100],[100,"Pencilan",50,0,0.38495122815783384,0.14156404479709866,39,0,100],[100,"Hilang",50,0,0.48759129229881976,0.07434188242199184,47,0,79],[300,"Dasar",50,0,0.4842391112026154,0.04629951793318486,46,0,300],[300,"Kolinear",50,0,0.4891211254526943,0.04344672471806049,48,0,300],[300,"Pencilan",50,0,0.41212987601670115,0.0974056681723599,28,0,300],[300,"Hilang",50,0,0.48287911861219757,0.05328485288742006,47,0,231.48]]
const mc991=[[80,0,"Normal",100,0.00558226524660213,0.10614357338858957,97,3,0,0],[80,0,"Miring",100,0.01643287564374763,0.14606354143136668,96,4,0,0],[80,0.3,"Normal",100,-0.012264166793598652,0.10585121334017578,94,76,0,0],[80,0.3,"Miring",100,0.003817197292914243,0.15313395220222828,95,53,0,0],[300,0,"Normal",100,-0.0025063707320647495,0.05916979839955984,91,9,0,0],[300,0,"Miring",100,-0.008447254826822674,0.05739030456447321,94,6,0,0],[300,0.3,"Normal",100,0.002626955272529652,0.05069004763843458,95,100,0,0],[300,0.3,"Miring",100,0.0062414517894982535,0.06867267526174013,91,100,0,0]]
const prior991={
38:['SEMinR','β, loading dan bobot pada tiga model Corporate Reputation, masing-masing dengan data asli dan 20 sampel ulang yang sama. Dari 3.864 perbandingan, selisih maksimum 1,83 × 10⁻¹⁰ atau lebih kecil.'],
39:['SmartPLS','13 efek langsung, 21 total dan 2 tidak langsung cocok pada tiga desimal. Eksekusi langsung dan bootstrap berpasangan masih diperlukan.'],
40:['WarpPLS linear','Laporan Warp3 tidak sesuai untuk pembandingan linear. Belum ada keluaran linear dengan data, model dan pengaturan yang sama.'],
41:['cSEM','3.864 perbandingan pada sampel yang sama dengan butir 38. Bobot dari cSEM, loading melalui korelasi dan jalur melalui regresi di R atas skor tersebut. Selisih maksimum di bawah 5 × 10⁻¹⁵.'],
42:['Monte Carlo','800 simulasi moderasi indikator tunggal. Cakupan empiris interval 95% berkisar 91–97%. Setiap kondisi hanya memiliki 100 simulasi.'],
43:['Ketahanan jalur','Estimasi ulang dengan mengeluarkan satu kasus bergantian. Rentang β, perubahan maksimum dan perubahan tanda diperiksa dengan Python untuk dua jalur dan 360 kasus lengkap.'],
46:['PLSpredict','Galat prediksi dan rerata tertimbang menurut ukuran lipatan diuji dengan Python. Lima lipatan, dua pengulangan, prediktor langsung.'],
47:['CVPAT','Statistik kerugian berpasangan per responden cocok dengan Python. Kalibrasi inferensi pada lipatan yang saling bergantung dan pembandingan eksternal masih terbuka.'],
48:['Konstruk tingkat tinggi','Dua tahap untuk mode A dan B, termasuk bootstrap. Ditambahkan diagnostik reliabilitas atau VIF dimensi sesuai mode.'],
49:['MICOM','Statistik permutasi dan nilai p komposisi diuji. Periksa kesetaraan konfigurasi secara substantif sebelum membandingkan kelompok.'],
50:['MGA permutasi','Selisih jalur dua kelompok dan nilai p diperiksa pada 199 permutasi per skenario. Penyebut memakai permutasi yang berhasil.'],
51:['IPMA','Kepentingan dan kinerja konstruk serta kontribusi indikator diperiksa pada model linear dengan bobot nonnegatif.'],
52:['PLSc','Jalur terkoreksi, galat baku dan interval bootstrap dibandingkan pada model reflektif. Batas kegagalan 5% merupakan aturan aplikasi.'],
53:['Kopula Gaussian','Koefisien terkoreksi dan interval bootstrap diperiksa. Interpretasi tetap memerlukan asumsi distribusi dan alasan substantif atas dugaan endogenitas.'],
54:['Heterogenitas tidak teramati','Campuran regresi dengan keanggotaan bersama untuk dua persamaan diuji pada 360 kasus sintetis. Python memeriksa log-likelihood, AIC dan BIC untuk 1–3 segmen. BIC memilih dua segmen. Validasi eksternal terhadap FIMIX-PLS belum dilakukan.']
}
function priorReport991(){
 const ids=Object.keys(prior991).map(Number),done=j=>auditStatus(j)==='Dibandingkan'
 return '<h2>15 prioritas lanjutan</h2><p>11 selesai dalam cakupan uji dan 4 masih terbuka. Pilih butir untuk melihat bukti dan batasnya.</p>'+[false,true].map(ok=>'<h3>'+(ok?'Selesai dalam cakupan uji':'Masih terbuka')+'</h3>'+ids.filter(j=>done(j)===ok).map(j=>'<details class=checkpoint><summary>'+j+'. '+prior991[j][0]+(ok?'':' · '+auditStatus(j))+'</summary><p>'+prior991[j][1]+'</p></details>').join('')).join('')+'<h3>Simulasi moderasi</h3><p>499 bootstrap per simulasi. Cakupan menunjukkan berapa kali interval memuat koefisien populasi. Kolom terakhir menghitung interval yang tidak memuat nol.</p>'+table([['N','β interaksi','Distribusi','Simulasi','Bias','RMSE','Cakupan (%)','Tolak H₀ (%)'],...mc991.map(r=>r.slice(0,8))])
}

function releaseAudit995(){return '<section class="card pad"><h2>Audit kesiapan publikasi · '+ATLAS.version+'</h2><p><b>28 Desember 2026 · Rekomendasi Public Beta bersyarat.</b> Uji ulang 49 angka acuan, 466 angka pada empat skenario multi-indikator, 12 angka common method bias, replikasi JSON, stabilitas, geometri moderasi, ekspor publikasi, campuran regresi dan likelihood. Tambahan 30 pemeriksaan impor, ekspor dan integritas arsip lulus.</p><p>SheetJS CE 0.20.3 digunakan untuk XLSX. Impor diproses dalam worker terpisah dengan batas 30 detik. Data malformed, rumus XLSX dan sel error ditolak. Ekspor CSV melindungi teks yang menyerupai formula; apostrof dapat mengubah representasi teks pada hasil ekspor.</p><p><b>Batas bukti:</b> pengujian numerik bukan penjamin validitas model penelitian. Perbandingan SEMinR, cSEM dan tabel terbitan SmartPLS pada versi sebelumnya tercatat di bawah, tetapi tidak dieksekusi ulang pada audit ini. Belum ada pembandingan langsung WarpPLS linear dan SmartPLS dengan sampel bootstrap yang identik. CVPAT adalah diagnostik paired, campuran regresi bersifat eksploratif dan SRMR tidak mencakup uji exact fit. Uji penerimaan lintas perangkat, lisensi aplikasi dan pemeriksaan data penelitian diperlukan sebelum rilis publik.</p><p>Distribusi menyertakan lisensi Apache 2.0 untuk SheetJS, bukan pernyataan lisensi kode ATLAS SEM.</p></section>'}
