// Keeps the complaints, pictures and stock reports on this device (IndexedDB), with the same calls the page uses.
(()=>{
 const open=new Promise((ok,no)=>{const r=indexedDB.open('sailor-complain-book',1);r.onupgradeneeded=()=>{r.result.createObjectStore('docs');r.result.createObjectStore('files')};r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)});
 open.catch(()=>{});
 const tx=async(store,mode,fn)=>{const d=await open;return new Promise((ok,no)=>{const t=d.transaction(store,mode),q=fn(t.objectStore(store));t.oncomplete=()=>ok(q&&q.result);t.onerror=t.onabort=()=>no(t.error||Error('storage'))})};
 const uid=()=>[...crypto.getRandomValues(new Uint8Array(12))].map(b=>b.toString(16).padStart(2,'0')).join('');
 const range=c=>IDBKeyRange.bound(c+'/',c+'/\uffff');
 const all=async c=>{const [k,v]=await Promise.all([tx('docs','readonly',s=>s.getAllKeys(range(c))),tx('docs','readonly',s=>s.getAll(range(c)))]);return k.map((x,i)=>({id:x.slice(c.length+1),d:v[i]}))};
 const listen={},tabs='BroadcastChannel' in self?new BroadcastChannel('sailor-complain-book'):null;
 const fire=async c=>{if(!listen[c])return;const L=await all(c);listen[c]({metadata:{fromCache:false},docs:L.map(x=>({id:x.id,data:()=>structuredClone(x.d)}))})};
 const changed=c=>{fire(c);tabs?.postMessage(c)};if(tabs)tabs.onmessage=e=>fire(e.data);
 const putFile=async(id,b)=>{const a=await b.arrayBuffer();await tx('files','readwrite',s=>s.put({t:b.type,a},id))};
 const getFile=async id=>{const f=await tx('files','readonly',s=>s.get(id));return f?new Blob([f.a],{type:f.t}):null};
 const db={collection:c=>({doc:id=>{id=id||uid();return{id,set:async v=>{await tx('docs','readwrite',s=>s.put(JSON.parse(JSON.stringify(v)),c+'/'+id));changed(c)},delete:async()=>{await tx('docs','readwrite',s=>s.delete(c+'/'+id));changed(c)}}},
  onSnapshot:(f,bad)=>{listen[c]=f;fire(c).catch(e=>bad&&bad(e))}})};
 const assets={upload:async b=>{const id=uid();await putFile(id,b);return{id}},delete:async id=>{await tx('files','readwrite',s=>s.delete(id));const u=urls.get(id);if(u){URL.revokeObjectURL(u);urls.delete(id)}}};
 const downloads={save:async({filename,data})=>{const u=URL.createObjectURL(data),a=document.createElement('a');a.href=u;a.download=filename;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),60000)}};
 self.claude={use:async n=>{if(n==='downloads')return downloads;await open;return n==='db'?db:n==='assets'?assets:null}};
 const web=self.fetch.bind(self);self.fetch=(u,o)=>{const m=/^\/_blob\/(.+)$/.exec(String(u));return m?getFile(decodeURIComponent(m[1])).then(b=>b?new Response(b):new Response('',{status:404})):web(u,o)};
 const urls=new Map();
 self.showPic=(img,id)=>{if(urls.has(id))img.src=urls.get(id);else getFile(id).then(b=>{if(!b)return;if(!urls.has(id))urls.set(id,URL.createObjectURL(b));img.src=urls.get(id)}).catch(()=>{});return img};
 self.store={getFile,putFile,put:(c,id,v)=>tx('docs','readwrite',s=>s.put(v,c+'/'+id)),changed,hasFile:async id=>!!(await tx('files','readonly',s=>s.getKey(id)))};
 navigator.storage?.persist?.().catch(()=>{});
 if('serviceWorker' in navigator&&location.protocol.startsWith('http'))navigator.serviceWorker.register('sw.js').catch(()=>{});
})();
