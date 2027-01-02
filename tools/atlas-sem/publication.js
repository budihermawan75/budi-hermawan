const literature={
 N:['Chin, Thatcher, Wright & Steel (2013)','Controlling for Common Method Variance in PLS Analysis: The Measured Latent Marker Variable Approach','10.1007/978-1-4614-8283-3_16'],
 Q:['Podsakoff dkk. (2024)','Common Method Bias: It’s Bad, It’s Complex, It’s Widespread, and It’s Not Easy to Fix','10.1146/annurev-orgpsych-110721-040030'],
 X:['Can Harman’s single-factor test reliably distinguish between research designs? (2024)','Not in published management studies','10.1080/1359432X.2024.2393462'],

 U:['Kock (2015)','Common Method Bias in PLS-SEM: A Full Collinearity Assessment Approach','10.4018/IJeC.2015100101'],
 W:['Baumgartner, Weijters & Pieters (2021)','The biasing effect of common method variance: some clarifications','10.1007/s11747-020-00766-8'],
 O:['Sarstedt dkk. (2019)','How to specify, estimate, and validate higher-order constructs in PLS-SEM','10.1016/j.ausmj.2019.05.003'],
 H:['Hair dkk. (2021)','Partial Least Squares Structural Equation Modeling (PLS-SEM) Using R','10.1007/978-3-030-80519-7'],
 D:['Dijkstra & Henseler (2015)','Consistent Partial Least Squares Path Modeling','10.25300/MISQ/2015/39.2.02'],
 F:['Fornell & Larcker (1981)','Evaluating Structural Equation Models with Unobservable Variables and Measurement Error','10.1177/002224378101800104'],
 T:['Henseler, Ringle & Sarstedt (2015)','A new criterion for assessing discriminant validity in variance-based structural equation modeling','10.1007/s11747-014-0403-8'],
 B:['Efron & Tibshirani (1993)','An Introduction to the Bootstrap','10.1201/9780429246593'],
 Z:['Zhao, Lynch & Chen (2010)','Reconsidering Baron and Kenny','10.1086/651257'],
 S:['Henseler, Hubona & Ray (2016)','Using PLS path modeling in new technology research','10.1108/IMDS-09-2015-0382'],
 P:['Shmueli dkk. (2019)','Predictive model assessment in PLS-SEM','10.1108/EJM-02-2019-0189'],
 V:['Liengaard dkk. (2021)','Prediction: Coveted, Yet Forsaken?','10.1111/deci.12445'],
 M:['Henseler, Ringle & Sarstedt (2016)','Testing measurement invariance of composites using partial least squares','10.1108/IMR-09-2014-0304'],
 G:['Chin & Dibbern (2010)','An Introduction to a Permutation Based Procedure for Multi-Group PLS Analysis','10.1007/978-3-540-32827-8_8'],
 I:['Ringle & Sarstedt (2016)','Gain more insight from your PLS-SEM results','10.1108/IMDS-10-2015-0449'],
 E:['Hult dkk. (2018)','Addressing Endogeneity in International Marketing Applications of PLS-SEM','10.1509/jim.17.0151'],
 J:['Jarque & Bera (1987)','A Test for Normality of Observations and Regression Residuals','10.2307/1403192'],
 L:['Leisch (2004)','FlexMix: A General Framework for Finite Mixture Models and Latent Class Regression in R','10.18637/jss.v011.i08'],
 A:['Akaike (1974)','A New Look at the Statistical Model Identification','10.1109/TAC.1974.1100705'],
 K:['Schwarz (1978)','Estimating the Dimension of a Model','10.1214/aos/1176344136'],
 C:['Celeux & Soromenho (1996)','An entropy criterion for assessing the number of clusters in a mixture model','10.1007/BF01246098']
}
const concepts=[
 ['CMB · Status|CMB · Korelasi marker|CMB · Proyeksi marker','Measured marker: regresi dan R²','Marker dipilih dari indikator yang benar-benar diukur, secara teori tidak berkaitan dengan konstruk utama; R² proyeksi bukan persentase bias.','NQ'],
 ['CMB · Sensitivitas jalur|CMB · Perubahan berpasangan|CMB · R²','CLC varian skor tetap; ILC','CLC: skor PLS tiap konstruk diregresikan pada seluruh marker, residu dibakukan dan jalur dihitung ulang; bukan CLC augmented asli. ILC: setiap item z diregresikan pada marker, residu ditambah √R² × N(0,1), kemudian PLS diestimasi kembali. Bootstrap berpasangan mengulang seluruh tahap dan memakai seed tetap.','NBQ'],
 ['CMB · Desain|CMB · Diagnostik sampel','Desain dan diagnostik','Checklist merupakan pengungkapan prosedur, bukan skor. Full VIF dan PCA tidak membuktikan ketiadaan CMB.','UQX'],

 ['Common method bias','Full collinearity VIF','R² bantu diperoleh dari regresi setiap skor pada seluruh skor lainnya. Ambang 3,3 dipakai untuk skrining pada PLS klasik.','U'],
 ['Harman · PCA','Uji satu faktor Harman · pendekatan PCA','Komponen utama pertama pada matriks korelasi indikator reflektif nonkontrol. Hanya pemeriksaan deskriptif, tidak andal sebagai uji CMB tunggal.','WQX'],
 ['Konstruk tingkat tinggi|Diagnostik tingkat tinggi|VIF dimensi','Bobot dimensi, loading, koefisien dan bootstrap dua tahap','Dimensi dengan tetangga struktural yang sama diganti oleh satu konstruk. Indikator konstruk lain tetap dipakai. Sampel ulang yang sama diteruskan pada kedua tahap.','OHB'],
 ['Bootstrap PLSc','Koreksi jalur dan inferensi','C*ij = Cij / √(ρAi × ρAj) di luar diagonal. β = C*xx⁻¹ C*xy. Koreksi diulang per replikasi. CI ditahan bila kegagalan melebihi 5%.','DB'],
 ['Log perhitungan|Replikasi|Metode|Perlakuan data|Pemeriksaan|Spesifikasi|Skor','N, rerata, SD, skor z, bobot Mode A/B, iterasi dan konvergensi','Skor indikator memakai SD sampel. Mode A memakai kovarians, Mode B regresi berganda. Log, seed dan batas kegagalan adalah pengaturan Atlas.','H'],
 ['Konstruk|CI reliabilitas','Alpha, ρA, ρC, AVE','Alpha terstandardisasi memakai korelasi antarbutir. ρA memakai bobot dan korelasi di luar diagonal. ρC memakai kuadrat jumlah loading. AVE adalah rerata loading kuadrat.','HDF'],
 ['Indikator|CI indikator|Cross-loadings|Fornell-Larcker','Loading, loading², bobot, cross-loading, √AVE','Loading adalah korelasi indikator dengan skor. Bobot membentuk skor. Bandingkan akar AVE dengan korelasi absolut antarkonstruk.','HF'],
 ['HTMT|Inferensi HTMT','HTMT, batas atas, ambang 0,85 atau 0,90','Rerata korelasi absolut antarblok dibagi rerata geometrik korelasi absolut dalam blok. Batas atas satu sisi memakai persentil sesuai tingkat kepercayaan.','THB'],
 ['Ketahanan jalur|Konstruk|Jalur|VIF formatif|Kontrol|Redundansi','β, VIF, full VIF, R², R² disesuaikan, f², redundansi','OLS atas skor. VIF = 1/(1−R² prediktor). Full VIF menggunakan semua skor lain. f² = ΔR²/(1−R² penuh). Redundansi memakai korelasi skor Mode B dengan kriteria global.','H'],
 ['Jalur|Efek|Uji arah|Moderasi|Simple slopes|Slope tambahan|CI reliabilitas|CI indikator|Endogenitas|Metode','SE, |t|, p, CI persentil, B valid','SE adalah SD estimasi bootstrap. |t| = |estimasi|/SE. p jalur memakai pendekatan normal, dua sisi kecuali tabel arah. CI empiris dua sisi memakai kuantil interpolasi.','BH'],
 ['Efek|Mediasi','Efek langsung, tidak langsung, total dan pola mediasi','Kalikan koefisien sepanjang setiap jalur perantara dan jumlahkan sesuai pasangan. Klasifikasi menggunakan CI dan arah efek.','HZ'],
 ['Moderasi|Simple slopes|Slope tambahan|Model interaksi|Mediasi termoderasi|Indeks mediasi termoderasi','Produk, koefisien b, intersep, simple slope, ΔR², f²','Tahap kedua memakai skor tahap pertama. Slope = bX + bXM × M / SD produk bila produk dibakukan ulang. Kategori memakai dummy acuan. ΔR² dan f² berlaku untuk seluruh interaksi.','H'],
 ['SRMR|Residu SRMR','SRMR jenuh dan terestimasi, residu, maksimum absolut','Akar rerata kuadrat selisih korelasi indikator pada segitiga bawah termasuk diagonal nol. Σ = ΛCΛᵀ + Θ. C jenuh memakai korelasi skor. C terestimasi memakai jalur rekursif, varians gangguan 1−R² dan diagonal satu sesuai cSEM 0.7.1.','S'],
 ['Koreksi PLSc','Koefisien terkoreksi','Korelasi skor dibagi akar produk ρA sebelum mengestimasi ulang jalur.','D'],
 ['PLSpredict|CVPAT|Galat per lipatan|Sensitivitas prediksi','RMSE, MAE, Q²predict, Δ MSE, t berpasangan, p kiri','Q²predict = 1−SSE PLS/SSE rerata latih. RMSE dan MAE memakai galat di luar lipatan latih. Atlas membandingkan rerata selisih kerugian per responden dengan nol.','PV'],
 ['MICOM|MGA|Uji komposisi','c, P5, Δ rerata, log rasio varians, Δβ, p permutasi','MICOM memakai korelasi skor proyeksi dan kuantil permutasi. MGA menghitung (1 + banyaknya |Δβ acak| ≥ |Δβ observasi|)/(1 + jumlah permutasi).','MG'],
 ['IPMA|IPMA indikator','Kepentingan dan kinerja','Efek total tak baku dan rerata skor yang diskalakan ulang menjadi 0–100 dari batas teoretis.','I'],
 ['Endogenitas|Jalur dengan kopula','Jarque–Bera, kopula Gaussian, koefisien dan CI','Skrining kemencengan dan kurtosis, transformasi peringkat tengah ke kuantil normal, regresi dengan kopula dan bootstrap.','JE'],
 ['Heterogenitas|Segmen|Segmen sistem|Stabilitas EM','K, log L, parameter q, EM, posterior, proporsi, N efektif dan modal, intersep, slope dan varians residual','Campuran regresi Gaussian pada skor tetap. q = KΣ(pⱼ+1)+K−1 dengan pⱼ termasuk intersep tiap persamaan. N efektif menjumlahkan posterior. Konvergensi, iterasi dan pengulangan optimum merupakan diagnostik internal.','L'],
 ['Heterogenitas|Stabilitas EM','AIC, BIC, Δ BIC, entropi relatif','AIC = 2q−2 log L. BIC = q ln N−2 log L. Δ BIC relatif terhadap minimum tersedia. Entropi relatif Atlas = 1+Στ ln τ/(N ln K), τ adalah peluang posterior. Mendekati satu berarti klasifikasi lebih tegas.','AKC']
]
const limits=[
 ['Marker CMB · eksperimental','Koreksi hanya untuk model reflektif multi-item tanpa kontrol eksplisit, tanpa moderator kategori; tahap pertama saja. Marker harus diukur dan memiliki dasar teori. Listwise menjaga sampel sama. CLC skor tetap berbeda dari CLC augmented Chin dkk.; ILC memakai noise independen dengan seed, bandingkan antar-seed. Koreksi dapat menghilangkan variasi substantif yang berkorelasi dengan marker. Tidak memastikan bebas CMB. Belum ada validasi eksternal langsung.'],

 ['Common method bias','Full VIF dan dominasi komponen pertama tidak mengidentifikasi sumber bias. Periksa apakah prediktor dan hasil diukur dari responden yang sama pada waktu yang sama. Pertimbangkan pemisahan waktu, sumber independen atau variabel penanda yang direncanakan. Jangan menghapus indikator semata-mata untuk menurunkan VIF.'],
 ['Sampel dan data hilang','Observasi diasumsikan independen. Rerata diimputasi sebelum resampling dan dapat mengecilkan variasi. Telaah pola kehilangan dan bandingkan dengan kasus lengkap. Skala ordinal diperlakukan sebagai angka.'],
 ['Pengukuran','Model linear rekursif dengan skor komposit. Reliabilitas internal, AVE dan HTMT tidak dievaluasi untuk Mode B atau indikator tunggal. Ambang hanya pedoman. Verifikasi isi, pengodean dan validitas secara substantif.'],
 ['Inferensi','Bootstrap baris dengan pengembalian dan penyelarasan tanda. Replikasi gagal dikeluarkan. Batas 5% kegagalan adalah aturan internal. p normal dapat berbeda dari CI persentil. Tidak ada koreksi pengujian berganda otomatis.'],
 ['Moderasi dan mediasi','Diagram dan analisis lanjutan memakai tahap pertama. Interaksi ada di tabel tahap kedua. Slope bersyarat menahan moderator lain pada rerata. Efek tidak langsung tahap 1 tidak menguji mediasi termoderasi. Modul beberapa jalur menyediakan efek bersyarat spesifik dua-jalur dan indeks linear bila tepat satu tautan dimoderasi; fitur eksperimental. Asosiasi tidak menetapkan kausalitas.'],
 ['SRMR dan PLSc','Hanya blok reflektif multi-item. SRMR memakai loading PLS dan residu pengukuran diagonal, tanpa koreksi atenuasi. Tidak ada uji bootstrap exact fit. Nilai 0,08 tidak dipakai sebagai syarat kelulusan. PLSc terbatas pada koreksi jalur.'],
 ['Heterogenitas tidak teramati','Campuran Gaussian memakai skor tetap untuk satu target atau semua persamaan rekursif. Mode sistem mengasumsikan galat independen bersyarat dalam segmen. Belum dibandingkan langsung dengan FIMIX-PLS komersial. Optimum lokal, pencilan dan segmen kecil bisa menyesatkan. Bandingkan seed, ukuran segmen, teori dan sampel lain. Tidak tersedia uji signifikansi dalam segmen.'],
 ['Prediksi dan kelompok','Prediksi memakai prediktor langsung dan kasus lengkap. Ketergantungan lipatan memengaruhi uji berpasangan eksperimental. MICOM memerlukan verifikasi konfigurasi oleh peneliti. Bandingkan dua kelompok independen setelah memeriksa invariansi.'],
 ['Analisis lain','IPMA memerlukan arah dan skala yang sebanding. Kopula memerlukan prediktor kontinu nonnormal dan asumsi distribusi yang sesuai. Ekspor skor manual mengabaikan galat tahap pertama. Gunakan prosedur dua tahap terintegrasi untuk satu konstruk tingkat tinggi tanpa interaksi.'],
 ['Replikasi','Simpan proyek, versi, pengaturan, seed dan data asli. Validasi hanya mencakup contoh yang tercatat. Belum ada uji langsung di instalasi SmartPLS atau WarpPLS. Periksa ulang angka sebelum publikasi.']
]
const refKeys=s=>[...new Set(concepts.filter(v=>v[0].split('|').includes(s)).flatMap(v=>[...v[3]]))]
const refsHTML=keys=>Array.from(keys,k=>'<a target="_blank" rel="noopener" href="https://doi.org/'+literature[k][2]+'">'+esc(literature[k][0])+'</a>').join(' · ')
function methodPages(id){
 let header='<div class="spread wrap"><h1>'+(id===14?'Referensi per parameter':'Keterbatasan metodologis')+'</h1>'+btn('Buka editor','go(3)')+'</div>'
 if(id===15)return header+'<section class="card pad"><p>Gunakan panduan ini saat menilai dan melaporkan hasil ATLAS SEM.</p>'+limits.map(([h,s])=>'<h2>'+h+'</h2><p>'+s+'</p>').join('')+btn('Referensi per parameter','go(14)')+'</section>'
 return header+'<section class="card pad"><p>Rujukan menjelaskan dasar metode. Pilihan implementasi Atlas dan pemeriksaan internal dicantumkan terpisah dari bukti pengujian.</p>'+btn('Keterbatasan metodologis','go(15)')+'</section>'+formulas99()+concepts.map(([s,h,d,k])=>'<section class="card pad"><small>'+s.split('|').join(' · ')+'</small><h2>'+h+'</h2><p>'+d+'</p>'+refsHTML(k)+'</section>').join('')
}
function publicationData(){
 const meta=ATLAS.name+' '+ATLAS.version+' · '+P.name+' · N analisis utama = '+R.n+' · Bootstrap berhasil '+(P.opt.boot-R.bad)+'/'+P.opt.boot+' · Seed '+P.opt.seed+' · CI utama '+P.opt.ci+'% persentil'
 const skip=['Log perhitungan','Replikasi','Metode','Perlakuan data','Spesifikasi','Skor','Pemeriksaan']
 const tables=report.filter(([s,r])=>!skip.includes(s)&&r.length>1).map(([s,r,note],i)=>{
 let head=r[0].map(h=>/^(CI bawah|CI atas)$/.test(h)?h+' '+P.opt.ci+'%':h)
 let keys=refKeys(s)
 return {title:'Tabel '+(i+1)+'. '+s,head,rows:r.slice(1),note,keys,s}
 })
 return {meta,tables}
}
function publicationBook(){
 const {meta,tables}=publicationData(),w=XLSX.utils.book_new()
 const append=(name,rows,widths)=>{let ws=XLSX.utils.aoa_to_sheet(rows);ws['!cols']=widths.map(wch=>({wch}));XLSX.utils.book_append_sheet(w,ws,safeSheetName(w,name));return ws}
 append('Daftar tabel',[[ATLAS.name+' '+ATLAS.version,P.name],['Estimasi',meta],['Format','Tiga desimal untuk tampilan. Nilai sel menyimpan presisi asli. Tanda — berarti tidak tersedia.'],['Inferensi','p normal dua sisi dan CI persentil adalah dua ukuran berbeda. Lihat Konsistensi inferensi, Tahap/model, dan Status metode; keputusan hipotesis terkonfirmasi tersedia pada laporan akademik Word.'],['No.','Judul','Catatan','Sumber'],...tables.map((t,i)=>[i+1,t.s,t.note,t.keys.join(', ')])],[24,90,105,22])
 tables.forEach(({title,head,rows,note,keys,s},idx)=>{
 let w0=head.length,body=rows.map(r=>head.map((h,i)=>r[i]==null||typeof r[i]==='number'&&!Number.isFinite(r[i])?'—':r[i]))
 let notes=[note,'Sumber · '+keys.map(k=>k+' '+literature[k][0]).join(' · '),'— = tidak tersedia. Angka ditampilkan dengan pembulatan.']
 let ws=append((idx+1)+' '+s,[[title],[meta],head,...body,...notes.map(t=>[t])],head.map((h,i)=>Math.max(i?18:32,h.length+4,...body.slice(0,100).map(r=>typeof r[i]==='string'?Math.min(70,r[i].length+2):0))))
 ws['!merges']=[0,1,...notes.map((_,j)=>3+body.length+j)].map(r=>({s:{r,c:0},e:{r,c:w0-1}}))
 ws['!rows']=[];ws['!rows'][2]={hpt:26}
 body.forEach((r,i)=>r.forEach((v,j)=>{
 if(typeof v!='number')return
 let h=head[j],c=ws[XLSX.utils.encode_cell({r:i+3,c:j})]
 c.z=/^p(?: |$)/i.test(h)&&h!=='Proporsi'?'[<0.001]"<0.001";0.000':/^(N|N modal|B valid|K|Parameter|Konvergen|Percobaan|Optimum berulang|Iterasi terbaik|Pasangan termasuk diagonal)$/.test(h)&&Number.isInteger(v)?'0':'0.000'
 }))
 })
 append('Catatan tabel',[['No.','Judul','Catatan'],...tables.flatMap((t,i)=>{let lines=[''];for(let word of t.note.split(' ')){if(lines.at(-1).length+word.length>90)lines.push('');lines[lines.length-1]+=(lines.at(-1)?' ':'')+word}return lines.map((v,j)=>[j?'':i+1,j?'':t.s,v])})],[9,34,115])
 append('Rujukan',[['ID','Penulis','Karya','DOI'],...Object.entries(literature).map(([k,[author,title,doi]])=>[k,author,title,'https://doi.org/'+doi])],[8,40,88,62])
 append('Formula',[['Ukuran','Rumus','Catatan'],...math99],[38,88,118])
 append('Parameter',[['Parameter','Perhitungan','Sumber'],...concepts.map(v=>[v[1],v[2],[...v[3]].join(', ')])],[72,125,20])
 append('Keterbatasan',[['Aspek','Batas interpretasi'],...limits],[36,138])
 return w
}
function publicationFile(html=false){
 if(!html)return XLSX.writeFile(publicationBook(),'Atlas-SEM-Tabel-Publikasi.xlsx')
 const {meta,tables}=publicationData()
 let fmt=(x,h)=>x==null||typeof x==='number'&&!Number.isFinite(x)?'—':typeof x!=='number'?esc(x):/^p(?: |$)/i.test(h)&&x<.001?'&lt;0,001':/^(N|N modal|B valid|K|Parameter|Konvergen|Percobaan|Optimum berulang|Iterasi terbaik|Pasangan termasuk diagonal)$/.test(h)&&Number.isInteger(x)?x:x.toFixed(3).replace('.',',')
 let doc='<!doctype html><html lang=id><meta charset=utf-8><title>Tabel publikasi ATLAS SEM</title><style>body{margin:4%;color:#15273a;font:11pt/1.4 Georgia,serif}table{border-collapse:collapse;width:100%;border-block:1.4pt solid}th{border-bottom:1px solid}th,td{padding:5pt;text-align:right;overflow-wrap:anywhere}th:first-child,td:first-child{text-align:left}h2{font-size:13pt;margin-top:24pt;break-after:avoid}p{font-size:10pt}tr{break-inside:avoid}a{color:inherit}@page{size:A4 landscape;margin:15mm}@media print{body{margin:0}table{font-size:9pt;table-layout:fixed}thead{display:table-header-group}section{break-before:page}section:first-of-type{break-before:auto}}</style><body><h1>'+esc(P.name)+'</h1><p>'+esc(meta)+'</p>'
 for(let {title,head,rows,note,keys} of tables){
 doc+='<section><h2>'+esc(title)+'</h2><table><thead><tr>'+head.map(h=>'<th>'+esc(h)+'</th>').join('')+'</tr></thead><tbody>'+rows.map(r=>'<tr>'+head.map((h,j)=>'<td>'+fmt(r[j],h)+'</td>').join('')+'</tr>').join('')+'</tbody></table><p><i>Catatan.</i> '+esc(note)+' — = tidak tersedia. '+refsHTML(keys)+'</p></section>'
 }
 doc+='<section><h2>Keterbatasan metodologis</h2>'+limits.map(([s,t])=>'<p><b>'+esc(s)+'</b> '+esc(t)+'</p>').join('')+'</section></body></html>'
 download(new Blob([doc],{type:'text/html;charset=utf-8'}),'Tabel-Publikasi.html')
}
const math99=[
 ['Marker CLC (varian skor tetap)','e = z − (α + Mβ); estimasi jalur atas standarisasi e','M berisi kolom marker terukur; β dari OLS. Bukan CLC augmented.'],
 ['Marker ILC','x* = e + √R² × ε; ε ~ N(0,1)','Item z, residual OLS, lalu PLS diestimasi ulang. Seed tetap.'],
 ['Sensitivitas CMB','Δ = β koreksi − β awal','CI persentil paired dari resample baris identik, kedua tahap diulang. Bukan uji universal CMB.'],

 ['Common method bias','Full VIFᵢ = 1 / (1 − R² bantuᵢ)','Semua konstruk lain sebagai prediktor.'],
 ['Harman · PCA','Varians pertama (%) = 100 × λ₁ / p','λ₁ adalah nilai eigen terbesar dari matriks korelasi p indikator.'],
 ['Standardisasi','zᵢ = (xᵢ − x̄)/s, s² = Σ(xᵢ−x̄)²/(n−1)','Indikator konstan menghentikan estimasi.'],
 ['Skor konstruk','y = Zw, w ← w/√(wᵀSw)','S adalah matriks korelasi blok. Bobot awal sama, skor bervarians satu.'],
 ['Path weighting','uⱼ = Σ βᵢⱼ yᵢ + Σ cor(yⱼ,yₖ) yₖ','i merupakan pendahulu langsung, k penerus langsung. Koefisien prediktor dihitung serentak.'],
 ['Bobot luar','A ∝ Zᵀu, B ∝ (ZᵀZ)⁻¹Zᵀu','Normalisasi ulang. Berhenti saat maksimum |Δw| lebih kecil dari toleransi.'],
 ['Loading dan reliabilitas','λᵢ = cor(xᵢ,y), α = m r̄/[1+(m−1) r̄]','m banyaknya butir, r̄ rata-rata korelasi antarbutir di luar diagonal.'],
 ['Reliabilitas dan AVE','ρC = (Σλ)²/[(Σλ)² + Σ(1−λ²)], AVE = Σλ²/m','Hanya untuk blok reflektif dengan minimal dua indikator.'],
 ['ρA','d = wᵀw, ρA = d²(1−d)/(d²−Σwᵢ⁴)','Bentuk ini memakai wᵀSw = 1. Penyebut mendekati nol menghasilkan nilai tidak tersedia.'],
 ['HTMT','HTMTab = r̄ab / √(r̄aa r̄bb)','Untuk HTMT, r̄ adalah rata-rata nilai absolut korelasi di antara butir berbeda.'],
 ['Struktural','β = Cxx⁻¹ Cxy, R² = βᵀCxy, R²adj = 1−(1−R²)(n−1)/(n−p−1)','C korelasi skor, p jumlah prediktor.'],
 ['Kolinearitas dan efek','VIF = 1/(1−R²pred), f² = (R²penuh−R²tanpa)/(1−R²penuh)','R²pred meregresikan prediktor pada prediktor lainnya.'],
 ['Inferensi','SE = SD(θ*), t = θ/SE, p₂ = 2Φ(−|t|), p₊ = Φ(−t), p₋ = Φ(t)','Φ adalah CDF normal. Persentil dua sisi memakai α/2 dan 1−α/2.'],
 ['Mediasi dan moderasi','Tidak langsung = Πβ, total = ΣΠβ, slope = bX + bXM M/sproduk','Untuk produk mentah gunakan sproduk = 1. Moderator lain ditahan pada rerata.'],
 ['SRMR','√[2Σᵢ≥ⱼ(rᵢⱼ−r̂ᵢⱼ)² / (m(m+1))]','m jumlah indikator. Kedua diagonal bernilai satu.'],
 ['Prediksi','RMSE = √mean(e²), MAE = mean(|e|), Q² = 1−Σe²/Σe²acuan','Acuan adalah rerata data latih. t berpasangan = mean(Δloss)√n / SD(Δloss).'],
 ['IPMA','Kepentingan = efek total × SD(kinerja Y)/SD(kinerja X)','Kinerja memakai rata-rata tertimbang indikator pada rentang 0–100. Bobot disesuaikan dengan SD indikator.'],
 ['Kopula','JB = n[g₁²+(g₂−3)²/4]/6, cᵢ = Φ⁻¹((rankᵢ−0,5)/n)','g₁ dan g₂ memakai momen terpusat dengan pembagi n. Nilai sama memperoleh peringkat tengah.'],
 ['Kelompok','c = cor(yA,yB), Δμ = μA−μB, Δv = ln(sA²/sB²)','Proyeksi bobot pada data gabungan. Uji dua sisi MGA berdasarkan selisih absolut jalur.'],
 ['Campuran regresi','log L = Σᵢ ln[Σₖ πₖ φ(yᵢ | xᵢᵀβₖ, σₖ²)]','φ adalah densitas normal. Bobot posterior dinormalisasi per observasi dan dipakai dalam regresi tertimbang.']
]
function formulas99(){
 return '<section class="card pad"><h2>Formula perhitungan</h2><p>Gunakan bersama definisi parameter dan batas interpretasi. Rumus khusus PLSc, AIC, BIC, entropi dan permutasi tercantum di bagian rujukan.</p>'+math99.map(([t,f,d])=>'<details class="checkpoint"><summary>'+esc(t)+'</summary><p><b>'+esc(f)+'</b></p><p>'+esc(d)+'</p></details>').join('')+'</section>'
}

function safeSheetName(w,name){const base=String(name).replace(/[\\/:?*\[\]]/g,'-').trim().replace(/^'+|'+$/g,'').slice(0,31)||'Tabel';let s=base,i=2;while(w.SheetNames.some(n=>n.toLowerCase()===s.toLowerCase())){const q=' '+i++;s=base.slice(0,31-q.length)+q}return s}
