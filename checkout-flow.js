/* LAASIAA BEAUTY — same-origin order review. No storage, no payments, no personal data sent to ARIA. */
(() => {
  "use strict";
  const SITE = "https://laasiaabeauty.com";
  const ENDPOINT = "https://formspree.io/f/meakrgkv";
  const customContact = ["Full Name", "Email", "TikTok Username"];
  const readyContact = ["full_name", "email", "tiktok_username", "country", "notes", "privacy_consent"];
  const currency = n => new Intl.NumberFormat("en-IE",{style:"currency",currency:"EUR"}).format(n);
  const text = value => typeof value === "string" ? value : "";
  const fieldRows = (data,exclude) => [...data.entries()].flatMap(([key,value]) => {
    if(exclude(key)) return [];
    if(typeof value === "string") return value.trim() ? [{label:key,value}] : [];
    if(value && value.size > 0) return [{label:key,value:value.name+" · "+(value.size/1048576).toFixed(2)+" MB",attachment:true}];
    return [];
  });
  const faceFiles = {"Doll Face":"dollface.webp","Bratz Face":"bratzface.webp","Cute Face":"cuteface.webp","Babe Face":"babeface.webp","Natural Face":"naturalface.webp"};
  function customSummary(data, config) {
    if(!config || !Object.hasOwn({MINI:1,BASIC:1,"MULTI-STYLE":2,"TRIPLE SET":3,PREMIUM:1},config.name))throw Error("Invalid package");
    const count = {MINI:1,BASIC:1,"MULTI-STYLE":2,"TRIPLE SET":3,PREMIUM:1}[config.name];
    if(config.count !== count)throw Error("Invalid effect count");
    const prefixes = Array.from({length:count},(_,i)=>count>1?config.name+" Effect "+(i+1):config.name);
    const all = fieldRows(data,k=>customContact.includes(k)||k==="Selected Package");
    const effects = prefixes.map((prefix,i)=> {
      const fields=all.filter(row=>row.label.startsWith(prefix+" ")).map(row=>({...row,label:row.label.slice(prefix.length+1)}));
      const faces=fields.filter(row=>/^Face Style (?:1|2)$/.test(row.label) && faceFiles[row.value]).map(row=>({name:row.value,src:"/assets/images/face-styles/"+faceFiles[row.value]}));
      return {title:config.name==="PREMIUM"?"Original Face Style":"Effect "+(i+1),fields,faces};
    });
    if(effects.some(e=>!e.fields.length))throw Error("Missing customization details");
    return {type:"custom",title:config.name,count,revisions:config.revisions,price:config.name==="PREMIUM"?"From €100":config.price,quote:config.name==="PREMIUM",effects,
      contact:{name:text(data.get("Full Name")),email:text(data.get("Email")),tiktok:text(data.get("TikTok Username"))},
      other:all.filter(row=>!prefixes.some(prefix=>row.label.startsWith(prefix+" ")))};
  }
  function readySummary(data, cart, thumbnails={}) {
    if(!Array.isArray(cart)||!cart.length)throw Error("Empty bag");
    const items=cart.map(p=>{
      if(!Number.isFinite(p.price)||!Number.isInteger(p.quantity)||p.quantity<1)throw Error("Invalid item");
      const changes=Array.isArray(p.customizations)?p.customizations:[];
      return {title:p.name,quantity:p.quantity,price:currency(p.price*p.quantity),unitPrice:currency(p.price),basePrice:currency(p.basePrice),customFee:currency(p.customizationFee),customized:changes.length>0,image:thumbnails[p.id]||null,
        fields:changes.map(c=>({label:c.category,value:c.selection+(c.intensity?" — Intensity: "+(c.intensity==="Custom Intensity"?c.intensityPercentage+"%":c.intensity):"")}))};
    });
    return {type:"ready",title:"Ready-to-Order",count:cart.reduce((n,p)=>n+p.quantity,0),price:currency(cart.reduce((n,p)=>n+p.price*p.quantity,0)),quote:false,effects:items,
      contact:{name:text(data.get("full_name")),email:text(data.get("email")),tiktok:text(data.get("tiktok_username")),country:text(data.get("country"))},
      other:fieldRows(data,k=>readyContact.includes(k)||["order_summary","order_total","products_json"].includes(k)).concat(fieldRows(data,k=>!["notes","privacy_consent"].includes(k)))};
  }
  function orderReview({data,summary,tiktokKey,tiktokInput,onSuccess,onError}) {
    if(window.location.origin!==SITE)throw Error("Order review is available only on laasiaabeauty.com.");
    if(document.getElementById("laasiaa-checkout-review"))throw Error("A review is already open.");
    if(!(data instanceof FormData)||!summary||!["TikTok Username","tiktok_username"].includes(tiktokKey))throw Error("Invalid order draft.");
    // The form and File objects remain in the original document. Only display
    // values and attachment names go to our same-origin checkout page.
    const previousFocus=document.activeElement;
    const dialog=document.createElement("dialog");
    dialog.id="laasiaa-checkout-review";
    dialog.setAttribute("aria-label","Order review");
    dialog.style.cssText="position:fixed;inset:0;width:100%;height:100%;max-width:none;max-height:none;margin:0;padding:0;border:0;background:#111110;color:#f3eee5;overflow:hidden";
    const iframe=document.createElement("iframe");
    iframe.title="Review your order";
    iframe.style.cssText="display:block;width:100%;height:100%;border:0";
    // The same domain is mandatory. Never use a wildcard targetOrigin.
    iframe.src=SITE+"/checkout.html?review=1&rev=24";
    dialog.append(iframe);
    let nonce=crypto.randomUUID(),busy=false,finished=false,uncertain=false,ready=false,timeout;
    const tell=(type,payload={})=>{
      if(iframe.contentWindow)iframe.contentWindow.postMessage({type,nonce,...payload},SITE);
    };
    const close=(tiktok)=>{
      if(busy)return;
      if(typeof tiktok==="string"&&tiktokInput&&!finished)tiktokInput.value=tiktok.trim().slice(0,100);
      clearTimeout(timeout);
      window.removeEventListener("message",receive);
      if(dialog.open)dialog.close();
      dialog.remove();
      // No personal draft or uploads remain in our review state.
      data=null;summary=null;nonce="";
      if(previousFocus?.isConnected)previousFocus.focus();
    };
    const receive=async event=>{
      if(event.origin!==SITE||event.source!==iframe.contentWindow||!event.data||typeof event.data!=="object")return;
      const msg=event.data;
      if(msg.type==="laasiaa-checkout-ready"&&!ready){
        ready=true;
        clearTimeout(timeout);
        let pointsAvailable=false,birthdayAvailable=false;
        let eligible=false;
        try{
          const lines=JSON.parse(data.get("products_json"));
          const prices={"frosted-lilac":2990,"porcelain-muse":2990,"apple-baby":2990,"pearl-angel":3290,"velvet-cherry":3490,"coconut-pink-bratz-t-plus":3990};
          const packages={MINI:2500,BASIC:3500,"MULTI-STYLE":5500,"TRIPLE SET":7500};
          eligible=Array.isArray(lines)&&lines.length>0&&lines.every(i=>i.type==="ready"?Object.hasOwn(prices,i.id):i.type==="custom"&&!i.quote&&Object.hasOwn(packages,i.package))&&lines.reduce((n,i)=>n+(i.type==="ready"?prices[i.id]:packages[i.package]),0)>=3000;
        }catch{}
        if(summary?.type==="mixed"&&!summary.quote&&eligible){
          try{
            const r=await fetch("https://api.laasiaabeauty.com/account/me",{credentials:"include",cache:"no-store",signal:AbortSignal.timeout(10000)});
            if(r.ok){const a=await r.json();pointsAvailable=a.signedIn===true&&a.club?.redemptionActive===true&&a.club.unexpiredEarnedPoints>=100;birthdayAvailable=a.signedIn===true&&a.club?.birthdayAvailable===true;}
          }catch{}
        }
        tell("laasiaa-checkout-init",{summary:{...summary,pointsAvailable,birthdayAvailable}});
        return;
      }
      if(!ready||msg.nonce!==nonce)return;
      if(msg.type==="laasiaa-checkout-back"){close(msg.tiktok);return;}
      if(msg.type!=="laasiaa-checkout-confirm"||busy||finished||uncertain)return;
      if(typeof msg.captcha!=="string"||!msg.captcha||msg.captcha.length>2048||typeof msg.tiktok!=="string"||msg.tiktok.length>100||typeof msg.usePoints!=="boolean"||(msg.useBirthday!==undefined&&typeof msg.useBirthday!=="boolean")||(msg.usePoints&&msg.useBirthday)){tell("laasiaa-checkout-error",{message:"Please check the optional TikTok username."});return;}
      const attachmentBytes=[...data.values()].filter(v=>typeof v!=="string").reduce((n,f)=>n+f.size,0);
      if(attachmentBytes>28*1024*1024){tell("laasiaa-checkout-error",{message:"Attachments must total 28 MB or less. Return to your selections and reduce the image sizes before sending."});return;}
      busy=true;
      tell("laasiaa-checkout-busy");
      data.set(tiktokKey,msg.tiktok.trim());
      try{
        // Check the server session before sending. Signed-in requests are forwarded
        // once by the account API and recorded as requests awaiting review.
        let signedIn;
        try{
          const status=await fetch("https://api.laasiaabeauty.com/account/status",{credentials:"include",cache:"no-store",signal:AbortSignal.timeout(10000)});
          if(!status.ok)throw Error("Account status unavailable");
          signedIn=(await status.json()).signedIn===true;
        }catch(e){
          tell("laasiaa-checkout-error",{message:"Account connection is unavailable. No request was sent. Please try again or contact support."});
          return;
        }
        if((msg.usePoints||msg.useBirthday)&&!signedIn){tell("laasiaa-checkout-error",{message:"Sign in again to use points. No request was sent."});return;}
        let items="";
        if(summary.type==="mixed"){
          try{
            const lines=JSON.parse(data.get("products_json"));
            items=JSON.stringify(lines.map(i=>i.type==="ready"?{type:"ready",id:i.id,modified:Array.isArray(i.customizations)&&i.customizations.length>0}:{type:"custom",package:i.package}));
          }catch{}
        }
        // Send a bounded display summary for the email templates. Prices remain estimates.
        try{
          const ids={'PORCELAIN MUSE':'porcelain-muse','APPLE BABY':'apple-baby','PEARL ANGEL':'pearl-angel','FROSTED LILAC':'frosted-lilac','VELVET CHERRY':'velvet-cherry','COCONUT PINK BRATZ T+':'coconut-pink-bratz-t-plus'};
          const effects=Array.isArray(summary.effects)?summary.effects:[];
          let lines=[];
          if(summary.type==='mixed'){
            const brief=JSON.parse(data.get('products_json')||'[]');
            lines=brief.map((b,i)=>({title:b.type==='ready'?b.title:b.package,id:b.type==='ready'?b.id:'',price:summary.costLines?.[i]?.price||''}));
          }else if(summary.type==='ready'){
            lines=effects.map(e=>({title:e.title,id:ids[String(e.title).toUpperCase()]||'',price:effects.length===1?summary.price:''}));
          }else lines=[{title:summary.title||'Custom effect',price:summary.price||'',id:''}];
          const cleanRows=rows=>(Array.isArray(rows)?rows:[]).slice(0,40).map(r=>({label:String(r.label||'').slice(0,200),value:String(r.value||'').slice(0,500)}));
          data.set('order_email_details',JSON.stringify({title:summary.title,price:summary.price,other:cleanRows(summary.other),lines:lines.slice(0,20),effects:effects.slice(0,40).map(e=>({title:e.title,fields:cleanRows(e.fields)}))}));
        }catch{}
        const endpoint=signedIn
          ? "https://api.laasiaabeauty.com/account/request?id="+crypto.randomUUID()+"&kind="+encodeURIComponent(summary.type)+(msg.usePoints?"&reward=points":msg.useBirthday?"&reward=birthday":"")+(items?"&items="+encodeURIComponent(items):"")
          : "https://api.laasiaabeauty.com/account/guest-request?id="+nonce;
        if(!signedIn)data.set("order_captcha",msg.captcha);
        const response=await fetch(endpoint,{method:"POST",body:data,headers:{Accept:"application/json"},credentials:signedIn?"include":"omit",signal:AbortSignal.timeout(75000)});
        if(response.status>=500)throw Error("Request confirmation unavailable");
        if(!response.ok){
          tell("laasiaa-checkout-error",{message:"The request was not accepted. Please check the details or contact support before trying again."});
          return;
        }
        const receipt=await response.json();
        data.delete("order_captcha");
        finished=true;
        data=null;summary=null;
        tell("laasiaa-checkout-success",{notifications:receipt.notifications});
        try{onSuccess?.();}catch(e){console.error("Could not reset the source form",e);}
        // Return home only after both notifications are accepted. Keep errors visible.
        if(receipt.received===true&&receipt.notifications?.studio===true&&receipt.notifications?.customer===true){
          setTimeout(()=>window.location.replace(SITE+"/"),2500);
        }
      }catch(e){
        // A network failure can occur after acceptance. Never auto-retry.
        uncertain=true;
        tell("laasiaa-checkout-uncertain",{message:"We could not verify whether the request was received. Please contact laasiaabeautyshop@gmail.com before sending it again."});
      }finally{busy=false;}
    };
    dialog.addEventListener("cancel",e=>{e.preventDefault();if(!busy)close();});
    window.addEventListener("message",receive);
    document.body.append(dialog);
    try{dialog.showModal();}catch(e){close();throw e;}
    timeout=setTimeout(()=>{if(!ready){close();onError?.("The checkout did not load. Your selections are unchanged. Please try again.");}},15000);
  }
  window.LAASIAA_CHECKOUT=Object.freeze({customSummary,readySummary,open:orderReview});
})();
