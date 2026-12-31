const initialCite=location.hash==='#cite',siteLink=new URL('./',location.href).href,orcidLink='https://orcid.org/0000-0002-8757-022X',softwareName='ATLAS Biblio: Bibliometric Analysis and Science Mapping',edition='1.1.0 Beta',softwareYear=2026,developerName='Budi Hermawan',supportName='Adi Wijaya'
const supportOrcidLink='https://orcid.org/0000-0001-5339-0231',supportOrcidAnchor='<a class="orcidA" target="_blank" rel="noopener noreferrer" href="'+supportOrcidLink+'" aria-label="ORCID Adi Wijaya"><b>iD</b> ORCID 0000-0001-5339-0231 ↗</a>'
const orcidAnchor='<a class="orcidA" target="_blank" rel="noopener noreferrer" href="'+orcidLink+'" aria-label="ORCID Budi Hermawan"><b>iD</b> ORCID 0000-0002-8757-022X ↗</a>'
$('main').insertAdjacentHTML('beforeend','<div class="siteFoot"><div><strong>ATLAS Biblio</strong> · Version '+edition+' · 2026<br>Bibliometric Analysis and Science Mapping<br>Developed by <b>'+developerName+'</b>　'+orcidAnchor+'<br>Supported by <b>'+supportName+'</b>　'+supportOrcidAnchor+'</div><div class="footLinks"><button onclick="go(27)">How to Cite</button><button onclick="popup(1)">Documentation</button><button onclick="aboutCite(0)">Version History</button><button onclick="aboutCite(1)">Privacy Policy</button></div></div>')
function aboutCite(privacy){
 let d=$('dialog');d.innerHTML='<div class=row><h2>'+(privacy?'Privasi data':'Riwayat versi')+'</h2><button onclick="this.closest(\'dialog\').close()">×</button></div>'+(privacy?'<p>Aplikasi membaca dan menganalisis berkas di peramban. Kode aplikasi tidak mengunggah isi dataset ke server analisis. Kamus tesaurus yang disimpan secara eksplisit tetap berada di localStorage browser; dapat dihapus di menu tesaurus. Riwayat sesi tidak disimpan otomatis. Data proyek tidak dipertahankan saat halaman dimuat ulang.</p><p>Peramban menyimpan hitungan akses dan tanggal kunjungan terakhir secara lokal. Unduhan dan teks yang disalin tetap berada di perangkat sesuai pengaturan pengguna. Layanan hosting, autentikasi, dan situs eksternal seperti ORCID memiliki kebijakan masing-masing.</p>':'<p><b>1.1.0 Beta · 2026</b></p><p>Advanced Thesaurus & Data Cleaning: mode manual, semi-automatic dan automatic; normalisasi bentuk, pemeriksaan singkatan, editor VOSviewer, pustaka lokal, audit sesi dan integrasi laporan. Versi sebelumnya: 1.0.1 Beta (validasi CSV, perlindungan formula, pelaporan). Versi uji ATLAS Biblio oleh Budi Hermawan. Pembaruan identitas 29 Desember 2026: Supported by Adi Wijaya; kedua nama dicantumkan dalam sitasi perangkat lunak, tanpa perubahan mesin analisis. Mencakup impor dan pembersihan data, analisis bibliometrik, pemetaan, ekspor, serta kutipan perangkat lunak dalam empat gaya. Validasi metode masih berlangsung.</p>');d.showModal()}
