import { bucket,isOwner,readStudio } from '@/lib/studio';
export const dynamic='force-dynamic';
export async function GET(req:Request,{params}:{params:Promise<{key:string}>}){
 const {key}=await params;
 if(!/^[a-f0-9-]+\.(jpg|png|webp|gif)$/.test(key))return new Response('Not found',{status:404});
 const owner=await isOwner();const data=await readStudio(owner);
 if(!owner&&data.settings.background!==key&&!data.works.some(w=>w.images.includes(key)))return new Response('Not found',{status:404});
 const obj=await bucket().get(key);if(!obj)return new Response('Not found',{status:404});
 return new Response(obj.body,{headers:{'Content-Type':obj.httpMetadata?.contentType||'application/octet-stream','Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff'}});
}
