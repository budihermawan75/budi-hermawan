export const VERSION='0.5.1 Public Beta candidate';
export const METHODS={
 descript:{label:'Statistik deskriptif',min:1,need:'one',note:'Ringkasan distribusi; simpangan baku sampel, kuartil R tipe 7.'},
 one:{label:'Uji t satu sampel',min:2,need:'one',note:'Observasi independen; periksa distribusi, outlier dan kesesuaian μ₀.'},
 welch:{label:'Uji t independen (Welch)',min:2,need:'group',note:'Dua kelompok independen; tidak mensyaratkan varians sama.'},
 paired:{label:'Uji t berpasangan',min:2,need:'pair',note:'Pasangan sesuai baris; periksa normalitas selisih X − Y.'},
 pearson:{label:'Korelasi Pearson',min:3,need:'pair',note:'Hubungan linear, observasi independen, periksa outlier.'},
 spearman:{label:'Korelasi Spearman (asimtotik)',min:3,need:'pair',note:'Hubungan monoton; ties ditangani dengan peringkat rata-rata; p asimtotik.'},
 regression:{label:'Regresi linear sederhana',min:3,need:'pair',note:'X = prediktor; Y = outcome. Periksa linearitas, residual, independensi dan varians residual.'},
 anova:{label:'ANOVA satu arah',min:2,need:'group',note:'Kelompok independen; residual mendekati normal dan varians homogen. Tidak ada post-hoc.'},
 student:{label:'Uji t independen (Student)',min:2,need:'group',note:'Dua kelompok independen, asumsi varians sama, normalitas dan outlier.'},
 shapiro:{label:'Uji normalitas Shapiro–Wilk',min:3,need:'one',note:'Uji normalitas satu kolom, 3–5.000 nilai nonkonstan. p besar tidak membuktikan normalitas.'},
 levene:{label:'Brown–Forsythe (median Levene)',min:2,need:'group',note:'Uji kesamaan varians kelompok independen, berpusat pada median.'},
 mann:{label:'Mann–Whitney U (asimtotik)',min:2,need:'group',note:'Dua kelompok independen; p asimtotik dengan koreksi kontinuitas dan ties; bukan otomatis uji median.'},
 wilcoxon:{label:'Wilcoxon berpasangan (asimtotik)',min:2,need:'pair',note:'Selisih pasangan X − Y; nol dikeluarkan, p asimtotik dengan koreksi kontinuitas; asumsi simetri selisih.'},
 kruskal:{label:'Kruskal–Wallis',min:2,need:'group',note:'Kelompok independen; p pendekatan chi-square dengan koreksi ties. Tidak ada post-hoc.'},
 chisq:{label:'Chi-square independensi (Pearson)',min:4,need:'cat',note:'Kedua kolom kategorikal, setiap baris satu observasi independen. Tanpa koreksi Yates. Periksa frekuensi harapan.'},
 kendall:{label:'Kendall tau-b (asimtotik)',min:3,need:'pair',note:'Hubungan monoton, tau-b dengan ties; p asimtotik tanpa koreksi kontinuitas.'},
 welch_anova:{label:'Welch ANOVA',min:2,need:'group',note:'Kelompok independen, setiap kelompok memiliki varians positif. Tidak mensyaratkan varians homogen.'},
 tukey:{label:'Post-hoc Tukey–Kramer',min:2,need:'group',note:'Perbandingan pasangan setelah ANOVA klasik; CI simultan 95% dan p disesuaikan. Asumsi varians sama.'},
 fisher:{label:'Fisher exact (2 × 2)',min:2,need:'cat',note:'Dua kategori per variabel, setiap baris observasi independen. Uji dua sisi exact; OR kondisional dan CI 95%.'},
 levene_mean:{label:'Levene (berpusat pada mean)',min:2,need:'group',note:'Uji homogenitas varians; kelompok independen, berpusat pada mean.'},
 friedman:{label:'Friedman (pengukuran berulang)',min:3,need:'multi',note:'Pilih kolom kondisi pertama dan 2–8 kondisi tambahan. Baris adalah blok/pasangan independen; p chi-square asimtotik, koreksi ties.'},
 qq:{label:'Q–Q normal (kuantil ringkasan)',min:3,need:'one',note:'19 kuantil sampel tipe 7 pada 5%–95% dibandingkan kuantil normal standar; bukan uji formal, ekor ekstrem tidak ditampilkan.'},
 bootstrap:{label:'Bootstrap mean (percentile CI)',min:2,need:'one',note:'2.000 resample iid dengan pengembalian, seed 20261231, LCG deterministik; CI percentile 95%, bukan BCa. Tidak sesuai data berkelompok/serial.'},
 multiple:{label:'Regresi linear berganda (OLS)',min:4,need:'multi',note:'Y = outcome; 2–8 prediktor numerik. Kasus lengkap, OLS, CI 95%, VIF, Shapiro residual dan Koenker heteroskedastisitas; periksa asumsi serta outlier.'}
};
export function parseCSV(text){
 if(typeof text!=='string'||text.length>2_000_000)throw Error('File melebihi batas 2 MB.');
 text=text.replace(/^\uFEFF/,'');let rows=[],row=[],field='',quoted=false,closed=false,hadQuote=false;
 let commas=0,semis=0,q=false;
 for(let i=0;i<text.length;i++){const c=text[i];if(c==='"'){if(q&&text[i+1]==='"')i++;else q=!q}else if(!q){if(c==='\n'||c==='\r')break;if(c===',')commas++;if(c===';')semis++}}
 const sep=semis>commas?';':',';
 const add=()=>{if(hadQuote||row.length>1||row.some(v=>v.trim()!==''))rows.push(row);hadQuote=false;if(rows.length>5001)throw Error('Maksimal 5.000 baris data.');row=[]};
 for(let i=0;i<text.length;i++){const c=text[i];
 if(quoted){if(c==='"'){if(text[i+1]==='"'){field+='"';i++}else{quoted=false;closed=true}}else field+=c;continue}
 if(c===sep||c==='\n'||c==='\r'){row.push(field);field='';closed=false;if(row.length>50)throw Error('Maksimal 50 kolom.');if(c!==sep){if(c==='\r'&&text[i+1]==='\n')i++;add()}continue}
 if(closed)throw Error('Format CSV setelah tanda kutip tidak valid.');
 if(c==='"'){if(field!=='')throw Error('Tanda kutip CSV tidak valid.');quoted=true;hadQuote=true}else field+=c;
 }if(quoted)throw Error('Tanda kutip CSV tidak tertutup.');if(field||row.length||closed){row.push(field);add()}
 if(rows.length<2)throw Error('Diperlukan minimal satu baris data.');
 const headers=rows.shift().map(x=>x.trim());if(headers.length>50||headers.some(x=>!x||x.length>120)||new Set(headers).size!==headers.length)throw Error('Nama kolom unik dan tidak kosong; maksimal 50 kolom, 120 karakter.');
 if(rows.some(r=>r.length!==headers.length))throw Error('Jumlah kolom tidak konsisten.');
 return {headers,rows};
}
const missing=v=>!v.trim()||/^(NA|NaN|null)$/i.test(v.trim());
function num(v){if(!/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:e[+-]?\d+)?$/i.test(v.trim()))throw Error('Kolom numerik memuat nilai nonnumerik. Gunakan titik desimal.');const n=Number(v);if(n===0&&/[1-9]/.test(v.trim().split(/[eE]/)[0]))throw Error('Nilai numerik terlalu kecil.');if(!Number.isFinite(n)||Math.abs(n)>Number.MAX_SAFE_INTEGER||(n!==0&&Math.abs(n)<1e-100))throw Error('Nilai numerik di luar batas presisi aman (maksimal 9.007.199.254.740.991). Skala ulang data bila sesuai secara metodologis.');return n}
export function prepare(data,method,xi,yi,mu=0,predictors=[]){
 if(!Object.hasOwn(METHODS,method))throw Error('Metode tidak dikenal.');const m=METHODS[method];
 if(!Number.isInteger(xi)||xi<0||xi>=data.headers.length)throw Error('Pilih kolom X.');
 if(!['one','multi'].includes(m.need)&&(!Number.isInteger(yi)||yi<0||yi>=data.headers.length||yi===xi))throw Error('Pilih kolom kedua yang berbeda.');
 if(m.need==='multi'&&(!Array.isArray(predictors)||predictors.length<2||predictors.length>8||new Set(predictors).size!==predictors.length||predictors.some(i=>!Number.isInteger(i)||i<0||i>=data.headers.length||i===xi)))throw Error('Pilih 2–8 prediktor numerik yang berbeda dari outcome.');
 const x=[],y=[],g=[],labels=[],xLabels=[],P=m.need==='multi'?predictors.map(()=>[]):[];let dropped=0;
 const category=(v,ls)=>{const label=v.trim();if(label.length>120)throw Error('Label kategori maksimal 120 karakter.');let j=ls.indexOf(label);if(j<0){ls.push(label);j=ls.length-1}if(ls.length>20)throw Error('Maksimal 20 kategori per kolom.');return j+1};
 for(const r of data.rows){if(missing(r[xi])||(!['one','multi'].includes(m.need)&&missing(r[yi]))||(m.need==='multi'&&predictors.some(i=>missing(r[i])))){dropped++;continue}
 if(m.need==='cat'){x.push(category(r[xi],xLabels));g.push(category(r[yi],labels))}else{x.push(num(r[xi]));if(m.need==='pair')y.push(num(r[yi]));if(m.need==='group')g.push(category(r[yi],labels));if(m.need==='multi')predictors.forEach((i,j)=>P[j].push(num(r[i])))}}
 if(method==='multiple'&&x.length<=P.length+1)throw Error('Observasi lengkap harus melebihi jumlah parameter.');
 if(x.length<m.min)throw Error('Observasi lengkap tidak cukup.');
 if(m.need==='group'){if(['welch','student','mann'].includes(method)&&labels.length!==2)throw Error('Metode ini memerlukan tepat dua kelompok.');if(labels.length<2)throw Error('Metode memerlukan minimal dua kelompok.');for(let j=1;j<=labels.length;j++)if(g.filter(i=>i===j).length<2)throw Error('Setiap kelompok memerlukan minimal dua observasi.')}
 if(m.need==='cat'&&(labels.length<2||xLabels.length<2))throw Error('Setiap variabel memerlukan minimal dua kategori.');
 if(method==='fisher'&&(labels.length!==2||xLabels.length!==2))throw Error('Fisher exact memerlukan tabel 2 × 2.');
 if(!Number.isFinite(mu)||Math.abs(mu)>Number.MAX_SAFE_INTEGER||(mu!==0&&Math.abs(mu)<1e-100))throw Error('Nilai hipotesis tidak valid.');
 return {x,y,g,labels,xLabels,P,predictorLabels:m.need==='multi'?predictors.map(i=>data.headers[i]):[],dropped,mu};
}
const rv=a=>'c('+a.map(n=>{if(typeof n!=='number'||!Number.isFinite(n))throw Error('Input tidak valid');return String(n)}).join(',')+')';
const recipes={
 descript:'q<-quantile(x,c(.25,.5,.75)); n<-length(x);d<-x-mean(x);m2<-mean(d^2);fr<-table(x);md<-as.numeric(names(fr)[fr==max(fr)]);iq<-q[[3]]-q[[1]];out<-c(n=n,mean=mean(x),sd=sd(x),median=median(x),min=min(x),q1=q[[1]],q3=q[[3]],max=max(x),variance=var(x),mode=if(length(md)==1&&max(fr)>1)md else NA_real_,mode_frequency=max(fr),mode_count=length(md),skewness=if(n>2&&m2>0)sqrt(n*(n-1))/(n-2)*mean(d^3)/m2^1.5 else NA_real_,excess_kurtosis=if(n>3&&m2>0)(n-1)/((n-2)*(n-3))*((n+1)*(mean(d^4)/m2^2-3)+6) else NA_real_,iqr=iq,outliers_iqr=sum(x<q[[1]]-1.5*iq|x>q[[3]]+1.5*iq))',
 levene_mean:'d<-abs(x-ave(x,g,FUN=mean));s<-summary(aov(d~factor(g)))[[1]];out<-c(n=length(x),groups=length(unique(g)),f=s[1,4],df_between=s[1,1],df_within=s[2,1],p=s[1,5])',
 friedman:'z<-friedman.test(cbind(x,P));out<-c(n=length(x),conditions=ncol(P)+1,q=unname(z$statistic),df=unname(z$parameter),p=z$p.value,kendall_w=unname(z$statistic)/(length(x)*ncol(P)))',
 qq:'out<-c(n=length(x));for(i in 1:19){out[paste0("theoretical_",i)]<-qnorm(i/20);out[paste0("sample_",i)]<-unname(quantile(x,i/20))}',
 bootstrap:'n<-length(x);state<-20261231;v<-numeric(2000);for(i in 1:2000){t<-0;for(j in seq_len(n)){state<-(1664525*state+1013904223)%%4294967296;t<-t+x[floor(state/4294967296*n)+1]};v[i]<-t/n};out<-c(n=n,mean=mean(x),seed=20261231,reps=2000,successful=2000,failed=0,bootstrap_se=sd(v),ci_low=unname(quantile(v,.025)),ci_high=unname(quantile(v,.975)))',
 one:'z<-t.test(x,mu=mu); out<-c(n=length(x),mean=mean(x),t=unname(z$statistic),df=unname(z$parameter),p=z$p.value,ci_low=z$conf.int[1],ci_high=z$conf.int[2],cohen_d=(mean(x)-mu)/sd(x))',
 welch:'a<-x[g==1];b<-x[g==2];z<-t.test(a,b);out<-c(n1=length(a),n2=length(b),mean1=mean(a),mean2=mean(b),difference=mean(a)-mean(b),t=unname(z$statistic),df=unname(z$parameter),p=z$p.value,ci_low=z$conf.int[1],ci_high=z$conf.int[2])',
 paired:'d<-x-y;z<-t.test(x,y,paired=TRUE);out<-c(n=length(x),difference=mean(d),t=unname(z$statistic),df=unname(z$parameter),p=z$p.value,ci_low=z$conf.int[1],ci_high=z$conf.int[2],cohen_dz=mean(d)/sd(d))',
 pearson:'z<-cor.test(x,y,method="pearson");out<-c(n=length(x),r=unname(z$estimate),t=unname(z$statistic),df=unname(z$parameter),p=z$p.value,ci_low=if(is.null(z$conf.int)) NA_real_ else z$conf.int[1],ci_high=if(is.null(z$conf.int)) NA_real_ else z$conf.int[2])',
 spearman:'z<-cor.test(x,y,method="spearman",exact=FALSE);out<-c(n=length(x),rho=unname(z$estimate),p=z$p.value)',
 regression:'if(sd(x)==0||sd(y)==0)stop("Variabel konstan");z<-lm(y~x);s<-summary(z);if(s$sigma<=sqrt(.Machine$double.eps)*sd(y))stop("Residual mendekati nol; inferensi regresi tidak stabil");ci<-confint(z);out<-c(n=length(x),intercept=unname(coef(z)[1]),slope=unname(coef(z)[2]),se=s$coefficients[2,2],t=s$coefficients[2,3],p=s$coefficients[2,4],df=s$df[2],r_squared=s$r.squared,ci_low=ci[2,1],ci_high=ci[2,2])',
 anova:'z<-aov(x~factor(g));s<-summary(z)[[1]];if(s[2,2]<=.Machine$double.eps*sum(s[,2]))stop("Variasi residual mendekati nol");out<-c(n=length(x),groups=length(unique(g)),df_between=s[1,1],df_within=s[2,1],ss_between=s[1,2],ss_within=s[2,2],f=s[1,4],p=s[1,5],eta_squared=s[1,2]/sum(s[,2]))',
 student:'a<-x[g==1];b<-x[g==2];z<-t.test(a,b,var.equal=TRUE);sp<-sqrt(((length(a)-1)*var(a)+(length(b)-1)*var(b))/(length(a)+length(b)-2));out<-c(n1=length(a),n2=length(b),mean1=mean(a),mean2=mean(b),difference=mean(a)-mean(b),t=unname(z$statistic),df=unname(z$parameter),p=z$p.value,ci_low=z$conf.int[1],ci_high=z$conf.int[2],cohen_d=(mean(a)-mean(b))/sp)',
 shapiro:'z<-shapiro.test(x);out<-c(n=length(x),w=unname(z$statistic),p=z$p.value)',
 levene:'d<-abs(x-ave(x,g,FUN=median));s<-summary(aov(d~factor(g)))[[1]];if(s[2,2]<=.Machine$double.eps*sum(s[,2]))stop("Variasi deviasi mendekati nol");out<-c(n=length(x),groups=length(unique(g)),f=s[1,4],df_between=s[1,1],df_within=s[2,1],p=s[1,5])',
 mann:'a<-x[g==1];b<-x[g==2];z<-wilcox.test(a,b,exact=FALSE,correct=TRUE);out<-c(n1=length(a),n2=length(b),u=unname(z$statistic),p=z$p.value,rank_biserial=2*unname(z$statistic)/(length(a)*length(b))-1)',
 wilcoxon:'d<-x-y;d<-d[d!=0];if(length(d)<2)stop("Minimal dua selisih nonnol");z<-wilcox.test(d,mu=0,exact=FALSE,correct=TRUE);sr<-rank(abs(d));out<-c(n=length(x),n_nonzero=length(d),v=unname(z$statistic),p=z$p.value,rank_biserial=(sum(sr[d>0])-sum(sr[d<0]))/sum(sr))',
 kruskal:'z<-kruskal.test(x~factor(g));out<-c(n=length(x),groups=length(unique(g)),h=unname(z$statistic),df=unname(z$parameter),p=z$p.value)',
 chisq:'tab<-table(factor(x),factor(g));z<-suppressWarnings(chisq.test(tab,correct=FALSE));out<-c(n=sum(tab),rows=nrow(tab),cols=ncol(tab),chi2=unname(z$statistic),df=unname(z$parameter),p=z$p.value,cramers_v=sqrt(unname(z$statistic)/(sum(tab)*min(nrow(tab)-1,ncol(tab)-1))),min_expected=min(z$expected),pct_expected_lt5=100*mean(z$expected<5));for(i in seq_len(nrow(tab)))for(j in seq_len(ncol(tab)))out[paste0("cell_",i,"_",j)]<-tab[i,j]',
 kendall:'z<-cor.test(x,y,method="kendall",exact=FALSE,continuity=FALSE);out<-c(n=length(x),tau=unname(z$estimate),z=unname(z$statistic),p=z$p.value)',
 welch_anova:'if(any(tapply(x,g,var)<=0))stop("Varians kelompok harus positif");z<-oneway.test(x~factor(g),var.equal=FALSE);out<-c(n=length(x),groups=length(unique(g)),f=unname(z$statistic),df_between=unname(z$parameter[1]),df_within=unname(z$parameter[2]),p=z$p.value)',
 tukey:'z<-aov(x~factor(g));s<-summary(z)[[1]];if(s[2,2]<=.Machine$double.eps*sum(s[,2]))stop("Variasi residual mendekati nol");t<-TukeyHSD(z,conf.level=.95)[[1]];out<-c(n=length(x),groups=length(unique(g)),pairs=nrow(t));for(i in seq_len(nrow(t))){ids<-strsplit(rownames(t)[i],"-",fixed=TRUE)[[1]];for(j in 1:4)out[paste0(c("diff","ci_low","ci_high","p_adj")[j],"_",ids[1],"_",ids[2])]<-t[i,j]}',
 fisher:'tab<-table(factor(x),factor(g));z<-fisher.test(tab,alternative="two.sided",conf.int=FALSE);N<-sum(tab);r<-sum(tab[1,]);c1<-sum(tab[,1]);obs<-unname(tab[1,1]);K<-seq.int(max(0,r+c1-N),min(r,c1));lw<-lchoose(c1,K)+lchoose(N-c1,r-K);prob<-function(t){v<-lw+K*t;v<-exp(v-max(v));v/sum(v)};root<-function(fun)exp(uniroot(fun,c(-700,700),tol=1e-10)$root);est<-if(obs==min(K))0 else if(obs==max(K))Inf else root(function(t)sum(K*prob(t))-obs);low<-if(obs==min(K))0 else root(function(t)sum(prob(t)[K>=obs])-.025);high<-if(obs==max(K))Inf else root(function(t)sum(prob(t)[K<=obs])-.025);out<-c(n=N,rows=2,cols=2,p=z$p.value,odds_ratio=est,ci_low=low,ci_high=high);for(i in 1:2)for(j in 1:2)out[paste0("cell_",i,"_",j)]<-tab[i,j]',
 multiple:'if(any(apply(P,2,sd)==0)||sd(x)==0)stop("Variabel konstan");S<-scale(P);C<-cor(P);if(!is.finite(rcond(C))||rcond(C)<1e-10)stop("Prediktor kolinear atau nyaris kolinear");z<-lm(x~P);s<-summary(z);if(z$rank!=ncol(P)+1||s$sigma<=sqrt(.Machine$double.eps)*sd(x))stop("Model tidak teridentifikasi atau residual mendekati nol");ci<-confint(z);f<-s$fstatistic;res<-resid(z);vif<-diag(solve(C));sw<-shapiro.test(res);aux<-summary(lm(I(res^2)~S));bp<-length(x)*aux$r.squared;out<-c(n=length(x),predictors=ncol(P),df=s$df[2],r_squared=s$r.squared,adj_r_squared=s$adj.r.squared,f=unname(f[1]),df_model=unname(f[2]),p=unname(pf(f[1],f[2],f[3],lower.tail=FALSE)),rmse=s$sigma,shapiro_w=unname(sw$statistic),shapiro_p=sw$p.value,koenker_bp=bp,koenker_p=pchisq(bp,ncol(P),lower.tail=FALSE));for(i in 0:ncol(P)){j<-i+1;for(k in 1:6)out[paste0(c("b","se","t","p_coef","ci_low","ci_high")[k],"_",i)]<-c(s$coefficients[j,],ci[j,])[k];if(i>0){out[paste0("vif_",i)]<-vif[i];out[paste0("beta_",i)]<-coef(z)[j]*sd(P[,i])/sd(x)}}'
};
const extras={
 student:';out["hedges_g"]<-out["cohen_d"]*exp(lgamma(out["df"]/2)-.5*log(out["df"]/2)-lgamma((out["df"]-1)/2))',
 welch:';sp<-sqrt(((length(a)-1)*var(a)+(length(b)-1)*var(b))/(length(a)+length(b)-2));dfp<-length(a)+length(b)-2;out["cohen_d_pooled"]<-(mean(a)-mean(b))/sp;out["hedges_g_pooled"]<-out["cohen_d_pooled"]*exp(lgamma(dfp/2)-.5*log(dfp/2)-lgamma((dfp-1)/2))',
 anova:';out["omega_squared"]<-(out["ss_between"]-out["df_between"]*out["ss_within"]/out["df_within"])/(out["ss_between"]+out["ss_within"]+out["ss_within"]/out["df_within"])',
 regression:';cd<-cooks.distance(z);out["cook_max"]<-max(cd);out["cook_above_4_n"]<-sum(cd>4/length(x));sw<-shapiro.test(resid(z));out["shapiro_w"]<-unname(sw$statistic);out["shapiro_p"]<-sw$p.value;bp<-length(x)*summary(lm(I(resid(z)^2)~x))$r.squared;out["koenker_bp"]<-bp;out["koenker_p"]<-pchisq(bp,1,lower.tail=FALSE);out["vif_1"]<-1',
 multiple:';cd<-cooks.distance(z);out["cook_max"]<-max(cd);out["cook_above_4_n"]<-sum(cd>4/length(x))'
};
export function rCode(method,p){if(!Object.hasOwn(recipes,method))throw Error('Metode tidak dikenal.');return 'local({x<-'+rv(p.x)+';y<-'+rv(p.y)+';g<-'+rv(p.g)+';mu<-'+rv([p.mu])+';'+(['multiple','friedman'].includes(method)?'P<-matrix('+rv(p.P.flat())+',nrow=length(x),ncol='+p.P.length+');':'')+recipes[method]+(extras[method]||'')+';if(any(!is.finite(out[grepl("^(p$|p_coef_|p_adj_|shapiro_p$|koenker_p$)",names(out))])) || any(out[grepl("^(p$|p_coef_|p_adj_|shapiro_p$|koenker_p$)",names(out))]<0 | out[grepl("^(p$|p_coef_|p_adj_|shapiro_p$|koenker_p$)",names(out))]>1))stop("Inferensi tidak terdefinisi untuk data ini");paste(paste(names(out),format(out,digits=17,scientific=TRUE,trim=TRUE),sep="="),collapse="\\n")})'}
export function decode(s){const o=Object.create(null);for(const line of s.split('\n')){const [k,v,...rest]=line.split('=');if(!/^[a-z][a-z0-9_]*$/.test(k)||v==null||rest.length||Object.hasOwn(o,k))throw Error('Format hasil tidak dikenal.');o[k]=Number.isFinite(Number(v))&&v.trim()!==''?Number(v):null}return Object.fromEntries(Object.entries(o))}
