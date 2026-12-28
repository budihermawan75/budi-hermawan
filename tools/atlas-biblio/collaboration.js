const isoPairs='AWABW AFAFG AOAGO AIAIA AXALA ALALB ADAND AEARE ARARG AMARM ASASM AQATA TFATF AGATG AUAUS ATAUT AZAZE BIBDI BEBEL BJBEN BQBES BFBFA BDBGD BGBGR BHBHR BSBHS BABIH BLBLM BYBLR BZBLZ BMBMU BOBOL BRBRA BBBRB BNBRN BTBTN BVBVT BWBWA CFCAF CACAN CCCCK CHCHE CLCHL CNCHN CICIV CMCMR CDCOD CGCOG CKCOK COCOL KMCOM CVCPV CRCRI CUCUB CWCUW CXCXR KYCYM CYCYP CZCZE DEDEU DJDJI DMDMA DKDNK DODOM DZDZA ECECU EGEGY ERERI EHESH ESESP EEEST ETETH FIFIN FJFJI FKFLK FRFRA FOFRO FMFSM GAGAB GBGBR GEGEO GGGGY GHGHA GIGIB GNGIN GPGLP GMGMB GWGNB GQGNQ GRGRC GDGRD GLGRL GTGTM GFGUF GUGUM GYGUY HKHKG HMHMD HNHND HRHRV HTHTI HUHUN IDIDN IMIMN ININD IOIOT IEIRL IRIRN IQIRQ ISISL ILISR ITITA JMJAM JEJEY JOJOR JPJPN KZKAZ KEKEN KGKGZ KHKHM KIKIR KNKNA KRKOR KWKWT LALAO LBLBN LRLBR LYLBY LCLCA LILIE LKLKA LSLSO LTLTU LULUX LVLVA MOMAC MFMAF MAMAR MCMCO MDMDA MGMDG MVMDV MXMEX MHMHL MKMKD MLMLI MTMLT MMMMR MEMNE MNMNG MPMNP MZMOZ MRMRT MSMSR MQMTQ MUMUS MWMWI MYMYS YTMYT NANAM NCNCL NENER NFNFK NGNGA NINIC NUNIU NLNLD NONOR NPNPL NRNRU NZNZL OMOMN PKPAK PAPAN PNPCN PEPER PHPHL PWPLW PGPNG PLPOL PRPRI KPPRK PTPRT PYPRY PSPSE PFPYF QAQAT REREU ROROU RURUS RWRWA SASAU SDSDN SNSEN SGSGP GSSGS SHSHN SJSJM SBSLB SLSLE SVSLV SMSMR SOSOM PMSPM RSSRB SSSSD STSTP SRSUR SKSVK SISVN SESWE SZSWZ SXSXM SCSYC SYSYR TCTCA TDTCD TGTGO THTHA TJTJK TKTKL TMTKM TLTLS TOTON TTTTO TNTUN TRTUR TVTUV TWTWN TZTZA UGUGA UAUKR UMUMI UYURY USUSA UZUZB VAVAT VCVCT VEVEN VGVGB VIVIR VNVNM VUVUT WFWLF WSWSM YEYEM ZAZAF ZMZMB ZWZWE'.split(' ')
const regionSets={
Asia:'AF AM AZ BH BD BT BN KH CN CY GE HK IN ID IR IQ IL JP JO KZ KW KG LA LB MO MY MV MN MM NP KP OM PK PS PH QA SA SG KR LK SY TW TJ TH TL TR TM AE UZ VN YE',
Eropa:'AL AD AT BY BE BA BG HR CZ DK EE FI FR DE GR HU IS IE IT LV LI LT LU MT MD MC ME NL MK NO PL PT RO RU SM RS SK SI ES SE CH UA GB VA AX FO GG GI IM JE SJ XK',
Afrika:'DZ AO BJ BW BF BI CV CM CF TD KM CG CD CI DJ EG GQ ER SZ ET GA GM GH GN GW KE LS LR LY MG MW ML MR MU MA MZ NA NE NG RW ST SN SC SL SO ZA SS SD TZ TG TN UG ZM ZW EH YT RE SH IO',
Amerika:'AG AR BS BB BZ BO BR CA CL CO CR CU DM DO EC SV GD GT GY HT HN JM MX NI PA PY PE KN LC VC SR TT US UY VE AI AW BM BQ VG KY CW FK GF GL GP MQ MS PR BL MF PM SX TC VI',
Oseania:'AU FJ KI MH FM NR NZ PW PG WS SB TO TV VU AS CX CC CK PF GU NC NU NF MP PN TK UM WF',Antarktika:'AQ BV GS HM TF'}
const nationIndex=new Map,continents=new Map,regionsEN=new Intl.DisplayNames(['en'],{type:'region'}),regionsID=new Intl.DisplayNames(['id'],{type:'region'})
const normGeo=s=>s.toLowerCase().replace(/[.]/g,'').replace(/\s+/g,' ').trim()
for(let pair of isoPairs){
 let code=pair.slice(0,2),name=regionsEN.of(code)
 for(let alias of [name,regionsID.of(code),code,pair.slice(2)])nationIndex.set(normGeo(alias),name)
 continents.set(name,Object.keys(regionSets).find(k=>regionSets[k].split(' ').includes(code))||'Tidak diketahui')
 if(geo[code.toLowerCase()])geo[name.toLowerCase()]=geo[code.toLowerCase()]
}
for(let [code,aliases] of Object.entries({US:['United States of America'],GB:['UK','England','Scotland','Wales','Northern Ireland','Great Britain'],KR:['Republic of Korea','Korea, South','Korea Republic of'],CN:['Peoples R China',"People’s Republic of China","People's Republic of China",'PR China'],TR:['Turkey','Türkiye'],VN:['Viet Nam'],RU:['Russian Federation'],TW:['Taiwan'],HK:['Hong Kong'],MO:['Macao','Macau'],IR:['Iran (Islamic Republic of)'],CZ:['Czech Republic'],AE:['U Arab Emirates'],ZA:['South Africa']}))for(let alias of aliases)nationIndex.set(normGeo(alias),regionsEN.of(code))
function countryName(s){return nationIndex.get(normGeo(s))||''}
function addressCountry(s){
 let t=s.replace(/\b(?:e-?mail|electronic address)\s*[:=].*$/i,'').trim().replace(/[.,; ]+$/,'')
 let last=t.split(',').pop().trim(),exact=countryName(last)
 if(exact)return exact
 let words=last.split(/\s+/)
 for(let n=Math.min(5,words.length);n>0;n--){let tail=words.slice(-n).join(' ');if(tail.length<3)continue;let match=countryName(tail);if(match)return match}
 return ''
}
function extractPlaces(get,af,countries,org){
 let address=get('corresponding author country','correspondence country','corresponding country','country of corresponding author','negara korespondensi','correspondence address','reprint addresses','rp')
 let corr=uniq(address.split(';').map(addressCountry)),cor=corr.length===1?corr[0]:''
 let authorAf=get('authors with affiliations','author affiliations','author countries'),occ={}
 let add=c=>{if(c)occ[c]=(occ[c]||0)+1}
 if(authorAf)authorAf.split(';').forEach(s=>add(addressCountry(s)))
 else if(get('c1','addresses')){
 let byAuthor=new Map
 for(let match of get('c1','addresses').matchAll(/\[([^\]]+)\]([^\[]+)/g)){
 let c=addressCountry(match[2]);if(!c)continue
 for(let name of splitList(match[1])){if(!byAuthor.has(name))byAuthor.set(name,new Set);byAuthor.get(name).add(c)}}
 for(let set of byAuthor.values())set.forEach(add)}
 let saved=get('author country occurrences')
 if(saved)try{for(let [k,v] of Object.entries(JSON.parse(saved)))if(countryName(k)&&Number.isSafeInteger(v)&&v>0)occ[countryName(k)]=v}catch{}
 let country=uniq([...countries.map(countryName),...af.map(addressCountry),...Object.keys(occ)])
 let orgs=org.length?org:uniq(af.map(s=>{let parts=s.split(',').map(v=>v.trim());return parts.find(p=>/university|universitas|université|universidad|universidade|universität/i.test(p))||parts.find(p=>/univ|universitas|institute|institut |college|hospital|academy|politeknik|polytechnic/i.test(p))||parts[0]}).filter(s=>s&&!countryName(s)))
 return {country,org:orgs,cor,occ}
}
function collabInfo(ds){
 let sizes=ds.map(d=>d.a.length).filter(Boolean),multi=sizes.filter(x=>x>1),N=sizes.length,A=new Set(ds.flatMap(d=>d.a)).size
 let cc=N?1-avgF(sizes.map(k=>1/k)):null,dc=N?multi.length/N:null,ci=multi.length?avgF(multi):null,mcc=A>1?cc*A/(A-1):null
 let countryDocs=ds.filter(d=>d.country.length),intl=countryDocs.filter(d=>d.country.length>1).length
 return {sizes,N,A,ci,cc,dc,mcc,mean:N?avgF(sizes):null,intl,geo:countryDocs.length,rate:countryDocs.length?100*intl/countryDocs.length:null}}
