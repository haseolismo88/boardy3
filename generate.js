export default async function handler(req,res){
  const fail=(code,message)=>res.status(code).json({error:{message}});
  if(req.method!=='POST') return fail(405,'Gunakan POST.');
  const key=process.env.OPENAI_API_KEY?.trim();
  if(!key) return fail(503,'Tetapkan OPENAI_API_KEY di Vercel.');
  const base=(process.env.OPENAI_BASE_URL?.trim()||'https://api.openai.com/v1').replace(/\/+$/,'');
  if(!base.startsWith('https://')) return fail(503,'Semak OPENAI_BASE_URL.');
  const model='asai/gpt-6.1-sol';
  const image=req.query.type==='image';
  try{
    const body=typeof req.body==='string'?JSON.parse(req.body):req.body;
    const parts=body?.contents?.[0]?.parts;
    if(!Array.isArray(parts)||!parts[0]?.text) return fail(400,'Prompt diperlukan.');
    const ratio=body.generationConfig?.imageConfig?.aspectRatio;
    const json=body.generationConfig?.responseMimeType==='application/json';
    const content=[];
    for(const p of parts){
      if(typeof p.text==='string'){
        content.push({type:image?'input_text':'text',text:p.text});
      }else{
        const {mimeType,data}=p.inlineData||{};
        if(!/^image\/(jpeg|png|webp|gif)$/.test(mimeType)||!data) return fail(400,'Format gambar tidak sah.');
        const url='data:'+mimeType+';base64,'+data;
        content.push(image?{type:'input_image',image_url:url}:{type:'image_url',image_url:{url}});
      }
    }
    if(image && /^\d+:\d+$/.test(ratio)) content.push({type:'input_text',text:'Generate one image with aspect ratio '+ratio+'.'});
    if(json&&!image) content.push({type:'text',text:'Return only valid JSON matching the requested structure.'});
    const messages=[{role:'user',content}];
    const payload=image?{model,input:messages,tools:[{type:'image_generation',output_format:'jpeg'}],tool_choice:{type:'image_generation'},store:false}:{model,messages,...(json?{response_format:{type:'json_object'}}:{})};
    const response=await fetch(base+(image?'/responses':'/chat/completions'),{
      method:'POST',headers:{Authorization:'Bearer '+key,'Content-Type':'application/json'},
      body:JSON.stringify(payload),redirect:'error'
    });
    const result=await response.json().catch(()=>null);
    if(!response.ok) return fail(response.status,'API '+response.status+' — semak key, kuota, URL dan sokongan '+model+(image?' untuk Responses image_generation.':'.'));
    const data=result?.output?.find(x=>x.type==='image_generation_call')?.result;
    const text=result?.choices?.[0]?.message?.content;
    if(image?!data:!text) return fail(422,image?'API tidak memulangkan imej. Semak sokongan image_generation.':'Respons teks kosong.');
    const part=image?{inlineData:{mimeType:data.startsWith('iVBOR')?'image/png':'image/jpeg',data}}:{text};
    return res.status(200).json({candidates:[{content:{parts:[part]}}]});
  }catch{return fail(502,'Sambungan ke API gagal. Semak OPENAI_BASE_URL.');}
}
