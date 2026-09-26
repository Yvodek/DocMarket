import {requireAdmin} from "@/lib/auth/current-admin";
import {getHomepage} from "@/lib/homepage";
import {getSiteSettings} from "@/lib/site-settings";
import {HomepageContent} from "@/components/site/homepage-content";
export const metadata={title:"Homepage preview",robots:{index:false,follow:false}};
export default async function Page(){
 await requireAdmin("settings.manage");
 const [data,settings]=await Promise.all([getHomepage(undefined,true),getSiteSettings()]);
 return <><div className="border-b border-border bg-primary-soft p-5 text-sm text-ink">Admin preview: includes saved draft, inactive, scheduled and expired pins in enabled sections. Hidden source content stays excluded. The live homepage applies publication and date rules.</div><HomepageContent data={data} contact={settings.contact}/></>;
}
