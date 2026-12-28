// Une seule écriture à la fois, y compris entre la PWA et les onglets.
// La version attendue est exactement celle qui a servi à créer le journal en mémoire.
export class Conflict extends Error {}

function transaction(fn) {
  if (navigator.locks?.request) return navigator.locks.request('titan-p3-write',fn);
  // Les transactions readwrite du même magasin IndexedDB sont exclusives.
  return new Promise((resolve,reject)=>{
    const req=indexedDB.open('titan-p3-write',1);
    req.onupgradeneeded=()=>req.result.createObjectStore('writers');
    req.onerror=()=>reject(req.error);
    req.onblocked=()=>reject(new Error('Stockage occupé'));
    req.onsuccess=()=>{
      const db=req.result;
      try {
        const tx=db.transaction('writers','readwrite');
        tx.onabort=()=>reject(tx.error);
        tx.objectStore('writers').get('writer').onsuccess=()=>{
          try { resolve(fn()); } catch(err) { reject(err); }
        };
      } catch(err) { reject(err); }
      finally { db.close(); }
    };
  });
}

function verified(key,raw) {
  localStorage.setItem(key,raw);
  if (localStorage.getItem(key)!==raw) throw new Error('Relecture impossible');
}

export function writer(key, initial) {
  let expected=initial, tail=Promise.resolve();
  function write(raw, backup=null) {
    const operation=tail.then(()=>transaction(()=>{
      const previous=localStorage.getItem(key);
      if (previous!==expected) throw new Conflict();
      if (backup) verified(backup.key, backup.content);
      verified(key,raw);
      expected=raw;
    }));
    tail=operation.catch(()=>{});
    return operation;
  }
  return {write, current:()=>localStorage.getItem(key)===expected};
}
