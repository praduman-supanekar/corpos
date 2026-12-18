// src/components/CTA/CTA.jsx
import React from "react";
import { motion } from "framer-motion";
import { FaWhatsapp, FaPhoneAlt, FaStar } from "react-icons/fa";
import { FiArrowRight, FiShield, FiHeart } from "react-icons/fi";
import { IoLeafOutline, IoRestaurantOutline } from "react-icons/io5";
import { PiCookingPot } from "react-icons/pi";
import ctaImg from "../assets/cta-img.png";
import {
    staggerContainer,
    headingReveal,
    paragraphReveal,
    fadeUp,
    fadeIn,
    scaleIn,
    buttonInteraction,
} from "../animations";

export const CTA = () => {
    return (
        <section
            className="cta-section"
            id="about-us"
            aria-labelledby="cta-heading"
        >
            <div className="cta-section__background-layer" />
            <div className="cta-section__background-texture-layer" />
            <div className="cta-section__gradient-overlay" />

            <div className="cta-section__decorations-layer" aria-hidden="true">
                <div className="cta-section__bg-illustration" />
                <div className="cta-section__bottom-wave-shape" />
                <div className="cta-section__leaf-decorations" />
                <div className="cta-section__kitchen-illustrations" />
                <div className="cta-section__corner-decorations" />
            </div>

            <div className="cta-section__container">
                <motion.div
                    className="cta-section__content-wrapper"
                    initial="hidden"
                    whileInView="visible"
                    viewport={{ once: true, margin: "-100px" }}
                    variants={staggerContainer}
                >
                    <div className="cta-section__left-content">
                        <div className="cta-section__eyebrow-wrapper">
                            <motion.span
                                className="cta-section__eyebrow"
                                variants={paragraphReveal}
                            >
                                <span className="cta-section__eyebrow-leaf">
                                    🍃
                                </span>{" "}
                                Made with love, delivered with care{" "}
                                <span className="cta-section__eyebrow-leaf">
                                    🍃
                                </span>
                            </motion.span>
                        </div>

                        <h2
                            id="cta-heading"
                            className="cta-section__main-heading"
                        >
                            <span className="cta-section__heading-line">
                                <motion.span variants={headingReveal}>
                                    Your Next Homemade
                                </motion.span>
                            </span>
                            <span className="cta-section__heading-line">
                                <motion.span variants={headingReveal}>
                                    Meal is{" "}
                                    <span className="cta-section__highlighted-text-wrapper">
                                        Just a Click Away
                                    </span>
                                </motion.span>
                            </span>
                            <div className="cta-section__accent-underline-wrapper">
                                <motion.div
                                    className="cta-section__accent-underline"
                                    variants={fadeIn}
                                />
                            </div>
                        </h2>

                        <div className="cta-section__description-wrapper">
                            <motion.p
                                className="cta-section__description"
                                variants={paragraphReveal}
                            >
                                Tasty, healthy and made just like home.
                                <br />
                                Order your first tiffin today and feel the
                                difference.
                            </motion.p>
                        </div>

                        <motion.div
                            className="cta-section__feature-list"
                            variants={fadeUp}
                        >
                            <div className="cta-section__feature-item">
                                <div className="cta-section__feature-icon-wrapper cta-section__feature-icon-wrapper--leaf">
                                    <IoLeafOutline />
                                </div>
                                <div className="cta-section__feature-text-group">
                                    <span className="cta-section__feature-title">
                                        100%
                                    </span>
                                    <span className="cta-section__feature-sub">
                                        Vegetarian
                                    </span>
                                </div>
                            </div>

                            <div className="cta-section__feature-item">
                                <div className="cta-section__feature-icon-wrapper cta-section__feature-icon-wrapper--shield">
                                    <FiShield />
                                </div>
                                <div className="cta-section__feature-text-group">
                                    <span className="cta-section__feature-title">
                                        Hygienic
                                    </span>
                                    <span className="cta-section__feature-sub">
                                        & Safe
                                    </span>
                                </div>
                            </div>

                            <div className="cta-section__feature-item">
                                <div className="cta-section__feature-icon-wrapper cta-section__feature-icon-wrapper--pot">
                                    <PiCookingPot />
                                </div>
                                <div className="cta-section__feature-text-group">
                                    <span className="cta-section__feature-title">
                                        Cooked Fresh
                                    </span>
                                    <span className="cta-section__feature-sub">
                                        Daily
                                    </span>
                                </div>
                            </div>

                            <div className="cta-section__feature-item">
                                <div className="cta-section__feature-icon-wrapper cta-section__feature-icon-wrapper--heart">
                                    <FiHeart />
                                </div>
                                <div className="cta-section__feature-text-group">
                                    <span className="cta-section__feature-title">
                                        Made with
                                    </span>
                                    <span className="cta-section__feature-sub">
                                        Love
                                    </span>
                                </div>
                            </div>
                        </motion.div>

                        <motion.div
                            className="cta-section__buttons-wrapper"
                            variants={fadeUp}
                        >
                            <motion.a
                                href="https://wa.me/918700055807"
                                target="_blank"
                                rel="noopener noreferrer"
                                className="cta-section__whatsapp-button"
                                variants={buttonInteraction}
                                initial="initial"
                                whileHover="hover"
                                whileTap="tap"
                            >
                                <div className="cta-section__btn-icon-left">
                                    <FaWhatsapp />
                                </div>
                                <div className="cta-section__btn-text-block">
                                    <span className="cta-section__btn-label-main">
                                        Order on WhatsApp
                                    </span>
                                    <span className="cta-section__btn-label-sub">
                                        Quick & Easy
                                    </span>
                                </div>
                                <div className="cta-section__btn-icon-right">
                                    <FiArrowRight />
                                </div>
                            </motion.a>

                            <motion.a
                                href="tel:+918700055807"
                                className="cta-section__call-button"
                                variants={buttonInteraction}
                                initial="initial"
                                whileHover="hover"
                                whileTap="tap"
                            >
                                <div className="cta-section__btn-icon-left cta-section__btn-icon-left--call">
                                    <FaPhoneAlt />
                                </div>
                                <div className="cta-section__btn-text-block">
                                    <span className="cta-section__btn-label-main">
                                        Call to Order
                                    </span>
                                    <span className="cta-section__btn-label-sub">
                                        +91 87000 55807
                                    </span>
                                </div>
                            </motion.a>
                        </motion.div>

                        <motion.div
                            className="cta-section__social-proof-wrapper"
                            variants={fadeIn}
                        >
                            <div className="cta-section__avatar-group">
                                <div className="cta-section__avatar-item">
                                    <img
                                        src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=100&h=100&q=80"
                                        alt="Customer avatar visual component"
                                    />
                                </div>
                                <div className="cta-section__avatar-item">
                                    <img
                                        src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=100&h=100&q=80"
                                        alt="Customer avatar visual component"
                                    />
                                </div>
                                <div className="cta-section__avatar-item">
                                    <img
                                        src="https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=100&h=100&q=80"
                                        alt="Customer avatar visual component"
                                    />
                                </div>
                                <div className="cta-section__avatar-item">
                                    <img
                                        src="https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=100&h=100&q=80"
                                        alt="Customer avatar visual component"
                                    />
                                </div>
                            </div>
                            <div className="cta-section__social-meta-group">
                                <div
                                    className="cta-section__rating-stars"
                                    aria-label="5 star verification status score"
                                >
                                    <FaStar />
                                    <FaStar />
                                    <FaStar />
                                    <FaStar />
                                    <FaStar />
                                </div>
                                <p className="cta-section__supporting-text">
                                    Loved by{" "}
                                    <span className="cta-section__customer-count">
                                        500+ happy customers
                                    </span>{" "}
                                    across Ghaziabad
                                </p>
                            </div>
                        </motion.div>
                    </div>

                    <div className="cta-section__right-visual">
                        <div
                            className="cta-section__right-decorations"
                            aria-hidden="true"
                        >
                            <div className="cta-section__decorative-leaves" />
                            <div className="cta-section__corner-decorations-right" />
                            <div className="cta-section__floating-decorative-icons" />
                        </div>

                        <motion.div
                            className="cta-section__main-food-image-wrapper"
                            variants={scaleIn}
                        >
                            <div className="cta-section__food-plate-wrapper">
                                <div className="cta-section__image-frame">
                                    <img
                                        className="cta-section__img"
                                        src={ctaImg}
                                        alt="Premium North Indian vegetarian meal assortment arranged in deep silver compartmentalized container sets"
                                    />
                                    <div className="cta-section__image-overlay" />
                                    <div className="cta-section__image-accent" />
                                </div>
                            </div>
                        </motion.div>

                        <motion.div
                            className="cta-section__floating-circular-badge-wrapper"
                            variants={fadeUp}
                        >
                            <div className="cta-section__floating-circular-badge">
                                <div className="cta-section__badge-deco-top">
                                    ✨
                                </div>
                                <span className="cta-section__badge-text-line">
                                    Fresh Meals
                                </span>
                                <span className="cta-section__badge-text-line cta-section__badge-text-line--accent">
                                    Happy You
                                </span>
                                <div className="cta-section__badge-deco-bottom">
                                    ✨
                                </div>
                            </div>
                        </motion.div>

                        <motion.div
                            className="cta-section__floating-bottom-card-wrapper"
                            variants={fadeUp}
                        >
                            <div className="cta-section__floating-bottom-card">
                                <div className="cta-section__floating-card-icon-box">
                                    <IoRestaurantOutline aria-hidden="true" />
                                </div>
                                <div className="cta-section__floating-card-text-group">
                                    <span className="cta-section__floating-card-line">
                                        Real food.
                                    </span>
                                    <span className="cta-section__floating-card-line">
                                        Real ingredients.
                                    </span>
                                    <span className="cta-section__floating-card-line">
                                        Real happiness.
                                    </span>
                                </div>
                                <div
                                    className="cta-section__floating-card-heart-marker"
                                    aria-hidden="true"
                                >
                                    ❤️
                                </div>
                            </div>
                        </motion.div>
                    </div>
                </motion.div>
            </div>
        </section>
    );
};

export default CTA;
