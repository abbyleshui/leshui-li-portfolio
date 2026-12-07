import Desktop from './desktop';
import {readStudio} from '@/lib/studio';
export const dynamic='force-dynamic';
export default async function Page(){const data=await readStudio();return <Desktop {...data}/>}
