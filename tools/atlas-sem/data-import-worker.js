importScripts('input.js?v=995','xlsx.full.min.js?v=995')
onmessage=({data:{buffer,name}})=>{
 try{
  const a=/\.csv$/i.test(name)?parseCSV(decodeCSV(buffer)):/\.xlsx$/i.test(name)?readXlsxRows(buffer,XLSX):(()=>{throw Error('Gunakan file CSV atau XLSX.')})()
  postMessage(dataTable(a))
 }catch(e){postMessage({error:e.message||'Berkas tidak dapat dibaca.'})}
}
