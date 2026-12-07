import { env } from 'cloudflare:workers';
import { getChatGPTUser } from '@/app/chatgpt-auth';
import { defaults, type Settings, type Work } from './types';
export async function isOwner(){
 const u=await getChatGPTUser(); const owner=(env as Cloudflare.Env & {OWNER_EMAIL?:string}).OWNER_EMAIL;
 return !!u && !!owner && u.email.toLowerCase()===owner.trim().toLowerCase();
}
export function db(){if(!env.DB) throw new Error('Database is not connected');return env.DB;}
export function bucket(){if(!env.BUCKET)throw new Error('Image storage is not connected');return env.BUCKET;}
export async function readStudio(admin=false){
 const rows=await db().prepare('SELECT data FROM works').all<{data:string}>();
 const all=rows.results.map(r=>JSON.parse(r.data) as Work).sort((a,b)=>b.date.localeCompare(a.date)||a.id.localeCompare(b.id));
 const row=await db().prepare('SELECT data FROM settings WHERE id = ?').bind('main').first<{data:string}>();
 return {works:all.filter(w=>admin||w.published),settings:{...defaults,...(row?JSON.parse(row.data):{})} as Settings};
}
export function mutationAllowed(req:Request){return req.headers.get('origin')===new URL(req.url).origin;}