function collabPlot(a,trend){
 let max=trend?Math.max(1,...a.map(r=>r[1])):Math.max(1,...a.map(r=>r[1])),cap=trend?Math.ceil(max*2)/2:Math.ceil(max/4)*4
 let x=i=>80+740*(i+.5)/a.length,y=v=>456-400*v/cap,body='',path='',points='',startLine=true
 for(let i=0;i<=4;i++){let v=cap*i/4;body+=line(80,y(v),820,y(v),'#d5e1e9')+txt(68,y(v)+6,fp(v),'end',18);if(trend)body+=txt(830,y(v)+6,i*25+'%','start',18,'#087b70')}
 a.forEach(([label,n,p],j)=>{
 let X=x(j),v=trend?p:n
 if(v!==null)body+=line(X,456,X,trend?456-4*v:y(v),trend?'#96dcc9':'#3268dc',Math.min(65,490/a.length)).replace('/>','><title>'+label+' · '+fp(v)+(trend?'%':' dokumen')+'</title></line>')
 if(j%Math.ceil(a.length/11)===0)body+=txt(X,485,label,'middle',17)
 if(trend&&n!==null){path+=(startLine?'M':'L')+X+','+y(n);startLine=false;points+=dot(X,y(n),5,'#2364db',label+' · '+fp(n)+' penulis')}else startLine=true})
 return svg(body+'<path d="'+path+'" stroke="#2364db" fill="none" stroke-width="4"/>'+points+txt(450,26,trend?'Biru · Rerata penulis (kiri)      Hijau · Kolaborasi internasional (kanan)':'Jumlah dokumen','middle',19)+txt(450,526,trend?'Tahun publikasi':'Jumlah penulis per dokumen','middle',19),545)}
