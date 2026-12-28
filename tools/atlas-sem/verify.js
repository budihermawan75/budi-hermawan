function verifyEngine(){
 const {rows,expected}=numericReference,cols=['X','M','W','Y','G']
 const p={rows,cols,nodes:cols.slice(0,4).map((code,i)=>({code,items:[i]})),edges:[[0,3],[1,3],[2,3]],opt:{boot:199,ci:95,seed:2026,max:3000,tol:1e-9},rules:{scale:'raw'}}
 const model=mod=>setup({...p,mod}).fit(range(rows.length)).interaction.values
 const a=model({x:0,y:3,m:1,extra:[2]}),b=model({x:0,y:3,col:4,ref:'0'})
 const run=task=>advanced({...p,task,analysis:{target:3,col:4,folds:5,reps:2,perm:199,g1:'0',g2:'1'}}).out.map(r=>r[1].slice(1))
 const [cv,t]=run('cv'),[mic,mga]=run('groups')
 const obs=[a.slice(0,5),a.slice(5),b.slice(0,7),b.slice(7),[cv[0][1],cv[0][5],t[0][1],t[0][3]],mga.flatMap(r=>r.slice(1,5)),mic.flatMap(r=>[r[1],r[3],r[6]])]
 const labels=['Dua interaksi kontinu','Kemiringan dua moderator','Interaksi tiga kategori','Kemiringan per kategori','Prediksi dan uji berpasangan','MGA dua kelompok','MICOM · statistik observasi']
 return obs.map((v,i)=>{
 const delta=v.length===expected[i].length&&v.every(Number.isFinite)?Math.max(...v.map((x,j)=>Math.abs(x-expected[i][j]))):Infinity
 return [labels[i],expected[i].length,delta.toExponential(2),delta<=1e-9?'Lulus':'Periksa']
 })
}
