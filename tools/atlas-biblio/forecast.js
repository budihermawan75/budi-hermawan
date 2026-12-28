const modelNames=['Linear','Kuadratik','Gompertz','Holt teredam','Logistik (Verhulst)','Eksponensial','Poisson GLM (log-linear)']
const avgF=a=>sum(a)/a.length,fp=x=>Number.isFinite(x)?dec(x):'—',coef=x=>Number(x.toPrecision(5)),sq=x=>x*x
function poissonFit(a){
 const n=a.length,total=sum(a),target=sum(a.map((y,t)=>y*t))/total
 if(!total||target<=0||target>=n-1)return null
 let l=-20,r=20
 for(let j=0;j<62;j++){let b=(l+r)/2,z=0,v=0;for(let t=0;t<n;t++){let w=Math.exp(b*(t-(b>0?n-1:0)));z+=w;v+=w*t}if(v/z>target)r=b;else l=b}
 let b=(l+r)/2,c=Math.max(0,b*(n-1)),inter=Math.log(total/sum(a.map((_,t)=>Math.exp(b*t-c))))-c
 return {b,fn:t=>Math.exp(inter+b*t),eq:'μ = exp('+coef(inter)+' + '+coef(b)+'t)'}
}
function holtFit(a){
 let best=null,n=a.length
 function solve(alpha,beta,phi){
 let L=0,B=0,L1=1,B1=0,L2=0,B2=1,xx=0,xy=0,yy=0,xz=0,yz=0
 for(let v of a){
 let x=L1+phi*B1,y=L2+phi*B2,e=v-L-phi*B
 xx+=x*x;xy+=x*y;yy+=y*y;xz+=x*e;yz+=y*e
 L+=phi*B+alpha*e;B=phi*B+beta*e
 L1=(1-alpha)*x;B1=phi*B1-beta*x;L2=(1-alpha)*y;B2=phi*B2-beta*y}
 let det=xx*yy-xy*xy;if(det<1e-10)return
 L=(xz*yy-yz*xy)/det;B=(yz*xx-xz*xy)/det
 let vals=[],err=0
 for(let v of a){let fit=L+phi*B,e=v-fit;vals.push(fit);err+=e*e;L=fit+alpha*e;B=phi*B+beta*e}
 if(!best||err<best.err)best={err,alpha,beta,phi,L,B,fn:t=>t<n?vals[t]:L+B*phi*(1-phi**(t-n+1))/(1-phi),eq:'α = '+coef(alpha)+' · β = '+coef(beta)+' · φ = '+coef(phi)}
 }
 for(let a of [.01,.2,.45,.7,.99])for(let b of [.01,.3,.65,.99])for(let p of [.8,.86,.92,.98])solve(a,a*b,p)
 for(let step=.1;step>.0001;step/=2){let {alpha,beta,phi}=best;for(let u of [-1,0,1])for(let v of [-1,0,1])for(let w of [-1,0,1]){let x=Math.max(.001,Math.min(.999,alpha+step*u));solve(x,Math.min(x,Math.max(.0001,beta+step*v)),Math.min(.98,Math.max(.8,phi+w*step)))}}
 return best
}
function fitted(id,a){
 let n=a.length,mid=(n-1)/2,m=avgF(a),x=a.map((_,t)=>t-mid),d=avgF(x.map(sq)),b=sum(x.map((u,i)=>u*a[i]))/(d*n)
 if(id<2){
 let z=x.map(u=>u*u-d),c=id?sum(z.map((u,i)=>u*a[i]))/sum(z.map(sq)):0
 return {fn:t=>m+b*(t-mid)+c*((t-mid)**2-d),eq:'ŷ = '+coef(m-b*mid+c*(mid*mid-d))+' + '+coef(b-2*c*mid)+'t'+(id?' + '+coef(c)+'t²':'')}}
 if(id===6)return poissonFit(a)
 if(id===3)return holtFit(a)
 let best=null,peak=Math.max(...a)
 if(!peak)return null
 function test(rate,q){
 let b=rate/(n-1),c=id===5?-Math.max(0,rate):q
 let basis=t=>id===5?Math.exp(c+b*t):id===2?Math.exp(-Math.exp(c-b*t)):1/(1+Math.exp(c-b*t))
 let xx=0,xy=0
 for(let i=0;i<n;i++){let v=basis(i);xx+=v*v;xy+=v*a[i]}
 if(xx<1e-22)return
 let K=xy/xx;if(id!==5&&K>1000*peak)return
 let err=0;for(let i=0;i<n;i++)err+=sq(K*basis(i)-a[i])
 if(!best||err<best.err)best={rate,q,err,fn:t=>K*basis(t),eq:id===5?'ŷ = '+coef(K*Math.exp(c))+' exp('+coef(b)+'t)':coef(K)+(id===2?' exp(−exp(':' / (1 + exp(')+coef(c)+' − '+coef(b)+'t))'}
 }
 for(let rate of [-12,-6,-3,-1,0,1,3,6,12])for(let q of id===5?[0]:[-5,-2,0,1,2,4,7,10])test(rate,q)
 for(let step=2;step>1e-6;step*=.5){for(let k=0;k<5;k++){let prev=best;for(let i of [-1,0,1])for(let j of id===5?[0]:[-1,0,1])test(prev.rate+i*step,prev.q+j*step);if(best===prev)break}}
 return best
}
function forecastModels(a,h,H){
 let n=a.length,train=a.slice(0,-h),test=a.slice(-h),models=[],m=avgF(a),sst=sum(a.map(v=>sq(v-m)))
 const mape=(y,p)=>{let z=y.flatMap((v,i)=>v?[100*Math.abs(v-p[i])/v]:[]);return z.length?avgF(z):null}
 for(let id=0;id<7;id++){
 let par=[2,3,3,5,3,2,2][id],k=par+(id===6?0:1)
 if(train.length<=par||!sum(train))continue
 let fit=fitted(id,a),partial=fitted(id,train)
 if(!fit||!partial)continue
 let pred=range(H).map(i=>Math.max(0,fit.fn(n+i))),val=test.map((_,i)=>Math.max(0,partial.fn(train.length+i))),inFit=a.map((_,t)=>fit.fn(t))
 if(![...pred,...val,...inFit].every(Number.isFinite))continue
 let residual=a.map((v,i)=>v-inFit[i]),sse=sum(residual.map(sq)),r2=sst?1-sse/sst:null,adj=r2===null?null:1-(1-r2)*(n-1)/(n-par)
 let ll=n*(Math.log(2*Math.PI*Math.max(sse/n,1e-12))+1)
 if(id===6)ll=2*sum(a.map((v,i)=>{let l=0;for(let j=2;j<=v;j++)l+=Math.log(j);return inFit[i]-v*Math.log(Math.max(inFit[i],1e-300))+l}))
 let aic=ll+2*k,aicc=n>k+1?aic+2*k*(k+1)/(n-k-1):null
 models.push({id,name:modelNames[id],fit,pred,val,inFit,residual,r2,adj,rmse:Math.sqrt(sse/n),mae:avgF(residual.map(Math.abs)),mape:mape(a,inFit),hold:mape(test,val),holdMAE:avgF(test.map((v,i)=>Math.abs(v-val[i]))),aic,aicc,bic:ll+k*Math.log(n),par})
 }
 let eligible=models.filter(x=>x.id!==6&&x.aicc!==null),metric=test.some(Boolean)?'hold':'holdMAE'
 function rk(x,key){let diff=eligible.map(y=>y[key]-x[key]);return 1+diff.filter(v=>v< -1e-8).length+(diff.filter(v=>Math.abs(v)<1e-8).length-1)/2}
 let best=Math.min(...eligible.map(x=>x.aicc))
 for(let x of eligible){x.rank=(rk(x,'aicc')+rk(x,metric))/2;x.w=Math.exp((best-x.aicc)/2)}
 models.sort((x,y)=>(x.rank??Infinity)-(y.rank??Infinity)||x[metric]-y[metric])
 return {models,metric,ensemble:range(H).map(i=>sum(eligible.map(x=>x.pred[i]*x.w))/sum(eligible.map(x=>x.w)))}
}
function intervals(x,a,H){
 let seed=678123,rand=()=>((seed=seed*16807%2147483647)/2147483647),n=a.length,err=x.residual.map((e,i)=>x.id===6?e/Math.sqrt(Math.max(x.inFit[i],1e-8)):e),mean=avgF(err),pick=()=> (err[Math.floor(rand()*n)]-mean)*Math.sqrt(n/(n-x.par)),draws=range(H).map(()=>[])
 for(let s=0;s<400;s++){
 let f=x.fit,{L,B,alpha,beta,phi}=f
 if(x.id!==3){let mock=x.inFit.map(v=>Math.max(0,v+pick()*(x.id===6?Math.sqrt(v):1)));if(x.id===6||sum(mock)>0)f=fitted(x.id,mock)||f}
 for(let j=0;j<H;j++){
 let e=pick(),mu=x.id===3?L+phi*B:f.fn(n+j),y=mu+e*(x.id===6?Math.sqrt(mu):1)
 if(x.id===3){L=mu+alpha*e;B=phi*B+beta*e}
 if(Number.isFinite(y))draws[j].push(Math.max(0,y))}}
 return draws.map(v=>{v.sort((a,b)=>a-b);return [v[Math.floor(.025*v.length)],v[Math.ceil(.975*v.length)-1]]})
}
function keywordForecast(series){
 let terms=rank(series.flatMap(d=>d[1]),'k').slice(0,15),n=series.length
 return terms.map(([s,v])=>{let a=series.map(([,ds])=>ds.filter(d=>d.k.includes(s)).length),p=poissonFit(a)
 return [s,v,p?100*Math.expm1(p.b):null,...range(3).map(i=>p?p.fn(n+i):null)]}).sort((x,y)=>(y[2]??-Infinity)-(x[2]??-Infinity))}