function collaborationView(){
 let b=collabInfo(data),freq=new Map
 b.sizes.forEach(x=>freq.set(x,(freq.get(x)||0)+1))
 let dist=[...freq].sort((a,b)=>a[0]-b[0]),trend=counts.map(([y,ds])=>{let x=collabInfo(ds);return [y,x.mean,x.rate,x.N,x.geo,x.intl]})
 fcTables[18]=[['Penulis per dokumen','Dokumen'],...dist]
 fcTables[19]=[['Tahun','Rerata penulis','Internasional %','Dok. berpenulis','Dok. dengan negara','Dok. internasional'],...trend.map(([y,v,p,...r])=>[y,val3(v),val3(p),...r])]
 let stat=impactCard([['Collaboration Index (CI)',fp(b.ci),'Dokumen multipenulis'],['Degree of Collaboration (DC)',val3(b.dc),'Proporsi multipenulis'],['Collaborative Coefficient (CC)',val3(b.cc),'Koefisien kolaborasi'],['Modified CC (MCC)',val3(b.mcc),fmt(b.A)+' penulis unik'],['Rata-rata penulis/dok.',fp(b.mean),b.N?'Median '+fp(median(b.sizes))+' · maks. '+Math.max(...b.sizes):'Tanpa metadata penulis']])
 let desc=b.N?'Sebanyak '+pct(b.dc)+' dari '+fmt(b.N)+' dokumen berpenulis melibatkan lebih dari satu penulis. '+(b.ci?'Kelompok tersebut memiliki rata-rata '+fp(b.ci)+' penulis per dokumen. ':''):'Data penulis tidak tersedia. '
 desc+=b.geo?fmt(b.intl)+' dari '+fmt(b.geo)+' dokumen dengan negara terdeteksi melibatkan beberapa negara ('+fp(b.rate)+'%).':'Negara afiliasi belum tersedia.'
 $('#view').innerHTML=stat+'<div class="growthGrid impact">'+impactPanel(18,'Distribusi jumlah penulis per dokumen',dist.length?collabPlot(dist,false):svg(txt(450,235,'Kolom Authors kosong.')))+impactPanel(19,'Tren kolaborasi',collabPlot(trend,true))+'</div>'+note('<b>Tafsiran. </b>'+desc)+'<article class=wide><h2>Dasar perhitungan</h2><p><b>CI</b> menghitung rata-rata penulis pada dokumen multipenulis. <b>DC</b> membagi jumlah dokumen multipenulis dengan jumlah dokumen berpenulis.</p><p><b>CC</b> = 1 − rata-rata (1/j), dengan j jumlah penulis per dokumen. <b>MCC</b> = CC × A/(A − 1), dengan A jumlah penulis unik dalam koleksi aktif. Jika A kurang dari dua, MCC tidak tersedia.</p><p>Nama penulis dihitung berdasarkan ejaan dalam berkas. Setiap tahun, persentase internasional menggunakan dokumen dengan negara terdeteksi. Data kosong dikecualikan dari penyebut masing-masing. Tanda — berarti nilai tidak tersedia.</p></article>'}
