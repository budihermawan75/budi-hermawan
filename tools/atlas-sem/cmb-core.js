/* ATLAS SEM 0.99.6 Beta - optional, experimental marker diagnostics. Core PLS unchanged. */
const cmbChecklistQuestions=[
 'Prediktor dan luaran menggunakan sumber berbeda bila sesuai desain',
 'Pengukuran prediktor dan luaran dipisahkan secara waktu atau konteks',
 'Anonimitas/kerahasiaan dijelaskan kepada responden',
 'Redaksi item ditelaah untuk ambiguitas, kemiripan dan keinginan sosial',
 'Urutan blok/item ditata agar mengurangi isyarat jawaban bila sesuai',
 'Variabel penanda direncanakan sebelum pengumpulan data dan relevan dengan sumber metode'
]
function cmbZ(v){
 const m=mean(v),s=sd(v);if(!(s>1e-12&&Number.isFinite(s)))throw Error('Varians nol atau sangat kecil.')
 return v.map(x=>(x-m)/s)
}
function cmbResidual(y,M){
 const z=cmbZ(y),fit=regress(M,z),v=z.map((x,i)=>x-fit.intercept-sum(fit.beta.map((b,j)=>b*M[j][i])))
 if(!(sd(v)>1e-8)||fit.r>1-1e-10)throw Error('Marker menjelaskan hampir seluruh varians; koreksi tidak teridentifikasi.')
 return {v,r:Math.min(1,Math.max(0,fit.r))}
}
function cmbNormal(rand){return Math.sqrt(-2*Math.log(rand()))*Math.cos(2*Math.PI*rand())}
function cmbInput(P,a){
 if(!a||!Array.isArray(a.markers)||!Array.isArray(a.checks)||a.checks.length!==cmbChecklistQuestions.length||a.checks.some(x=>!['Ya','Tidak','Tidak diterapkan','Belum diketahui'].includes(x)))throw Error('Pengaturan CMB tidak valid.')
 if(!a.markers.length)return {checklist:true}
 if(!a.confirm||typeof a.rationale!=='string'||a.rationale.trim().length<10||a.rationale.length>500)throw Error('Konfirmasi dasar teoretis marker (minimal 10 karakter).')
 if(P.nodes.some(v=>v.control||v.mode==='B'||v.items.length<2))throw Error('Koreksi marker Beta dibatasi pada konstruk reflektif multi-item tanpa kontrol eksplisit. Diagnostik awal tetap tersedia.')
 if(P.mod&&P.mod.col!=null)throw Error('Marker Beta belum mendukung moderator kategori. Gunakan model linear tanpa moderator kategori.')
 if(!Number.isInteger(a.boot)||a.boot<100||a.boot>10000||!Number.isInteger(a.seed)||a.seed<0||a.seed>4294967295)throw Error('Bootstrap CMB 100–10.000 dan seed bilangan bulat 0–4294967295.')
 const J=P.nodes.flatMap(v=>v.items),m=a.markers
 if(J.length>100||P.nodes.length>25)throw Error('CMB Beta dibatasi 100 indikator model dan 25 konstruk.')
 if(!Array.isArray(m)||m.length<2||m.length>12||new Set(m).size!==m.length||m.some(j=>!Number.isInteger(j)||j<0||j>=P.cols.length||J.includes(j)))throw Error('Pilih 2–12 indikator marker terukur, berbeda dan di luar model.')
 const d=normalize(P),all=[...J,...m]
 if(all.some(j=>d.audit.text[j]||d.audit.outside[j]))throw Error('Indikator model/marker mengandung teks atau nilai di luar batas data. Periksa aturan dan skala.')
 const rows=d.rows.filter(r=>all.every(j=>Number.isFinite(r[j]))).map(r=>all.map(j=>r[j]))
 if(rows.length<Math.max(30,5*m.length,P.nodes.length+3))throw Error('Kasus lengkap terlalu sedikit untuk koreksi marker (minimum 30 dan 5 kali jumlah marker).')
 const nodes=P.nodes.map(v=>({...v,items:v.items.map(j=>J.indexOf(j))}))
 const base={...P,nodes,cols:J.map(j=>P.cols[j]),mod:null,rules:{...baseRules(),missing:'',method:'drop',min:'',max:''}}
 return {rows,base,J,m,excluded:P.rows.length-rows.length}
}
function cmbScore(ctx,f,anchor){
 const W=f.W.map((w,i)=>anchor&&dot(w,anchor[i])<0?w.map(x=>-x):w.slice())
 const U=ctx.B.map((b,i)=>cmbZ(ctx.X.map(row=>sum(b.map((j,k)=>W[i][k]*(row[j]-f.avg[j])/f.std[j])))))
 return {W,U}
}
function cmbEffects(ctx,U){
 const beta=ctx.par.map((p,i)=>p.length?regress(p.map(j=>U[j]),U[i]):null)
 const val=ctx.effects.map(([type,p])=>type==='Langsung'||type==='Tidak langsung'?p.slice(1).reduce((v,j,i)=>v*beta[j].beta[ctx.par[j].indexOf(p[i])],1):null)
 ctx.effects.forEach(([type,[i,j]],k)=>{if(type==='Total'||type==='Total tidak langsung')val[k]=sum(ctx.effects.map(([t,p],l)=>((t==='Tidak langsung'||type==='Total'&&t==='Langsung')&&p[0]===i&&p.at(-1)===j)?val[l]:0))})
 return {val,r2:beta.map(b=>b?b.r:null)}
}
function cmbEstimate(input,rows,seed,anchors,details=true){
 const {J,m,base}=input,raw=rows.map(r=>r.slice(0,J.length)),M=m.map((_,k)=>cmbZ(rows.map(r=>r[J.length+k])))
 const ctx=setup({...base,rows:raw}),f=ctx.fit(range(ctx.n)),b=cmbScore(ctx,f,anchors?.base)
 const cr=b.U.map(u=>cmbResidual(u,M)),c=cmbEffects(ctx,cr.map(o=>cmbZ(o.v)))
 const ir=J.map((_,j)=>cmbResidual(raw.map(r=>r[j]),M)),rand=rng(seed)
 const Y=raw.map((r,i)=>ir.map(o=>o.v[i]+Math.sqrt(o.r)*cmbNormal(rand)))
 const ic=setup({...base,rows:Y}),fi=ic.fit(range(ic.n)),is=cmbScore(ic,fi,anchors?.ilc||b.W)
 const B=cmbEffects(ctx,b.U),I=cmbEffects(ic,is.U)
 return {base:B,clc:c,ilc:I,constructR2:cr.map(o=>o.r),itemR2:ir.map(o=>o.r),anchors:{base:b.W,ilc:is.W},effects:ctx.effects,markerCorr:details?M.map(x=>M.map(y=>dot(x,y)/(rows.length-1))):null,diagnostics:details?cmbDiagnostics(base.nodes,f):null}
}
function cmbRun(P,a,progress=()=>{}){
 const d=cmbInput(P,a),checks=['CMB · Desain',[['Langkah pencegahan','Dilaporkan peneliti'],...cmbChecklistQuestions.map((v,i)=>[v,a.checks[i]])],'Checklist dokumentasi, bukan skor kelulusan. Tidak ada klaim bebas CMB. Podsakoff dkk. (2024).']
 if(d.checklist)return {out:[checks,['CMB · Status',[['Metode','Status'],['Marker','Tidak tersedia / tidak dipilih'],['CLC, ILC','Tidak dihitung']],'Jangan membuat marker dari indikator substantif. Full VIF dan Harman tetap merupakan diagnostik awal.']]}
 const point=cmbEstimate(d,d.rows,a.seed^0x4be9bc3a),labels=point.effects.map(([t,p])=>[t,p.map(j=>P.nodes[j].code).join(' → ')]),B=a.boot
 if(labels.length*B>1000000||2*d.rows.length*(d.J.length+d.m.length)**2*B>8e9)throw Error('Volume bootstrap CMB terlalu besar. Kurangi replikasi atau kompleksitas model.')
 const random=rng(a.seed),noise=rng(a.seed^0x87af1d2e),n=d.rows.length,draws=labels.map(()=>[[],[],[],[],[]]),bad=0,fail={}
 for(let b=0;b<B;b++){
  const rows=range(n).map(()=>d.rows[Math.floor(random()*n)]),s=Math.floor(noise()*4294967296)
  try{
   const x=cmbEstimate(d,rows,s,point.anchors,false)
   labels.forEach((_,i)=>{const u=x.base.val[i],v=x.clc.val[i],w=x.ilc.val[i];[u,v,w,v-u,w-u].forEach((z,j)=>{if(!Number.isFinite(z))throw Error('Koefisien tidak terdefinisi.');draws[i][j].push(z)})})
  }catch(e){bad++;fail[e.message]=(fail[e.message]||0)+1}
  if(b%10===0)progress(b+1)
 }
 if(bad>B*.05)throw Error('Bootstrap berpasangan gagal '+bad+'/'+B+' (>5%). '+Object.entries(fail).map(v=>v.join(': ')).join('; '))
 const tail=(100-P.opt.ci)/200,ci=v=>{v.sort((x,y)=>x-y);return [quantile(v,tail),quantile(v,1-tail)]},sig=v=>v[0]>0?'Positif':v[1]<0?'Negatif':'CI memuat nol'
 const note='N = '+n+'; '+(B-bad)+'/'+B+' bootstrap berpasangan valid, CI persentil '+P.opt.ci+'%; seed '+a.seed+'. Sampel sama untuk semua metode; bobot PLS diestimasi ulang per sampel. CLC memakai skor PLS tetap dalam tiap sampel, bukan CLC augmented PLS asli. ILC memakai residu + √R² × N(0,1) independen pada indikator terstandar. Hasil bersifat sensitivitas, bukan bukti bebas CMB. Tahap pertama tanpa interaksi. CLC tidak mengoreksi metrik pengukuran; ILC mengulang estimasi pengukuran.'
 const values=[],delta=[]
 labels.forEach((l,i)=>{
  const [u,v,w]=[point.base.val[i],point.clc.val[i],point.ilc.val[i]],s=draws[i].map(ci)
  values.push([...l,u,v,w,...s[0],...s[1],...s[2],sig(s[0]),sig(s[1]),sig(s[2])])
  delta.push([...l,v-u,...s[3],w-u,...s[4],sig(s[3]),sig(s[4])])
 })
 const markerR=[['Objek','R² proyeksi marker','Jenis'],...point.constructR2.map((v,i)=>[P.nodes[i].code,v,'Skor konstruk']),...point.itemR2.map((v,i)=>[P.cols[d.J[i]],v,'Indikator'])]
 const out=[checks,['CMB · Status',[['Parameter','Nilai'],['N kasus lengkap',n],['Baris dikeluarkan',d.excluded],['Marker terukur',d.m.map(j=>P.cols[j]).join(', ')],['Alasan peneliti',a.rationale],['Seed',a.seed],['Bootstrap diminta',B],['Bootstrap valid',B-bad],['Kegagalan',JSON.stringify(fail)],['Metode','CLC varian skor tetap; ILC residu + galat acak'],['Moderasi','Tahap pertama tanpa interaksi'],['Data','Listwise untuk model dan marker, tanpa imputasi']],'Marker harus dirancang untuk menangkap metode yang sama dan tidak berkaitan substantif. R² proyeksi dapat memuat hubungan substantif; tidak boleh disebut persentase bias.'],
 ['CMB · Diagnostik sampel',[['Konstruk','Full VIF','Sinyal'],...point.diagnostics.full.map((v,i)=>[P.nodes[i].code,v[1],v[2]]),['Harman PCA (%)',point.diagnostics.share,'Deskriptif saja']],'Sampel identik dengan CLC/ILC, bukan otomatis sampel analisis utama. VIF > 3,3 adalah sinyal kolinearitas, bukan bukti CMB; PCA tidak mengukur bias.'],
 ['CMB · Korelasi marker',[['Marker',...d.m.map(j=>P.cols[j])],...point.markerCorr.map((r,i)=>[P.cols[d.m[i]],...r])],'Periksa kesamaan metode, varians dan kolinearitas. Korelasi bukan bukti validitas marker.'],
 ['CMB · Proyeksi marker',markerR,'R² regresi skor/indikator terstandar pada seluruh indikator marker terstandar, dengan intersep. Nilai tinggi patut ditelaah; bukan estimasi persentase CMB.'],
 ['CMB · Sensitivitas jalur',[['Jenis','Jalur','β awal','β CLC','β ILC','Awal CI bawah','Awal CI atas','CLC CI bawah','CLC CI atas','ILC CI bawah','ILC CI atas','Awal','CLC','ILC'],...values],note],
 ['CMB · Perubahan berpasangan',[['Jenis','Jalur','Δ CLC','CLC Δ CI bawah','CLC Δ CI atas','Δ ILC','ILC Δ CI bawah','ILC Δ CI atas','Status Δ CLC','Status Δ ILC'],...delta],note+' Δ = koreksi − awal. CI Δ yang memuat nol bukan bukti ketiadaan CMB.'],
 ['CMB · R²',[['Konstruk','R² awal','R² CLC','R² ILC'],...P.nodes.map((v,i)=>[v.code,point.base.r2[i],point.clc.r2[i],point.ilc.r2[i]]).filter(r=>r[1]!=null)],note]]
 return {out}
}
