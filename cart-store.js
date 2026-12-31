/* Local shopping bag. No contact information is retained. Drafts expire after 24 hours. */
(()=>{
"use strict";
const DB="laasiaa-bag-v14",TTL=86400000;
let id;
function bagId(){if(!id){id=sessionStorage.getItem(DB)||crypto.randomUUID();sessionStorage.setItem(DB,id);}return id;}
let opening;
function open(){return opening||=(new Promise((res,rej)=>{
 const q=indexedDB.open(DB,1);
 q.onupgradeneeded=()=>q.result.createObjectStore("bags",{keyPath:"id"});
 q.onerror=()=>rej(Error("Local bag storage is unavailable."));
 q.onsuccess=()=>res(q.result);
}));}
async function mutate(fn){
 const db=await open(),key=bagId();
 return new Promise((resolve,reject)=>{
  const tx=db.transaction("bags","readwrite"),store=tx.objectStore("bags");
  let value,problem;
  const cleanup=store.openCursor();
  cleanup.onsuccess=()=>{const cursor=cleanup.result;if(cursor){if(cursor.value.updated<Date.now()-TTL)cursor.delete();cursor.continue();}};
  const req=store.get(key);
  req.onsuccess=()=>{try{
   const current=req.result,items=current&&current.updated>Date.now()-TTL?current.items:[];
   value=fn(items);
   if(items.length)store.put({id:key,updated:Date.now(),items});else store.delete(key);
  }catch(e){problem=e;tx.abort();}};
  tx.oncomplete=()=>resolve(value);
  tx.onabort=()=>reject(problem||Error("Unable to save the local bag."));
  tx.onerror=()=>reject(problem||Error("Unable to access the local bag."));
 });
}
const PACKAGES={MINI:2500,BASIC:3500,"MULTI-STYLE":5500,"TRIPLE SET":7500,PREMIUM:10000};
const PRODUCTS={"frosted-lilac":2990,"porcelain-muse":2990,"apple-baby":2990,"pearl-angel":3290,"velvet-cherry":3490,"coconut-pink-bratz-t-plus":3990};
function cents(item){if(item.type==="custom"&&Object.hasOwn(PACKAGES,item.package))return PACKAGES[item.package];
 if(item.type==="ready"&&Object.hasOwn(PRODUCTS,item.line.id))return PRODUCTS[item.line.id]+(item.line.customizations.length?1000:0);
 throw Error("Unknown bag item.");}
const copy=items=>structuredClone(items);
window.LAASIAA_CART=Object.freeze({
 list:()=>mutate(copy),
 add:item=>mutate(items=>{
  if(!item||!["custom","ready"].includes(item.type)||typeof item.id!=="string"||items.length>=20)throw Error("Your bag is limited to 20 items.");
  cents(item);
  if(item.type==="ready"&&items.some(x=>x.type==="ready"&&x.line.id===item.line.id&&x.line.signature===item.line.signature))throw Error("This exact version is already in your bag.");
  if(item.type==="custom"&&(!Array.isArray(item.entries)||!item.summary||item.summary.contact))throw Error("Invalid custom-effect draft.");
  items.push(item);return copy(items);
 }),
 remove:id=>mutate(items=>{const ix=items.findIndex(i=>i.id===id);if(ix>=0)items.splice(ix,1);return copy(items);}),
 clear:()=>mutate(items=>{items.length=0;}),
 cents
});
})();
