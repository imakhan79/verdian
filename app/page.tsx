import { AlternatingFeatures } from "@/components/landing/AlternatingFeatures";
import { AnnouncementBar } from "@/components/landing/AnnouncementBar";
import { ConversionBanner } from "@/components/landing/ConversionBanner";
import { CustomerProofSection } from "@/components/landing/CustomerProofSection";
import { DemoModalProvider } from "@/components/landing/DemoModalProvider";
import { EnterpriseFooter } from "@/components/landing/EnterpriseFooter";
import { HeroSection } from "@/components/landing/HeroSection";
import { IndustryTabs } from "@/components/landing/IndustryTabs";
import { LogoCloud } from "@/components/landing/LogoCloud";
import { MegaNavbar } from "@/components/landing/MegaNavbar";
import { ProductSuiteGrid } from "@/components/landing/ProductSuiteGrid";
import { getUser } from "@/utils/supabase/server";

export default async function HomePage() {
  const user = await getUser();

  return (
    <DemoModalProvider>
      <div id="top" />
      <AnnouncementBar />
      <MegaNavbar user={user?.email ? { email: user.email } : null} />
      <main>
        <HeroSection signedIn={Boolean(user)} />
        <LogoCloud />
        <ProductSuiteGrid />
        <AlternatingFeatures />
        <IndustryTabs />
        <CustomerProofSection />
        <ConversionBanner />
      </main>
      <EnterpriseFooter />
    </DemoModalProvider>
  );
}
