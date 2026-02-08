import Navbar from '@/components/landing/Navbar';
import HeroSection from '@/components/landing/HeroSection';
import FeaturesSection from '@/components/landing/FeaturesSection';
import HowItWorksSection from '@/components/landing/HowItWorksSection';
import FAQSection from '@/components/landing/FAQSection';
import DocumentTypesSection from '@/components/landing/DocumentTypesSection';
import DisclaimerSection from '@/components/landing/DisclaimerSection';
import CTASection from '@/components/landing/CTASection';
import Footer from '@/components/landing/Footer';
import { LegalDisclaimer } from '@/components/document/LegalDisclaimer';

const Index = () => {
  return (
    <div className="min-h-screen gradient-bg-hero overflow-x-hidden pb-16 sm:pb-20">
      <Navbar />
      <HeroSection />
      <div id="features">
        <FeaturesSection />
      </div>
      <div id="how-it-works">
        <HowItWorksSection />
      </div>
      <DocumentTypesSection />
      <div id="faq">
        <FAQSection />
      </div>
      <DisclaimerSection />
      <CTASection />
      <Footer />
      <LegalDisclaimer variant="banner" />
    </div>
  );
};

export default Index;
