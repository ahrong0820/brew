import type { Grinder, Recipe } from "../recipes/recipe.ts";
import { isGrinder } from "../timer/session.ts";

export const LIBRARY_KEY="brew-desk-v2:library:1";
export type PersonalLibrary={version:1;favorites:string[];grinds:Record<string,Partial<Record<Grinder,number>>>};
export const emptyLibrary=():PersonalLibrary=>({version:1,favorites:[],grinds:{}});
export function validGrind(grinder:Grinder,value:unknown):value is number{
 if(typeof value!=="number"||!Number.isFinite(value)||value<0||value>999)return false;
 if(grinder==="encore")return Number.isInteger(value)&&value<=40;
 if(grinder==="e80")return Number.isInteger(value);
 return Math.abs(value*10-Math.round(value*10))<1e-8;
}
export function parseGrindInput(grinder:Grinder,input:string):number|null{
 const s=input.trim();
 if(!/^\d+(?:\.\d)?$/.test(s))return null;
 const n=Number(s);
 return validGrind(grinder,n)?n:null;
}
export function parseLibrary(raw:string|null,recipes:readonly Recipe[]):PersonalLibrary{
 const result=emptyLibrary();
 try{
  const v=JSON.parse(raw??"null");
  if(v?.version!==1)return result;
  const ids=new Set(recipes.map(r=>r.id));
  if(Array.isArray(v.favorites))result.favorites=[...new Set<string>(v.favorites.filter((id:unknown):id is string=>typeof id==="string"&&ids.has(id)))];
  for(const r of recipes){
   const entry=v.grinds?.[r.id];
   if(!entry||typeof entry!=="object"||Array.isArray(entry))continue;
   const grinds:Partial<Record<Grinder,number>>={};
   for(const [g,n] of Object.entries(entry))if(isGrinder(g)&&validGrind(g,n))grinds[g]=n;
   if(Object.keys(grinds).length)result.grinds[r.id]=grinds;
  }
 }catch{return emptyLibrary();}
 return result;
}
export function toggleFavorite(l:PersonalLibrary,id:string):PersonalLibrary{
 return {...l,favorites:l.favorites.includes(id)?l.favorites.filter(x=>x!==id):[...l.favorites,id]};
}
export function setPersonalGrind(l:PersonalLibrary,id:string,g:Grinder,n:number|null):PersonalLibrary{
 if(n!==null&&!validGrind(g,n))throw new Error("Invalid personal grind");
 const entry={...l.grinds[id]};
 if(n===null)delete entry[g];else entry[g]=n;
 const grinds={...l.grinds};
 if(Object.keys(entry).length)grinds[id]=entry;else delete grinds[id];
 return {...l,grinds};
}
export function sortFavorites(list:readonly Recipe[],l:PersonalLibrary,only:boolean):Recipe[]{
 const ids=new Set(l.favorites);
 return only?list.filter(r=>ids.has(r.id)):[...list.filter(r=>ids.has(r.id)),...list.filter(r=>!ids.has(r.id))];
}
export function saveLibrary(store:Pick<Storage,"setItem">,l:PersonalLibrary):boolean{
 try{store.setItem(LIBRARY_KEY,JSON.stringify(l));return true;}catch{return false;}
}
