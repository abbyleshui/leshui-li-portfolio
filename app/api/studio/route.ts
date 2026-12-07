import { db,isOwner,mutationAllowed,readStudio } from '@/lib/studio';
import { defaults, type Work } from '@/lib/types';
export const dynamic='force-dynamic';
export async function GET(req:Request){
 const admin=new URL(req.url).searchParams.get('admin')==='1';
 if(admin&&!await isOwner())return Response.json({error:'Only the owner can edit'}, {status:403});
 return Response.json(await readStudio(admin),{headers:{'Cache-Control':'no-store'}});
}
export async function POST(req:Request){
 if(!mutationAllowed(req)||!await isOwner())return Response.json({error:'You do not have editing access'}, {status:403});
 try{
 const body=await req.json() as {action:string;settings:Record<string,string>;work:Work;id:string};
 if(body.action==='settings'){
  const s=body.settings;const clean:Record<string,string>={};
  for(const k of Object.keys(defaults)){if(typeof s[k]!=='string'||s[k].length>30000)throw Error('Invalid profile details');clean[k]=s[k].trim();}
  if(clean.email&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(clean.email))throw Error('Enter a valid email address');
  if(clean.instagram&&!/^https:\/\/(www\.)?instagram\.com\//i.test(clean.instagram))throw Error('Enter a full https://instagram.com/ URL');
  if(clean.background&&!/^[a-f0-9-]+\.(jpg|png|webp|gif)$/.test(clean.background))throw Error('Invalid background image');
  await db().prepare('INSERT INTO settings (id,data) VALUES (?,?) ON CONFLICT(id) DO UPDATE SET data=excluded.data').bind('main',JSON.stringify(clean)).run();
 }else if(body.action==='save'){
  const w=body.work as Work;
  if(!w||typeof w.title!=='string'||!w.title.trim()||w.title.length>300||!/^\d{4}(-\d{2}(-\d{2})?)?$/.test(w.date))throw Error('Enter a title and valid creation date');
  const parts=w.date.split("-").map(Number); if(parts[0]<1||(parts.length>1&&(parts[1]<1||parts[1]>12))||(parts.length>2&&(parts[2]<1||parts[2]>new Date(Date.UTC(parts[0],parts[1],0)).getUTCDate())))throw Error("Enter a valid creation date");
  if(!Array.isArray(w.images)||!w.images.length||w.images.length>20||w.images.some(x=>typeof x!=='string'||!/^[a-f0-9-]+\.(jpg|png|webp|gif)$/.test(x)))throw Error('Upload images first (up to 20)');
  for(const k of ['medium','dimensions','description'] as const){if(typeof w[k]!=='string'||w[k].length>30000)throw Error('Invalid artwork details');}
  const id=w.id||crypto.randomUUID();if(!/^[a-f0-9-]+$/.test(id))throw Error('Invalid artwork ID');
  const category=w.category||'works'; if(!['works','collaboration','publication'].includes(category))throw Error('Invalid category');
  const clean={id,category,title:w.title.trim(),date:w.date,medium:w.medium,dimensions:w.dimensions,description:w.description,images:w.images,published:!!w.published};
  await db().prepare('INSERT INTO works (id,data) VALUES (?,?) ON CONFLICT(id) DO UPDATE SET data=excluded.data').bind(id,JSON.stringify(clean)).run();
 }else if(body.action==='delete'){
  if(typeof body.id!=='string')throw Error('Invalid artwork ID');
  await db().prepare('DELETE FROM works WHERE id = ?').bind(body.id).run();
 }else throw Error('Unsupported action');
 return Response.json({ok:true});
 }catch(e){return Response.json({error:e instanceof Error?e.message:'Could not save. Please try again.'},{status:400});}
}
