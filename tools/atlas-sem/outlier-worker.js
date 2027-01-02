importScripts('engine.js?v=9912','outlier-core.js?v=9912');
onmessage=({data:d})=>{try{
 const result=d.task==='scan'?odScan(d.project,d.options):d.task==='compare'?odCompare(d.project,d.ids,d.reason,(phase,i)=>postMessage({phase,progress:i})):(()=>{throw Error('Tugas tidak dikenal.')})();
 postMessage({result});
}catch(e){postMessage({error:e.message})}};
