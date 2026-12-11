// Store the original File once per confirmed import. IndexedDB assigns a new key
// even when two tabs import the same name or finish in the same millisecond.
function openTraceHistory(onBlocked) {
  return new Promise((resolve,reject)=>{
    const request=indexedDB.open('cpp-map-target-nav-history',2);
    request.onblocked=onBlocked;
    request.onupgradeneeded=e=>{
      const store=e.oldVersion===0?request.result.createObjectStore('imports',{keyPath:'id',autoIncrement:true}):
        request.transaction.objectStore('imports');
      store.createIndex('uid','uid',{unique:true});
      const cursor=store.openCursor();
      cursor.onsuccess=()=>{
        const row=cursor.result;if(!row)return;
        row.update({...row.value,uid:crypto.randomUUID()});row.continue();
      };
    };
    request.onsuccess=()=>{request.result.onversionchange=()=>request.result.close();resolve(request.result);};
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

// Look up and insert in one read/write transaction, including across open tabs.
function mergeTraceHistory(db,records){
  return new Promise((resolve,reject)=>{
    const tx=db.transaction('imports','readwrite'),store=tx.objectStore('imports');
    const added=[];
    for(const entry of records){
      const lookup=store.index('uid').getKey(entry.uid);
      lookup.onsuccess=()=>{
        if(lookup.result!==undefined)return;
        const insert=store.add(entry);
        insert.onsuccess=()=>{entry.id=insert.result;added.push(entry);};
      };
    }
    tx.oncomplete=()=>resolve(added);
    tx.onabort=()=>reject(tx.error);
  });
}
