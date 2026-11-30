import { BottomCTA } from "@/components/landing/BottomCTA";
import { CurrencyProvider } from "@/components/landing/CurrencyContext";
import { DemoModalProvider } from "@/components/landing/DemoModalProvider";
import { EnterpriseMegaNav } from "@/components/landing/EnterpriseMegaNav";
import { EnterpriseProof } from "@/components/landing/EnterpriseProof";
import { FatEnterpriseFooter } from "@/components/landing/FatEnterpriseFooter";
import { HeroInteractiveSplit } from "@/components/landing/HeroInteractiveSplit";
import { IndustrySolutionsTabs } from "@/components/landing/IndustrySolutionsTabs";
import { InteractivePricingCalculator } from "@/components/landing/InteractivePricingCalculator";
import { LogoCloud } from "@/components/landing/LogoCloud";
import { TopUtilityBar } from "@/components/landing/TopUtilityBar";
import { UnifiedSuiteMatrix } from "@/components/landing/UnifiedSuiteMatrix";
import { getUser } from "@/utils/supabase/server";

export default async function HomePage() {
  const user = await getUser();

  return (
    <CurrencyProvider>
      <DemoModalProvider>
        <div id="top" />
        <TopUtilityBar />
        <EnterpriseMegaNav user={user?.email ? { email: user.email } : null} />
        <main>
          <HeroInteractiveSplit signedIn={Boolean(user)} />
          <LogoCloud />
          <UnifiedSuiteMatrix />
          <InteractivePricingCalculator />
          <IndustrySolutionsTabs />
          <EnterpriseProof />
          <BottomCTA />
        </main>
        <FatEnterpriseFooter />
      </DemoModalProvider>
    </CurrencyProvider>
  );
}
