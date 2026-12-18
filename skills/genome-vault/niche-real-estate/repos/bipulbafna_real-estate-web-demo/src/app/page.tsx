import Navigation from "@/components/Navigation";
import Hero from "@/components/Hero";
import FeaturedProperties from "@/components/FeaturedProperties";
import Neighborhoods from "@/components/Neighborhoods";
import Advisory from "@/components/Advisory";
import Contact from "@/components/Contact";
import Footer from "@/components/Footer";

export default function Home() {
  return (
    <div className="min-h-screen bg-transparent text-slate-900">
      <Navigation />
      <Hero />
      <FeaturedProperties />
      <Neighborhoods />
      <Advisory />
      <Contact />
      <Footer />
    </div>
  );
}
