"use client";
import { useActionState,useEffect,useState,useTransition } from "react";
import { useRouter } from "next/navigation";
import { Banner,Card,Field,Input,Textarea,Select,SubmitButton } from "@/components/admin/ui";
import { ImageField } from "@/components/admin/image-field";
import { useToast } from "@/components/admin/toast";
import { saveFeature,findHomeContent } from "./actions";
import type { HomeFeature } from "@/generated/prisma/client";
import type { HomeConfig } from "@/lib/homepage-config";
import type { ContentChoice } from "@/lib/homepage";
export type FeatureRow=Omit<HomeFeature,"startsAt"|"endsAt"|"createdAt"|"updatedAt">&{startsAt:string|null;endsAt:string|null;createdAt:string;updatedAt:string;state:string;sourceLabel:string};
function localTime(iso:string|null|undefined){if(!iso)return "";const d=new Date(iso);return new Date(d.getTime()-d.getTimezoneOffset()*60000).toISOString().slice(0,16);}
export function FeatureForm({row,config,onClose}:{row?:FeatureRow;config:HomeConfig;onClose:()=>void}){
 const [state,action]=useActionState(saveFeature,undefined);const router=useRouter();const toast=useToast();
 const [type,setType]=useState(row?.sourceType||"PLATFORM");const [sourceId,setSourceId]=useState(row?.guideId||row?.platformId||row?.resourceId||row?.classId||"");
 const [query,setQuery]=useState("");const [choices,setChoices]=useState<ContentChoice[]>([]);const [busy,start]=useTransition();
 const [title,setTitle]=useState(row?.title||"");const [description,setDescription]=useState(row?.description||"");const [image,setImage]=useState(row?.imageUrl||"");const [cta,setCta]=useState(row?.ctaText||"Explore");
 const [startDate,setStartDate]=useState(localTime(row?.startsAt));const [endDate,setEndDate]=useState(localTime(row?.endsAt));
 useEffect(()=>{if(state){toast.fromResult(state);if(state.ok)router.refresh();}},[state,toast,router]);
 const errors=state&&!state.ok?state.fieldErrors:undefined;
 const source=choices.find(c=>c.id===sourceId);
 return <Card><form action={action} className="flex flex-col gap-4">
 <div className="flex justify-between gap-4"><h2 className="text-lg font-semibold">{row?"Edit homepage feature":"Pin to homepage"}</h2><button type="button" onClick={onClose} className="text-sm text-primary">Close editor</button></div><Banner result={state}/><input type="hidden" name="id" value={row?.id||""}/>
 <div className="grid gap-4 sm:grid-cols-2"><Field label="Homepage section" htmlFor="blockKey"><Select id="blockKey" name="blockKey" defaultValue={row?.blockKey||"featured"}>{config.blocks.filter(b=>!["hero","categories","channels","note"].includes(b.kind)).map(b=><option key={b.key} value={b.key}>{b.title||b.key}{b.enabled?"":" (section disabled)"}</option>)}</Select></Field><Field label="Content type" htmlFor="sourceType"><Select id="sourceType" name="sourceType" value={type} onChange={e=>{setType(e.target.value);setSourceId("");setChoices([]);}}>{["PLATFORM","GUIDE","RESOURCE","CLASS","CUSTOM"].map(t=><option key={t} value={t}>{t==="CUSTOM"?"Announcement / custom opportunity":t}</option>)}</Select></Field></div>
 {type!=="CUSTOM"&&<fieldset className="space-y-3 rounded-lg border border-border p-4"><legend className="px-2 text-sm">Choose existing published content</legend><div className="flex gap-2"><Input aria-label="Search content" value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search by title or name"/><button type="button" disabled={busy} onClick={()=>start(async()=>{try{setChoices(await findHomeContent(query,type));}catch{toast.show("Unable to search content.","error");}})} className="px-4 text-sm text-primary">{busy?"Searching...":"Find content"}</button></div><Field label="Content item" htmlFor="sourceId" error={errors?.sourceId}><Select id="sourceId" name="sourceId" value={sourceId} onChange={e=>setSourceId(e.target.value)} required><option value="">Choose an item</option>{sourceId&&!choices.some(c=>c.id===sourceId)&&<option value={sourceId}>{row?.sourceLabel||sourceId}</option>}{choices.map(c=><option key={c.id} value={c.id}>{c.title}</option>)}</Select></Field><p className="text-xs text-ink-muted">Search returns up to 30 matching items. Blank overrides inherit the current source title, description and image.</p></fieldset>}
 <Field label="Featured title" htmlFor="feature-title" error={errors?.title}><Input id="feature-title" name="title" value={title} onChange={e=>setTitle(e.target.value)} maxLength={180} required={type==="CUSTOM"}/></Field>
 <Field label="Short description" htmlFor="feature-description" error={errors?.description}><Textarea id="feature-description" name="description" value={description} onChange={e=>setDescription(e.target.value)} maxLength={1000} rows={3}/></Field>
 <ImageField name="imageUrl" label="Featured image" initialUrl={row?.imageUrl} onChange={setImage}/>
 <div className="grid gap-4 sm:grid-cols-2"><Field label="CTA text" htmlFor="ctaText" error={errors?.ctaText}><Input id="ctaText" name="ctaText" value={cta} onChange={e=>setCta(e.target.value)} required maxLength={80}/></Field><Field label="CTA destination" htmlFor="ctaUrl" error={errors?.ctaUrl} hint="Blank uses the linked page. Announcements require a destination."><Input id="ctaUrl" name="ctaUrl" defaultValue={row?.ctaUrl||""} placeholder="/guides/example or https://..."/></Field></div>
 <Field label="Priority" htmlFor="priority" hint="Lower numbers appear first; ties use creation order." error={errors?.priority}><Input id="priority" name="priority" type="number" min={1} max={100000} defaultValue={row?.priority||1}/></Field>
 <p className="text-xs text-ink-muted">Optional schedule, in your device timezone ({Intl.DateTimeFormat().resolvedOptions().timeZone}). End time is exclusive. Leave both blank to feature indefinitely.</p>
 <div className="grid gap-4 sm:grid-cols-2"><Field label="Start date and time" htmlFor="starts" error={errors?.startsAt}><Input id="starts" type="datetime-local" value={startDate} onChange={e=>setStartDate(e.target.value)}/><input type="hidden" name="startsAt" value={startDate?new Date(startDate).toISOString():""}/></Field><Field label="End date and time" htmlFor="ends" error={errors?.endsAt}><Input id="ends" type="datetime-local" value={endDate} onChange={e=>setEndDate(e.target.value)}/><input type="hidden" name="endsAt" value={endDate?new Date(endDate).toISOString():""}/></Field></div>
 <div className="flex flex-wrap gap-6"><label className="flex min-h-11 items-center gap-2"><input type="checkbox" name="isActive" defaultChecked={row?.isActive??true}/>Active</label><label className="flex min-h-11 items-center gap-2"><input type="checkbox" name="isPublished" defaultChecked={row?.isPublished??false}/>Published on homepage</label></div>
 <details className="rounded-xl border border-border p-4"><summary className="cursor-pointer text-sm text-primary">Preview feature card</summary><div className="mt-4 max-w-md space-y-3">{(image||source?.imageUrl)&&<ImagePreview src={image||source!.imageUrl!}/>}<h3 className="text-xl font-semibold">{title||source?.title||row?.sourceLabel||"Featured title"}</h3><p className="text-sm text-ink-muted">{description||source?.description}</p><span className="inline-block rounded-full bg-primary px-4 py-2 text-sm font-semibold text-black">{cta}</span></div></details>
 <SubmitButton pendingText="Saving...">Save feature</SubmitButton>
 </form></Card>;
}
function ImagePreview({src}:{src:string}){// eslint-disable-next-line @next/next/no-img-element
 return <img src={src} alt="" className="aspect-video w-full rounded-lg object-cover"/>;
}