let currentStyle=0
function citeData(j,date=new Date()){
 let month=date.toLocaleDateString('en-US',{month:'long'}),shortMonth=month.slice(0,3),year=date.getFullYear(),day=date.getDate()
 let longDate=day+' '+month+' '+year,ieeeDate=(month.length>4?shortMonth+'.':month)+' '+day+', '+year
 let titles=['ATLAS Biblio: Bibliometric analysis and science mapping',softwareName,softwareName,'ATLAS Biblio: Bibliometric analysis and science mapping']
 let pre=['Hermawan, B., & Wijaya, A. ('+softwareYear+'). ','Hermawan, B. and Wijaya, A. ('+softwareYear+') ','[1] B. Hermawan and A. Wijaya, ','1. Hermawan B, Wijaya A. '][j]
 let post=[' (Version '+edition+') [Computer software]. ',' (Version '+edition+') [Computer software]. Available at: ',', ver. '+edition+', '+softwareYear+'. [Online]. Available: ', ' [Internet]. Version '+edition+'. '+softwareYear+' [cited '+year+' '+shortMonth+' '+day+']. Available from: '][j]
 let end=['',' (Accessed: '+longDate+').','. Accessed: '+ieeeDate+'.',''][j]
 let inline=['(Hermawan & Wijaya, '+softwareYear+')','(Hermawan and Wijaya, '+softwareYear+')','[1]','(1)'][j]
 let title=j===3?titles[j]:'<em>'+titles[j]+'</em>'
 return {html:pre+title+post+'<a href="'+siteLink+'" target="_blank" rel="noopener">'+siteLink+'</a>'+end,text:pre+titles[j]+post+siteLink+end,inline,method:'Bibliometric analysis and science mapping were conducted using ATLAS Biblio (Version '+edition+') '+inline+'.'}}
const citationStyles=['APA 7','Harvard','IEEE','Vancouver']
const methodRefs=[
 ['Peta jaringan · pendekatan VOS','van Eck, N. J., & Waltman, L. (2010). Software survey: VOSviewer, a computer program for bibliometric mapping. <em>Scientometrics, 84</em>(2), 523–538.','10.1007/s11192-009-0146-3'],
 ['Pemetaan dan klasterisasi jaringan','Waltman, L., van Eck, N. J., & Noyons, E. C. M. (2010). A unified approach to mapping and clustering of bibliometric networks. <em>Journal of Informetrics, 4</em>(4), 629–635.','10.1016/j.joi.2010.07.002'],
 ['Plot ESD · penerapan diagram strategis','Shafin, N., Ismail, C. A. N., Mustafa, M. Z., Ghani, N., Ahmad, A. H., Othman, Z., Wijaya, A., & Zakaria, R. (2022). Thematic analysis of multiple sclerosis research by enhanced strategic diagram. <em>Multiple Sclerosis Journal, 28</em>(14), 2160–2170.','10.1177/13524585221075542'],
 ['Peta dan evolusi tematik','Cobo, M. J., López-Herrera, A. G., Herrera-Viedma, E., & Herrera, F. (2011). An approach for detecting, quantifying, and visualizing the evolution of a research field: A practical application to the Fuzzy Sets Theory field. <em>Journal of Informetrics, 5</em>(1), 146–166.','10.1016/j.joi.2010.10.002'],
 ['Struktur konseptual · klaster hierarkis Ward','Ward, J. H., Jr. (1963). Hierarchical grouping to optimize an objective function. <em>Journal of the American Statistical Association, 58</em>(301), 236–244.','10.1080/01621459.1963.10500845'],
 ['Bibliometrix · jika digunakan secara terpisah','Aria, M., & Cuccurullo, C. (2017). bibliometrix: An R-tool for comprehensive science mapping analysis. <em>Journal of Informetrics, 11</em>(4), 959–975.','10.1016/j.joi.2017.08.007']
]
function citeBib(){return '@software{HermawanATLASBiblio2026,\n  author = {Hermawan, Budi and Wijaya, Adi},\n  title = {{'+softwareName+'}},\n  year = {'+softwareYear+'},\n  version = {'+edition+'},\n  url = {'+siteLink+'}\n}\n'}
function citeLine(label,html,extra='',code=false){
 return '<div class=cLine><h3>'+label+'</h3><div class="cField '+(code?'cDark':'')+'">'+(code?'<pre>'+html+'</pre>':'<div>'+html+'</div>')+'<button aria-label="Salin '+esc(label)+'" onclick="clipRef(this)">Salin</button></div>'+extra+'</div>'}
