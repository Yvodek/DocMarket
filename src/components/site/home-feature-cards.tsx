"use client";
import {useId,useRef} from "react";
import Link from "next/link";
import {ArrowLeft,ArrowRight} from "lucide-react";
import type {HomeCard,HomeBlock} from "@/lib/homepage-config";
export function HomeFeatureCards({cards,layout}:{cards:HomeCard[];layout:HomeBlock["layout"]}){
 const ref=useRef<HTMLDivElement>(null);const id=useId();
 function scroll(direction:number){ref.current?.scrollBy({left:direction*ref.current.clientWidth,behavior:matchMedia("(prefers-reduced-motion: reduce)").matches?"auto":"smooth"});}
 return <div>{layout==="carousel"&&cards.length>1&&<div className="mb-4 flex justify-end gap-2"><button type="button" aria-label="Previous featured items" aria-controls={id} onClick={()=>scroll(-1)} className="flex h-11 w-11 items-center justify-center rounded-full border border-border text-ink hover:border-primary"><ArrowLeft className="h-4 w-4"/></button><button type="button" aria-label="Next featured items" aria-controls={id} onClick={()=>scroll(1)} className="flex h-11 w-11 items-center justify-center rounded-full border border-border text-ink hover:border-primary"><ArrowRight className="h-4 w-4"/></button></div>}
 <div id={id} ref={ref} className={layout==="carousel"?"flex snap-x snap-mandatory gap-5 overflow-x-auto pb-4":"grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3"}>
 {cards.map((card,index)=><article key={card.id} data-home-feature={card.id} className={"group flex min-w-0 flex-col overflow-hidden rounded-2xl border border-border bg-surface "+(layout==="carousel"?"w-[85%] shrink-0 snap-start sm:w-[45%] lg:w-[32%]":layout==="hero"&&index===0?"sm:col-span-2 lg:col-span-3 lg:grid lg:grid-cols-2":"")}>
 {card.imageUrl? <FeatureImage src={card.imageUrl} large={layout==="hero"&&index===0}/> : layout==="hero"&&index===0?<div aria-hidden="true" className="hidden min-h-64 items-center justify-center bg-primary-soft text-primary lg:flex"><ArrowRight className="h-20 w-20" strokeWidth={1}/></div>:null}
 <div className={"flex min-w-0 flex-1 flex-col items-start gap-4 p-6 "+(layout==="hero"&&index===0?"sm:p-9":"")}><span className="text-xs font-semibold uppercase tracking-wider text-primary">{card.label}</span><h3 className={"break-words font-semibold tracking-tight text-ink "+(layout==="hero"&&index===0?"text-2xl sm:text-3xl":"text-xl")}>{card.title}</h3>{card.description&&<p className="line-clamp-4 break-words text-sm leading-relaxed text-ink-muted">{card.description}</p>}{card.details&&<p className="text-xs text-ink-muted">{card.details}</p>}<Link href={card.href} className="mt-auto inline-flex min-h-11 max-w-full items-center gap-2 rounded-full bg-primary px-5 py-2 text-sm font-semibold text-black hover:bg-primary-hover"><span className="break-words">{card.ctaText}</span><ArrowRight aria-hidden="true" className="h-4 w-4 shrink-0"/></Link></div>
 </article>)}
 </div></div>;
}
function FeatureImage({src,large}:{src:string;large:boolean}){// eslint-disable-next-line @next/next/no-img-element
 return <img src={src} alt="" loading="lazy" className={"w-full object-cover "+(large?"aspect-video lg:h-full lg:min-h-64":"aspect-video")}/>;
}
