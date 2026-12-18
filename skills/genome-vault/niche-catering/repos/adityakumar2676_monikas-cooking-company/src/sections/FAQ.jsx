// src/components/FAQ/FAQ.jsx
import React from "react";
import { motion } from "framer-motion";
import { FiShield, FiClock, FiHeart, FiPhoneCall } from "react-icons/fi";
import { IoLeafOutline } from "react-icons/io5";
import { faqsData } from "../data/faqs";
import FAQCard from "../ui/FAQCard";
import faqImg from "../assets/faq-img.png";
import {
    staggerContainer,
    headingReveal,
    paragraphReveal,
    fadeUp,
    fadeIn,
    scaleIn,
} from "../animations";

const stripIconMap = {
    leaf: IoLeafOutline,
    shield: FiShield,
    clock: FiClock,
    heart: FiHeart,
};

export const FAQ = () => {
    const { header, ctaWidget, faqs, footerStrip } = faqsData;

    return (
        <section
            className="faq-section"
            aria-labelledby="faq-section-main-title"
        >
            <div className="faq-section__background-layer" />

            <div className="faq-section__decorations" aria-hidden="true">
                <div className="faq-section__decor-hanger-left" />
                <div className="faq-section__decor-botanical-right" />
                <div className="faq-section__decor-sketch-pots-right" />
            </div>

            <div className="faq-section__container">
                <motion.header
                    className="faq-section__header"
                    initial="hidden"
                    whileInView="visible"
                    viewport={{ once: true, margin: "-120px" }}
                    variants={staggerContainer}
                >
                    <div className="faq-section__eyebrow-wrapper">
                        <motion.span
                            className="faq-section__eyebrow"
                            variants={paragraphReveal}
                        >
                            <span className="faq-section__eyebrow-arrow">
                                ↓
                            </span>{" "}
                            {header.eyebrow}{" "}
                            <span className="faq-section__eyebrow-arrow">
                                ↓
                            </span>
                        </motion.span>
                    </div>

                    <h2
                        id="faq-section-main-title"
                        className="faq-section__heading"
                    >
                        <span className="faq-section__heading-line">
                            <motion.span
                                variants={headingReveal}
                                className="faq-section__heading-reveal"
                            >
                                Frequently Asked
                            </motion.span>
                        </span>
                        <span className="faq-section__heading-line">
                            <motion.span
                                variants={headingReveal}
                                className="faq-section__heading-reveal FAQ-section__heading-reveal--accent"
                            >
                                Questions
                            </motion.span>
                        </span>
                    </h2>

                    <div className="faq-section__divider-wrapper">
                        <motion.div
                            className="faq-section__divider"
                            variants={fadeIn}
                        />
                    </div>

                    <div className="faq-section__subtitle-wrapper">
                        <motion.p
                            className="faq-section__subtitle"
                            variants={paragraphReveal}
                        >
                            {header.subtitle}
                        </motion.p>
                    </div>
                </motion.header>

                <div className="faq-section__composition-layout">
                    <div className="faq-section__narrative-block">
                        <div className="faq-section__sticky-group-wrapper">
                            <div className="faq-section__thali-showcase-frame">
                                <div className="faq-section__thali-image-wrapper">
                                    <img
                                        className="faq-section__thali-img"
                                        src={faqImg}
                                        alt="Authentic multi-tier silver container setup hosting traditional Indian stews and flatbread configurations"
                                    />
                                </div>
                            </div>

                            <motion.div
                                className="faq-section__cta-widget-box"
                                initial="hidden"
                                whileInView="visible"
                                viewport={{ once: true }}
                                variants={scaleIn}
                            >
                                <div className="faq-section__cta-widget-layout">
                                    <div className="faq-section__cta-icon-outer-wrapper">
                                        <div className="faq-section__cta-icon-inner-wrapper">
                                            <FiPhoneCall aria-hidden="true" />
                                        </div>
                                    </div>
                                    <div className="faq-section__cta-text-content">
                                        <h3 className="faq-section__cta-widget-title">
                                            {ctaWidget.title}
                                        </h3>
                                        <p className="faq-section__cta-widget-desc">
                                            {ctaWidget.description}
                                        </p>
                                        <a
                                            href={`tel:${ctaWidget.phone.replace(/\s+/g, "")}`}
                                            className="faq-section__cta-phone-link"
                                        >
                                            {ctaWidget.phone}
                                        </a>
                                    </div>
                                </div>
                            </motion.div>
                        </div>
                    </div>

                    <div className="faq-section__accordion-block">
                        <motion.div
                            className="faq-section__accordion-list"
                            initial="hidden"
                            whileInView="visible"
                            viewport={{ once: true, margin: "-60px" }}
                            variants={staggerContainer}
                        >
                            {faqs.map((faq) => (
                                <FAQCard key={faq.id} faq={faq} />
                            ))}
                        </motion.div>
                    </div>
                </div>

                <motion.div
                    className="faq-section__bottom-highlights-strip"
                    initial="hidden"
                    whileInView="visible"
                    viewport={{ once: true }}
                    variants={fadeUp}
                >
                    <div className="faq-section__strip-grid-layout">
                        {footerStrip.map((item) => {
                            const IconComponent =
                                stripIconMap[item.iconType] || FiHeart;
                            return (
                                <div
                                    key={item.id}
                                    className="faq-section__strip-item-wrapper"
                                >
                                    <div className="faq-section__strip-item-icon-box">
                                        <IconComponent aria-hidden="true" />
                                    </div>
                                    <div className="faq-section__strip-item-text-group">
                                        <span className="faq-section__strip-item-title">
                                            {item.title}
                                        </span>
                                        <span className="faq-section__strip-item-subtitle">
                                            {item.subtitle}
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

export default FAQ;