async function clipRef(b){
 let el=b.previousElementSibling,plain=el.textContent
 try{
 if(!window.ClipboardItem||el.tagName==='PRE')await navigator.clipboard.writeText(plain)
 else await navigator.clipboard.write([new ClipboardItem({'text/plain':new Blob([plain],{type:'text/plain'}),'text/html':new Blob([el.innerHTML],{type:'text/html'})})])
 }catch{
 try{await navigator.clipboard.writeText(plain)}catch{
 let r=document.createRange();r.selectNodeContents(el);let sel=window.getSelection();sel.removeAllRanges();sel.addRange(r)
 if(!document.execCommand('copy')){b.textContent='Ctrl+C';return}sel.removeAllRanges()}}
 b.textContent='✓ Tersalin';setTimeout(()=>b.textContent='Salin',1700)
}
function citeExamples(){
 let c=citeData(currentStyle),en=$('#cLang').value==='en'
 $('#cExamples').innerHTML=citeLine(en?'Methods':'Metode',en?c.method:'Analisis bibliometrik dan pemetaan sains dilakukan menggunakan ATLAS Biblio versi '+edition+' '+c.inline+'.')+
 citeLine(en?'Acknowledgement':'Ucapan terima kasih',en?'The authors thank Budi Hermawan for developing ATLAS Biblio and Adi Wijaya for supporting its development.':'Penulis berterima kasih kepada Budi Hermawan atas pengembangan ATLAS Biblio dan kepada Adi Wijaya atas dukungan pengembangannya.')+
 citeLine(en?'Software disclosure':'Pengungkapan penggunaan perangkat lunak',en?'ATLAS Biblio (version 1.1.0 Beta) was used for [analyses performed]. The authors checked [outputs] using [verification procedure] and are responsible for the interpretation.':'Penulis menggunakan ATLAS Biblio versi 1.1.0 Beta untuk [jenis analisis]. Penulis memeriksa [hasil] melalui [prosedur pemeriksaan] dan bertanggung jawab atas interpretasinya.')}
