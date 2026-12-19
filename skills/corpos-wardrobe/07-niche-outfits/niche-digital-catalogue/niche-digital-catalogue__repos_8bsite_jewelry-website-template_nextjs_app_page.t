/* SOURCE: genome-vault/niche-digital-catalogue/repos/8bsite_jewelry-website-template/nextjs/app/page.tsx */
import Nav from '@/components/sections/Nav';
import Opening from '@/components/sections/Opening';
import Pieces from '@/components/sections/Pieces';
import Gold from '@/components/sections/Gold';
import Bench from '@/components/sections/Bench';
import Standin from '@/components/sections/Standin';
import Stories from '@/components/sections/Stories';
import Studio from '@/components/sections/Studio';
import Faq from '@/components/sections/Faq';
import Care from '@/components/sections/Care';
import Contact from '@/components/sections/Contact';
import Footer from '@/components/sections/Footer';
import Motion from '@/components/Motion';

export default function Page() {
  return (
    <>
      <Nav />
      <main>
        <Opening />
        <Pieces />
        <Gold />
        <Bench />
        <Standin />
        <Stories />
        <Studio />
        <Faq />
        <Care />
        <Contact />
      </main>
      <Footer />
      <Motion />
    </>
  );
}