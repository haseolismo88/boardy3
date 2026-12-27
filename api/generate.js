// Boardy3: use the configured ServerASAI secret only on the server.
const model='asai/gpt-6.1-sol';
export default async function handler(req,res){
 const fail=(status,message)=>res.status(status).json({error:{message}});
 if(req.method!=='POST')return fail(405,'POST sahaja');
 const key=process.env.OPEN_API?.trim();
 if(!key)return fail(503,'OPEN_API belum ditetapkan');
 const image=req.query.type==='image';
 const config=req.body?.generationConfig;
 const parts=req.body?.contents?.[0]?.parts;
 if(!Array.isArray(parts)||!parts[0]?.text)return fail(400,'Prompt diperlukan');
 const content=[];
 for(const part of parts){
  if(typeof part.text==='string')content.push({type:'text',text:part.text});
  else {
   const {mimeType,data}=part.inlineData||{};
   if(!/^image\/(jpeg|png|webp|gif)$/.test(mimeType)||!data)return fail(400,'Format gambar tidak sah');
   content.push({type:'image_url',image_url:{url:'data:'+mimeType+';base64,'+data}});
  }
 }
 const ratio=config?.imageConfig?.aspectRatio||'9:16';
 if(image)content.push({type:'text',text:'Render the requested visual as a detailed illustrated storyboard in standalone SVG, aspect ratio '+ratio+'. Return only complete SVG with viewBox and matching width and height. Draw every scene using layered vector shapes, original paths, expressive characters, props and scenery. Follow the requested panel count, shot composition and reference appearance. No labels or text. No scripts, external resources, stylesheets or embedded images. Use only svg,g,rect,path,circle,ellipse,polygon,polyline,line,defs,linearGradient,radialGradient,stop,clipPath. Finish within 12000 tokens.'});
 else if(config?.responseMimeType==='application/json')content.push({type:'text',text:'Respond only with valid JSON exactly as requested. No markdown.'});
 try{
 const r=await fetch('https://serveras.click/v1/chat/completions',{method:'POST',redirect:'error',headers:{Authorization:'Bearer '+key,'Content-Type':'application/json'},body:JSON.stringify({model,messages:[{role:'user',content}],stream:false})});
 if(!r.ok)return fail(r.status,'ServerASAI HTTP '+r.status+' — semak OPEN_API, model dan baki kredit.');
 const text=(await r.json()).choices?.[0]?.message?.content?.trim();
 if(!text)return fail(422,'GPT Sol tidak memulangkan hasil.');
 let part={text};
 if(image){
 const svg=text.match(/<svg\b[\s\S]*?<\/svg>/)?.[0];
 if(!svg||/<(?!\/?(?:svg|g|rect|path|circle|ellipse|polygon|polyline|line|defs|linearGradient|radialGradient|stop|clipPath)\b)|\bon[a-z]+\s*=|href|javascript:|@import|url\(\s*[^#]/i.test(svg))return fail(422,'Ilustrasi tidak lengkap. Cuba jana semula.');
 part={inlineData:{mimeType:'image/svg+xml',data:Buffer.from(svg).toString('base64')}};
 }
 return res.status(200).json({candidates:[{content:{parts:[part]}}]});
 }catch{return fail(502,'Sambungan ServerASAI gagal.');}
}