let fcState,fcTables=[]
function forecastView(){
 let n=counts.length
 $('#view').innerHTML='<p>Ramalan publikasi tahunan dengan tujuh model, validasi tahun terakhir, dan selang prediksi 95%.</p><article class="wide forecastForm"><label>Horizon (tahun)<input type=number min=1 max=15 id=fH value=5></label><label>Holdout (tahun)<input type=number min=1 max=20 id=fV value="'+Math.max(1,Math.min(3,n-5))+'"></label><label>Mulai dari tahun<select id=fStart>'+counts.map(([y],j)=>'<option value="'+j+'">'+(j?y:'Semua · '+y)+'</option>').join('')+'</select></label><label><input type=checkbox id=fDrop> Abaikan tahun terakhir<br> jika belum lengkap</label><button class=primary onclick="calculateForecast()">Hitung proyeksi</button></article><div id=fOutput></div>'
 calculateForecast(5,Math.max(1,Math.min(3,n-5)),0,false)}
function calculateForecast(H=+$('#fH').value,h=+$('#fV').value,skip=+$('#fStart').value,drop=$('#fDrop').checked){
 let series=counts.slice(skip,drop?-1:undefined),a=series.map(x=>x[1].length),n=a.length
 let fail=s=>$('#fOutput').innerHTML=note(s)
 if(!Number.isInteger(H)||H<1||H>15||!Number.isInteger(h)||h<1||h>20)return fail('Gunakan horizon 1–15 tahun dan holdout 1–20 tahun.')
 if(n<6||n-h<4)return fail('Perlu minimal enam tahun dalam periode dan empat tahun pelatihan. Perluas periode atau kurangi holdout.')
 if(!sum(a.slice(0,-h)))return fail('Tidak ada publikasi pada periode pelatihan. Perluas rentang tahun.')
 let result=forecastModels(a,h,H)
 if(!result.models[0]?.rank)return fail('Model belum dapat diestimasi pada data ini.')
 fcState={...result,series,a,n,H,h,first:series[0][0],last:series.at(-1)[0],terms:keywordForecast(series)}
 renderForecast(0)
}
function projectionPlot(x){
 let {n,H,first,a}=fcState,N=n+H,top=Math.max(...x.band.map(b=>b[1]),...x.pred,...a,...x.inFit,1),cap=Math.ceil(top/5)*5,xx=i=>70+(i+.5)*805/N,yy=v=>425-380*Math.max(0,v)/cap,pt=(i,v)=>xx(i)+','+yy(v),grid='',bars='',marks=''
 for(let j=0;j<=5;j++){let v=j*cap/5,Y=yy(v);grid+=line(70,Y,875,Y,'#dde6ed')+txt(60,Y+6,fp(v),'end',17)}
 for(let i=0;i<N;i++)if(i===N-1||i%Math.ceil(N/9)===0&&N-1-i>=Math.ceil(N/15))grid+=txt(xx(i),454,first+i,'middle',16)
 a.forEach((v,i)=>{bars+=line(xx(i),425,xx(i),yy(v),'#a2afbd',Math.min(46,610/N)).replace('/>','><title>'+ (first+i)+' · '+v+'</title></line>')})
 let area=x.band.map((b,j)=>pt(n+j,b[1])).concat(x.band.map((b,j)=>pt(n+j,b[0])).reverse()).join(' ')
 let path=(pts,dash)=>'<polyline points="'+pts.join(' ')+'" fill="none" stroke="#2866cd" stroke-width="3.5" stroke-dasharray="'+dash+'"/>'
 let fittedLine=path(x.inFit.map((v,i)=>pt(i,v)),'none'),proj=path([pt(n-1,x.inFit.at(-1)),...x.pred.map((v,i)=>pt(n+i,v))],'9 6')
 x.pred.forEach((v,i)=>{let X=xx(n+i),[l,u]=x.band[i];marks+=line(X,yy(l),X,yy(u),'#5296ee',1.5,.7)+dot(X,yy(v),6,'#225ad1',(first+n+i)+' · '+fp(v)+' ['+fp(l)+' – '+fp(u)+']')})
 return svg(grid+bars+'<polygon points="'+area+'" fill="#b5d4ff" opacity=".6"/>'+line((xx(n-1)+xx(n))/2,20,(xx(n-1)+xx(n))/2,425,'#0e8888',2)+fittedLine+proj+marks+txt(470,489,'Tahun','middle',17)+txt(75,22,'Dokumen','start',17),510)}
