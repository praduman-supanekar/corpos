// src/components/HowItWorks/HowItWorks.jsx
import React from "react";
import { motion } from "framer-motion";
import { FiShield, FiClock, FiHeart } from "react-icons/fi";
import { IoLeafOutline } from "react-icons/io5";
import { howItWorksData } from "../data/howItWorks";
import StepCard from "../ui/StepCard";
import howItWorks1 from "../assets/howitworks1.png";
import {
    staggerContainer,
    headingReveal,
    paragraphReveal,
    fadeUp,
    fadeIn,
} from "../animations";

const stripIconMap = {
    leaf: IoLeafOutline,
    shield: FiShield,
    clock: FiClock,
    heart: FiHeart,
};

export const HowItWorks = () => {
    const { header, steps, featuresStrip } = howItWorksData;

    return (
        <section
            className="how-it-works"
            id="how-it-works"
            aria-labelledby="how-it-works-title"
        >
            <div className="how-it-works__background-layer" />

            <div className="how-it-works__decorations" aria-hidden="true">
                <div className="how-it-works__decor-shelf-left" />
                <div className="how-it-works__decor-foliage-right" />
                <div className="how-it-works__decor-cucumber-bottom" />
            </div>

            <div className="how-it-works__container">
                <motion.header
                    className="how-it-works__header"
                    initial="hidden"
                    whileInView="visible"
                    viewport={{ once: true, margin: "-120px" }}
                    variants={staggerContainer}
                >
                    <div className="how-it-works__eyebrow-wrapper">
                        <motion.span
                            className="how-it-works__eyebrow"
                            variants={paragraphReveal}
                        >
                            <span className="how-it-works__eyebrow-deco">
                                🍃
                            </span>{" "}
                            {header.eyebrow}{" "}
                            <span className="how-it-works__eyebrow-deco">
                                🍃
                            </span>
                        </motion.span>
                    </div>

                    <h2
                        id="how-it-works-title"
                        className="how-it-works__heading"
                    >
                        <span className="how-it-works__heading-line">
                            <motion.span
                                variants={headingReveal}
                                className="how-it-works__heading-reveal"
                            >
                                {header.title}
                            </motion.span>
                        </span>
                    </h2>

                    <div className="how-it-works__divider-wrapper">
                        <motion.div
                            className="how-it-works__divider"
                            variants={fadeIn}
                        />
                    </div>

                    <div className="how-it-works__subtitle-wrapper">
                        <motion.p
                            className="how-it-works__subtitle"
                            variants={paragraphReveal}
                        >
                            {header.subtitle}
                        </motion.p>
                    </div>
                </motion.header>

                <motion.div
                    className="how-it-works__steps-wrapper"
                    initial="hidden"
                    whileInView="visible"
                    viewport={{ once: true, margin: "-80px" }}
                    variants={staggerContainer}
                >
                    {steps.map((step, index) => (
                        <StepCard
                            key={step.id}
                            step={step}
                            isLast={index === steps.length - 1}
                        />
                    ))}
                </motion.div>

                <motion.div
                    className="how-it-works__strip-wrapper"
                    initial="hidden"
                    whileInView="visible"
                    viewport={{ once: true }}
                    variants={fadeUp}
                >
                    <div className="how-it-works__strip-grid">
                        {featuresStrip.map((feature) => {
                            const IconComponent =
                                stripIconMap[feature.iconType] || FiHeart;
                            return (
                                <div
                                    key={feature.id}
                                    className="how-it-works__strip-item"
                                >
                                    <div className="how-it-works__strip-icon-wrapper">
                                        <IconComponent aria-hidden="true" />
                                    </div>
                                    <div className="how-it-works__strip-text-group">
                                        <span className="how-it-works__strip-title">
                                            {feature.title}
                                        </span>
                                        <span className="how-it-works__strip-subtitle">
                                            {feature.subtitle}
                                        </span>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </motion.div>
            </div>
        </section>
    );
};

export default HowItWorks;
