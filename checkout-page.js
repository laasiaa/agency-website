/* LAASIAA BEAUTY — visual review of validated form selections. No payment API. */
(() => {
  "use strict";
  const SITE="https://laasiaabeauty.com";
  const $=id=>document.getElementById(id);
  const make=(tag,cls,value)=>{
    const node=document.createElement(tag);if(cls)node.className=cls;if(value!==undefined)node.textContent=String(value);return node;
  };
  let nonce="",initialized=false,submitting=false,done=false,uncertain=false,demo=false;
  const safeImage=value=>{
    if(typeof value!=="string")return null;
    if(/^data:image\/(?:png|webp|jpeg);base64,[A-Za-z0-9+/=]+$/.test(value)&&value.length<2000000)return value;
    try{const u=new URL(value,SITE);return u.origin===SITE&&u.pathname.startsWith("/assets/images/")?u.href:null;}catch{return null;}
  };
  const makeSpec=(row)=>{
    const box=make("div","spec"+(row.attachment||String(row.value).length>85?" long":""));
    box.append(make("dt","",row.label),make("dd","",row.value));
    return box;
  };
  function render(summary,preview=false){
    if(!summary||!Array.isArray(summary.effects)||!summary.effects.length||!["custom","ready","mixed"].includes(summary.type))return;
    demo=preview;initialized=true;if(!preview)setupOrderVerification();
    $("empty").hidden=true;$("review").hidden=false;$("backTop").hidden=false;
    // The logo must not navigate away from an embedded review.
    $("homeLink").removeAttribute("href");
    $("packageName").textContent=summary.title;
    $("packagePrice").textContent=summary.price;
    $("packageMeta").textContent=summary.count+" "+(summary.count===1?"effect":"effects")+(summary.revisions?" · "+summary.revisions+" revisions":"");
    $("effects").replaceChildren();
    for(const effect of summary.effects){
      const section=make("section","effect");
      const head=make("div","effect-head");
      const picture=safeImage(effect.image);
      if(picture){const img=make("img","product-thumbnail");img.src=picture;img.alt=effect.title;img.loading="lazy";head.append(img);}
      const title=make("h3","",effect.title+(effect.quantity?" × "+effect.quantity:""));
      head.append(title);
      if(effect.price)head.append(make("span","effect-price",effect.price));
      section.append(head);
      if(effect.quantity) {
        section.append(make("p","meta",effect.customized?"Customized · Base "+effect.basePrice+" + "+effect.customFee:"Original effect"));
      }
      const faces=make("div","faces");
      for(const face of effect.faces||[]){
        const src=safeImage(face.src);
        if(!src)continue;
        const figure=make("figure","face"),frame=make("div","face-frame"),img=make("img");
        img.src=src;img.alt=face.name;img.loading="lazy";frame.append(img);
        figure.append(frame,make("figcaption","face-caption",face.name));faces.append(figure);
      }
      if(faces.childNodes.length)section.append(faces);
      const specs=make("dl","specs");
      for(const row of effect.fields||[])specs.append(makeSpec(row));
      if(specs.childNodes.length)section.append(specs);
      else if(effect.quantity)section.append(make("p","meta","No additional modifications."));
      $("effects").append(section);
    }
    $("other").replaceChildren(...(summary.other||[]).map(makeSpec));
    $("otherPanel").hidden=!(summary.other||[]).length;
    $("contact").replaceChildren();
    for(const [key,label] of [["name","Full name"],["email","Email address"],["country","Country"]]){
      if(!summary.contact?.[key])continue;
      const d=make("div","detail");d.append(make("dt","",label),make("dd","",summary.contact[key]));$("contact").append(d);
    }
    $("checkoutTikTok").value=summary.contact?.tiktok||"";
    $("costLines").replaceChildren();
    if(summary.type==="mixed"){
      for(const line of summary.costLines||[]){const row=make("div","line");row.append(make("span","",line.title),make("span","value",line.price));$("costLines").append(row);}
    }else if(summary.type==="ready"){
      for(const effect of summary.effects){const row=make("div","line");row.append(make("span","",effect.title+" × "+effect.quantity),make("span","value",effect.price));$("costLines").append(row);}
    }else{
      const row=make("div","line");row.append(make("span","",summary.title+" package"),make("span","value",summary.price));$("costLines").append(row);
    }
    $("totalLabel").textContent=summary.quote?"Starting price":"Request total";
    $("totalValue").textContent=summary.price;
    $('pointsChoice').hidden=!(summary.pointsAvailable&&summary.type==='mixed'&&!summary.quote);
    $('usePoints').checked=false;
    $('birthdayChoice').hidden=!(summary.birthdayAvailable&&summary.type==='mixed'&&!summary.quote);
    $('useBirthday').checked=false;

    $("paymentNote").textContent=summary.quote?"The final price includes a Premium project that needs a quotation. No payment is collected at this stage.":"No payment is collected at this stage. Your request will be reviewed and payment details shared separately.";
    if(preview){$("notice").textContent="Demonstration only · No order will be sent."; $("confirm").textContent="Send order request (demo)";}
  }
  const send=(type,extra={})=>{
    if(window.parent!==window&&nonce)window.parent.postMessage({type,nonce,...extra},SITE);
  };
 
 let orderToken='',orderWidget=null;
 function setupOrderVerification(){
  if(orderWidget!==null||document.getElementById('order-verification'))return;
  const box=document.createElement('div');box.id='order-verification';box.style.margin='16px 0';
  $('confirm').before(box);
  const renderWidget=()=>{try{orderWidget=window.turnstile.render(box,{sitekey:'0x4AAAAAAHLuOO-hDJb-H7Vw',action:'order_request',callback:v=>{orderToken=v;},'expired-callback':()=>{orderToken='';},'error-callback':()=>{orderToken='';status('Security verification is unavailable. Please try again later.','error');}});}catch{status('Security verification is unavailable. Please try again later.','error');}};
  if(window.turnstile){renderWidget();return;}
  const script=document.createElement('script');script.src='https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';script.async=true;script.onload=renderWidget;script.onerror=()=>status('Security verification is unavailable. Please try again later.','error');document.head.append(script);
 }
  function status(message,style=""){ $("notice").textContent=message;$("notice").className="notice "+style; }
  function back(){
    if(submitting)return;
    if(demo){status("In the published site, this returns to the original form with every selection preserved.");return;}
    send("laasiaa-checkout-back",{tiktok:$("checkoutTikTok").value});
  }
  $('useBirthday').addEventListener('change',()=>{
    if($('useBirthday').checked)$('usePoints').checked=false;
    $('paymentNote').textContent=$('useBirthday').checked?'Your 10% birthday gift will be reserved for review. The studio confirms the final total before payment.':'No payment is collected at this stage. Your request will be reviewed and payment details shared separately.';
  });
  $('usePoints').addEventListener('change',()=>{
    if($('usePoints').checked)$('useBirthday').checked=false;
    $('paymentNote').textContent=$('usePoints').checked
      ? '€5 in points will be reserved for this request. The studio confirms the eligible final total before payment.'
      : 'No payment is collected at this stage. Your request will be reviewed and payment details shared separately.';
  });
  $("backTop").addEventListener("click",back);$("backBottom").addEventListener("click",back);
  $("confirm").addEventListener("click",()=>{
    if(!initialized||submitting||done||uncertain)return;
    if(demo){status("This is an interactive demonstration. No request or payment has been sent.");return;}
    if(!orderToken){status("Please complete the security verification before sending.","error");return;} if(!$("checkoutTikTok").checkValidity()){$("checkoutTikTok").reportValidity();return;}
    submitting=true;
    $("confirm").disabled=true;$("confirm").textContent="Sending request…";$("backTop").disabled=true;$("backBottom").disabled=true;
    send("laasiaa-checkout-confirm",{captcha:orderToken,tiktok:$("checkoutTikTok").value,usePoints:!$('pointsChoice').hidden&&$('usePoints').checked,useBirthday:!$('birthdayChoice').hidden&&$('useBirthday').checked});
  });
  window.addEventListener("message",event=>{
    if(event.origin!==SITE||event.source!==window.parent||window.parent===window||!event.data||typeof event.data!=="object")return;
    const m=event.data;
    if(m.type==="laasiaa-checkout-init"&&!initialized&&typeof m.nonce==="string"){
      nonce=m.nonce;render(m.summary);return;
    }
    if(!initialized||m.nonce!==nonce)return;
    if(m.type==="laasiaa-checkout-busy"){status("Sending your request…");return;}
    if(["laasiaa-checkout-error","laasiaa-checkout-uncertain","laasiaa-checkout-success"].includes(m.type)){
      submitting=false;$("backTop").disabled=false;$("backBottom").disabled=false;
      if(m.type==="laasiaa-checkout-success"){
        done=true;$("confirm").disabled=true;$("confirm").textContent="Request sent";$("checkoutTikTok").disabled=true;
        $("backTop").textContent="Return to site";$("backBottom").textContent="Return to site";
        status(m.notifications?.customer===false?"Request received. Your email confirmation could not be verified. Please contact support if needed.":"Thank you. Your order request was received. No payment has been made.","success");
      }else{
        orderToken="";if(orderWidget!==null&&window.turnstile)window.turnstile.reset(orderWidget);
 uncertain=m.type==="laasiaa-checkout-uncertain";
        $("confirm").disabled=uncertain;$("confirm").textContent=uncertain?"Delivery not verified":"Send order request";
        status(m.message||"Unable to send the request. Please contact support.","error");
      }
    }
  });
  if(window.parent!==window&&window.location.origin===SITE){
    window.parent.postMessage({type:"laasiaa-checkout-ready"},SITE);
  }
  // This method is used only by the separately built sample-data demonstration.
  // It cannot submit an order or send a payment.
  if(window.location.protocol==="file:"||window.location.hostname==="localhost")window.LAASIAA_CHECKOUT_DEMO=summary=>render(summary,true);
})();

;(() => {
  const path=location.pathname.replace(/\.html$/,'').split('/').pop();
  const collectionPages=['ready-to-order','eye-colors','eyelashes','eyeliner','blush','freckles'];
  if(collectionPages.includes(path)) document.body.dataset.studioSection='collection';
  if (document.querySelector('link[data-studio-polish]')) return;
  const link=document.createElement('link');link.rel='stylesheet';link.href='/studio-polish.css?v=26';link.dataset.studioPolish='';document.head.append(link);
})();
