// src/components/Plans/Plans.jsx
import React from "react";
import { motion } from "framer-motion";
import { FiHeart, FiClock, FiShield } from "react-icons/fi";
import { IoLeafOutline } from "react-icons/io5";
import { plansData } from "../data/plans";
import PlanCard from "../ui/PlanCard";
import {
    staggerContainer,
    headingReveal,
    paragraphReveal,
    fadeUp,
    fadeIn,
} from "../animations";

const footerIconMap = {
    leaf: IoLeafOutline,
    shield: FiShield,
    clock: FiClock,
    heart: FiHeart,
};

export const Plans = () => {
    const { header, plans, footerHighlights } = plansData;

    return (
        <section
            className="plans"
            id="meal-plans"
            aria-labelledby="plans-title"
        >
            <div className="plans__background-layer" />

            <div className="plans__decorations" aria-hidden="true">
                <div className="plans__decor-leaf-left" />
                <div className="plans__decor-thali-right" />
                <div className="plans__decor-widget-left" />
            </div>

            <div className="plans__container">
                <motion.header
                    className="plans__header"
                    initial="hidden"
                    whileInView="visible"
                    viewport={{ once: true, margin: "-120px" }}
                    variants={staggerContainer}
                >
                    <div className="plans__tagline-wrapper">
                        <motion.span
                            className="plans__tagline"
                            variants={paragraphReveal}
                        >
                            {header.tagline}
                        </motion.span>
                    </div>

                    <h2 id="plans-title" className="plans__heading">
                        <span className="plans__heading-line">
                            <motion.span
                                variants={headingReveal}
                                className="plans__heading-reveal"
                            >
                                {header.title}
                            </motion.span>
                        </span>
                    </h2>

                    <div className="plans__divider-wrapper">
                        <motion.div
                            className="plans__divider"
                            variants={fadeIn}
                        />
                    </div>

                    <div className="plans__subtitle-wrapper">
                        <motion.p
                            className="plans__subtitle"
                            variants={paragraphReveal}
                        >
                            {header.subtitle}
                        </motion.p>
                    </div>
                </motion.header>

                <motion.div
                    className="plans__grid"
                    initial="hidden"
                    whileInView="visible"
                    viewport={{ once: true, margin: "-80px" }}
                    variants={staggerContainer}
                >
                    {plans.map((plan) => (
                        <PlanCard key={plan.id} plan={plan} />
                    ))}
                </motion.div>

                <motion.div
                    className="plans__footer-bar"
                    initial="hidden"
                    whileInView="visible"
                    viewport={{ once: true }}
                    variants={fadeUp}
                >
                    <div className="plans__footer-highlights-grid">
                        {footerHighlights.map((highlight) => {
                            const IconComponent =
                                footerIconMap[highlight.iconType] || FiHeart;
                            return (
                                <div
                                    key={highlight.id}
                                    className="plans__footer-highlight-item"
                                >
                                    <div className="plans__footer-highlight-icon-wrapper">
                                        <IconComponent aria-hidden="true" />
                                    </div>
                                    <div className="plans__footer-highlight-text-group">
                                        <span className="plans__footer-highlight-title">
                                            {highlight.text}
                                        </span>
                                        <span className="plans__footer-highlight-subtitle">
                                            {highlight.subtext}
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

export default Plans;
