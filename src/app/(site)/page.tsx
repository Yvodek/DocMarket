import {getHomepage} from "@/lib/homepage";
import {getSiteSettings} from "@/lib/site-settings";
import {JsonLd,organizationJsonLd,websiteJsonLd} from "@/lib/seo/jsonld";
import {HomepageContent} from "@/components/site/homepage-content";
export default async function HomePage(){
 const [data,settings]=await Promise.all([getHomepage(),getSiteSettings()]);
 return <><JsonLd data={[organizationJsonLd(),websiteJsonLd()]}/><HomepageContent data={data} contact={settings.contact}/></>;
}
