import React from "react";
import Navbar from "./layout/Navbar";
import Hero from "./sections/Hero";
import FeaturedMeals from "./sections/FeaturedMeals";
import WhyChoose from "./sections/WhyChoose";
import Plans from "./sections/Plans";
import HowItWorks from "./sections/HowItWorks";
import Testimonials from "./sections/Testimonials";
import FAQ from "./sections/FAQ";
import CTA from "./sections/CTA";
import Footer from "./layout/Footer";

const App = () => {
    return (
        <div className="app-container">
            <Navbar />
            <main>
                <Hero />
                <FeaturedMeals />
                <WhyChoose />
                <Plans />
                <HowItWorks />
                <Testimonials />
                <FAQ />
                <CTA />
            </main>
            <Footer />
        </div>
    );
};

export default App;