let countryData,placeQueries={},placePages={}
function aggregatePlaces(ds,cap=60){
 let cs=new Map,orgs=new Map,pairs=new Map,regions=new Map,missing=0,matched=0,occDocs=0
 function touch(map,name,c){
 if(!map.has(name))map.set(name,{name,n:0,c:null,known:0,frac:0,scp:0,mcp:0,occ:null})
 let x=map.get(name);x.n++;if(c!==null){x.c=(x.c||0)+c;x.known++}return x}
 for(let d of ds){
 let countries=uniq(d.country).sort(),n=countries.length
 if(!n)missing++
 if(Object.keys(d.occ||{}).length)occDocs++
 for(let o of uniq(d.org))touch(orgs,o,d.c)
 countries.forEach((name,i)=>{
 let x=touch(cs,name,d.c);x.frac+=1/n;x.region=continents.get(name)||'Tidak diketahui'
 regions.set(x.region,(regions.get(x.region)||0)+1)
 if(d.cor===name){x[n>1?'mcp':'scp']++;matched++}
 if(d.occ?.[name])x.occ=(x.occ||0)+d.occ[name]
 for(let j=0;j<i;j++){let k=countries[j]+'|'+name;pairs.set(k,(pairs.get(k)||0)+1)}
 })}
 let sort=map=>[...map.values()].sort((a,b)=>b.n-a.n||a.name.localeCompare(b.name))
 let countries=sort(cs)
 for(let x of countries){x.cor=x.scp+x.mcp;x.ratio=x.cor?x.mcp/x.cor:null;x.avg=x.known?x.c/x.known:null}
 return {countries,orgs:sort(orgs),regions:[...regions].sort((a,b)=>b[1]-a[1]),pairs:[...pairs].map(([k,v])=>[...k.split('|'),v]).sort((a,b)=>b[2]-a[2]).slice(0,cap),missing,matched,occDocs}}
