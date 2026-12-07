import {notFound} from 'next/navigation';
import Desktop from '../desktop';
import {readStudio} from '@/lib/studio';
export const dynamic='force-dynamic';
export default async function Page({params}:{params:Promise<{section:string}>}){
 const {section}=await params;
 if(!['about','works','collaboration','publication','contact'].includes(section))notFound();
 return <Desktop {...await readStudio()} initialSection={section as 'about'|'works'|'collaboration'|'publication'|'contact'}/>;
}