function citationPage(){
 if(location.hash!=='#cite')history.replaceState(null,'',location.pathname+location.search+'#cite')
 $('#crumb').textContent='Cara Mengutip'
 let refs=citationStyles.map((s,j)=>{let c=citeData(j);return citeLine(s,c.html,'<div class=cMini><span>Dalam teks　<b>'+c.inline+'</b></span><button onclick="copyShort('+j+',this)">Salin singkat</button><button onclick="downloadCite(3,'+j+')">↓ TXT</button></div>')}).join('')
 let methods=methodRefs.map(([label,ref,doi])=>citeLine(label,ref+' <a href="https://doi.org/'+doi+'" target="_blank" rel="noopener">https://doi.org/'+doi+'</a>')).join('')
 $('section').innerHTML='<div class=cSheet><div class="row cHead"><div><h1>Cara Mengutip</h1><p>Sitasi perangkat lunak, rujukan metode, lisensi komponen, dan contoh narasi penelitian.</p></div><button class=primary onclick="downloadCite(2)">↓ CITATION.cff</button></div>'+
 '<article><div class="row cHead"><div><h2>Sitasi ATLAS Biblio</h2><p><strong>'+developerName+'</strong>　'+orcidAnchor+'<br>Supported by <strong>'+supportName+'</strong>　'+supportOrcidAnchor+'<br>Versi '+edition+' · '+softwareYear+'</p></div><div class=toolbar><button onclick="downloadCite(0)">↓ BibTeX</button><button onclick="downloadCite(1)">↓ RIS</button></div></div>'+refs+citeLine('BibTeX',esc(citeBib()),'',true)+'<p class=citeWarning>Gunakan alamat rilis yang dapat diakses pembaca. DOI publik belum ditetapkan. Sesuaikan nomor sitasi IEEE dan Vancouver dengan urutan daftar pustaka.</p></article>'+
 '<article><h2>Rujukan metode</h2><p>Gunakan rujukan APA 7 yang relevan dengan metode penelitian Anda. ATLAS Biblio menghitung hasil di peramban. Sebutkan VOSviewer atau bibliometrix sebagai perangkat lunak hanya jika Anda juga menjalankannya.</p>'+methods+'<p>Jika skrip R dijalankan terpisah, gunakan <code>citation()</code> dan, bila relevan, <code>citation("bibliometrix")</code> di R untuk memperoleh sitasi versi yang digunakan.</p></article>'+
 '<article><h2>Lisensi komponen</h2><div class=cScroll><table><thead><tr><th>Komponen</th><th>Penggunaan</th><th>Lisensi atau status</th></tr></thead><tbody>'+
 '<tr><td>ATLAS Biblio 1.1.0 Beta</td><td>Analisis dan antarmuka JavaScript</td><td>Lisensi distribusi belum dicantumkan.</td></tr>'+
 '<tr><td>Natural Earth</td><td>Batas negara yang disederhanakan dari data QGIS</td><td><a href="https://www.naturalearthdata.com/about/terms-of-use/" target="_blank" rel="noopener">Domain publik ↗</a></td></tr>'+
 '<tr><td>SVG dan Canvas</td><td>Grafik dan ekspor gambar</td><td>Fitur bawaan peramban.</td></tr>'+
 '<tr><td>Arial / sans-serif</td><td>Teks antarmuka</td><td>Font sistem. Berkas font tidak disertakan.</td></tr></tbody></table></div><p>R dan Python tersedia sebagai skrip unduhan. Aplikasi tidak menjalankan keduanya di server.</p></article>'+
 '<article><div class="row cHead"><h2>Contoh narasi penelitian</h2><div class=toolbar><select aria-label="Gaya kutipan contoh" onchange="currentStyle=this.selectedIndex;citeExamples()">'+citationStyles.map((s,i)=>'<option '+(i===currentStyle?'selected':'')+'>'+s+'</option>').join('')+'</select><select id=cLang aria-label="Bahasa contoh" onchange="citeExamples()"><option value=id>Indonesia</option><option value=en>English</option></select></div></div><p>Sesuaikan contoh dengan pekerjaan yang dilakukan. Ganti bagian dalam kurung siku dan cantumkan hanya pemeriksaan yang benar-benar dilakukan.</p><div id=cExamples></div></article></div>'
 citeExamples()}
function copyShort(j,b){
 let el=b.previousElementSibling.querySelector('b')
 navigator.clipboard.writeText(el.textContent).then(()=>{b.textContent='✓ Tersalin';setTimeout(()=>b.textContent='Salin singkat',1700)}).catch(()=>{window.getSelection().selectAllChildren(el);b.textContent='Ctrl+C'})}
function downloadCite(i,j=currentStyle){
 let c=citeData(j),bib=citeBib()
 let ris=['TY  - COMP','AU  - Hermawan, Budi','AU  - Wijaya, Adi','TI  - '+softwareName,'PY  - '+softwareYear,'ET  - '+edition,'UR  - '+siteLink,'ER  - ',''].join('\r\n')
 let cff='cff-version: 1.2.0\nmessage: "If you use ATLAS Biblio, please cite this software."\ntype: software\ntitle: "'+softwareName+'"\nversion: "'+edition+'"\nauthors:\n  - family-names: Hermawan\n    given-names: Budi\n    orcid: "'+orcidLink+'"\n  - family-names: Wijaya\n    given-names: Adi\n    orcid: "'+supportOrcidLink+'"\nurl: "'+siteLink+'"\n'
 save(['ATLAS-Biblio.bib','ATLAS-Biblio.ris','CITATION.cff','ATLAS-Biblio-'+['APA7','Harvard','IEEE','Vancouver'][j]+'.txt'][i],[bib,ris,cff,c.text+'\n\n'+c.inline+'\n'][i],'text/plain;charset=utf-8')}
