function shuffle(a,rand){for(let i=a.length-1;i>0;i--){let j=Math.floor(rand()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
function standard(x){let m=mean(x),s=sd(x);if(!(s>0))throw Error('Varians nol.');return x.map(v=>(v-m)/s)}
function correlation(a,b){return dot(standard(a),standard(b))/(a.length-1)}
function projected(ctx,f,X=ctx.X){return ctx.B.map((b,i)=>X.map(row=>sum(b.map((j,k)=>f.W[i][k]*(row[j]-f.avg[j])/f.std[j]))))}
function advanced(P){
 if(P.task==='cmb')return cmbRun(P,P.analysis,i=>postMessage({progress:i}))
 let a=P.analysis,rand=rng(P.opt.seed),out=[],names=P.nodes.map(v=>v.code),ctx=setup(P),{J,B,par,X,n,data}=ctx,K=range(B.length),idx=range(n),f=ctx.fit(idx),Z=projected(ctx,f),target=a.target
 if(P.mod&&!['hoc','plsc'].includes(P.task)){
 // Preserve row selection but avoid fitting an unrelated interaction in folds and subgroups.
 let base=setup({...P,mod:null,rows:data.rows,rules:{...data.rules,missing:'',method:'drop'}})
 ctx.fit=base.fit
 }
 let add=(s,h,r,t)=>out.push([s,[h,...r],t+' · N = '+(P.task==='groups'?data.rows.filter(r=>r[a.col]!=null&&[a.g1,a.g2].includes(String(r[a.col]))).length:n)+' · seed '+P.opt.seed])
 if(P.task==='hoc'||P.task==='plsc'){
 if(P.mod)throw Error('Gunakan model tanpa interaksi untuk prosedur ini.')
 const hoc=P.task==='hoc',dim=a.dim||[],code=a.code||'HOC',mode=a.hmode||'B'
 let original,weights,paths,labels,stageInfo
 if(hoc){
 if(dim.length<2||dim.length>=K.length||new Set(dim).size!==dim.length||dim.some(i=>!K.includes(i))||!['A','B'].includes(mode)||!code.trim()||names.includes(code))throw Error('Pilih minimal dua dimensi, satu konstruk luar dan kode baru.')
 let neighbors=i=>JSON.stringify([par[i],K.filter(j=>par[j].includes(i))])
 if(dim.some(i=>neighbors(i)!==neighbors(dim[0])))throw Error('Setiap dimensi harus mempunyai jalur masuk dan keluar yang sama pada tahap pertama. Jangan menghubungkan dimensi satu sama lain.')
 }else if(P.nodes.some(v=>v.mode==='B'||v.items.length<2))throw Error('Koreksi memerlukan konstruk reflektif multi-item.')
 const estimate=ids=>{
 let r=ids===idx?f:ctx.fit(ids)
 if(!hoc){
 let rho=r.quality.map(q=>q[1])
 if(rho.some(v=>!(v>0&&v<=1)))throw Error('ρA di luar (0,1].')
 let C=r.C.map((row,i)=>row.map((v,j)=>i===j?1:v*Math.sign(dot(f.W[i],r.W[i]))*Math.sign(dot(f.W[j],r.W[j]))/Math.sqrt(rho[i]*rho[j])))
 solve(C,K.map(()=>1))
 let b=par.map((p,i)=>solve(p.map(j=>p.map(k=>C[j][k])),p.map(j=>C[i][j])))
 return P.edges.map(([i,j])=>b[j][par[j].indexOf(i)])
 }
 let outside=K.filter(i=>!dim.includes(i)),map=i=>dim.includes(i)?0:outside.indexOf(i)+1
 let edges=Array.from(new Map(P.edges.map(e=>e.map(map)).map(e=>[e.join(),e])).values())
 let z=projected(ctx,r,ids.map(i=>X[i]))
 let rows=ids.map((i,u)=>[...dim.map(j=>z[j][u]*(dot(r.W[j],f.W[j])<0?-1:1)),...X[i]])
 let nodes=[{code,items:range(dim.length),mode},...outside.map(i=>({...P.nodes[i],items:B[i].map(j=>dim.length+j)}))]
 let stage=setup({cols:dim.map(j=>names[j]).concat(J.map(j=>P.cols[j])),nodes,edges,opt:P.opt,rows,rules:{missing:''}})
 let v=stage.fit(idx)
 if(!weights){stageInfo={q:v.quality[0],iv:v.iv.filter(row=>row[0]===0),r:v.r2,nodes};weights=v.W;paths=edges.map(e=>e.map(i=>nodes[i].code).join(' → '))}
 let sign=v.W.map((w,j)=>dot(w,weights[j])<0?-1:1)
 return [...edges.map(([i,j],k)=>v.struct[k][0]*sign[i]*sign[j]),...v.W[0].map(w=>w*sign[0]),...v.L[0].slice(0,dim.length).map(l=>l*sign[0])]
 }
 original=estimate(idx)
 labels=hoc?[...paths,...dim.map(j=>'Bobot · '+names[j]),...dim.map(j=>'Loading · '+names[j])]:P.edges.map(e=>e.map(i=>names[i]).join(' → '))
 let draws=original.map(()=>[]),bad=0,why={},boot=P.opt.boot,tail=(100-P.opt.ci)/200
 if(boot*labels.length>12000000)throw Error('Kurangi ukuran model atau replikasi.')
 for(let i=0;i<boot;i++){
 try{let v=estimate(idx.map(()=>Math.floor(rand()*n)))
 if(!v.every(Number.isFinite))throw Error('Estimasi nonfinit')
 v.forEach((x,j)=>draws[j].push(x))
 }catch(e){bad++;why[e.message]=(why[e.message]||0)+1}
 if(i%25===0)postMessage({progress:i})
 }
 let ok=bad<=boot*.05
 add(hoc?'Konstruk tingkat tinggi':'Bootstrap PLSc',['Parameter','Estimasi','SE','CI bawah','CI atas','B valid'],draws.map((r,i)=>{r.sort((a,b)=>a-b);return [labels[i],original[i],ok?sd(r):null,ok?quantile(r,tail):null,ok?quantile(r,1-tail):null,r.length]}),(hoc?'Dua tahap terpisah. '+code+' ('+mode+') dibentuk dari '+dim.map(i=>names[i]).join(', ')+'. Kedua tahap diestimasi ulang.':'Koreksi atenuasi jalur berbasis ρA. Estimasi dan koreksi diulang pada setiap sampel.')+' CI persentil '+P.opt.ci+'%. '+bad+' dari '+boot+' gagal. '+(ok?'':'CI dan SE ditahan karena kegagalan di atas 5%. ')+Object.entries(why).map(([s,v])=>s+' ('+v+')').join(', '))
 if(hoc){
 let {q,iv,r,nodes}=stageInfo
 add('Diagnostik tingkat tinggi',['Konstruk','Mode','Alpha','ρA','ρC','AVE','R² tahap 2'],nodes.map((node,i)=>[node.code,i===0?mode:node.mode||'A',...(i===0?q.slice(0,4):[null,null,null,null]),r[i]]),'Reliabilitas dan AVE hanya untuk konstruk baru Mode A. R² ditampilkan untuk setiap konstruk endogen tahap kedua.')
 if(mode==='B')add('VIF dimensi',['Dimensi','VIF'],iv.map(([_,j,v])=>[names[dim[j]],v]),'VIF dari skor dimensi dalam blok tingkat tinggi formatif.')
 }
 }
 if(P.task==='scores'){
 add('Skor',['Baris sumber',...names],idx.map(i=>[data.audit.kept[i]+1,...Z.map(z=>z[i])]),'Skor sampel tahap pertama. Kolom pertama adalah nomor urut responden sebelum seleksi.')
 }
 if(P.task==='redundancy'){
 if(P.nodes[target]?.mode!=='B'||J.includes(a.col))throw Error('Pilih blok Mode B dan kriteria terpisah.')
 let j=a.col,yy=data.rows.map(r=>r[j])
 if(!yy.every(Number.isFinite))throw Error('Ukuran global harus numerik dan lengkap untuk seluruh sampel analisis.')
 let wp=B[target].map(()=>1),Y=standard(yy)
 let block=B[target].map(k=>standard(X.map(r=>r[k])))
 let w=regress(block,Y),score=Y.map((_,i)=>dot(w.beta,block.map(b=>b[i])))
 add('Redundansi',['Konstruk','Ukuran global','Koefisien','R²'],[[names[target],P.cols[j],correlation(score,Y),w.r]],'Model terpisah Mode B ke satu kriteria global. Pastikan keduanya mewakili konsep yang sama. Tinjau koefisien sekitar 0,70 atau lebih.')
 }
 if(P.task==='fit'){
 if(P.nodes.some(v=>v.mode==='B'||v.items.length<2))throw Error('SRMR dan PLSc memerlukan blok reflektif multi-item.')
 let metrics=fitDiagnostics(ctx,f)
 add('SRMR',['Model','SRMR','Pasangan termasuk diagonal','Maks. |residu|'],metrics.map(z=>[z.label,z.value,z.count,z.max]),'Korelasi indikator reflektif, diagonal residu nol. Jenuh memakai korelasi antarskor. Terestimasi mengikuti jalur tahap 1 dengan gangguan tak berkorelasi. Nilai kecil tidak membuktikan model benar.')
 add('Residu SRMR',['Model','Item A','Item B','Diamati','Implikasi','Residu'],metrics.flatMap(z=>z.top.map(([i,j,x,y,d])=>[z.label,P.cols[J[i]],P.cols[J[j]],x,y,d])),'Sepuluh selisih absolut terbesar per model. Residu bertanda = diamati − implikasi. Telaah isi indikator sebelum mengubah model.')
 try{
 let rho=f.quality.map(q=>q[1])
 if(rho.some(v=>!(v>0&&v<=1)))throw Error('ρA di luar (0,1].')
 let C=f.C.map((r,i)=>r.map((v,j)=>i==j?1:v/Math.sqrt(rho[i]*rho[j])))
 solve(C,K.map(()=>1))
 let b=par.map((p,i)=>solve(p.map(j=>p.map(k=>C[j][k])),p.map(j=>C[i][j])))
 add('Koreksi PLSc',['Jalur','PLS','Setelah koreksi'],P.edges.map(([i,j],k)=>[names[i]+' → '+names[j],f.struct[k][0],b[j][par[j].indexOf(i)]]),'Eksperimental. Koreksi atenuasi berbasis ρA pada korelasi konstruk sebelum OLS. Hanya koefisien jalur, tanpa inferensi PLSc.')
 }catch(e){add('Koreksi PLSc',['Status','Alasan'],[['Tidak tersedia',e.message]],'SRMR tetap menggunakan estimasi PLS awal.')}
 }
 if(P.task==='ipma'){
 if(data.rules.min===''||data.rules.max==='')throw Error('Tetapkan batas teoretis skala yang sama di Pemeriksaan.')
 if(f.W.flat().some(x=>x<0))throw Error('Bobot negatif. Periksa pengodean balik sebelum IPMA.')
 let lo=+data.rules.min,hi=+data.rules.max,perf=B.map((b,i)=>{
 let w=b.map((j,k)=>f.W[i][k]/f.std[j]);return X.map(r=>100*dot(w,b.map(j=>r[j]-lo))/sum(w)/(hi-lo))
 })
 let rows=[],detail=[]
 for(let i of K){let total=0,has=false;ctx.effects.forEach(([t,p],j)=>{if(!t.startsWith('Total')&&p[0]===i&&p.at(-1)===target){total+=f.values[j];has=true}})
 if(has){
 let imp=total*sd(perf[target])/sd(perf[i]),weights=B[i].map((j,k)=>f.W[i][k]/f.std[j])
 rows.push([names[i],imp,mean(perf[i])])
 B[i].forEach((j,k)=>{let share=weights[k]/sum(weights);detail.push([names[i],P.cols[J[j]],share,share*imp,100*(f.avg[j]-lo)/(hi-lo)])})
 }}
 add('IPMA',['Prediktor','Kepentingan','Kinerja (0–100)'],rows.sort((a,b)=>b[1]-a[1]),'Target '+names[target]+'. Efek total tak baku pada skor berskala 0–100. Semua indikator harus searah dan memiliki rentang sama.')
 add('IPMA indikator',['Kode','Item','Bobot relatif','Kepentingan','Kinerja (0–100)'],detail,'Kontribusi linear tiap item pada kepentingan konstruk. Bobot relatif dihitung dari bobot luar dibagi SD item lalu dinormalisasi per blok. Hindari klaim kausal.')
 }
 if(P.task==='groups'){
 let labels=data.rows.map(r=>r[a.col]==null?null:String(r[a.col])),I=idx.filter(i=>labels[i]===a.g1),H=idx.filter(i=>labels[i]===a.g2),pool=I.concat(H),n1=I.length
 if(a.g1===a.g2||Math.min(I.length,H.length)<5)throw Error('Pilih dua kelompok berbeda dengan minimal lima kasus lengkap per kelompok. Periksa kecukupan sampel secara terpisah.')
 if(data.audit.imputed)throw Error('Gunakan kasus lengkap untuk permutasi kelompok.')
 let V=J.map((_,j)=>standard(pool.map(i=>X[i][j]))),mult=(w,i)=>pool.map((_,u)=>sum(B[i].map((j,k)=>V[j][u]*w[k])))
 const estimate=order=>{
 let g=order.slice(0,n1),h=order.slice(n1),l=ctx.fit(g),r=ctx.fit(h)
 let mic=K.map(i=>{
 let x=standard(mult(l.W[i],i)),y=standard(mult(r.W[i],i)),A=g.map(j=>x[j]),D=h.map(j=>y[j])
 return [correlation(x,y),mean(A)-mean(D),Math.log(sq(sd(A))/sq(sd(D)))]
 })
 return {mic,paths:P.edges.map((_,j)=>[l.struct[j][0],r.struct[j][0],l.struct[j][0]-r.struct[j][0]])}
 }
 let org,arr=[],pooled=setup({...P,mod:null,rows:pool.map(i=>P.rows[data.audit.kept[i]])})
 ctx.fit=pooled.fit
 org=estimate(range(pool.length))
 let skipped=0
 for(let h=0;h<a.perm;h++){
 try{arr.push(estimate(shuffle(range(pool.length),rand)))}catch(e){if(++skipped>a.perm*.05)throw Error('Lebih dari 5% permutasi gagal. '+e.message)}
 if(h%20==0)postMessage({progress:h})}

 let quant=(i,k,p)=>quantile(arr.map(z=>z.mic[i][k]).sort((a,b)=>a-b),p),ok=K.map(i=>org.mic[i][0]>=quant(i,0,.05)-1e-10)
 let info=a.g1+' (n='+I.length+') vs '+a.g2+' (n='+H.length+'). '+arr.length+' dari '+a.perm+' permutasi valid. Konfigurasi dikonfirmasi pengguna. Selisih A − B. Taraf 5%.'
 add('MICOM',['Kode','c','P5','Δ mean','P2,5','P97,5','Log rasio varians','P2,5','P97,5','Invariansi'],K.map(i=>{let [c,d,v]=org.mic[i],u=[quant(i,1,.025),quant(i,1,.975)],w=[quant(i,2,.025),quant(i,2,.975)];return [names[i],c,quant(i,0,.05),d,...u,v,...w,!ok[i]?'Tidak tercapai':d>=u[0]&&d<=u[1]&&v>=w[0]&&v<=w[1]?'Penuh':'Parsial']}),info+' Skor diproyeksikan pada data gabungan baku. Tahap 3 hanya ditafsirkan jika tahap 2 terpenuhi.')
 add('MGA',['Jalur','β A','β B','Δ β','p dua sisi','Kelayakan'],P.edges.map(([i,j],k)=>[names[i]+' → '+names[j],...org.paths[k],(1+arr.filter(v=>Math.abs(v.paths[k][2])>=Math.abs(org.paths[k][2])).length)/(arr.length+1),[j,...par[j]].every(v=>ok[v])?'Dapat ditelaah':'Jangan bandingkan']),info+' Uji permutasi dua sisi, tanpa koreksi perbandingan berganda.')
 add('Uji komposisi',['Konstruk','c','p kiri','B valid','Gagal'],K.map(i=>[names[i],org.mic[i][0],(1+arr.filter(u=>u.mic[i][0]<=org.mic[i][0]+1e-12).length)/(arr.length+1),arr.length,skipped]),info+' Probabilitas empiris c permutasi ≤ c teramati, dengan koreksi +1. Tahap konfigurasi diperiksa oleh peneliti.')
 }
 if(P.task==='cv'){
 if(data.audit.imputed)throw Error('Gunakan kasus lengkap untuk mencegah kebocoran data pada validasi silang.')
 if(P.nodes[target].mode==='B')throw Error('Pilih target reflektif.')
 let pre=par[target],F=pre.flatMap(j=>B[j]),T=B[target],folds=a.folds,reps=a.reps
 if(n<folds*2)throw Error('Pilih lebih sedikit lipatan.')
 let foldsOut=[],record=T.map(()=>idx.map(()=>[0,0,0,0]))
 for(let rep=0;rep<reps;rep++){
 let order=shuffle(range(n),rand)
 for(let h=0;h<folds;h++){
 let train=order.filter((_,i)=>i%folds!=h),test=order.filter((_,i)=>i%folds==h)
 let delta=[],r=ctx.fit(train),scores=projected(ctx,r,test.map(i=>X[i])),coef=pre.map(j=>r.struct[P.edges.findIndex(([x,y])=>x===j&&y===target)][0])
 T.forEach((j,k)=>{
 let lm=regress(F.map(c=>train.map(i=>X[i][c])),train.map(i=>X[i][j]))
 test.forEach((i,t)=>{
 let v=X[i][j],u=record[k][i],pred=r.avg[j]+r.std[j]*r.L[target][j]*dot(coef,pre.map(c=>scores[c][t]))
 delta.push([sq(v-pred),sq(v-r.avg[j]),sq(v-lm.intercept-dot(lm.beta,F.map(c=>X[i][c])))])
 u[0]+=sq(v-pred)/reps;u[1]+=Math.abs(v-pred)/reps;u[2]+=sq(v-r.avg[j])/reps;u[3]+=sq(v-lm.intercept-dot(lm.beta,F.map(c=>X[i][c])))/reps
 })
 })
 let mm=range(3).map(j=>mean(delta.map(r=>r[j])))
 foldsOut.push([rep+1,h+1,train.length,test.length,...mm,mm[0]-mm[1],mm[0]-mm[2]])
 postMessage({progress:rep*folds+h})
 }}
 let note=names[target]+' · '+folds+' lipatan × '+reps+' pengulangan. Prediktor langsung, standardisasi dan estimasi ulang di data latih.'
 add('PLSpredict',['Indikator','RMSE PLS','MAE PLS','RMSE rerata','RMSE LM','Q²predict'],record.map((rows,k)=>{let [p,m,b,l]=range(4).map(h=>mean(rows.map(r=>r[h])));return [P.cols[J[T[k]]],Math.sqrt(p),m,Math.sqrt(b),Math.sqrt(l),1-p/b]}),note)
 add('CVPAT',['Pembanding','Δ MSE','t berpasangan','p kiri'],[2,3].map(j=>{
 let d=idx.map(i=>mean(record.map(r=>r[i][0]-r[i][j]))),t=sd(d)>1e-12*Math.max(Number.MIN_VALUE,mean(record.flat().map(r=>r[0])))?mean(d)/sd(d)*Math.sqrt(n):null
 return [j===2?'Rerata':'Linear',mean(d),t,student(t,n-1)]
 }),note+' Eksperimental. Selisih kerugian kuadrat dirata-ratakan per responden, lalu diuji berpasangan. Nilai negatif menguntungkan PLS. Jika selisih praktis konstan, t dan p tidak tersedia. Dependensi antar-lipatan dapat memengaruhi inferensi.')
 add('Galat per lipatan',['Ulang','Lipatan','N latih','N uji','MSE PLS','MSE rerata','MSE LM','Δ rerata','Δ LM'],foldsOut,note+' Periksa konsistensi tanda selisih di setiap lipatan. Lipatan bukan observasi independen.')
 add('Sensitivitas prediksi',['Ulang','Δ MSE rerata','Δ MSE LM'],range(reps).map(i=>{let v=foldsOut.filter(r=>r[0]===i+1);return [i+1,...[7,8].map(j=>sum(v.map(r=>r[j]*r[3]))/n)]}),note+' Rerata dibobot menurut ukuran sampel uji. Angka negatif menguntungkan PLS.')
 }
 if(P.task==='mix'){
 let all=a.scope==='all',targets=all?K.filter(j=>par[j].length):[target],predictors=par[targets[0]],starts=a.starts??20,max=a.segments??3
 if(!predictors?.length||![2,3,4].includes(max)||![10,20,40].includes(starts))throw Error('Periksa target, jumlah segmen dan jumlah inisialisasi.')
 let equations=targets.map(j=>({cols:par[j].map(i=>Z[i]),y:Z[j]}))
 let runs=range(max).map(i=>mixture(equations[0].cols,equations[0].y,rand,i+1,starts,equations))
 let valid=runs.filter(g=>g.parts),best=valid.reduce((u,v)=>v.bic<u.bic?v:u)
 let note='Target '+targets.map(j=>names[j]).join(', ')+'. Skor tahap pertama tetap. Regresi Gaussian per segmen. BIC terkecil di antara solusi tersedia pada K = '+best.k+'. '+(valid.length<2?'Tidak tersedia pembanding yang stabil. ':'')+'Periksa segmen kecil, pengulangan optimum dan ketidakpastian klasifikasi. Hindari menyimpulkan jumlah kelompok populasi dari BIC saja.'
 add('Heterogenitas',['K','Log L','Parameter','AIC','BIC','Δ BIC','Entropi relatif','Konvergen','Percobaan','Optimum berulang','Iterasi terbaik'],runs.map(g=>[g.k,g.ll,g.q,g.aic,g.bic,g.parts?g.bic-best.bic:null,g.entropy,g.ok,g.trials,g.hits,g.it]),note)
 if(all)add('Segmen sistem',['K','Segmen','N efektif','Proporsi','N modal','Tujuan','Intersep','Prediktor','Koefisien','Varians residual'],valid.flatMap(g=>g.parts.flatMap((v,i)=>v.fits.flatMap(({beta,v:variance},t)=>par[targets[t]].map((pred,j)=>[g.k,i+1,v.mass,v.mass/n,v.modal,names[targets[t]],beta[0],names[pred],beta[j+1],variance])))),'Keanggotaan bersama di seluruh persamaan struktural. Varians residual per persamaan dan segmen. Skor tahap pertama tetap. Baris dalam segmen yang sama berbagi ukuran dan proporsi. Tidak ada uji signifikansi segmen.')
 else add('Segmen',['K','Segmen','N efektif','Proporsi','N modal','Intersep',...predictors.map(j=>names[j]),'Varians residual'],valid.flatMap(g=>g.parts.map((v,i)=>[g.k,i+1,v.mass,v.mass/n,v.modal,...v.beta,v.v])),'Target '+names[target]+'. Nomor segmen diurutkan menurut koefisien prediktor pertama dalam setiap K. N efektif menjumlahkan probabilitas posterior, N modal menghitung probabilitas tertinggi. Tanpa inferensi per segmen.')
 add('Stabilitas EM',['K','Keterangan','Inisialisasi gagal'],runs.map(g=>[g.k,g.parts?(g.k===1?'Model acuan':g.hits<2?'Optimum belum terulang':g.parts.some(p=>p.mass/n<.05)?'Segmen di bawah 5%':'Optimum terulang'):'Tanpa solusi',Object.entries(g.fail).map(([k,v])=>k+' ('+v+')').join(', ')||'—']),'EM maksimum 500 iterasi. Toleransi perubahan log L 10⁻⁶. Optimum dihitung berulang dalam jarak 10⁻⁴. Batas 5% merupakan tanda peringatan internal. Implementasi eksploratif, belum diuji silang terhadap FIMIX-PLS komersial.')
 }
 if(P.task==='endo'){
 let predictors=par[target],j=a.predictor
 if(!predictors.includes(j))throw Error('Pilih prediktor langsung.')
 let x=standard(Z[j]).map(v=>v*Math.sqrt(n/(n-1))),jb=n/6*(sq(mean(x.map(z=>z**3)))+sq(mean(x.map(z=>z**4))-3)/4)
 if(jb<5.991)throw Error('Normalitas skor tidak ditolak oleh skrining Jarque–Bera 5%. Diagnostik kopula tidak dilanjutkan.')
 let withC=(z)=>regress([...predictors.map(i=>z[i]),copula(z[j])],z[target]).beta,v=withC(Z),r=[],adjusted=[]
 for(let h=0;h<P.opt.boot;h++){
 let ids=idx.map(()=>Math.floor(rand()*n))
 try{let temp=ctx.fit(ids),sc=projected(ctx,temp,ids.map(i=>X[i])).map((s,k)=>dot(temp.W[k],f.W[k])<0?s.map(v=>-v):s);let b=withC(sc);r.push(b.at(-1));adjusted.push(b[predictors.indexOf(j)])}catch{}
 if(h%50==0)postMessage({progress:h})
 }
 if(r.length<.95*P.opt.boot)throw Error('Lebih dari 5% replikasi kopula gagal.')
 r.sort((a,b)=>a-b);adjusted.sort((a,b)=>a-b)
 add('Endogenitas',['Jalur','JB','β awal','β dengan kopula','Koef. kopula','P2,5','P97,5','B valid'],[[names[j]+' → '+names[target],jb,f.struct[P.edges.findIndex(([u,v])=>u===j&&v===target)][0],v[predictors.indexOf(j)],v.at(-1),quantile(r,.025),quantile(r,.975),r.length]],'Diagnostik eksploratif satu prediktor kontinu nonnormal. Kopula Gaussian memakai peringkat tengah dan CI 95%. Asumsi distribusi galat dan kopula harus dinilai secara substantif. Hasil tidak membuktikan atau meniadakan endogenitas.')
 add('Jalur dengan kopula',['Jalur','β terkoreksi','SE','CI bawah','CI atas','B valid','Gagal'],[[names[j]+' → '+names[target],v[predictors.indexOf(j)],sd(adjusted),quantile(adjusted,(100-P.opt.ci)/200),quantile(adjusted,(100+P.opt.ci)/200),r.length,P.opt.boot-r.length]],'CI persentil '+P.opt.ci+'% untuk koefisien prediktor setelah menambahkan kopula. Tabel Endogenitas menggunakan CI 95% untuk kopula itu sendiri.')
 }
 if(P.task==='robust'){
 let stats=P.edges.map(()=>[]),failed=0
 if(n<5)throw Error('Kasus terlalu sedikit untuk pemeriksaan sensitivitas.')
 if(data.audit.imputed)throw Error('Gunakan kasus lengkap agar baris yang ditinggalkan tidak ikut membentuk nilai imputasi.')
 for(let j=0;j<n;j++){
 try{let v=ctx.fit(idx.filter(i=>i!==j)),sign=v.W.map((w,i)=>dot(w,f.W[i])<0?-1:1)
 P.edges.forEach(([x,y],i)=>stats[i].push(v.struct[i][0]*sign[x]*sign[y]))}
 catch(e){if(++failed>n*.05)throw Error('Lebih dari 5% estimasi gagal. '+e.message)}
 if(j%10===0)postMessage({progress:j})
 }
 add('Ketahanan jalur',['Jalur','β','Min','Maks','Maks |Δβ|','Tanda berubah','N valid','Gagal'],stats.map((v,i)=>{let b=f.struct[i][0];return [P.edges[i].map(j=>names[j]).join(' → '),b,v.reduce((a,x)=>Math.min(a,x)),v.reduce((a,x)=>Math.max(a,x)),v.reduce((a,x)=>Math.max(a,Math.abs(x-b)),0),v.filter(x=>x*b<0).length,v.length,failed]}),'Estimasi ulang model utama dengan mengeluarkan satu observasi bergantian. Tidak ada baris dihapus dari proyek. Rentang bukan interval kepercayaan.')
 }
 if(!out.length)throw Error('Pilih analisis.')
 return {out}
}
function student(t,v){
 if(!Number.isFinite(t))return null
 let s=0,z=Math.atan(Math.abs(t)/Math.sqrt(v)),n=512
 for(let i=0;i<=n;i++)s+=(i==0||i==n?1:i%2?4:2)*Math.cos(i*z/n)**(v-1)
 let c=v%2?1/Math.PI:.5
 for(let i=v%2?1:2;i<v;i+=2)c*=(i+1)/i
 return Math.max(0,Math.min(1,.5+Math.sign(t)*c*s*z/(3*n)))
}
function normalCDF99(x){
 let term=x,s=x
 for(let k=3;k<251;k+=2){term*=x*x/k;let v=s+term;if(v===s)break;s=v}
 return .5+s*Math.exp(-x*x/2)/Math.sqrt(2*Math.PI)
}
function copula(x){
 let order=range(x.length).sort((a,b)=>x[a]-x[b]),out=[],distinct=0
 for(let i=0,j;i<x.length;i=j){
 j=i+1;while(j<x.length&&x[order[j]]===x[order[i]])j++
 let p=(i+j)/2/x.length,l=-7,h=7
 for(let k=0;k<48;k++){let m=(l+h)/2;if(normalCDF99(m)<p)l=m;else h=m}
 for(let k=i;k<j;k++)out[order[k]]=(l+h)/2
 distinct++
 }
 if(distinct<10)throw Error('Skor terlalu diskret untuk diagnostik kopula.')
 return out
}
function fitDiagnostics(ctx,f){
 const {B,J,par,data}=ctx,K=range(B.length),owner=J.map((_,j)=>B.findIndex(b=>b.includes(j)))
 const T=K.map(i=>K.map(j=>+(i===j)))
 for(let [h,[i,j]] of data.edges.entries())T[j][i]=f.struct[h][0]
 // Total paths by recursion for a DAG, with unit self effects.
 const paths=[]
 function row(i){
 if(paths[i])return paths[i]
 return paths[i]=K.map(j=>+(i===j)+sum(par[i].map(u=>T[i][u]*row(u)[j])))
 }
 const A=K.map(row),omega=K.map(i=>K.map(j=>!par[i].length&&!par[j].length?f.C[i][j]:i===j?1-f.r2[i]:0))
 const C=A.map((a,i)=>{let v=mul(omega,a);return A.map((b,j)=>i===j?1:dot(v,b))})
 return [f.C,C].map((M,h)=>{
 let ss=0,top=[],count=J.length*(J.length+1)/2
 for(let i=0;i<J.length;i++)for(let j=0;j<i;j++){
 let a=owner[i],b=owner[j],x=f.S[i][j],y=f.L[a][i]*f.L[b][j]*M[a][b],d=x-y
 ss+=d*d
 if(top.length<10||Math.abs(d)>Math.abs(top[9][4])){top.push([i,j,x,y,d]);top.sort((u,v)=>Math.abs(v[4])-Math.abs(u[4]));top.length=Math.min(10,top.length)}
 }
 return {label:h?'Terestimasi':'Jenuh',value:Math.sqrt(ss/count),count,max:Math.abs(top[0][4]),top}
 })
}
function mixture(cols,y,rand,k,starts,system=null){
 const equations=system||[{cols,y}],n=y.length,p=Math.max(...equations.map(e=>e.cols.length+1)),q=k*sum(equations.map(e=>e.cols.length+2))+k-1,trials=k===1?1:starts,fail={},solutions=[]
 function fit(w){
 let mass=sum(w)
 if(mass<=p+2)throw Error('N efektif terlalu kecil')
 let log=range(n).map(()=>Math.log(mass/n))
 let fits=equations.map(({cols,y})=>{
 let x=[y.map(()=>1),...cols]
 let wx=x.map(r=>r.map((z,i)=>z*w[i])),beta=solve(wx.map(r=>mul(x,r)),mul(wx,y))
 let res=y.map((v,i)=>v-sum(beta.map((b,j)=>b*x[j][i]))),v=dot(res.map(sq),w)/mass
 if(!(v>=1e-7))throw Error('Varians residual mendekati nol')
 for(let i=0;i<n;i++)log[i]-=.5*(Math.log(2*Math.PI*v)+res[i]*res[i]/v)
 return {beta,v}
 })
 return {mass,...fits[0],log,fits}
 }
 for(let run=0;run<trials;run++){
 if(k>1&&typeof postMessage==='function')postMessage({progress:(k-2)*starts+run+1})
 try{
 if(n<=k*(p+2))throw Error('Sampel terlalu kecil')
 let w=range(k).map(()=>[]),prev=-Infinity
 for(let i=0;i<n;i++){let a=w.map(()=>Math.pow(-Math.log(rand()),run%2?1:6)),s=sum(a);w.forEach((r,j)=>r.push(a[j]/s))}
 for(let it=1;it<=500;it++){
 let parts=w.map(fit),ll=0,H=0
 parts.forEach(v=>v.modal=0)
 for(let i=0;i<n;i++){
 let u=parts.map(v=>v.log[i]),m=Math.max(...u),l=m+Math.log(sum(u.map(b=>Math.exp(b-m))))
 ll+=l;parts[u.indexOf(m)].modal++
 for(let j=0;j<k;j++){let r=w[j][i]=Math.exp(u[j]-l);if(r>0)H-=r*Math.log(r)}
 }
 if(!Number.isFinite(ll)||ll<prev-1e-6)throw Error('Log L tidak stabil')
 if(k===1||Math.abs(ll-prev)<1e-6){
 parts.sort((a,b)=>a.beta[1]-b.beta[1]);parts.forEach(v=>delete v.log)
 solutions.push({ll,parts,entropy:k===1?null:1-H/(n*Math.log(k)),it});break
 }
 if(it===500)throw Error('Batas iterasi')
 prev=ll
 }
 }catch(e){fail[e.message]=(fail[e.message]||0)+1}
 }
 let best=solutions.sort((a,b)=>b.ll-a.ll)[0],result={k,q,trials,ok:solutions.length,fail,hits:0}
 if(!best){if(k===1)throw Error(Object.keys(fail)[0]);return result}
 return {...result,...best,aic:2*q-2*best.ll,bic:Math.log(n)*q-2*best.ll,hits:solutions.filter(s=>best.ll-s.ll<=1e-4).length}
}
