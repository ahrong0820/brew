import {useEffect,useRef,useState} from "react";
import type {PointerEvent as ReactPointerEvent} from "react";
import type {Recipe} from "../recipes/recipe.ts";
import {moveOrder} from "./personalLibrary.ts";

export function RecipeOrderDialog({ordered,custom,onSave,onClose}:{ordered:readonly Recipe[];custom:boolean;onSave:(order:string[]|null)=>boolean;onClose:()=>void}){
 const dialog=useRef<HTMLDialogElement>(null);
 const scroll=useRef<HTMLDivElement>(null);
 const [ids,setIds]=useState(()=>ordered.map(r=>r.id));
 const [error,setError]=useState("");
 const [drag,setDrag]=useState<string|null>(null);
 const [target,setTarget]=useState<string|null>(null);
 const pointer=useRef<{id:string;pointerId:number;x:number;y:number;target:string|null;frame:number}|null>(null);
 const byId=new Map(ordered.map(r=>[r.id,r]));
 useEffect(()=>{const d=dialog.current;d?.showModal();return()=>{if(pointer.current)cancelAnimationFrame(pointer.current.frame);d?.close();};},[]);
 const stop=()=>{const p=pointer.current;if(p)cancelAnimationFrame(p.frame);pointer.current=null;setDrag(null);setTarget(null);};
 const locate=(p:NonNullable<typeof pointer.current>)=>{
  const el=document.elementFromPoint(p.x,p.y)?.closest<HTMLElement>("[data-order-id]");
  const id=el?.dataset.orderId;
  p.target=id&&byId.has(id)?id:null;
  setTarget(p.target);
 };
 const dragStart=(e:ReactPointerEvent<HTMLButtonElement>,id:string)=>{
  if(!e.isPrimary||e.button!==0||pointer.current)return;
  e.preventDefault();
  e.currentTarget.setPointerCapture(e.pointerId);
  const p={id,pointerId:e.pointerId,x:e.clientX,y:e.clientY,target:id as string|null,frame:0};
  pointer.current=p;setDrag(id);setTarget(id);
  const tick=()=>{
   if(pointer.current!==p)return;
   const s=scroll.current;
   if(s){const b=s.getBoundingClientRect();const edge=44;
    if(p.y<b.top+edge)s.scrollTop-=Math.min(14,Math.max(0,(b.top+edge-p.y)/3));
    else if(p.y>b.bottom-edge)s.scrollTop+=Math.min(14,Math.max(0,(p.y-b.bottom+edge)/3));
   }
   locate(p);p.frame=requestAnimationFrame(tick);
  };
  p.frame=requestAnimationFrame(tick);
 };
 const dragMove=(e:ReactPointerEvent<HTMLButtonElement>)=>{const p=pointer.current;if(!p||p.pointerId!==e.pointerId)return;p.x=e.clientX;p.y=e.clientY;locate(p);};
 const drop=(e:ReactPointerEvent<HTMLButtonElement>)=>{const p=pointer.current;if(!p||p.pointerId!==e.pointerId)return;p.x=e.clientX;p.y=e.clientY;locate(p);const to=p.target;stop();if(to)setIds(prev=>moveOrder(prev,p.id,to));};
 const cancelDrag=(e:ReactPointerEvent<HTMLButtonElement>)=>{if(pointer.current?.pointerId===e.pointerId)stop();};
 const finish=(order:string[]|null)=>{if(onSave(order))onClose();else setError("순서를 저장하지 못했습니다. 브라우저 저장소를 확인하세요.");};
 return <dialog ref={dialog} className="order-dialog" aria-labelledby="order-title" onCancel={e=>{e.preventDefault();stop();onClose();}}>
  <header><div><h2 id="order-title">레시피 순서</h2><p>손잡이를 잡고 끌거나 위·아래 버튼으로 이동하세요.</p><p>직접 정한 순서가 즐겨찾기 우선 정렬보다 우선합니다.</p></div><button type="button" onClick={()=>{stop();onClose();}} aria-label="순서 편집 닫기">×</button></header>
  <div className="order-scroll" ref={scroll}><ol>{ids.map((id,index)=>{const r=byId.get(id)!;return <li key={id} data-order-id={id} className={(drag===id?"dragging ":"")+(target===id&&drag!==id?"drop-target":"")}>
   <button type="button" className="order-handle" aria-label={r.name+" 드래그 이동"} onPointerDown={e=>dragStart(e,id)} onPointerMove={dragMove} onPointerUp={drop} onPointerCancel={cancelDrag} onLostPointerCapture={cancelDrag} onContextMenu={e=>e.preventDefault()}>⠿</button>
   <div className="order-name"><b>{index+1}. {r.name}</b><small>{r.style==="hot"?"HOT":"ICE"} · {r.barista}</small></div>
   <button type="button" disabled={index===0||drag!==null} aria-label={r.name+" 위로 이동"} onClick={()=>setIds(prev=>moveOrder(prev,id,prev[index-1]))}>↑</button>
   <button type="button" disabled={index===ids.length-1||drag!==null} aria-label={r.name+" 아래로 이동"} onClick={()=>setIds(prev=>moveOrder(prev,id,prev[index+1]))}>↓</button>
  </li>;})}</ol></div>
  <footer>{error&&<p role="alert">{error}</p>}<div><button type="button" disabled={drag!==null} onClick={()=>finish(null)}>기본 순서 복원</button><button type="button" disabled={drag!==null} onClick={()=>finish(ids)}>순서 저장</button></div><small>{custom?"개인 순서 사용 중":"기본은 즐겨찾기 우선 정렬" } · 취소 시 변경하지 않습니다.</small></footer>
 </dialog>;
}
