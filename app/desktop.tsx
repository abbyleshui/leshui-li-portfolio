'use client';
import {useState} from 'react';
import {imageUrl,type Settings,type Work} from '@/lib/types';
export function Folder({mini=false}:{mini?:boolean}){return <span aria-hidden="true" style={{fontSize:mini?20:44,fontWeight:600}}>L</span>}
type Section='home'|'about'|'works'|'collaboration'|'publication'|'contact';
const sections=['works','collaboration','publication','contact'] as const;
export default function Desktop({works,settings,preview=false,initialSection='home'}:{works:Work[];settings:Settings;preview?:boolean;initialSection?:Section}){
 const [localSection,setLocalSection]=useState(initialSection);const section=preview?localSection:initialSection;
 const homeVideo=process.env.NEXT_PUBLIC_HOME_VIDEO;
 const name=(settings.name||'Leshui Li').toUpperCase();
 const items=works.filter(w=>(w.category||'works')===section).sort((a,b)=>b.date.localeCompare(a.date)||a.id.localeCompare(b.id));
 const years=[...new Set(items.map(w=>w.date.slice(0,4)))];
 function nav(label:string,to:Section,className=''){return <a key={to} className={className} href={to==='home'?'/':'/'+to} aria-current={section===to?'page':undefined} onClick={preview?e=>{e.preventDefault();setLocalSection(to);}:undefined}>{label}</a>}
 return <main className={'paper-site '+(section==='home'?'paper-home':'paper-inner')}>
 {section==='home'?<><nav className="poster-nav home-opening" aria-label="Main navigation">{nav(name,'about','poster-name')}{sections.filter(s=>s!=='contact').map(s=>nav(s.toUpperCase(),s,'poster-'+s))}</nav><div className="home-lower">{homeVideo&&<section className="home-motion" aria-label="Animated artwork"><video autoPlay muted loop playsInline preload="metadata" poster={process.env.NEXT_PUBLIC_HOME_POSTER} aria-label="Animated artwork by Leshui Li"><source src={homeVideo} type="video/mp4"/></video></section>}<div className="home-ending">{nav('CONTACT','contact','home-contact')}</div></div></>:<>
 <header className="paper-header">{nav(name,'about','paper-name')}<nav aria-label="Main navigation">{sections.map(s=>nav(s.toUpperCase(),s))}</nav>{nav('×','home','paper-home-link')}</header>
 {['works','collaboration','publication'].includes(section)?<>
 <section id="index" className="project-index" aria-label="Project index"><h1>{section.toUpperCase()}</h1>{years.map(year=><div className="index-year" key={year}><h2>{year}</h2><ul>{items.filter(w=>w.date.startsWith(year)).map(w=><li key={w.id}><a href={'#project-'+w.id}>{w.title}</a></li>)}</ul></div>)}</section>
 <div className="project-timeline">{items.map(w=><article className="timeline-project" id={'project-'+w.id} key={w.id}>{w.images.map((key,i)=><figure className="project-frame" key={key}><img src={imageUrl(key)} alt={w.title+(i?' — '+(i+1):'')} loading={i===0?'eager':'lazy'}/>{i===0&&<figcaption><h2>{w.title}{w.date&&<span>, {w.date.slice(0,4)}</span>}</h2>{(w.medium||w.dimensions)&&<p>{[w.medium,w.dimensions].filter(Boolean).join(', ')}</p>}{w.description&&<div className="prose">{w.description}</div>}</figcaption>}</figure>)}</article>)}</div>
 {items.length>0&&<a className="index-return" href="#index" aria-label="Back to project index">INDEX</a>}
 </>:section==='about'?<section className="paper-text" aria-label="Artist biography">{settings.cv&&<div className="prose">{settings.cv}</div>}</section>:<section className="paper-text paper-contact" aria-label="Contact">{settings.contact&&<div className="prose">{settings.contact}</div>}{settings.email&&<a href={'mailto:'+settings.email}>{settings.email}</a>}{settings.instagram&&<a href={settings.instagram} target="_blank" rel="noopener noreferrer">INSTAGRAM</a>}</section>}
 </>}
 </main>
}
