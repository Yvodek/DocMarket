"use client";
import {useState} from "react";
import Link from "next/link";
import {GuideCard} from "@/components/site/cards";
export type PlatformGuideCard={id:string;slug:string;title:string;shortDescription:string|null;difficulty:string;readingMinutes:number|null;isPaid:boolean;featured:boolean;guideType:{id:string;name:string;group:string}|null;section:{name:string}};
export function FeaturedPlatformGuides({guides,platformId}:{guides:PlatformGuideCard[];platformId:string}){const featured=guides.filter(g=>g.featured);return featured.length?<section aria-label="Featured guides" className="space-y-4 rounded-xl border border-border bg-primary-soft p-5"><h2 className="text-xl font-semibold">Featured guides</h2><div className="grid gap-4 sm:grid-cols-2">{featured.map(g=><GuideCard key={g.id} guide={g} platformContext={platformId}/>)}</div></section>:null;}
export function PlatformGuideSections({guides,heading,platformId}:{guides:PlatformGuideCard[];heading:string;platformId:string}){
 const [q,setQ]=useState("");const [type,setType]=useState("");const types=Array.from(new Map(guides.flatMap(g=>g.guideType?[[g.guideType.id,g.guideType] as const]:[])).values());
 const filtered=guides.filter(g=>(!type||g.guideType?.id===type)&&`${g.title} ${g.shortDescription||""}`.toLowerCase().includes(q.toLowerCase()));
 if(!guides.length)return null;
 return <section id="guides" className="scroll-mt-24 space-y-6"><div className="flex flex-wrap items-center justify-between gap-3"><h2 className="text-xl font-semibold">Platform guides</h2><Link href={`/guides?platform=${platformId}`} className="text-sm text-primary">Browse all platform guides</Link></div><div className="flex flex-col gap-3 sm:flex-row"><input aria-label="Search platform guides" placeholder="Search these guides" value={q} onChange={e=>setQ(e.target.value)} className="min-w-0 flex-1 rounded-lg border border-border bg-surface p-3 text-sm"/><select aria-label="Filter guide type" value={type} onChange={e=>setType(e.target.value)} className="min-w-0 rounded-lg border border-border bg-surface p-3 text-sm"><option value="">All guide types</option>{types.map(t=><option key={t.id} value={t.id}>{t.name}</option>)}</select></div>
 {(["PREPARATION","OTHER"] as const).map(group=>{const items=filtered.filter(g=>(g.guideType?.group||"OTHER")===group);return items.length?<section key={group} aria-label={group==="PREPARATION"?heading:"Other Guides"} className="space-y-4"><h3 className="text-lg font-semibold">{group==="PREPARATION"?heading:"Other Guides"}</h3><div className="grid gap-4 sm:grid-cols-2">{items.map(g=><div key={g.id} data-platform-guide={g.id} className="min-w-0 space-y-2">{g.guideType&&<span className="text-xs text-primary">{g.guideType.name}</span>}<GuideCard guide={g}/></div>)}</div></section>:null;})}
 {!filtered.length&&<p className="text-sm text-ink-muted">No guides match your search.</p>}
 </section>;
}
