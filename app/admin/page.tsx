import Admin from './studio-editor';
import {getChatGPTUser,chatGPTSignInPath,chatGPTSignOutPath} from '@/app/chatgpt-auth';
import {isOwner,readStudio} from '@/lib/studio';
export const dynamic='force-dynamic';
export default async function Page(){
 const user=await getChatGPTUser();
 if(!user)return <main className="login"><a className="back" href="/">Back to desktop</a><div className="login-card"><span className="eyebrow">PRIVATE STUDIO</span><h1>Welcome to your studio.</h1><p>Sign in to upload works and edit your CV and contact details.</p><a className="button primary" href={chatGPTSignInPath('/admin')} target="_top">Sign in with ChatGPT</a><small>Only the site owner can edit.</small></div></main>;
 if(!await isOwner())return <main className="login"><div className="login-card"><h1>This studio is private.</h1><p>This account cannot edit. Sign in with the site owner’s account.</p><a className="button" href={chatGPTSignOutPath('/admin')} target="_top">Sign out and switch accounts</a><a href="/">Back to desktop</a></div></main>;
 return <Admin initial={await readStudio(true)} signOut={chatGPTSignOutPath('/')} />;
}
