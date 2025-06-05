import HeroSection from '@/components/HeroSection';
import TrustIndicators from '@/components/TrustIndicators';
import Features from '@/components/Features';
import HowItWorks from '@/components/HowItWorks';
import Pricing from '@/components/Pricing';
import ComparisonChart from '@/components/ComparisonChart';
import Testimonials from '@/components/Testimonials';
import CallToAction from '@/components/CallToAction';
import Disclaimer from '@/components/Disclaimer';

export default function Home() {
  return (
    <main>
      <HeroSection />
      <TrustIndicators />
      <Features />
      <HowItWorks />
      <Pricing />
      <ComparisonChart />
      <Testimonials />
      <CallToAction />
      <Disclaimer />
    </main>
  );
}
