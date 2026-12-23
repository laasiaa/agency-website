
/* ARIA — optional browser inference, runs in a dedicated Web Worker.
   Download starts only after the visitor explicitly opts in.
   Qwen2.5 1.5B (Apache-2.0), WebLLM (Apache-2.0). */
let engine=null,loading=false,running=false;
const MODEL="Qwen2.5-1.5B-Instruct-q4f16_1-MLC";
self.onmessage=async({data})=>{
  const id=data?.id;
  try{
    if(data?.type==="init"){
      if(engine){self.postMessage({id,ok:true});return;}
      if(loading)throw Error("Loading");
      loading=true;
      try{
        const {CreateMLCEngine,prebuiltAppConfig}=await import("https://cdn.jsdelivr.net/npm/@mlc-ai/web-llm@0.2.89/+esm");
        if(!prebuiltAppConfig.model_list.some(m=>m.model_id===MODEL))throw Error("Compatible model not found");
        engine=await CreateMLCEngine(MODEL,{
          initProgressCallback:p=>self.postMessage({id,progress:Math.round(Math.max(0,Math.min(1,p.progress||0))*100)})
        },{context_window_size:4096});
      }finally{loading=false;}
      self.postMessage({id,ok:true});
      return;
    }
    if(data?.type!=="reply"||!engine||running)throw Error("Local engine unavailable");
    running=true;
    try{
      const answer=await engine.chat.completions.create({
        messages:data.messages,temperature:.42,max_tokens:320,stream:false
      });
      const reply=answer?.choices?.[0]?.message?.content;
      if(typeof reply!=="string"||!reply.trim())throw Error("Empty local answer");
      self.postMessage({id,ok:true,reply});
    }finally{
      running=false;
      try{await engine.resetChat();}catch{}
    }
  }catch{self.postMessage({id,ok:false});}
};



