import Nav from '@/components/sections/Nav';
import Opening from '@/components/sections/Opening';
import Shades from '@/components/sections/Shades';
import Cut from '@/components/sections/Cut';
import Consult from '@/components/sections/Consult';
import Late from '@/components/sections/Late';
import Chairs from '@/components/sections/Chairs';
import Transform from '@/components/sections/Transform';
import Prices from '@/components/sections/Prices';
import Care from '@/components/sections/Care';
import Contact from '@/components/sections/Contact';
import Footer from '@/components/sections/Footer';
import Motion from '@/components/Motion';

export default function Page() {
  return (
    <>
      <Nav />
      <main id="main">
        <Opening />
        <Shades />
        <Cut />
        <Consult />
        <Late />
        <Chairs />
        <Transform />
        <Prices />
        <Care />
        <Contact />
      </main>
      <Footer />
      <Motion />
    </>
  );
}
