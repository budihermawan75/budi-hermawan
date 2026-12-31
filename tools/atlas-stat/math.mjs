// Numerical primitives. No runtime code generation or external dependencies.
export const sum=a=>a.reduce((s,x)=>s+x,0);
export const avg=a=>sum(a)/a.length;
export const ss=a=>{const m=avg(a);return sum(a.map(x=>(x-m)**2))};
export const variance=a=>ss(a)/(a.length-1);
export const dot=(a,b)=>sum(a.map((x,i)=>x*b[i]));
const lgcoef=[676.5203681218851,-1259.1392167224028,771.3234287776531,-176.6150291621406,12.507343278686905,-0.13857109526572012,9.984369578019572e-6,1.5056327351493116e-7];
export function lgamma(x){if(x<.5)return Math.log(Math.PI)-Math.log(Math.sin(Math.PI*x))-lgamma(1-x);x--;let s=.99999999999980993;for(let i=0;i<lgcoef.length;i++)s+=lgcoef[i]/(x+i+1);let t=x+7.5;return .9189385332046727+(x+.5)*Math.log(t)-t+Math.log(s)}
const clip=x=>Math.max(0,Math.min(1,x));
export function gammaQ(a,x){if(x<=0)return 1;if(!Number.isFinite(x))return 0;let ex=Math.exp(a*Math.log(x)-x-lgamma(a));if(x<a+1){let term=1/a,s=term;for(let n=1;n<10000;n++){term*=x/(a+n);s+=term;if(Math.abs(term)<Math.abs(s)*2e-15)return clip(1-s*ex)}throw Error('Gamma gagal konvergen')}let b=x+1-a,c=1e300,d=1/b,h=d;for(let i=1;i<10000;i++){let an=-i*(i-a);b+=2;d=an*d+b;if(Math.abs(d)<1e-300)d=1e-300;c=b+an/c;if(Math.abs(c)<1e-300)c=1e-300;d=1/d;let k=d*c;h*=k;if(Math.abs(k-1)<2e-15)return clip(h*ex)}throw Error('Gamma gagal konvergen')}
function bfrac(a,b,x){let qab=a+b,qap=a+1,qam=a-1,c=1,d=1-qab*x/qap;if(Math.abs(d)<1e-300)d=1e-300;d=1/d;let h=d;for(let m=1;m<10000;m++){let j=2*m,aa=m*(b-m)*x/((qam+j)*(a+j));d=1+aa*d;if(Math.abs(d)<1e-300)d=1e-300;c=1+aa/c;if(Math.abs(c)<1e-300)c=1e-300;d=1/d;h*=d*c;aa=-(a+m)*(qab+m)*x/((a+j)*(qap+j));d=1+aa*d;if(Math.abs(d)<1e-300)d=1e-300;c=1+aa/c;if(Math.abs(c)<1e-300)c=1e-300;d=1/d;let z=d*c;h*=z;if(Math.abs(z-1)<2e-15)return h}throw Error('Beta gagal konvergen')}
export function betaI(x,a,b){if(x<=0)return 0;if(x>=1)return 1;let f=Math.exp(lgamma(a+b)-lgamma(a)-lgamma(b)+a*Math.log(x)+b*Math.log1p(-x));return clip(x<(a+1)/(a+b+2)?f*bfrac(a,b,x)/a:1-f*bfrac(b,a,1-x)/b)}
export const tP=(t,df)=>betaI(df/(df+t*t),df/2,.5);
export const fP=(f,a,b)=>betaI(b/(b+a*f),b/2,a/2);
export const chiP=(x,df)=>gammaQ(df/2,x/2);
export const normalSF=x=>x>=0?.5*gammaQ(.5,x*x/2):1-.5*gammaQ(.5,x*x/2);
export const normalCDF=x=>normalSF(-x);
export const normalP=x=>2*normalSF(Math.abs(x));
export function root(f,lo,hi,it=65){let a=f(lo),b=f(hi);if(a===0)return lo;if(b===0)return hi;if(!Number.isFinite(a)||!Number.isFinite(b)||a*b>0)throw Error('Akar numerik tidak terkurung');for(let i=0;i<it;i++){let mid=(lo+hi)/2,v=f(mid);if(v===0)return mid;if(Math.sign(v)===Math.sign(a)){lo=mid;a=v}else hi=mid}return (lo+hi)/2}
export const normalInv=p=>root(x=>normalCDF(x)-p,-12,12,54);
export const tCrit=df=>root(x=>tP(x,df)-.05,0,1e6,65);
export const quantile=(a,q)=>{let b=[...a].sort((x,y)=>x-y),i=(b.length-1)*q,j=Math.floor(i);return b[j]+(i-j)*((b[j+1]??b[j])-b[j])};
export function rank(a){let idx=a.map((x,i)=>i).sort((i,j)=>a[i]-a[j]),r=Array(a.length),ties=[];for(let i=0;i<idx.length;){let j=i+1;while(j<idx.length&&a[idx[j]]===a[idx[i]])j++;for(let k=i;k<j;k++)r[idx[k]]=(i+j+1)/2;if(j-i>1)ties.push(j-i);i=j}return {r,ties}}
export function corr(a,b){let m=avg(a),n=avg(b),x=a.map(v=>v-m),y=b.map(v=>v-n),d=Math.sqrt(dot(x,x))*Math.sqrt(dot(y,y));if(!d)throw Error('Variabel konstan');return Math.max(-1,Math.min(1,dot(x,y)/d))}
const poly=(c,x)=>c.reduceRight((s,v)=>s*x+v,0);
export function shapiro(a){const n=a.length;if(n<3||n>5000)throw Error('Shapiro memerlukan 3–5.000 nilai');let x=[...a].sort((a,b)=>a-b),range=x[n-1]-x[0];if(!(range>0))throw Error('Variabel konstan');x=x.map(v=>(v-x[0])/range);let w;if(n===3){w=(x[2]-x[0])**2/(2*ss(x));return {w:Math.min(1,w),p:clip(1-6/Math.PI*Math.acos(Math.sqrt(Math.min(1,w))))}}
 let k=Math.floor(n/2),a0=Array.from({length:k},(_,i)=>normalInv((i+1-.375)/(n+.25))),s=2*dot(a0,a0),rs=1/Math.sqrt(n);
 let a1=poly([0,.221157,-.147981,-2.07119,4.434685,-2.706056],rs)-a0[0]/Math.sqrt(s),a2=0,f;
 if(n>5){a2=poly([0,.042981,-.293762,-1.752461,5.682633,-3.582633],rs)-a0[1]/Math.sqrt(s);f=Math.sqrt((s-2*a0[0]**2-2*a0[1]**2)/(1-2*a1**2-2*a2**2))}else f=Math.sqrt((s-2*a0[0]**2)/(1-2*a1**2));
 let weights=a0.map((v,i)=>i===0?a1:n>5&&i===1?a2:-v/f),t=sum(weights.map((v,i)=>v*(x[n-1-i]-x[i])));w=clip(t*t/ss(x));if(w>=1)return {w:1,p:1};let y=Math.log1p(-w),m,sd;if(n<=11){let g=-2.273+.459*n;if(y>=g)return {w,p:1e-99};y=-Math.log(g-y);m=poly([.544,-.39978,.025054,-.0006714],n);sd=Math.exp(poly([1.3822,-.77857,.062767,-.0020322],n))}else{let l=Math.log(n);m=poly([-1.5861,-.31082,-.083751,.0038915],l);sd=Math.exp(poly([-.4803,-.082676,.0030302],l))}return {w,p:normalSF((y-m)/sd)}
}
const glCache=new Map();
function gauss(n){if(glCache.has(n))return glCache.get(n);let a=[];for(let i=0;i<Math.ceil(n/2);i++){let z=Math.cos(Math.PI*(i+.75)/(n+.5)),dp;for(let k=0;k<30;k++){let p=1,q=0;for(let j=1;j<=n;j++){let r=q;q=p;p=((2*j-1)*z*q-(j-1)*r)/j}dp=n*(z*p-q)/(z*z-1);let step=p/dp;z-=step;if(Math.abs(step)<1e-15)break}let w=2/((1-z*z)*dp*dp);a.push([z,w]);if(n-1-i!==i)a.push([-z,w])}glCache.set(n,a);return a}
function integrate(f,a,b,n=64){if(b<=a)return 0;let m=(a+b)/2,h=(b-a)/2;return h*sum(gauss(n).map(([x,w])=>w*f(m+h*x)))}
const phi=x=>Math.exp(-x*x/2)/Math.sqrt(2*Math.PI);
function rangeCDF(q,k){if(q<=0)return 0;if(q>=20)return 1;return clip(k*integrate(x=>phi(x)*Math.max(0,normalCDF(x+q)-normalCDF(x))**(k-1),-10,10,64))}
export function tukeyP(q,k,df){if(q<=0)return 1;if(k===2)return tP(q/Math.sqrt(2),df);let m=Math.sqrt(df),c=(1-df/2)*Math.log(2)-lgamma(df/2);return clip(integrate(y=>Math.exp(c+(df-1)*Math.log(y)-y*y/2)*(1-rangeCDF(q*y/m,k)),Math.max(0,m-12),m+12,80))}
export const tukeyCrit=(k,df)=>root(q=>tukeyP(q,k,df)-.05,0,200,46);
