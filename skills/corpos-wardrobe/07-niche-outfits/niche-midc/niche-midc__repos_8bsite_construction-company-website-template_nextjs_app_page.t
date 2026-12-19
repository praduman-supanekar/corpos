/* SOURCE: genome-vault/niche-midc/repos/8bsite_construction-company-website-template/nextjs/app/page.tsx */
import Nav from '@/components/sections/Nav';
import Opening from '@/components/sections/Opening';
import Services from '@/components/sections/Services';
import Survey from '@/components/sections/Survey';
import Work from '@/components/sections/Work';
import Materials from '@/components/sections/Materials';
import Process from '@/components/sections/Process';
import Promise from '@/components/sections/Promise';
import Crew from '@/components/sections/Crew';
import Reviews from '@/components/sections/Reviews';
import Faq from '@/components/sections/Faq';
import Contact from '@/components/sections/Contact';
import Footer from '@/components/sections/Footer';
import Motion from '@/components/Motion';

export default function Page() {
  return (
    <>
      <Nav />
      <main id="main">
        <Opening />
        <Services />
        <Survey />
        <Work />
        <Materials />
        <Process />
        <Promise />
        <Crew />
        <Reviews />
        <Faq />
        <Contact />
      </main>
      <Footer />
      <Motion />
    </>
  );
}