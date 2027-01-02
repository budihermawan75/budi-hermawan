/* Presentation only. No modification to the estimator, resampling or result object. */
const scientificCMBNote='Full VIF > 3,3 adalah sinyal kolinearitas; Harman PCA > 50% adalah deskripsi konsentrasi varians. Keduanya bukan diagnosis CMB. Dalam retest 40 simulasi tanpa CMV, PCA > 50% pada 39 dan Full VIF > 3,3 pada 0; pada 40 simulasi CMV tinggi, Full VIF > 3,3 hanya pada 4. Hasil ini khusus skenario uji, bukan sensitivitas/spesifisitas universal. Tidak boleh menyatakan bebas CMB atau menghitung persentase bias dari R² proyeksi marker.';
const scientificExperimental={
 'SRMR':'SRMR ATLAS berbasis korelasi indikator dan model PLS tahap 1. Bukan sertifikasi model fit.',
 'Koreksi PLSc':'Koreksi atenuasi jalur berbasis rho_A; bukan implementasi PLSc lengkap.',
 'Bootstrap PLSc':'Koreksi atenuasi jalur; bukan PLSc lengkap.',
 'PLSpredict':'Prediksi prediktor langsung dengan estimasi ulang pada data latih. Belum validasi eksternal penuh.',
 'CVPAT':'Varian uji berpasangan per responden; dependensi lipatan dapat memengaruhi inferensi.',
 'Galat per lipatan':'Lipatan tidak independen; baca bersama prosedur prediksi eksperimental.',
 'Sensitivitas prediksi':'Deskriptif; bukan uji independen atas lipatan.',
 'MICOM':'Verifikasi konfigurasi oleh peneliti; hasil permutasi belum validasi eksternal penuh.',
 'MGA':'Permutasi dua kelompok; prasyarat invariansi; tanpa koreksi multipel.',
 'Uji komposisi':'Permutasi komposisi; interpretasi bersyarat pada konfigurasi.',
 'Konstruk tingkat tinggi':'Prosedur dua tahap terpisah, belum validasi eksternal penuh.',
 'Diagnostik tingkat tinggi':'Prosedur dua tahap terpisah, belum validasi eksternal penuh.',
 'VIF dimensi':'Diagnostik konstruk tingkat tinggi, belum validasi eksternal penuh.',
 'IPMA':'Skor berbasis skala teoritis sama dan bobot nonnegatif; bukan dampak kausal.',
 'IPMA indikator':'Kontribusi skor; bukan dampak kausal.',
 'Heterogenitas':'Campuran Gaussian pada skor tetap; bukan FIMIX-PLS yang telah divalidasi komersial.',
 'Segmen':'Eksplorasi kelompok laten; bukan segmen populasi yang telah dibuktikan.',
 'Segmen sistem':'Campuran Gaussian dengan keanggotaan bersama; bukan FIMIX-PLS terverifikasi.',
 'Stabilitas EM':'Optimum lokal dan segmen kecil perlu diperiksa.',
 'Endogenitas':'Diagnostik kopula eksperimental; tidak membuktikan atau meniadakan endogenitas.',
 'Jalur dengan kopula':'Koreksi kopula eksploratif dengan asumsi khusus.',
 'Redundansi':'Kriteria global terukur dan sesuai teori diperlukan.',
 'Ketahanan jalur':'Leave-one-out deskriptif; rentang bukan confidence interval.'
};
function scientificEvidence(stat,alpha,direction='any',tail='both',dir=null,boot=null){
 const b=stat?.[0],d=direction==='positive'?1:direction==='negative'?-1:0;
 const one=tail==='one',validDir=['positive','negative','any'].includes(direction)&&(!one||d!==0);
 const p=one?(d===1?dir?.[8]:d===-1?dir?.[9]:null):stat?.[3];
 const lo=one?(d===1?boot?.lowerOne:null):stat?.[4],hi=one?(d===-1?boot?.upperOne:null):stat?.[5];
 const compatible=Number.isFinite(b)&&(d===0||Math.sign(b)===d);
 const pv=validDir&&Number.isFinite(b)&&Number.isFinite(p)&&p>=0&&p<=1?compatible&&p<=alpha:null;
 const available=one?(d===1?Number.isFinite(lo):d===-1?Number.isFinite(hi):false):Number.isFinite(lo)&&Number.isFinite(hi)&&lo<=hi;
 const ci=validDir&&Number.isFinite(b)&&available?compatible&&(d===1?lo>0:d===-1?hi<0:lo>0||hi<0):null;
 return {p,lower:lo,upper:hi,pSupport:pv,ciSupport:ci,conflict:pv===null||ci===null?null:pv!==ci};
}
function scientificStage(name,hasInteraction){
 if(['Moderasi','Simple slopes','Model interaksi','Slope tambahan'].includes(name))return 'Tahap 2 · interaksi';
 if(['Mediasi termoderasi','Indeks mediasi termoderasi'].includes(name))return 'Kondisional · tahap 2 jika tersedia, tahap 1 lainnya';
 if(['Jalur','Efek','Mediasi','Uji arah','Kontrol','Konstruk'].includes(name))return hasInteraction?'Tahap 1 · tanpa produk interaksi':'PLS · tanpa interaksi';
 return '';
}
function scientificReports(project,result,reports){
 const alpha=(100-project.opt.ci)/100, comparisons=[],methodRows=[];
 const duplicate=reports.map(([name,data,note])=>{
  let stage=scientificStage(name,!!result.interaction),head=data[0],body=data.slice(1),caption=note||'';
  const exp=scientificExperimental[name]||(name.startsWith('CMB · ')&&name!=='CMB · Desain'?'Analisis sensitivitas atau diagnostik; bukan tes bebas CMB. CLC skor tetap berbeda dari CLC augmented asli.':'');
  if(exp){caption='STATUS: Eksperimental / diagnostik. '+exp+' '+caption;methodRows.push([name,'Eksperimental / diagnostik',exp]);}
  if(name==='Common method bias'||name==='Harman · PCA'){
   caption='STATUS: Diagnostik deskriptif, bukan tes bias metode. '+scientificCMBNote+' '+caption;
   if(name==='Common method bias')body=body.map(r=>[...r.slice(0,-1),!Number.isFinite(r[3])?'Tidak tersedia':r[3]>3.3?'Sinyal kolinearitas > 3,3':'Tidak melebihi acuan 3,3 (bukan bebas CMB)']);
   else body=body.map(r=>[...r.slice(0,-1),!Number.isFinite(r[3])?'Tidak tersedia':r[3]>50?'Konsentrasi varians > 50%':'Tidak melebihi acuan 50% (bukan bebas CMB)']);
   methodRows.push([name,'Diagnostik deskriptif','Tidak mendiagnosis ada/tidaknya CMB.']);
  }
  if(stage){
   caption=stage+'. '+caption;
   if(name==='Mediasi')caption+=' Pola CI adalah deskripsi tahap 1, bukan keputusan hipotesis kondisional.';
   if(name==='Efek')caption+=' Total mencakup seluruh jalur model termasuk efek pendamping jika ada.';
   // Append only, preserving existing positional consumers of the original data.
   head=[...head,'Tahap/model'];body=body.map(r=>[...r,stage]);
  }
  if(name==='Jalur'&&result.interaction){
   head=[...head,'Peran'];body=body.map((r,i)=>[...r,hierarchyEdge(project,...project.edges[i])?'Efek utama pendamping':'Jalur substantif / kontrol']);
   caption+=' Efek utama pendamping tidak diberi hipotesis langsung.';
  }
  if(name==='Mediasi'&&result.interaction){const paths=result.effects.filter(([t])=>t==='Tidak langsung');head=[...head,'Peran'];body=body.map((r,i)=>[...r,paths[i]?.[1].slice(1).some((b,j)=>hierarchyEdge(project,paths[i][1][j],b))?'Memuat efek pendamping; bukan hipotesis substantif':'Jalur substantif / kontrol']);}
  if(name==='Efek'&&result.interaction){
   head=[...head,'Peran'];body=body.map((r,i)=>{
    let [t,path]=result.effects[i],special=path.slice(1).some((b,j)=>hierarchyEdge(project,path[j],b));
    if(t==='Total'||t==='Total tidak langsung')special=result.effects.some(([kind,p])=>kind!=='Total'&&kind!=='Total tidak langsung'&&p[0]===path[0]&&p.at(-1)===path.at(-1)&&(t==='Total'||kind==='Tidak langsung')&&p.slice(1).some((b,j)=>hierarchyEdge(project,p[j],b)));
    return [...r,special?'Memuat efek pendamping; bukan hipotesis substantif':'Jalur substantif / kontrol'];
   });
  }
  if(['Efek','Moderasi','Simple slopes','Slope tambahan','Mediasi termoderasi','Indeks mediasi termoderasi'].includes(name)){
   const find=re=>head.findIndex(x=>re.test(x)),b=find(/^(β|b|Efek tidak langsung|Indeks per SD)$/),p=find(/^p \(normal\)$/),l=find(/^CI bawah/),u=find(/^CI atas/);
   if([b,p,l,u].every(i=>i>=0)){
    body.forEach(r=>{
     const e=scientificEvidence([r[b],null,null,r[p],r[l],r[u]],alpha);
     let label=r.slice(0,b).join(' · ');
     comparisons.push([name,label,stage,r[b],r[p],r[l],r[u],e.pSupport===null?'Tidak tersedia':e.pSupport?'p ≤ α':'p > α',e.ciSupport===null?'Tidak tersedia':e.ciSupport?'CI di luar nol':'CI memuat nol',e.conflict===null?'Tidak tersedia':e.conflict?'BERBEDA':'Selaras']);
    });
   }
  }
  if(exp||name==='Common method bias'||name==='Harman · PCA'){const status=exp?'Eksperimental / diagnostik':'Diagnostik deskriptif',limit=exp||'Tidak membuktikan ada/tidaknya CMB.';head=[...head,'Status metode','Batas interpretasi'];body=body.map(r=>[...r,status,limit]);}
  return [name,[head,...body],caption];
 });
 if(comparisons.length)duplicate.push(['Konsistensi inferensi',[['Sumber','Efek','Tahap/model','Estimasi','p (normal)','CI bawah','CI atas','Bukti p','Bukti CI','Kesesuaian'],...comparisons],'Pemeriksaan deskriptif dua sisi dari angka asli (α = '+alpha.toFixed(3)+'). p normal bukan p bootstrap empiris. CI persentil dan p normal dapat berbeda karena distribusi bootstrap tidak simetris. Jangan memilih metode setelah melihat hasil. Keputusan hipotesis hanya di laporan akademik dengan metode primer, arah dan jenis uji yang dikonfirmasi.']);
 if(methodRows.length)duplicate.push(['Status metode',[['Prosedur','Status','Batas interpretasi'],...methodRows],'Status berlaku pada implementasi ATLAS saat ini. Keberhasilan komputasi bukan bukti validitas eksternal.']);
 return duplicate;
}
