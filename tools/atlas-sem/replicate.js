function captureResult(r){
 return JSON.parse(JSON.stringify({n:r.n,bad:r.bad,iterations:r.t,weights:r.W,loadings:r.L,structural:r.struct,quality:r.quality,cmb:r.cmb,htmt:r.ht,htmt2:r.htmt2,academicBootstrap:r.academicBootstrap,tests:r.tests,estimates:r.direction,interaction:r.interaction,extra:r.extra||[]}))
}
function compareResult(expected,actual){
 return Object.keys(actual).map(key=>{
 if(['cmb','htmt2','academicBootstrap'].includes(key)&&expected&&!(key in expected))return [key,0,'—','Belum tersedia dalam arsip lama']
 let delta=0,count=0,same=true
 function visit(a,b){
 if(typeof b==='number'){if(!Number.isFinite(a)||!Number.isFinite(b)){same=false;return}delta=Math.max(delta,Math.abs(a-b));count++;return}
 if(b&&typeof b==='object'){
 if(!a||typeof a!=='object'||Array.isArray(a)!==Array.isArray(b)||Object.keys(a).length!==Object.keys(b).length){same=false;return}
 for(let k of Object.keys(b)){if(!Object.hasOwn(a,k)){same=false;continue}visit(a[k],b[k])}
 }else if(a!==b)same=false
 }
 visit(expected?.[key],actual[key])
 return [key,count,delta.toExponential(3),!same?'Struktur atau teks berbeda':delta>1e-9?'Angka berbeda':count?'Sesuai':'Tidak ada nilai numerik']
 })
}
function checkedRuns(runs){
 if(!Array.isArray(runs)||runs.length>12)throw Error('Daftar prosedur replikasi tidak valid.')
 let seen=new Set()
 for(let {task,analysis:a} of runs){
 if(!a||!['cv','robust','fit','groups','ipma','mix','endo','hoc','plsc','scores','redundancy','cmb'].includes(task)||seen.has(task))throw Error('Prosedur replikasi tidak valid.')
 seen.add(task)
 if(task==='mix'&&((a.segments!=null&&![2,3,4].includes(a.segments))||(a.starts!=null&&![10,20,40].includes(a.starts))||(a.scope!=null&&!['one','all'].includes(a.scope))))throw Error('Parameter campuran tidak valid.')
 if(task==='hoc'&&(!Array.isArray(a.dim)||a.dim.length<2||a.dim.some(i=>!Number.isInteger(i)||i<0)||new Set(a.dim).size!==a.dim.length||!['A','B'].includes(a.hmode)||typeof a.code!=='string'||!a.code.trim()))throw Error('Parameter konstruk tingkat tinggi tidak valid.')
 if(task==='cv'&&(![5,10].includes(a.folds)||![1,5,10].includes(a.reps))||task==='groups'&&![100,1000,5000,10000].includes(a.perm))throw Error('Parameter replikasi tidak valid.')
 }
 return runs
}
function redo99(p){
 let r=inference(p,i=>postMessage({progress:i}))
 r.runs=checkedRuns(p.archive.runs)
 for(let {task,analysis} of r.runs){
 postMessage({phase:task})
 let d=advanced({...p,task,analysis})
 r.extra=[...(r.extra||[]),...d.out]
 }
 r.comparison=compareResult(p.archive.expected,captureResult(r))
 return r
}
function exportReplica(){
 if(!R)return
 let data=JSON.stringify({...P,archive:{version:ATLAS.version,date:new Date().toISOString(),runs:R.runs||[],expected:captureResult(R)}})
 let blob=new Blob([data],{type:'application/json'})
 if(blob.size>100000000)return alert('Paket melebihi 100 MB. Simpan proyek JSON tanpa tabel.')
 download(blob,'replikasi.json')
}
function askReplay(){
 let a=P.archive
 if(!a)return
 modal('Replikasi analisis','<p>Versi asal '+esc(a.version)+' · '+P.opt.boot+' bootstrap · '+a.runs.length+' prosedur tambahan. Hasil dihitung ulang dan dibandingkan dengan arsip memakai toleransi absolut 10⁻⁹. Gunakan hanya arsip yang Anda percaya.</p>'+btn('Hitung dan bandingkan','run(true,true)','primary'))
}
function event99(task,state,details){
 if(!P.history99)P.history99=[]
 P.history99.push([new Date().toISOString(),ATLAS.version,task,state,JSON.stringify(details)])
}
