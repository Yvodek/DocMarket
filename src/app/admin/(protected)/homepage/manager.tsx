"use client";
import Link from "next/link";
import {useState,useTransition} from "react";
import {useRouter} from "next/navigation";
import {Card} from "@/components/admin/ui";
import {useToast} from "@/components/admin/toast";
import type {HomeConfig} from "@/lib/homepage-config";
import {FeatureForm,type FeatureRow} from "./feature-form";
import {LayoutForm} from "./layout-form";
import {changeFeature,reorderFeatures} from "./actions";
export function HomepageManager({config,features}:{config:HomeConfig;features:FeatureRow[]}){
 const [edit,setEdit]=useState<FeatureRow|"new"|null>(null);const [order,setOrder]=useState(features.map(f=>f.id));const [drag,setDrag]=useState<number|null>(null);const [busy,start]=useTransition();const router=useRouter();const toast=useToast();
 const ordered=order.map(id=>features.find(f=>f.id===id)).filter((f):f is FeatureRow=>!!f);
 function move(from:number,to:number){if(to<0||to>=order.length)return;const next=[...order];next.splice(to,0,next.splice(from,1)[0]);setOrder(next);}
 function change(row:FeatureRow,op:"unpin"|"publish"|"unpublish"){if(op==="unpin"&&!confirm("Unpin this feature? The original content stays unchanged."))return;start(async()=>{const result=await changeFeature(row.id,op);toast.fromResult(result);if(result.ok)router.refresh();});}
 return <div className="mx-auto max-w-5xl space-y-8"><div className="flex flex-wrap items-center gap-4"><button type="button" onClick={()=>setEdit("new")} className="rounded-full bg-primary px-5 py-3 font-semibold text-black">Pin to homepage</button><Link href="/admin/homepage/preview" target="_blank" className="text-sm text-primary">Preview saved features</Link><Link href="/" target="_blank" className="text-sm text-primary">View live homepage</Link></div>
 {edit&&<FeatureForm key={typeof edit==="string"?"new":edit.id} row={edit==="new"?undefined:edit} config={config} onClose={()=>setEdit(null)}/>}
 <section className="space-y-3" aria-label="Homepage pins"><h2 className="text-xl font-semibold">Pinned content</h2><p className="text-sm text-ink-muted">Drag to reorder or use the arrows, then save priority order. Dates use the timezone shown in the editor. Expired features remain here until you unpin them.</p>
 {!features.length&&<Card>No pins yet. Published recent/popular content fills the homepage automatically.</Card>}
 {ordered.map((row,i)=><Card key={row.id} className="flex flex-wrap items-center gap-3" onDragOver={e=>e.preventDefault()} onDrop={e=>{e.preventDefault();if(drag!==null)move(drag,i);setDrag(null);}}><button type="button" draggable onDragStart={()=>setDrag(i)} onDragEnd={()=>setDrag(null)} className="cursor-grab rounded border border-border px-3 py-2 text-sm" aria-label={`Drag ${row.title||row.sourceLabel}`}>{i+1}</button><div className="min-w-0 flex-1"><h3 className="break-words font-semibold">{row.title||row.sourceLabel}</h3><p className="text-xs text-ink-muted">{row.state} | {row.blockKey} | {row.sourceLabel}</p>{(row.startsAt||row.endsAt)&&<p className="text-xs text-ink-muted">{row.startsAt||"Any time"} to {row.endsAt||"No end"} (UTC)</p>}</div><button type="button" aria-label={`Move feature ${i+1} up`} disabled={i===0} onClick={()=>move(i,i-1)} className="p-2 disabled:opacity-30">Up</button><button type="button" aria-label={`Move feature ${i+1} down`} disabled={i===ordered.length-1} onClick={()=>move(i,i+1)} className="p-2 disabled:opacity-30">Down</button><button type="button" onClick={()=>setEdit(row)} className="p-2 text-sm text-primary">Edit</button><button type="button" disabled={busy} onClick={()=>change(row,row.isPublished?"unpublish":"publish")} className="p-2 text-sm text-primary">{row.isPublished?"Unpublish":"Publish"}</button><button type="button" disabled={busy} onClick={()=>change(row,"unpin")} className="p-2 text-sm text-danger">Unpin</button></Card>)}
 {!!features.length&&<button type="button" disabled={busy} onClick={()=>start(async()=>{const result=await reorderFeatures(order);toast.fromResult(result);if(result.ok)router.refresh();})} className="rounded-lg border border-border px-4 py-3 text-sm text-primary">Save priority order</button>}
 </section><LayoutForm initial={config}/></div>;
}