function geoBars(id,metric='c'){
 let org=id===24,dual=id===20,rows=org?countryData.orgs:countryData.countries,key=org?'n':dual?'cor':metric
 let active=rows.filter(d=>dual?d.cor>0:d[key]!==null).sort((a,b)=>b[key]-a[key]).slice(0,org?15:20)
 let label=org?'Dokumen':dual?'Dok. korespondensi':key==='c'?'Total sitasi':'Sitasi per dokumen'
 fcTables[id]=[[org?'Institusi':'Negara',label,...(dual?['SCP','MCP']:[])],...active.map(x=>[x.name,val3(x[key]),...(dual?[x.scp,x.mcp]:[])])]
 if(!active.length)return svg(txt(450,255,dual?'Negara korespondensi belum teridentifikasi.':org?'Institusi tidak tersedia.':'Jumlah sitasi tidak tersedia.','middle',22),520)
 let mx=active[0][key]||1,left=org?365:254,width=804-left,step=org?36:32,height=step*active.length+110
 let body=txt(440,23,dual?'Biru · SCP     Hijau · MCP':label,'middle',20)
 for(let j=0;j<5;j++){let X=left+j*width/4;body+=line(X,41,X,height-46,'#dce5eb')+txt(X,height-17,fp(j*mx/4),'middle',18)}
 active.forEach((d,i)=>{let y=52+i*step,w=width*d[key]/mx,s=dual?width*d.scp/mx:w
 body+='<g><title>'+esc(d.name)+' · '+(dual?'SCP '+d.scp+' · MCP '+d.mcp:fp(d[key]))+'</title>'+txt(left-9,y+6,short(d.name,org?34:22),'end',18)+line(left,y,left+s,y,dual?'#3268dc':org?'#09a67a':'#e89117',step*.68)+(dual?line(left+s,y,left+w,y,'#0ba877',step*.68):'')+txt(left+w+8,y+6,fp(d[key]),'start',17)+'</g>'})
 return svg(body,height)}
function pairDiagram(pairs){
 fcTables[22]=[['Negara 1','Negara 2','Dokumen'],...pairs]
 if(!pairs.length)return svg(txt(450,215,'Belum ada pasangan negara.','middle',22))
 let weights=new Map
 for(let [a,b,v] of pairs)for(let s of [a,b])weights.set(s,(weights.get(s)||0)+v)
 let names=[...weights.keys()].sort((a,b)=>weights.get(b)-weights.get(a)),n=names.length,coords=new Map,labels='',lines=''
 names.forEach((s,i)=>{let a=i*360/n,r=a*Math.PI/180,x=450+282*Math.cos(r),y=416+282*Math.sin(r),reverse=a>90&&a<270
 coords.set(s,[x,y])
 let radius=Math.min(25,Math.max(5,690/n))*(.35+.65*Math.sqrt(weights.get(s)/weights.get(names[0])))
 labels+=dot(x,y,radius,'#2866d8',s+' · '+weights.get(s))+'<g transform="translate('+x+' '+y+') rotate('+(reverse?a+180:a)+')">'+txt((reverse?-1:1)*(radius+5),5,short(s,15),reverse?'end':'start',n>70?10:14)+'</g>'})
 for(let [a,b,v] of pairs){let [x,y]=coords.get(a),[u,w]=coords.get(b);lines+='<path d="M'+x+' '+y+' Q450 416 '+u+' '+w+'" fill="none" stroke="#2662d9" opacity=".52" stroke-width="'+(1+9*v/pairs[0][2])+'"><title>'+esc(a+' ↔ '+b)+' · '+v+'</title></path>'}
 return svg(lines+labels,832)}