function keywordPlot(rows){
 let rates=rows.map(r=>r[2]).filter(Number.isFinite),min=Math.min(0,...rates),max=Math.max(0,...rates),X=v=>290+510*(v-min)/(max-min||1),base=X(0)
 return svg(line(base,12,base,rows.length*33+20,'#8295a5',1.5)+rows.map(([s,v,g],j)=>{let y=j*33+28;return txt(12,y+5,short(s,32),'start',15)+(g===null?txt(base+10,y+5,'—','start'):line(base,y,X(g),y,g<0?'#da8457':'#139b89',17)+txt(g<0?base+8:X(g)+8,y+5,fp(g)+'%','start',14))}).join(''),rows.length*33+42)}
function chartTools(i){return '<div class=toolbar><button onclick="saveChart('+i+',true)">PNG</button><button onclick="saveChart('+i+',false)">SVG</button></div>'}
function forecastTable(id,h,r){
 fcTables[id]=[h,...r]
 return '<div class=forecastTable>'+table(h,r)+'</div><div class=toolbar>'+['CSV','LaTeX','Salin'].map((s,j)=>'<button onclick="outputForecast('+id+','+j+',this)">'+s+'</button>').join('')+'<p>'+r.length+' baris</p></div>'}
async function outputForecast(id,mode,button){
 let a=fcTables[id],name=['Perbandingan-model','Proyeksi','Tren-kata-kunci','Kelengkapan-metadata','Indikator-koleksi','Jenis-dokumen','Akses-terbuka','Bahasa','Sumber-teratas','Bradford','Dinamika-sumber','Dampak-sumber','Penulis-teratas','Lotka','Produksi-penulis','Sumber','Penulis','Distribusi-Lotka','Distribusi-penulis','Tren-kolaborasi','SCP-MCP','Sitasi-negara','Pasangan-negara','Benua','Institusi-produktif','Institusi','Negara','Distribusi-sitasi','Lorenz','Global','Lokal','Referensi','Frekuensi','Treemap','Kumulatif','Zipf','Topik-tren','Istilah','RPYS','Puncak','Sumber-rujukan','Spearman','Mann-Whitney'][id]||'ATLAS-Biblio-'+page+'-'+id
 let safe=csvSafe
 if(!mode)return save(name+'.csv','\uFEFF'+a.map(r=>r.map(v=>'"'+safe(v).replaceAll('"','""')+'"').join(',')).join('\r\n'),'text/csv')
 if(mode===1){let tex=s=>String(s).replace(/[\\&%$#_{}~^]/g,c=>({'\\':'\\textbackslash{}','~':'\\textasciitilde{}','^':'\\textasciicircum{}'}[c]||'\\'+c))
 return save(name+'.tex','\\begin{tabular}{l'+'r'.repeat(a[0].length-1)+'}\n'+a.map(r=>r.map(tex).join(' & ')+' \\\\').join('\n')+'\n\\end{tabular}','text/plain')}
 try{await navigator.clipboard.writeText(a.map(r=>r.map(v=>safe(v).replace(/[\n\t\r]/g,' ')).join('\t')).join('\n'));button.textContent='Tersalin'}catch{button.textContent='Gunakan CSV'}}
function renderForecast(which){
 let {a,h,H,n,models,metric,ensemble,terms,first,last}=fcState,x=models[which],best=models[0],until=last+H,actual=a.slice(-h)
 if(!x.band)x.band=intervals(x,a,H)
 let cards=[['Model terbaik',best.name,'Peringkat gabungan'],[metric==='hold'?'MAPE holdout':'MAE holdout',fp(best[metric])+(metric==='hold'?'%':''),h+' tahun terakhir'],['Proyeksi '+(last+1),fp(best.pred[0]),'95% · '+best.band[0].map(fp).join('–')],['Proyeksi '+until,fp(best.pred.at(-1)),'95% · '+best.band.at(-1).map(fp).join('–')],['Ensemble '+until,fp(ensemble.at(-1)),'Bobot Akaike']]
 let names=['R²','R² adj.','RMSE','MAE','MAPE %','AIC','AICc','BIC','MAPE holdout %','MAE holdout']
 let stats=m=>[m.r2,m.adj,m.rmse,m.mae,m.mape,m.aic,m.aicc,m.bic,m.hold,m.holdMAE].map(fp)
 let missing=modelNames.filter(name=>!models.some(m=>m.name===name))
 let details=table(['Indikator','Nilai'],names.map((s,i)=>[s,stats(x)[i]]))
 let summary='Model '+best.name+' menempati peringkat gabungan pertama. '+(metric==='hold'?'MAPE validasi sebesar '+fp(best.hold)+'%.':'MAE validasi sebesar '+fp(best.holdMAE)+' dokumen.')+' Estimasi tahun '+until+' sebesar '+fp(best.pred.at(-1))+' dokumen dengan selang prediksi 95% sebesar '+best.band.at(-1).map(fp).join('–')+'. Periksa asumsi tren sebelum memakai proyeksi jangka panjang.'
 $('#fOutput').innerHTML='<div class=indicators>'+cards.map(([k,v,s])=>'<div>'+k+'<b>'+v+'</b><small>'+s+'</small></div>').join('')+'</div>'+
 '<div class=forecastSplit><article id=ch3><div class=row><h2>Data, kecocokan & proyeksi</h2><select aria-label="Model proyeksi" onchange="renderForecast(+this.value)">'+models.map((m,i)=>'<option value="'+i+'" '+(which===i?'selected':'')+'>'+m.name+'</option>').join('')+'</select></div><div class=toolbar><p>▮ Aktual　<span style="color:#245dcc">━ Model　┄ Proyeksi</span>　<span style="color:#467ba9">▰ Selang 95%</span></p>'+chartTools(3)+'</div>'+projectionPlot(x)+'<p>Periode '+first+'–'+last+'. Grafik dan tabel proyeksi mengikuti model pilihan. Kartu di atas tetap menampilkan model terbaik dan ensemble.</p></article>'+
 '<article><h2>'+x.name+'</h2><p>'+esc(x.fit.eq.replaceAll('+ -','− '))+' · t = 0 pada '+first+'</p>'+details+'<div class=note>Validasi '+(last-h+1)+'–'+last+'<br>Aktual '+actual.join(' · ')+'<br>Prediksi '+x.val.map(fp).join(' · ')+'</div></article></div>'+
 '<article class=wide><h2>Perbandingan model</h2><p>Urutan memakai rata-rata peringkat AICc dan '+(metric==='hold'?'MAPE':'MAE')+' validasi. Poisson GLM dinilai terpisah karena menggunakan distribusi berbeda. Tanda — menunjukkan nilai yang tidak tersedia.</p>'+
 (missing.length?note('Data belum cukup untuk mengestimasi '+missing.join(', ')+'.'):'')+
 (actual.includes(0)?note('MAPE mengabaikan tahun dengan nol dokumen. '+(metric==='hold'?'Jumlah tahun validasi yang dihitung untuk MAPE sebanyak '+actual.filter(Boolean).length+'.':'Seluruh nilai aktual validasi nol. Peringkat menggunakan MAE.')):'')+
 forecastTable(0,['Model','R²','R² adj.','RMSE','MAPE %','AICc','BIC','MAPE validasi %','MAE validasi','Peringkat gabungan','Proyeksi '+until],models.map(m=>[m.name,...[m.r2,m.adj,m.rmse,m.mape,m.aicc,m.bic,m.hold,m.holdMAE,m.rank,m.pred.at(-1)].map(fp)]))+'</article>'+
 '<article class=wide><h2>Tabel proyeksi · '+x.name+'</h2>'+forecastTable(1,['Tahun','Proyeksi','Batas bawah 95%','Batas atas 95%'],x.pred.map((v,j)=>[last+j+1,fp(v),...x.band[j].map(fp)]))+'</article>'+
 '<article class=wide id=ch4><div class=row><h2>Proyeksi tren kata kunci</h2>'+(terms.length?chartTools(4):'')+'</div><p>Poisson log-linear untuk 15 kata kunci paling sering muncul. Persentase menunjukkan perubahan frekuensi tahunan. Prakiraan tiga tahun memakai jumlah dokumen yang memuat istilah tersebut.</p>'+
 (terms.length?keywordPlot(terms)+forecastTable(2,['Kata kunci','Dokumen','Laju tahunan %',last+1,last+2,last+3],terms.map(([s,v,...rest])=>[s,v,...rest.map(fp)])):'<p>Data kata kunci tidak tersedia.</p>')+'</article>'+
 '<div class=note><b>Tafsiran. </b>'+summary+'</div><article class=wide><details><summary>Rumus dan metode (LaTeX)</summary><p>Tahun holdout tidak digunakan pada pelatihan awal. Setelah validasi, model diestimasi ulang dengan semua tahun terpilih untuk proyeksi dan AICc. Setiap tahun kosong di dalam rentang dihitung nol. Prediksi negatif dibatasi nol. R² berbasis galat kuadrat bersifat deskriptif, termasuk pada Poisson.</p><pre>'+String.raw`AIC = -2\log L + 2k
AICc = AIC + 2k(k+1)/(n-k-1)
BIC = -2\log L + k\log n
MAPE = 100\,\mathrm{mean}_{y_t>0} |(y_t-\hat y_t)/y_t|
w_i = \exp(-\Delta_i/2)/\sum_j \exp(-\Delta_j/2)
\hat y_{T+h}^{Holt}=\ell_T + b_T\sum_{j=1}^{h}\phi^j
\mathrm{Laju}_{Poisson}=100(\exp(\beta)-1)`+'</pre><p>Model selain Poisson memakai galat normal dan k termasuk varians. Poisson memakai likelihood diskret. Bobot ensemble menggunakan selisih AICc dari minimum untuk model normal dengan AICc terdefinisi. Jika peringkat gabungan sama, galat validasi yang lebih kecil diutamakan. Model nonlinear menggunakan pencarian numerik. Holt mengestimasi level dan tren awal dengan faktor redaman 0,80–0,98.</p><p>Selang prediksi memakai persentil 2,5 dan 97,5 dari 400 simulasi bootstrap residual terpusat dengan koreksi derajat bebas. Kurva diestimasi ulang, Poisson memakai residual Pearson, dan Holt menyimulasikan inovasi berikutnya dengan parameter tetap. Asumsi residual independen perlu diperiksa. Selang tidak mencakup ketidakpastian pemilihan model.</p></details></article>'
}
