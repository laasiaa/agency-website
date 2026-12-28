(()=>{
"use strict";
const $=id=>document.getElementById(id),cart=window.LAASIAA_CART;
const money=c=>new Intl.NumberFormat("en-IE",{style:"currency",currency:"EUR"}).format(c/100);
const node=(tag,text,cls)=>{let n=document.createElement(tag);if(text!==undefined)n.textContent=text;if(cls)n.className=cls;return n;};
const imageUrl=src=>{try{let u=new URL(src,location.origin);return u.origin===location.origin&&u.pathname.startsWith("/assets/images/")?u.href:null;}catch{return null;}};
const readySummary=i=>window.LAASIAA_CHECKOUT.readySummary(new FormData(),[i.line],{[i.line.id]:i.image}).effects[0];
let items=[],busy=false;
function status(s){$("status").textContent=s;}
function render(){
 $("items").replaceChildren();$("bagCount").textContent="Your bag · "+items.length;
 let total=0,quote=false;
 for(const i of items){
  let cost=cart.cents(i);total+=cost;quote||=i.type==="custom"&&i.summary.quote;
  const item=node("article",undefined,"item"),src=imageUrl(i.type==="ready"?i.image:i.summary.effects[0]?.faces?.[0]?.src),image=src?node("img"):node("div","LB","placeholder");
  if(src){image.src=src;image.alt=i.type==="ready"?i.line.name:"Illustrative Face Style";image.loading="lazy";}
  const text=node("div"),title=i.type==="ready"?i.line.name:i.package;
  text.append(node("h3",title),node("small",i.type==="ready"?(i.line.customizations.length?"Customized · original effect preview":"Original effect"):"Custom Effect · "+i.summary.count+" effect(s)"));
  const effects=i.type==="ready"?[readySummary(i)]:i.summary.effects;
  for(const [index,e] of effects.entries()){
   const detail=node("details");detail.append(node("summary",i.type==="ready"?"View selected modifications":e.title+" · view customization"));
   detail.append(node("p",(e.fields||[]).map(r=>r.label+": "+r.value).join("\n")||"No additional modifications.","specs"));text.append(detail);
  }
  const remove=node("button","Remove","remove");remove.type="button";remove.onclick=async()=>{try{items=await cart.remove(i.id);render();}catch(e){status(e.message);}};text.append(remove);
  item.append(image,text,node("div",(i.type==="custom"&&i.summary.quote?"From ":"")+money(cost),"price"));$("items").append(item);
 }
 if(!items.length)$("items").append(node("p","Your bag is empty. Choose an effect or create your own.","muted"));
 $("total").textContent=(quote?"From ":"")+money(total);$("totalLabel").textContent=quote?"Starting total":"Subtotal";
 $("paymentNote").textContent=quote?"Includes a Premium project that needs a final quotation. No payment is collected now.":"No payment is collected now. The studio reviews the request and confirms availability and payment details.";
 $("review").disabled=!items.length||busy;
}
async function load(){try{items=await cart.list();render();}catch(e){status(e.message);}}
$("contact").addEventListener("submit",async e=>{
 e.preventDefault();if(busy||!items.length)return;
 if(!$("contact").reportValidity())return;
 busy=true;render();status("");
 try{
  items=await cart.list();if(!items.length)throw Error("Your bag is empty.");
  const contact={name:$("name").value.trim(),email:$("email").value.trim(),tiktok:$("tiktok").value.trim(),country:$("country").value.trim()};
  if(!contact.name)throw Error("Enter your full name.");
  const data=new FormData();data.set("full_name",contact.name);data.set("email",contact.email);data.set("tiktok_username",contact.tiktok);data.set("country",contact.country);data.set("notes",$("notes").value);data.set("privacy_consent","Yes");
  let count=0,total=0,quote=false;const effects=[],costLines=[],brief=[],other=[];
  for(const [index,i] of items.entries()){
   const n=index+1,cost=cart.cents(i);total+=cost;
   if(i.type==="ready"){
    const effect=readySummary(i);effects.push(effect);count++;
    costLines.push({title:i.line.name,price:money(cost)});
    brief.push({type:"ready",id:i.line.id,title:i.line.name,customizations:i.line.customizations,amount_cents:cost});
   }else{
    quote||=i.summary.quote;count+=i.summary.count;
    effects.push(...i.summary.effects.map(e=>({...e,title:i.package+" · "+e.title})));
    costLines.push({title:i.package,price:(i.summary.quote?"From ":"")+money(cost)});
    for(const [key,value] of i.entries)data.append("Item "+n+" — "+key,value);
    brief.push({type:"custom",package:i.package,effects:i.summary.effects,other:i.summary.other,amount_cents:cost,quote:i.summary.quote});
    other.push(...i.summary.other.map(row=>({...row,label:"Item "+n+" — "+row.label})));
   }
  }
  if($("notes").value.trim())other.push({label:"Order notes",value:$("notes").value.trim()});
  data.set("order_summary",costLines.map(x=>x.title+" — "+x.price).join(" | "));
  data.set("order_total",(quote?"From ":"")+money(total));data.set("products_json",JSON.stringify(brief));
  const summary={type:"mixed",title:"Your shopping bag",count,price:(quote?"From ":"")+money(total),quote,effects,costLines,contact,other};
  window.LAASIAA_CHECKOUT.open({data,summary,tiktokKey:"tiktok_username",tiktokInput:$("tiktok"),onError:status,onSuccess:async()=>{await cart.clear();items=[];$("contact").reset();render();status("Your order request was accepted. No payment has been made.");}});
 }catch(error){status(error.message||"Unable to review your order.");}finally{busy=false;render();}
});
window.addEventListener("pageshow",load);load();
})();