function placeTable(id,step=0,q){
 if(q!==undefined)placeQueries[id]=q.toLowerCase()
 let org=id===25,p=placePages[id]=step?placePages[id]+step:0
 let cols=org?['Institusi','Dokumen','Sitasi']:['Negara','Benua','Dok. terlibat','Dok. fraksional','Dok. kor.','SCP','MCP','Rasio MCP','Kemunculan penulis','Sitasi','Sitasi/dok.']
 let a=(org?countryData.orgs:countryData.countries).filter(d=>(d.name+' '+(d.region||'')).toLowerCase().includes(placeQueries[id]||'')).map(d=>org?[d.name,d.n,d.c??'—']:[d.name,d.region,d.n,val3(d.frac),...(d.cor?[d.cor,d.scp,d.mcp,val3(d.ratio)]:['—','—','—','—']),d.occ??'—',d.c??'—',fp(d.avg)])
 fcTables[id]=[cols,...a]
 let out='<div class="scrollY placeList">'+table(cols,a.slice(p*60,p*60+60))+'</div><div class="toolbar listFoot">'+['CSV','LaTeX','Salin'].map((label,j)=>'<button onclick="outputForecast('+id+','+j+',this)">'+label+'</button>').join('')+'<span>'+fmt(a.length)+' baris</span><button '+(p?'':'disabled')+' onclick="placeTable('+id+',-1)">‹</button>'+(p+1)+' / '+Math.max(1,Math.ceil(a.length/60))+'<button '+((p+1)*60>=a.length?'disabled':'')+' onclick="placeTable('+id+',1)">›</button></div>'
 if(step||q!==undefined){$('#pl'+id).innerHTML=out;return}
 return '<article class="placeBox '+(org?'':'wide')+'"><h2>Tabel '+(org?'institusi':'negara')+'</h2><input type=search placeholder="Saring…" oninput="placeTable('+id+',0,this.value)"><div id=pl'+id+'>'+out+'</div></article>'}
function countryView(){
 let d=countryData=aggregatePlaces(data),top=d.countries[0];placeQueries={};placePages={}
 let region=d.regions.length?ringChart('continent','Benua',23,d.regions,sum(d.regions.map(x=>x[1]))):'<article><h2>Benua</h2><p>Negara belum teridentifikasi.</p></article>'
 let select='<select aria-label="Ukuran sitasi" onchange="document.querySelector(\'#ch21 svg\').outerHTML=geoBars(21,this.value)"><option value=c>Total sitasi</option><option value=avg>Sitasi per dokumen</option></select>'
 $('#view').innerHTML=impactCard([['Negara',fmt(d.countries.length),'Berdasarkan afiliasi'],['Negara teratas',esc(top?.name||'—'),top?fmt(top.n)+' dokumen':''],['Dokumen tanpa negara',fmt(d.missing),'Dari '+fmt(data.length)+' dokumen'],['Institusi',fmt(d.orgs.length),'Nama unik'],['Negara korespondensi',pct(d.matched/data.length),fmt(d.matched)+' dokumen terpetakan']])+
 '<div class="growthGrid impact placeGrid">'+impactPanel(20,'Negara penulis korespondensi · SCP dan MCP',geoBars(20))+impactPanel(21,'Sitasi per negara',geoBars(21),select)+impactPanel(22,'Kolaborasi antarnegara','<p>Maksimal 60 pasangan teratas. Garis lebih tebal berarti lebih banyak dokumen bersama.</p>'+pairDiagram(d.pairs))+region+impactPanel(24,'Institusi paling produktif',geoBars(24))+placeTable(25)+'</div>'+placeTable(26)+
 '<article class=wide><h2>Dasar perhitungan</h2><p>Setiap negara atau institusi dihitung satu kali per dokumen. Dokumen yang melibatkan k negara menyumbang 1/k untuk masing-masing negara. Diagram benua menghitung pasangan dokumen dan negara. Totalnya dapat melebihi jumlah dokumen.</p><p>SCP berarti seluruh afiliasi yang terdeteksi berasal dari satu negara. MCP melibatkan beberapa negara. Keduanya dikelompokkan berdasarkan satu negara korespondensi yang cocok dengan afiliasi. Rasio MCP = MCP / (SCP + MCP). Jika tidak ada kecocokan, kolom korespondensi ditandai —. Gunakan kolom Corresponding Author Country, Correspondence Address atau RP.</p><p>Jumlah kemunculan penulis menggunakan relasi nama dengan negara yang tersedia pada '+fmt(d.occDocs)+' dokumen. Periksa pemisahan nama dan alamat pada berkas sumber. Nama institusi yang diambil dari teks afiliasi merupakan perkiraan. Total dan rata-rata sitasi memakai nilai yang tersedia. Ekspor tabel mengikuti pencarian dan mencakup semua halaman.</p></article>'
}
