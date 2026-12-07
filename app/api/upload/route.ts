import { bucket,isOwner,mutationAllowed } from '@/lib/studio';
export const dynamic='force-dynamic';
export async function POST(req:Request){
 if(!mutationAllowed(req)||!await isOwner())return Response.json({error:'You do not have upload access'},{status:403});
 if(Number(req.headers.get('content-length')||0)>21*1024*1024)return Response.json({error:'Each image must be under 20MB'},{status:413});
 try{
 const data=await req.formData();const f=data.get('file');
 if(!(f instanceof File)||!f.size||f.size>20*1024*1024)return Response.json({error:'Choose an image under 20MB'},{status:400});
 const bytes=new Uint8Array(await f.arrayBuffer());let ext='';let type='';
 if(bytes[0]===255&&bytes[1]===216&&bytes[2]===255){ext='jpg';type='image/jpeg';}
 else if([137,80,78,71,13,10,26,10].every((v,i)=>bytes[i]===v)){ext='png';type='image/png';}
 else if(new TextDecoder().decode(bytes.slice(0,4))==='RIFF'&&new TextDecoder().decode(bytes.slice(8,12))==='WEBP'){ext='webp';type='image/webp';}
 else if(['GIF87a','GIF89a'].includes(new TextDecoder().decode(bytes.slice(0,6)))){ext='gif';type='image/gif';}
 else return Response.json({error:'Supported: JPG, PNG, WebP and GIF. Convert HEIC images first.'},{status:400});
 const key=crypto.randomUUID()+'.'+ext;
 await bucket().put(key,bytes,{httpMetadata:{contentType:type},customMetadata:{originalName:f.name.slice(0,200)}});
 return Response.json({key});
 }catch{return Response.json({error:'Upload failed. Please try again.'},{status:500});}
}
