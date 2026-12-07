import {mkdir,writeFile,copyFile,rm} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import path from 'node:path';
const here=path.dirname(fileURLToPath(import.meta.url));
const out=path.resolve(process.env.PAGES_OUTPUT||'_site');
const origin='https://artist-desktop-studio.lileshui0220.chatgpt.site';
const base='/leshui-li-portfolio/';
const res=await fetch(origin+'/api/studio',{signal:AbortSignal.timeout(60000),headers:{Accept:'application/json'}});
if(!res.ok)throw Error('Public studio unavailable: '+res.status);
const data=await res.json();
if(!Array.isArray(data.works)||!data.settings)throw Error('Invalid public studio response');
const works=data.works.filter(w=>w.published===true).sort((a,b)=>b.date.localeCompare(a.date)||a.id.localeCompare(b.id));
const settings=data.settings;
const escape=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const media=key=>origin+'/media/'+encodeURIComponent(key);
const sections=['works','collaboration','publication','contact'];
const name=(settings.name||'Leshui Li').toUpperCase();
const nav=(label,to,cls='',current='')=>`<a class="${cls}" href="${base}${to==='home'?'':to+'/'}"${current===to?' aria-current="page"':''}>${escape(label)}</a>`;
function render(section){
 if(section==='home')return `<main class="paper-site paper-home"><nav class="poster-nav home-opening" aria-label="Main navigation">${nav(name,'about','poster-name')}${sections.filter(s=>s!=='contact').map(s=>nav(s.toUpperCase(),s,'poster-'+s)).join('')}</nav><div class="home-lower"><section class="home-motion" aria-label="Animated artwork"><video autoplay muted loop playsinline preload="metadata" poster="${media('sequence-01.jpg')}" aria-label="Animated artwork by Leshui Li"><source src="${media('sequence-01.mp4')}" type="video/mp4"></video></section><div class="home-ending">${nav('CONTACT','contact','home-contact')}</div></div></main>`;
 let body=`<header class="paper-header">${nav(name,'about','paper-name',section)}<nav aria-label="Main navigation">${sections.map(s=>nav(s.toUpperCase(),s,'',section)).join('')}</nav>${nav('×','home','paper-home-link')}</header>`;
 if(['works','collaboration','publication'].includes(section)){
  const items=works.filter(w=>(w.category||'works')===section),years=[...new Set(items.map(w=>w.date.slice(0,4)))];
  body+=`<section id="index" class="project-index" aria-label="Project index"><h1>${section.toUpperCase()}</h1>${years.map(y=>`<div class="index-year"><h2>${escape(y)}</h2><ul>${items.filter(w=>w.date.startsWith(y)).map(w=>`<li><a href="#project-${escape(w.id)}">${escape(w.title)}</a></li>`).join('')}</ul></div>`).join('')}</section><div class="project-timeline">`;
  for(const w of items){body+=`<article class="timeline-project" id="project-${escape(w.id)}">`;for(const [i,key] of w.images.entries()){
   if(!/^[a-f0-9-]+\.(jpg|png|webp|gif|mp4|webm)$/.test(key))throw Error('Invalid media key');
   body+=`<figure class="project-frame">`+(/\.(mp4|webm)$/.test(key)?`<video src="${media(key)}" controls playsinline preload="metadata" aria-label="${escape(w.title)} — video ${i+1}"></video>`:`<img src="${media(key)}" alt="${escape(w.title)}${i?' — '+(i+1):''}" loading="${i?'lazy':'eager'}">`);
   if(i===0)body+=`<figcaption><h2>${escape(w.title)}${w.date?'<span>, '+escape(w.date.slice(0,4))+'</span>':''}</h2>${w.medium||w.dimensions?'<p>'+escape([w.medium,w.dimensions].filter(Boolean).join(', '))+'</p>':''}${w.description?'<div class="prose">'+escape(w.description)+'</div>':''}</figcaption>`;
   body+='</figure>';
  }body+='</article>';}
  body+='</div>'+(items.length?'<a class="index-return" href="#index" aria-label="Back to project index">INDEX</a>':'');
 }else if(section==='about')body+=`<section class="paper-text" aria-label="Artist biography"><div class="prose">${escape(settings.cv)}</div></section>`;
 else body+=`<section class="paper-text paper-contact" aria-label="Contact"><div class="prose">${escape(settings.contact)}</div>${settings.email?'<a href="mailto:'+escape(settings.email)+'">'+escape(settings.email)+'</a>':''}${/^https:\/\/(www\.)?instagram\.com\//i.test(settings.instagram||'')?'<a href="'+escape(settings.instagram)+'" target="_blank" rel="noopener noreferrer">INSTAGRAM</a>':''}</section>`;
 return '<main class="paper-site paper-inner">'+body+'</main>';
}
await rm(out,{recursive:true,force:true});await mkdir(out,{recursive:true});await copyFile(path.join(here,'style.css'),path.join(out,'style.css'));await writeFile(path.join(out,'.nojekyll'),'');
for(const section of ['home','about',...sections]){
 const dir=section==='home'?out:path.join(out,section);await mkdir(dir,{recursive:true});
 const title=escape(settings.name||'Leshui Li');
 await writeFile(path.join(dir,'index.html'),`<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${title}</title><meta name="description" content="${title} — artist portfolio"><link rel="stylesheet" href="${base}style.css"></head><body>${render(section)}</body></html>`);
}
await mkdir(path.join(out,'admin'),{recursive:true});await writeFile(path.join(out,'admin/index.html'),`<!doctype html><html lang="en"><head><meta charset="utf-8"><meta http-equiv="refresh" content="0;url=${origin}/admin"><title>Studio</title></head><body><a href="${origin}/admin">Open studio</a></body></html>`);
await writeFile(path.join(out,'sync.json'),JSON.stringify({updatedAt:new Date().toISOString(),publishedWorks:works.length}));
console.log(`Built ${works.length} published works; media stays at the original host; no drafts exported.`);
