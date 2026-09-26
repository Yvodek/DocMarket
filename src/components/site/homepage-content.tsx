import Link from "next/link";
import {Container} from "@/components/ui/container";
import {SectionHeading} from "@/components/ui/section-heading";
import {SearchBar} from "@/components/layout/search-bar";
import {ContactButtons} from "@/components/layout/contact-buttons";
import {SearchExampleChips} from "@/components/site/cards";
import {SectionIcon} from "@/lib/section-icons";
import {hasContactChannels,type ContactSettings} from "@/lib/contact-config";
import type {getHomepage} from "@/lib/homepage";
import {HomeFeatureCards} from "./home-feature-cards";
export function HomepageContent({data,contact}:{data:Awaited<ReturnType<typeof getHomepage>>;contact:ContactSettings}){
 const {config,blocks,sections}=data;
 return <>{blocks.filter(b=>b.enabled).map(block=>{
  if(block.kind==="hero")return <section key={block.key} data-home-section={block.key} className="relative overflow-hidden border-b border-border"><div className="pointer-events-none absolute inset-0 bg-[radial-gradient(60%_50%_at_50%_0%,color-mix(in_oklab,var(--color-primary)_18%,transparent),transparent)]"/><Container className="relative flex flex-col items-center gap-7 py-14 text-center sm:py-20"><h1 className="max-w-3xl break-words text-4xl font-semibold tracking-tight text-ink sm:text-5xl">{config.heroTitle}</h1><p className="max-w-2xl break-words text-lg text-ink-muted">{config.heroDescription}</p><div className="w-full max-w-2xl"><SearchBar size="lg"/></div><SearchExampleChips items={config.searchHints.length?config.searchHints:sections.slice(0,8).map(s=>s.name)}/><div className="flex flex-wrap justify-center gap-3">{config.heroButtons.map((b,i)=><Link key={i} href={b.href} className={"inline-flex min-h-12 max-w-full items-center rounded-full px-6 py-3 text-sm font-semibold "+(i===0?"bg-primary text-black hover:bg-primary-hover":"border border-border-strong text-ink hover:border-primary")}><span className="break-words">{b.text}</span></Link>)}</div></Container></section>;
  if(block.kind==="note")return <section key={block.key} data-home-section={block.key} className="border-t border-border py-12"><Container>{block.title&&<h2 className="mb-3 text-center font-semibold">{block.title}</h2>}<p className="mx-auto max-w-2xl break-words text-center text-sm text-ink-subtle">{block.description}</p></Container></section>;
  if(block.kind==="channels")return contact.showHome&&hasContactChannels(contact)?<section key={block.key} data-home-section={block.key} aria-label={block.title||contact.sectionTitle} className="py-10"><Container><div className="rounded-2xl border border-border bg-surface p-6 sm:p-8"><h2 className="text-2xl font-semibold text-ink">{block.title||contact.sectionTitle}</h2><p className="my-4 max-w-2xl text-ink-muted">{block.description||contact.sectionDescription}</p><ContactButtons settings={contact}/></div></Container></section>:null;
  if(block.kind!=="categories"&&!block.cards.length)return null;
  return <section key={block.key} data-home-section={block.key} aria-label={block.title||undefined} className="border-b border-border py-12 sm:py-16"><Container className="flex flex-col gap-8"><SectionHeading title={block.title} description={block.description}/>{block.kind==="categories"?<div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">{sections.slice(0,block.limit).map(s=><Link key={s.id} href={"/"+s.slug} className="group flex min-w-0 flex-col gap-3 rounded-xl border border-border bg-surface p-5 hover:border-primary/40"><span className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary-soft text-primary"><SectionIcon slug={s.slug} className="h-5 w-5"/></span><span className="break-words font-medium text-ink group-hover:text-primary">{s.name}</span></Link>)}</div>:<HomeFeatureCards cards={block.cards} layout={block.layout}/>}</Container></section>;
 })}</>;
}
