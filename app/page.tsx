import { CaseStudiesAndBottomCta } from "@/components/landing/CaseStudiesAndBottomCta";
import { CurrencyProvider } from "@/components/landing/CurrencyContext";
import { DemoModalProvider } from "@/components/landing/DemoModalProvider";
import { EnterpriseFooter } from "@/components/landing/EnterpriseFooter";
import { EnterpriseMegaNav } from "@/components/landing/EnterpriseMegaNav";
import { HeroContactCenterSplit } from "@/components/landing/HeroContactCenterSplit";
import { IndustryTabs } from "@/components/landing/IndustryTabs";
import { InteractiveTcoCalculator } from "@/components/landing/InteractiveTcoCalculator";
import { LogoCloud } from "@/components/landing/LogoCloud";
import { TopAnnouncementBar } from "@/components/landing/TopAnnouncementBar";
import { UnifiedPlatformGrid } from "@/components/landing/UnifiedPlatformGrid";
import { getUser } from "@/utils/supabase/server";

export default async function HomePage() {
  const user = await getUser();

  return (
    <CurrencyProvider>
      <DemoModalProvider>
        <div id="top" />
        <TopAnnouncementBar />
        <EnterpriseMegaNav user={user?.email ? { email: user.email } : null} />
        <main>
          <HeroContactCenterSplit signedIn={Boolean(user)} />
          <LogoCloud />
          <UnifiedPlatformGrid />
          <InteractiveTcoCalculator />
          <IndustryTabs />
          <CaseStudiesAndBottomCta />
        </main>
        <EnterpriseFooter />
      </DemoModalProvider>
    </CurrencyProvider>
  );
}
