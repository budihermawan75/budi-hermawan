function growthStats(a){
let n=a.length,idx=range(n).filter(i=>a[i]>0),k=idx.length,avg=sum(idx)/k,ly=sum(idx.map(i=>Math.log(a[i])))/k,xx=sum(idx.map(i=>(i-avg)**2)),xy=sum(idx.map(i=>(i-avg)*(Math.log(a[i])-ly))),yy=sum(idx.map(i=>(Math.log(a[i])-ly)**2)),beta=k>1?xy/xx:null
let cagr=n>1&&a[0]>0?(a[n-1]/a[0])**(1/(n-1))-1:null,slopes=[],S=0,freq=new Map()
for(let i=0;i<n;i++){freq.set(a[i],(freq.get(a[i])||0)+1);for(let j=0;j<i;j++){let d=a[i]-a[j];S+=Math.sign(d);slopes.push(d/(i-j))}}
let ties=[...freq.values()],pairs=n*(n-1)/2,den=Math.sqrt(pairs*(pairs-sum(ties.map(t=>t*(t-1)/2)))),variance=(n*(n-1)*(2*n+5)-sum(ties.map(t=>t*(t-1)*(2*t+5))))/18
let z=variance?(Math.abs(S)-Number(S!==0))/Math.sqrt(variance):0,t=1/(1+.2316419*z),p=2*Math.exp(-z*z/2)/Math.sqrt(2*Math.PI)*t*(.31938153+t*(-.356563782+t*(1.781477937+t*(-1.821255978+t*1.330274429))))
return {cagr,beta,exp:beta===null?null:Math.expm1(beta),r2:yy>1e-12&&xx?Math.min(1,xy*xy/(xx*yy)):null,doubling:beta>1e-10?Math.LN2/beta:null,sen:n>1?median(slopes):null,tau:den?S/den:null,p:n>=10&&variance?Math.min(1,p):null,k}}
function annualSeries(){
let total=0;return counts.map(([y,list])=>{total+=list.length;let known=list.filter(x=>x.c!==null),c=known.length?sum(known.map(x=>x.c)):null,mean=c===null?null:c/known.length,age=referenceYear-y+1
return [y,list.length,total,c,mean,mean===null||age<=0?null:mean/age,known.length]})}
const numberText=x=>x===null?'—':dec(x),percentText=x=>x===null?'—':pct(x)
function growthChart(a,j){
let n=a.length,w=782,x=i=>61+(i+.5)*w/n,top=32,base=322,key=[1,2,5][j],max=Math.max(...a.map(d=>d[key]),1),cap=Math.ceil(max/4)*4,cap2=Math.ceil(Math.max(...a.map(d=>d[4]),1)/4)*4,y=v=>base-v*(base-top)/cap,path='',bars='',grid='',nodes='',open=false
for(let t=0;t<=4;t++){let Y=y(t*cap/4);grid+=line(61,Y,843,Y,'#e1e8ee',1.5)+txt(51,Y+6,numberText(t*cap/4),'end',17);if(j===2)grid+=txt(852,Y+6,numberText(t*cap2/4),'start',17,'#078570')}
a.forEach((d,i)=>{let val=d[key],X=x(i),v=j===2?d[4]:val
if(j!==1&&v!==null)bars+=line(X,base,X,j===2?base-v*(base-top)/cap2:y(v),j===2?'#97dfca':'#487bea',Math.min(w/n*.75,68)) .replace('/>','><title>'+d[0]+' · '+numberText(v)+'</title></line>')
if(val!==null){let Y=y(val);path+=(open?'L':'M')+X+','+Y;open=true;nodes+=dot(X,Y,5,j===0?'#d68824':'#235fc4',d[0]+' · '+numberText(val))}else open=false
if(i===n-1||i%Math.ceil(n/8)===0&&(n-1-i)>=Math.ceil(n/14))grid+=txt(X,351,d[0],'middle',17)})
return svg(grid+bars+(j===1?'<path d="'+path+'L'+x(n-1)+',322L'+x(0)+',322Z" fill="#d7e5ff" opacity=".62"/>':'')+'<path d="'+path+'" fill="none" stroke="'+(j===0?'#d68824':'#245fd2')+'" stroke-width="3"/>'+nodes+txt(450,385,'Tahun publikasi','middle',17),400)}
function getAnnualText(tex){
let a=[headers,...annualSeries().map(d=>d.map(v=>v===null?'—':Number.isInteger(v)?v:v.toFixed(4)))]
return tex?'\\begin{tabular}{rrrrrrr}\n'+a.map(r=>r.join(' & ')+' \\\\').join('\n')+'\n\\end{tabular}':a.map(r=>r.join('\t')).join('\n')}
async function copyAnnual(){try{await navigator.clipboard.writeText(getAnnualText(false));$('#copyA').textContent='Tersalin'}catch{$('#copyA').textContent='Unduh CSV untuk menyalin'}}
function saveChart(i,png){
let el=$('#ch'+i+' svg'),height=Math.round(2700*el.viewBox.baseVal.height/el.viewBox.baseVal.width),str=el.outerHTML.replace('<svg ','<svg width="2700" height="'+height+'" '),name=['Produksi','Kumulatif','Sitasi','Proyeksi','Tren-kata-kunci','Jenis-dokumen','Akses-terbuka','Bahasa','Sumber-teratas','Bradford','Dinamika-sumber','Dampak-sumber','Penulis-teratas','Lotka','Produksi-penulis','','','','Distribusi-penulis','Tren-kolaborasi','SCP-MCP','Sitasi-negara','Pasangan-negara','Benua','Institusi-produktif','Institusi','Negara','Distribusi-sitasi','Lorenz','Global','Lokal','Referensi','Frekuensi','Treemap','Kumulatif','Zipf','Topik-tren','Istilah','RPYS','Puncak','Sumber-rujukan','Spearman','Mann-Whitney'][i]||'ATLAS-Biblio-'+page+'-'+i
if(!png)return save(name+'.svg',str,'image/svg+xml')
let img=new Image,url=URL.createObjectURL(new Blob([str],{type:'image/svg+xml'}))
img.onload=()=>{let c=document.createElement('canvas');c.width=2700;c.height=height;let g=c.getContext('2d');g.fillStyle='white';g.fillRect(0,0,c.width,c.height);g.drawImage(img,0,0);URL.revokeObjectURL(url);c.toBlob(b=>save(name+'.png',b,'image/png'))}
img.onerror=()=>{URL.revokeObjectURL(url);alert('Ekspor PNG gagal. Gunakan SVG.')};img.src=url}
function growthView(){
let a=annualSeries(),s=growthStats(a.map(d=>d[1])),n=a.length,pvalue=s.p===null?'p tidak dihitung':s.p<.001?'p < 0,001':'p = '+s.p.toFixed(3).replace('.',','),trend=s.p===null?'Belum diuji':s.p>=.05?'Tidak signifikan':s.tau>0?'Naik':'Turun'
headers=['Tahun','Dokumen','Kumulatif','Sitasi','Sitasi/dok','Sitasi/dok/th','Sitasi diketahui'];rows=a.map(d=>d.map(x=>x===null?'':Number.isInteger(x)?x:+x.toFixed(5)))
let cards=[['CAGR',percentText(s.cagr),n-1+' interval tahunan'],['Laju eksponensial',percentText(s.exp),'R² = '+numberText(s.r2)],['Waktu ganda',s.doubling?dec(s.doubling)+' tahun':'—','Model eksponensial'],['Mann–Kendall',trend,'τ-b = '+numberText(s.tau)+' · '+pvalue],['Kemiringan Sen',s.sen===null?'—':dec(s.sen)+' dok/th','Median kemiringan']]
let desc=s.p===null?'Uji tren memerlukan minimal 10 tahun dan variasi jumlah publikasi.':s.p<.05?'Uji Mann–Kendall menunjukkan tren '+(s.tau>0?'naik':'turun')+' pada taraf 5%.':'Bukti belum cukup untuk menyatakan tren monoton pada taraf 5%.'
$('#view').innerHTML='<div class=indicators>'+cards.map(([title,v,sub])=>'<div>'+title+'<b>'+esc(v)+'</b><small>'+esc(sub)+'</small></div>').join('')+'</div><div class=growthGrid>'+
['Produksi ilmiah tahunan','Produksi kumulatif','Rata-rata sitasi per dokumen'].map((s,i)=>'<article id=ch'+i+'><div class=row><h2>'+s+'</h2><div class=toolbar><button onclick="saveChart('+i+',true)">PNG</button><button onclick="saveChart('+i+',false)">SVG</button></div></div><p>'+['Batang dan garis menunjukkan jumlah dokumen per tahun.','Jumlah dokumen sejak awal periode terpilih.','Garis biru · sitasi/dokumen/tahun (kiri). Batang hijau · sitasi/dokumen (kanan). Tahun acuan '+referenceYear+'.'][i]+'</p>'+growthChart(a,i)+'</article>').join('')+
'<article><h2>Tabel tahunan</h2><div class=scrollY>'+table(headers,a.map(d=>d.map((v,j)=>j<3?v:numberText(v))))+'</div><div class=toolbar><button onclick="csv(4,true)">CSV</button><button onclick="save(\'produksi.tex\',getAnnualText(true),\'text/plain\')">LaTeX</button><button id=copyA onclick="copyAnnual()">Salin</button>'+n+' baris</div></article></div>'+
'<div class=note><b>Tafsiran. </b>Produksi pada '+start+' sebanyak '+a[0][1]+' dokumen.'+(n>1?' Pada '+end+' tercatat '+a.at(-1)[1]+' dokumen dengan CAGR '+percentText(s.cagr)+'. ':' ')+desc+(s.sen!==null?' Estimasi perubahan Sen sebesar '+dec(s.sen)+' dokumen per tahun.':'')+(s.k<n?' Model eksponensial hanya memakai '+s.k+' tahun dengan publikasi positif.':'')+' Periksa kelengkapan tahun terakhir sebelum menarik kesimpulan.</div>'+
'<article class=wide><details><summary>Rumus dan metode (LaTeX)</summary><p>CAGR menggunakan tahun awal dan akhir. Model Price memakai regresi log jumlah dokumen pada tahun dengan produksi positif. R² dihitung pada skala log. Waktu ganda hanya tersedia jika laju positif.</p><pre>'+String.raw`CAGR = (N_{akhir}/N_{awal})^{1/(t_{akhir}-t_{awal})}-1
\ln N_t = a + bt, \quad g = e^b - 1, \quad T_2 = \ln(2)/b
S = \sum_{i<j}\operatorname{sign}(N_j-N_i)
\hat{\beta}_{Sen}=\operatorname{median}_{i<j}\frac{N_j-N_i}{j-i}`+'</pre><p>Mann–Kendall dua sisi memakai pendekatan normal dengan koreksi ikatan dan kontinuitas. Asumsi observasi independen perlu diperiksa. Tahun kosong dalam rentang dihitung nol. Sitasi per dokumen menggunakan rekaman dengan nilai sitasi diketahui, termasuk nol. Rerata tersebut dibagi (tahun acuan − tahun terbit + 1) untuk mendapatkan sitasi per dokumen per tahun. Tanda — berarti nilai tidak tersedia.</p></details></article>'
}
if(initialVos||studioStart>=0)sample();else rebuild(28)
