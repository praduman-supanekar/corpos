// src/components/WhyChoose/WhyChoose.jsx
import React from "react";
import { motion } from "framer-motion";
import { whyChooseData } from "../data/whyChooseData";
import WhyChooseCard from "../ui/WhyChooseCard";
import whyChooseImg from "../assets/whychoose-img.png";
import {
    staggerContainer,
    headingReveal,
    paragraphReveal,
    scaleIn,
    imageZoom,
} from "../animations";

export const WhyChoose = () => {
    const { header, features, socialProofCard } = whyChooseData;

    return (
        <section className="why-choose" aria-labelledby="why-choose-title">
            <div className="why-choose__background-layer" />
            <div
                className="why-choose__decorations-container"
                aria-hidden="true"
            >
                <div className="why-choose__decor-branch-left" />
                <div className="why-choose__decor-sparkle-top" />
            </div>

            <div className="why-choose__container">
                <div className="why-choose__layout-grid">
                    {/* Left Block: Narrative, Core Hero Thali Image Frame and Overlay Social Proof Widget */}
                    <motion.div
                        className="why-choose__narrative-column"
                        initial="hidden"
                        whileInView="visible"
                        viewport={{ once: true, margin: "-100px" }}
                        variants={staggerContainer}
                    >
                        <header className="why-choose__header">
                            <div className="why-choose__tagline-wrapper">
                                <motion.span
                                    className="why-choose__tagline"
                                    variants={paragraphReveal}
                                >
                                    {header.tagline}
                                </motion.span>
                            </div>

                            <h2
                                id="why-choose-title"
                                className="why-choose__heading"
                            >
                                <span className="why-choose__heading-line">
                                    <motion.span
                                        variants={headingReveal}
                                        className="why-choose__heading-reveal"
                                    >
                                        Good food,
                                    </motion.span>
                                </span>
                                <span className="why-choose__heading-line">
                                    <motion.span
                                        variants={headingReveal}
                                        className="why-choose__heading-reveal"
                                    >
                                        made the{" "}
                                        <span className="why-choose__text-accent">
                                            right way.
                                        </span>
                                    </motion.span>
                                </span>
                            </h2>

                            <div className="why-choose__subtitle-wrapper">
                                <motion.p
                                    className="why-choose__subtitle"
                                    variants={paragraphReveal}
                                >
                                    {header.subtitle}
                                </motion.p>
                            </div>
                        </header>

                        <div className="why-choose__visual-composition">
                            <div className="why-choose__main-frame">
                                <motion.img
                                    className="why-choose__thali-img"
                                    src={whyChooseImg}
                                    alt="Freshly curated domestic meal assortment plate setup"
                                    variants={imageZoom}
                                />
                            </div>

                            <motion.div
                                className="why-choose__floating-widget"
                                variants={scaleIn}
                            >
                                <div className="why-choose__widget-header-row">
                                    <div
                                        className="why-choose__widget-icon-box"
                                        aria-hidden="true"
                                    >
                                        🌱
                                    </div>
                                    <p className="why-choose__widget-message">
                                        {socialProofCard.message}
                                    </p>
                                    <div
                                        className="why-choose__widget-heart-icon"
                                        aria-hidden="true"
                                    >
                                        ❤️
                                    </div>
                                </div>

                                <div className="why-choose__widget-meta-row">
                                    <div className="why-choose__widget-avatars">
                                        {socialProofCard.avatars.map(
                                            (url, i) => (
                                                <img
                                                    key={`avatar-${i}`}
                                                    className="why-choose__widget-avatar-img"
                                                    src={url}
                                                    alt="Active verification consumer avatar snapshot"
                                                />
                                            ),
                                        )}
                                        <div className="why-choose__widget-avatar-count">
                                            {socialProofCard.countLabel}
                                        </div>
                                    </div>
                                    <span className="why-choose__widget-label">
                                        {socialProofCard.ratingText}
                                    </span>
                                </div>
                            </motion.div>
                        </div>
                    </motion.div>

                    {/* Right Block: Incremental Vertical Path Stack Architecture */}
                    <div className="why-choose__features-column">
                        <div
                            className="why-choose__timeline-spine"
                            aria-hidden="true"
                        >
                            <svg
                                className="why-choose__spine-svg"
                                viewBox="0 0 100 800"
                                fill="none"
                                preserveAspectRatio="none"
                            >
                                <path
                                    d="M50,0 Q10,150 50,300 T50,600 T50,800"
                                    stroke="currentColor"
                                    strokeWidth="1.5"
                                    strokeDasharray="4 4"
                                />
                            </svg>
                        </div>

                        <motion.div
                            className="why-choose__cards-stack"
                            initial="hidden"
                            whileInView="visible"
                            viewport={{ once: true, margin: "-60px" }}
                            variants={staggerContainer}
                        >
                            {features.map((feature) => (
                                <WhyChooseCard
                                    key={feature.id}
                                    feature={feature}
                                />
                            ))}
                        </motion.div>
                    </div>
                </div>
            </div>
        </section>
    );
};

export default WhyChoose;
