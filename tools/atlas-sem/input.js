// Bound user data before constructing analysis matrices.
const inputCaps=Object.freeze({rows:50000,cols:1000,cells:2000000})
function checkGrid(rows,cols){
 if(!Number.isInteger(rows)||!Number.isInteger(cols)||rows>inputCaps.rows+1||cols>inputCaps.cols||rows*cols>inputCaps.cells||rows<0||cols<0)throw Error('Data melebihi batas 50.000 responden, 1.000 kolom atau 2 juta sel.')
}
function parseCSV(text){
 text=text.replace(/^\uFEFF/,'').replace(/\r\n?/g,'\n')
 let counts={',':0,';':0,'\t':0},quoted=false,seen=false
 for(let i=0;i<text.length;i++){let c=text[i];if(c==='"'){if(quoted&&text[i+1]==='"')i++;else quoted=!quoted;seen=true}else if(!quoted&&c==='\n'){if(seen)break}else if(!quoted&&Object.hasOwn(counts,c)){counts[c]++;seen=true}else if(c.trim())seen=true}
 let sep=[',',';','\t'].sort((a,b)=>counts[b]-counts[a])[0],out=[],row=[],v='',state=0
 function cell(){row.push(v.trim());if(row.length>inputCaps.cols)throw Error('Terlalu banyak kolom.');v='';state=0}
 function finish(){cell();if(row.some(Boolean)){checkGrid(out.length+1,Math.max(row.length,out[0]?.length||0));out.push(row)}row=[]}
 for(let i=0;i<text.length;i++){let c=text[i]
 if(state===1){if(c==='"'){if(text[i+1]==='"'){v+='"';i++}else state=2}else v+=c;continue}
 if(c===sep){cell();continue}if(c==='\n'){finish();continue}
 if(state===2){if(!c.trim())continue;throw Error('Karakter setelah tanda kutip tidak valid.')}
 if(c==='"'){if(v.trim())throw Error('Tanda kutip CSV tidak valid.');v='';state=1}else v+=c}
 if(state===1)throw Error('Tanda kutip CSV tidak lengkap.');if(row.length||v||state===2)finish()
 return out
}
function decodeCSV(buffer){
 let b=new Uint8Array(buffer);return new TextDecoder(b[0]===255&&b[1]===254?'utf-16le':b[0]===254&&b[1]===255?'utf-16be':'utf-8',{fatal:true}).decode(b)
}
function readXlsxRows(buffer,X){
 const book=X.read(buffer,{type:'array',sheets:0,sheetRows:inputCaps.rows+2,cellFormula:true,cellText:false,cellHTML:false})
 const s=book.Sheets[book.SheetNames[0]]
 if(!s||!s['!ref'])throw Error('Lembar pertama kosong.')
 const bounds=X.utils.decode_range(s['!fullref']||s['!ref'])
 checkGrid(bounds.e.r-bounds.s.r+1,bounds.e.c-bounds.s.c+1)
 for(const k of Object.keys(s)){if(k[0]==='!')continue;let c=s[k];if(c.f!=null||c.F!=null)throw Error('Lembar memuat rumus. Salin dan tempel sebagai nilai sebelum mengimpor.');if(c.t==='e')throw Error('Lembar memuat sel error Excel. Perbaiki sebelum mengimpor.')}
 return X.utils.sheet_to_json(s,{header:1,defval:'',blankrows:false,raw:true})
}
function dataTable(a){
 if(!Array.isArray(a)||!Array.isArray(a[0])||a.length<2)throw Error('Berkas kosong atau tidak memiliki responden.')
 const cols=a[0].map(x=>String(x??'').trim());checkGrid(a.length,cols.length)
 if(!cols.length||cols.some(x=>!x)||new Set(cols).size!==cols.length||a.slice(1).some(r=>!Array.isArray(r)||r.length!==cols.length))throw Error('Periksa judul kolom unik, pemisah dan jumlah sel per baris.')
 const rows=a.slice(1).map(r=>r.map(x=>{if(x==null)return null;if(typeof x==='number'){if(!Number.isFinite(x))throw Error('Nilai numerik tidak berhingga.');return x}let raw=String(x).trim(),z=raw.replace(',','.');if(!raw)return null;if(/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:e[+-]?\d+)?$/i.test(z)){if(!Number.isFinite(+z))throw Error('Nilai numerik di luar jangkauan.');return +z}return raw}))
 return {cols,rows}
}
function safeCSVCell(x){
 if(typeof x!=='string'||/^-?\d+(?:[.,]\d+)?$/.test(x))return x
 return /^[\s\u0000-\u001f\u007f-\u009f\u200b-\u200f\u202a-\u202e\u2060-\u206f\ufeff]*[=+@＝＋＠－-]|^[\t\r\n]/u.test(x)?"'"+x:x
}
function csvRows(rows){return rows.map(r=>r.map(v=>'"'+String(safeCSVCell(v)??'').replaceAll('"','""')+'"').join(',')).join('\r\n')}
function validateProjectShape(q,validOpt){
 const fail=()=>{throw Error('Format proyek tidak sesuai.')}
 if(!q||typeof q!=='object'||typeof q.name!=='string'||!Array.isArray(q.cols)||!Array.isArray(q.rows)||!Array.isArray(q.nodes)||!Array.isArray(q.edges)||!Array.isArray(q.log)||!q.opt||!validOpt(q.opt))fail()
 checkGrid(q.rows.length+1,q.cols.length)
 if(q.cols.some(x=>typeof x!=='string'||!x.trim())||new Set(q.cols).size!==q.cols.length||q.rows.some(r=>!Array.isArray(r)||r.length!==q.cols.length||r.some(x=>x!==null&&typeof x!=='string'&&!Number.isFinite(x)))||q.log.some(x=>typeof x!=='string'))fail()
 if(q.nodes.some(v=>!v||typeof v.code!=='string'||!v.code.trim()||typeof v.name!=='string'||!Number.isFinite(v.x)||!Number.isFinite(v.y)||Math.abs(v.x)>10000||Math.abs(v.y)>10000||!Array.isArray(v.items)||!v.items.length||v.items.some(j=>!Number.isInteger(j)||j<0||j>=q.cols.length)||![undefined,'A','B'].includes(v.mode)))fail()
 let codes=q.nodes.map(v=>v.code.trim().toUpperCase()),items=q.nodes.flatMap(v=>v.items)
 if(new Set(codes).size!==codes.length||new Set(items).size!==items.length||q.edges.some(e=>!Array.isArray(e)||e.length!==2||e[0]===e[1]||e.some(i=>!Number.isInteger(i)||i<0||i>=q.nodes.length))||new Set(q.edges.map(e=>e.join(','))).size!==q.edges.length)fail()
 if(q.rules!=null&&(typeof q.rules!=='object'||Array.isArray(q.rules)))fail()
 if(q.archive!=null&&(!q.archive||typeof q.archive!=='object'||typeof q.archive.version!=='string'||!q.archive.expected||typeof q.archive.expected!=='object'||Array.isArray(q.archive.expected)))fail()
 return q
}
