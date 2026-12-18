import React from "react";
import { motion } from "framer-motion";
import { FiArrowRight, FiFileText } from "react-icons/fi";
import { IoStar } from "react-icons/io5";
import heroImg from "../assets/hero-img.png";
import {
    fadeIn,
    fadeUp,
    scaleIn,
    staggerContainer,
    headingReveal,
    paragraphReveal,
    buttonInteraction,
    imageZoom,
} from "../animations";

const Hero = () => {
    return (
        <section className="hero" aria-label="Welcome to Monika's Kitchen">
            {/* Structural Background Infrastructure Layers */}
            <div className="hero__background-layer" />
            <div className="hero__overlay-layer" />

            {/* Decorative Layer for Illustrated Organic Motifs */}
            <div className="hero__decorations-layer" aria-hidden="true">
                <div className="hero__decor-leaf-left" />
                <div className="hero__decor-leaf-top" />
                <div className="hero__decor-sketch-pot" />
            </div>

            {/* Main Structural Layout Container */}
            <motion.div
                className="hero__container"
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true, margin: "-100px" }}
                variants={staggerContainer}
            >
                {/* Left-Aligned Typographic and Social Proof Architecture */}
                <div className="hero__content-wrapper">
                    <motion.div
                        className="hero__badge-wrapper"
                        variants={fadeUp}
                    >
                        <span className="hero__badge">
                            <span
                                className="hero__badge-icon"
                                aria-hidden="true"
                            >
                                🌱
                            </span>
                            <span className="hero__badge-text">
                                100% Vegetarian
                            </span>
                        </span>
                    </motion.div>

                    <h1 className="hero__heading">
                        <span className="hero__heading-row">
                            <motion.span
                                variants={headingReveal}
                                className="hero__heading-reveal"
                            >
                                Fresh Homemade
                            </motion.span>
                        </span>
                        <span className="hero__heading-row">
                            <motion.span
                                variants={headingReveal}
                                className="hero__heading-reveal"
                            >
                                Vegetarian Meals
                            </motion.span>
                        </span>
                        <span className="hero__heading-row hero__heading-row--highlight">
                            <motion.span
                                variants={headingReveal}
                                className="hero__heading-reveal"
                            >
                                Delivered{" "}
                                <span className="hero__text-accent">
                                    Daily.
                                </span>
                            </motion.span>
                        </span>
                    </h1>

                    <div className="hero__paragraph-wrapper">
                        <motion.p
                            className="hero__paragraph"
                            variants={paragraphReveal}
                        >
                            Wholesome, hygienic and delicious meals made with
                            love and delivered to your doorstep across
                            Ghaziabad.
                        </motion.p>
                    </div>

                    <motion.div
                        className="hero__actions-wrapper"
                        variants={fadeUp}
                    >
                        <motion.a
                            href="#menu"
                            className="hero__btn hero__btn--primary"
                            variants={buttonInteraction}
                            initial="initial"
                            whileHover="hover"
                            whileTap="tap"
                        >
                            <span>Explore Meals</span>
                            <FiArrowRight className="hero__btn-icon" />
                        </motion.a>

                        <motion.a
                            href="#meal-plans"
                            className="hero__btn hero__btn--secondary"
                            variants={buttonInteraction}
                            initial="initial"
                            whileHover="hover"
                            whileTap="tap"
                        >
                            <FiFileText className="hero__btn-icon" />
                            <span>View Meal Plans</span>
                        </motion.a>
                    </motion.div>

                    <motion.div
                        className="hero__trust-wrapper"
                        variants={fadeUp}
                    >
                        <div
                            className="hero__avatars-group"
                            aria-label="Happy customer profiles"
                        >
                            <img
                                className="hero__avatar-img"
                                src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=100&h=100&q=80"
                                alt="Customer review profile photo"
                            />
                            <img
                                className="hero__avatar-img"
                                src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=100&h=100&q=80"
                                alt="Customer review profile photo"
                            />
                            <img
                                className="hero__avatar-img"
                                src="https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=100&h=100&q=80"
                                alt="Customer review profile photo"
                            />
                            <img
                                className="hero__avatar-img"
                                src="https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=100&h=100&q=80"
                                alt="Customer review profile photo"
                            />
                            <div
                                className="hero__avatar-count"
                                aria-hidden="true"
                            >
                                500+
                            </div>
                        </div>
                        <div className="hero__rating-meta">
                            <div
                                className="hero__stars-row"
                                aria-label="5 star rating rating"
                            >
                                <IoStar className="hero__star-icon" />
                                <IoStar className="hero__star-icon" />
                                <IoStar className="hero__star-icon" />
                                <IoStar className="hero__star-icon" />
                                <IoStar className="hero__star-icon" />
                            </div>
                            <p className="hero__rating-text">
                                <strong>4.9/5</strong> from 500+ happy customers
                            </p>
                        </div>
                    </motion.div>
                </div>

                {/* Right-Aligned Cinematic Food Platter Visual Ecosystem */}
                <div className="hero__visual-wrapper">
                    {/* Main Organic Composition Background Floating Leaf */}
                    <div
                        className="hero__visual-decor-leaf"
                        aria-hidden="true"
                    />

                    {/* Core Master Platter Image Canvas Frame */}
                    <div className="hero__image-frame">
                        <motion.img
                            className="hero__main-image"
                            src={heroImg}
                            alt="Premium Indian homemade Thali with rice, roti, dal, and curry mixes"
                            variants={imageZoom}
                        />
                    </div>

                    {/* Floating Key Value Pillar Badges Grid Setup */}
                    <div className="hero__floating-cards-grid">
                        <motion.div
                            className="hero__value-card"
                            variants={scaleIn}
                        >
                            <div className="hero__value-card-icon-box hero__value-card-icon-box--green">
                                <svg
                                    viewBox="0 0 24 24"
                                    fill="none"
                                    stroke="currentColor"
                                    strokeWidth="2"
                                    className="hero__value-svg"
                                >
                                    <path
                                        d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5"
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                    />
                                </svg>
                            </div>
                            <div className="hero__value-card-info">
                                <h3 className="hero__value-card-title">
                                    100% Vegetarian
                                </h3>
                            </div>
                        </motion.div>

                        <motion.div
                            className="hero__value-card"
                            variants={scaleIn}
                        >
                            <div className="hero__value-card-icon-box hero__value-card-icon-box--gold">
                                <svg
                                    viewBox="0 0 24 24"
                                    fill="none"
                                    stroke="currentColor"
                                    strokeWidth="2"
                                    className="hero__value-svg"
                                >
                                    <path
                                        d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                    />
                                </svg>
                            </div>
                            <div className="hero__value-card-info">
                                <h3 className="hero__value-card-title">
                                    Hygienic & Safe
                                </h3>
                            </div>
                        </motion.div>

                        <motion.div
                            className="hero__value-card"
                            variants={scaleIn}
                        >
                            <div className="hero__value-card-icon-box hero__value-card-icon-box--orange">
                                <svg
                                    viewBox="0 0 24 24"
                                    fill="none"
                                    stroke="currentColor"
                                    strokeWidth="2"
                                    className="hero__value-svg"
                                >
                                    <circle
                                        cx="12"
                                        cy="12"
                                        r="10"
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                    />
                                    <polyline
                                        points="12 6 12 12 16 14"
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                    />
                                </svg>
                            </div>
                            <div className="hero__value-card-info">
                                <h3 className="hero__value-card-title">
                                    On-time Delivery
                                </h3>
                            </div>
                        </motion.div>
                    </div>
                </div>
            </motion.div>
        </section>
    );
};

export default Hero;
