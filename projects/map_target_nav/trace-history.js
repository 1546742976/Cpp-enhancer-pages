// Store the original File once per confirmed import. IndexedDB assigns a new key
// even when two tabs import the same name or finish in the same millisecond.
function openTraceHistory() {
  return new Promise((resolve,reject)=>{
    const request=indexedDB.open('cpp-map-target-nav-history',1);
    request.onupgradeneeded=()=>request.result.createObjectStore('imports',{keyPath:'id',autoIncrement:true});
    request.onsuccess=()=>resolve(request.result);
    request.onerror=()=>reject(request.error);
  });
}

function traceTransaction(db,mode,operation) {
  return new Promise((resolve,reject)=>{
    const tx=db.transaction('imports',mode);
    const request=operation(tx.objectStore('imports'));
    tx.oncomplete=()=>resolve(request.result);
    tx.onabort=()=>reject(tx.error || request.error);
  });
}
