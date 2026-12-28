function referenceEvidence(ref,d){
 const norm=v=>String(v||'').replaceAll('&',' and ').normalize('NFKD').replace(/\p{M}/gu,'').toLowerCase().replace(/[^\p{L}\p{N}]+/gu,' ').trim()
 const t=norm(d.title),text=norm(ref),pos=text.indexOf(t),prefix=text.slice(0,pos).trim(),tail=text.slice(pos+t.length).trim()
 let name=norm(d.rawNames?.[0]||d.a?.[0]?.split(' [SC ')[0])
 let author=!!name&&(prefix+' ').startsWith(name+' '),journal=norm(d.s),source=!!journal&&(' '+tail+' ').includes(' '+journal+' ')
 let years=[...ref.matchAll(/\(((?:19|20)\d{2})[a-z]?\)/gi)].map(m=>+m[1])
 let year=years.length?years.at(-1)===d.y:ref.split(/[,;]/).some(x=>x.trim()===String(d.y))
 let pages=ref.match(/\bpp?\.\s*(\d+)/i)?.[1]
 let page=pages&&d.pageStart?pages===d.pageStart:null
 let prefixName=norm(ref.split(',')[0])
 let shortAuthor=!!name&&prefixName.split(' ').length>=2&&prefixName.split(' ').at(-1).length===1&&(name+' ').startsWith(prefixName+' ')
 let shortSource=false,abbrev=''
 if(!source&&journal){
 let parts=journal.split(' ').filter(w=>!['of','the','and','for','in'].includes(w))
 let names=tail.split(' ').filter(w=>!['of','the','and','for','in'].includes(w))
 if(parts.length>=2&&parts.every((w,i)=>names[i]&&w.startsWith(names[i])&&(names[i].length>=2||names[i]==='j'))){
 shortSource=true;abbrev=names.slice(parts.length).join(' ')}
 }
 let rest=source?tail.slice(tail.indexOf(journal)+journal.length).trim():abbrev
 let vol=rest.match(/^(\d+)\b/)?.[1],volume=vol&&vol!==String(d.y)&&d.volume?vol===d.volume:null
 let strict=author&&source&&year&&page!==false&&volume!==false
 let expanded=!strict&&year&&(author||shortAuthor)&&(source||shortSource)&&page===true&&volume===true
 return {author,source,year,page,volume,shortAuthor,shortSource,expanded,accepted:strict||expanded}
}
const linkCache=new WeakMap()
function referenceIndex(ds){
 if(linkCache.has(ds))return linkCache.get(ds)
 const review=[],targets=ds.map(()=>new Map),out=ds.map(()=>new Map),lcs=new Map,stats={expanded:0,supported:0,pending:0,doi:0,title:0,ambiguous:0,unmatched:0,invalid:0,total:0}

 const norm=s=>s.toLowerCase().replace(/[^\p{L}\p{N}]+/gu,' ').trim(),index=new Map,doi=new Map
 ds.forEach((d,i)=>{
 let t=norm(d.title||""),k=t.split(' ').slice(0,5).join(' ')
 if(k.split(' ').length>=5){if(!index.has(k))index.set(k,[]);index.get(k).push({t,i,y:d.y})}
 if(d.doi){let id=readDoi(d.doi)||d.doi;doi.set(id,doi.has(id)?null:i)}
 })
 ds.forEach((d,i)=>{

 for(let r of d.refs||[]){
 stats.total++
 let id=readDoi(r),j=doi.get(id)
 if(!id){
 let s=' '+norm(r)+' ',a=s.trim().split(' '),hits=new Set
 for(let l=0;l<=a.length-5;l++){
 let items=index.get(a.slice(l,l+5).join(' '))
 if(items)for(let q of items)if(s.includes(' '+q.t+' ')&&s.replace(' '+q.t+' ',' ').includes(' '+q.y+' '))hits.add(q.i)}
 if(hits.size===1)j=[...hits][0];else if(hits.size>1)j=null
 }
 if(j===null){stats.ambiguous++;continue}
 if(j===undefined){stats.unmatched++;continue}
 if(i===j||ds[j].y>d.y){stats.invalid++;continue}
 let evidence=id?null:referenceEvidence(r,ds[j])
 if(id||evidence.accepted)targets[i].set(r,ds[j])
 if(!out[i].has(j)||id||(!out[i].get(j).evidence?.accepted&&out[i].get(j).method!=='doi'&&evidence.accepted))out[i].set(j,{method:id?'doi':'title',ref:r,evidence})
 }
 })
 out.forEach((hits,i)=>{for(let [j,x] of hits){stats[x.method]++
 if(x.evidence){
 let accepted=x.evidence.accepted
 review.push({i,j,...x})
 if(!accepted){stats.pending++;hits.delete(j);continue}
 if(x.evidence.expanded)stats.expanded++;stats.supported++}
 lcs.set(ds[j],(lcs.get(ds[j])||0)+1)}})
 let audit=locationAudit(ds,out)
 stats.locationAgree=audit.matched;stats.locationOnly=audit.extra.length
 const result={out,lcs,stats,targets,review,extra:audit.extra}
 linkCache.set(ds,result);return result
}
function resolveAuthors(ds){
 const names=new Map
 for(let d of ds)for(let [i,id] of (d.authorIds||[]).entries()){
 if(!names.has(id))names.set(id,new Map)
 let m=names.get(id),s=d.rawNames[i];m.set(s,(m.get(s)||0)+1)}
 for(let [id,m] of names)names.set(id,[...m].sort((a,b)=>b[1]-a[1]||a[0].localeCompare(b[0]))[0][0])
 for(let d of ds)if(d.authorIds?.length)d.a=uniq(d.authorIds.map(id=>names.get(id)+' [SC '+id+']'))
}
function authorSummary(ds){
 let ids=new Set,labels=new Map,unresolved=0,conflicts=0
 for(let d of ds){
 if(!d.authorIds?.length){unresolved+=d.rawNames?.length||d.a.length;if(d.idConflict)conflicts++;continue}
 d.authorIds.forEach((id,i)=>{ids.add(id);let s=d.rawNames[i];if(!labels.has(s))labels.set(s,new Set);labels.get(s).add(id)})}
 return {identified:ids.size,unresolved,conflicts,ambiguous:[...labels].filter(x=>x[1].size>1).map(([x,v])=>[x,v.size,[...v].join(', ')])}
}
function authorPanel(ds){
 let a=authorSummary(ds)
 return auditBlock('Identitas penulis','<p>'+a.identified+' ID Scopus unik · '+a.unresolved+' posisi penulis tanpa ID andal · '+a.conflicts+' rekaman dengan ID tidak sejajar. ID diberi label SC. Tanpa ID digunakan nama, yang bisa ambigu. Satu orang juga dapat memiliki beberapa profil.</p><details><summary>'+a.ambiguous.length+' nama terkait beberapa ID</summary>'+table(['Nama','Jumlah ID','Profil'],a.ambiguous)+'</details>')
}
function referencePanel(ds){
 let {stats:s,review}=referenceIndex(ds)
 let mark=x=>x==null?'—':x?'Ya':'Tidak'
 let rows=review.filter(x=>!x.evidence.accepted)
 return auditBlock('Bukti sitasi lokal',reviewUI('sitasi')+'<p>Kontrol kedua menelusuri tahun, akhiran nama jurnal, volume dan halaman awal pada rujukan berformat halaman cetak. '+s.locationAgree+' pasangan juga masuk LCS. Ada '+s.locationOnly+' pasangan dari kontrol ini di luar LCS, termasuk kemungkinan kandidat tertahan. Periksa melalui lembar penilaian. Kontrol ini memakai koleksi yang sama dan tidak membuktikan akurasi.</p>'+'<p>'+s.total+' entri referensi · '+s.doi+' tautan DOI · '+s.title+' kandidat unik judul–tahun · '+s.ambiguous+' entri ambigu.</p><p><b>'+s.supported+' kandidat didukung metadata</b> · '+s.pending+' ditahan. Hanya DOI dan kandidat dengan judul lengkap minimal lima kata, tahun eksplisit, nama penulis pertama dan sumber yang cocok masuk LCS. Sebanyak '+s.expanded+' pasangan memakai singkatan sumber atau inisial pendek dengan syarat tambahan volume dan halaman awal keduanya cocok. Konflik volume atau halaman awal yang terbaca menggugurkan kandidat. Tanda — berarti data tidak tersedia. Kecocokan metadata tetap membutuhkan verifikasi independen.</p><details><summary>Kandidat ditahan · maksimal 100 ditampilkan</summary><div class=rsScroll>'+table(['Referensi','Target','Penulis','Sumber','Tahun','Volume','Halaman'],rows.slice(0,100).map(({ref,j,evidence:e})=>[ref,ds[j].title,...[e.author,e.source,e.year,e.volume,e.page].map(mark)]))+'</div></details><button onclick="downloadMatches()">Unduh bukti dan kandidat tertahan</button>')
}
function downloadMatches(){
 let {out,stats,review,extra}=referenceIndex(data)
 let format=(i,j,x)=>({from:data[i].title,to:data[j].title,targetYear:data[j].y,targetDOI:data[j].doi,targetSource:data[j].s,targetAuthor:data[j].rawNames?.[0]||data[j].a[0],...x})
 save('ATLAS-Biblio-Sitasi-Lokal.json',JSON.stringify({stats,locationOnly:extra.map(x=>format(x.i,x.j,x)),links:out.flatMap((a,i)=>[...a].map(([j,x])=>format(i,j,x))),pending:review.filter(x=>!x.evidence.accepted).map(x=>format(x.i,x.j,x))},null,2),'application/json')
}
