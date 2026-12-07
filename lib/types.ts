export type Work = {id:string; category?:'works'|'collaboration'|'publication'; title:string; date:string; medium:string; dimensions:string; description:string; images:string[]; published:boolean};
export type Settings = {name:string; cv:string; contact:string; email:string; instagram:string; background:string};
export const defaults:Settings={name:'Leshui Li',cv:'',contact:'',email:'',instagram:'',background:''};
export const imageUrl=(key:string)=>'/media/'+encodeURIComponent(key);
