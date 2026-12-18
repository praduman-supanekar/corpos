// src/components/Testimonials/Testimonials.jsx
import React, { useState, useEffect, useRef } from "react";
import { motion } from "framer-motion";
import { FiChevronLeft, FiChevronRight, FiStar } from "react-icons/fi";
import { testimonialsData } from "../data/testimonialsData";
import TestimonialCard from "../ui/TestimonialCard";
import testimonialImg from "../assets/testimonial-img.png";
import {
    staggerContainer,
    headingReveal,
    paragraphReveal,
    fadeUp,
    fadeIn,
    buttonInteraction,
    scaleIn,
} from "../animations";

export const Testimonials = () => {
    const { header, meta, leftBlock, testimonials } = testimonialsData;
    const [currentIndex, setCurrentIndex] = useState(0);
    const [visibleCards, setVisibleCards] = useState(1);
    const touchStartX = useRef(0);
    const touchEndX = useRef(0);

    const totalItems = testimonials.length;
    const extendedTestimonials = [
        ...testimonials,
        ...testimonials,
        ...testimonials,
    ];
    const baseOffsetIndex = currentIndex + totalItems;

    useEffect(() => {
        const handleResize = () => {
            if (!window) return;
            if (window.innerWidth < 768) {
                setVisibleCards(1);
            } else if (window.innerWidth < 1200) {
                setVisibleCards(2);
            } else {
                setVisibleCards(1);
            }
        };

        handleResize();
        window.addEventListener("resize", handleResize);
        return () => window.removeEventListener("resize", handleResize);
    }, []);

    const handlePrev = () => {
        setCurrentIndex((prev) => (prev - 1 + totalItems) % totalItems);
    };

    const handleNext = () => {
        setCurrentIndex((prev) => (prev + 1) % totalItems);
    };

    const handleDotClick = (index) => {
        setCurrentIndex(index);
    };

    const handleTouchStart = (e) => {
        touchStartX.current = e.targetTouches[0].clientX;
    };

    const handleTouchMove = (e) => {
        touchEndX.current = e.targetTouches[0].clientX;
    };

    const handleTouchEnd = () => {
        if (touchStartX.current - touchEndX.current > 50) {
            handleNext();
        }
        if (touchStartX.current - touchEndX.current < -50) {
            handlePrev();
        }
    };

    const handleKeyDown = (e) => {
        if (e.key === "ArrowLeft") handlePrev();
        if (e.key === "ArrowRight") handleNext();
    };

    return (
        <section
            className="testimonials"
            aria-labelledby="testimonials-main-title"
            onKeyDown={handleKeyDown}
        >
            <div className="testimonials__background-layer" />

            <div className="testimonials__decorations" aria-hidden="true">
                <div className="testimonials__decor-foliage-right" />
                <div className="testimonials__decor-lineart-bottom" />
            </div>

            <div className="testimonials__container">
                <motion.header
                    className="testimonials__header"
                    initial="hidden"
                    whileInView="visible"
                    viewport={{ once: true, margin: "-120px" }}
                    variants={staggerContainer}
                >
                    <div className="testimonials__eyebrow-wrapper">
                        <motion.span
                            className="testimonials__eyebrow"
                            variants={paragraphReveal}
                        >
                            <span className="testimonials__eyebrow-icon">
                                ✨
                            </span>{" "}
                            {header.eyebrow}{" "}
                            <span className="testimonials__eyebrow-icon">
                                ✨
                            </span>
                        </motion.span>
                    </div>

                    <h2
                        id="testimonials-main-title"
                        className="testimonials__heading"
                    >
                        <span className="testimonials__heading-line">
                            <motion.span
                                variants={headingReveal}
                                className="testimonials__heading-reveal"
                            >
                                {header.title}
                            </motion.span>
                        </span>
                    </h2>

                    <div className="testimonials__divider-wrapper">
                        <motion.div
                            className="testimonials__divider"
                            variants={fadeIn}
                        />
                    </div>

                    <div className="testimonials__subtitle-wrapper">
                        <motion.p
                            className="testimonials__subtitle"
                            variants={paragraphReveal}
                        >
                            {header.subtitle}
                        </motion.p>
                    </div>
                </motion.header>

                <div className="testimonials__composition-grid">
                    <motion.div
                        className="testimonials__left-narrative-block"
                        initial="hidden"
                        whileInView="visible"
                        viewport={{ once: true }}
                        variants={staggerContainer}
                    >
                        <div className="testimonials__trust-badge-row">
                            <div
                                className="testimonials__trust-icon-box"
                                aria-hidden="true"
                            >
                                <FiStar />
                            </div>
                            <div className="testimonials__trust-text-group">
                                <span className="testimonials__trust-label">
                                    {meta.trustedLabel}
                                </span>
                                <span className="testimonials__trust-count">
                                    {meta.trustedCount}
                                </span>
                            </div>
                        </div>

                        <h3 className="testimonials__narrative-heading">
                            <span className="testimonials__narrative-line">
                                {leftBlock.headingLine1}
                            </span>
                            <span className="testimonials__narrative-line">
                                {leftBlock.headingLine2}
                            </span>
                            <span className="testimonials__narrative-line testimonials__narrative-line--accent">
                                {leftBlock.headingLine3}
                            </span>
                        </h3>

                        <p className="testimonials__narrative-description">
                            {leftBlock.description}
                        </p>

                        <div className="testimonials__visual-stack-frame">
                            <div className="testimonials__thali-image-crop-box">
                                <img
                                    className="testimonials__thali-embedded-img"
                                    src={testimonialImg}
                                    alt="Signature organic meal plate arrangement decoration framing"
                                />
                            </div>

                            <motion.div
                                className="testimonials__rating-score-widget"
                                variants={scaleIn}
                            >
                                <span className="testimonials__widget-score-num">
                                    {meta.averageRating}
                                </span>
                                <div
                                    className="testimonials__widget-stars-row"
                                    aria-hidden="true"
                                >
                                    {[...Array(5)].map((_, i) => (
                                        <FiStar
                                            key={i}
                                            className="testimonials__widget-star-icon"
                                        />
                                    ))}
                                </div>
                                <span className="testimonials__widget-label">
                                    {meta.totalReviewsLabel}
                                </span>
                            </motion.div>
                        </div>
                    </motion.div>

                    <div className="testimonials__right-carousel-block">
                        <div
                            className="testimonials__carousel"
                            onTouchStart={handleTouchStart}
                            onTouchMove={handleTouchMove}
                            onTouchEnd={handleTouchEnd}
                        >
                            <div className="testimonials__viewport">
                                <motion.div
                                    className="testimonials__track"
                                    animate={{
                                        x: `-${baseOffsetIndex * (100 / visibleCards)}%`,
                                    }}
                                    transition={{
                                        type: "tween",
                                        ease: [0.25, 1, 0.5, 1],
                                        duration: 0.8,
                                    }}
                                >
                                    {extendedTestimonials.map(
                                        (testimonial, index) => {
                                            const relativeIndex =
                                                index % totalItems;
                                            const isActive =
                                                relativeIndex === currentIndex;

                                            return (
                                                <div
                                                    className="testimonials__card-slide"
                                                    key={`${testimonial.id}-${index}`}
                                                    style={{
                                                        width: `${100 / visibleCards}%`,
                                                    }}
                                                >
                                                    <TestimonialCard
                                                        testimonial={
                                                            testimonial
                                                        }
                                                        isActive={isActive}
                                                    />
                                                </div>
                                            );
                                        },
                                    )}
                                </motion.div>
                            </div>

                            <div className="testimonials__controls-row">
                                <div className="testimonials__navigation">
                                    <motion.button
                                        type="button"
                                        className="testimonials__nav-btn testimonials__nav-btn--prev"
                                        onClick={handlePrev}
                                        aria-label="See previous testimonial profile"
                                        variants={buttonInteraction}
                                        initial="initial"
                                        whileHover="hover"
                                        whileTap="tap"
                                    >
                                        <FiChevronLeft />
                                    </motion.button>

                                    <motion.button
                                        type="button"
                                        className="testimonials__nav-btn testimonials__nav-btn--next"
                                        onClick={handleNext}
                                        aria-label="See next testimonial profile"
                                        variants={buttonInteraction}
                                        initial="initial"
                                        whileHover="hover"
                                        whileTap="tap"
                                    >
                                        <FiChevronRight />
                                    </motion.button>
                                </div>

                                <div className="testimonials__pagination-wrapper">
                                    <div
                                        className="testimonials__pagination"
                                        role="tablist"
                                        aria-label="Customer testimonial item keys"
                                    >
                                        {testimonials.map((_, index) => (
                                            <button
                                                key={`dot-${index}`}
                                                type="button"
                                                role="tab"
                                                className={`testimonials__pagination-dot ${currentIndex === index ? "testimonials__pagination-dot--active" : ""}`}
                                                onClick={() =>
                                                    handleDotClick(index)
                                                }
                                                aria-selected={
                                                    currentIndex === index
                                                }
                                                aria-label={`Show user profile index ${index + 1}`}
                                            />
                                        ))}
                                    </div>
                                </div>

                                <div
                                    className="testimonials__progress-bar-track"
                                    aria-hidden="true"
                                >
                                    <motion.div
                                        className="testimonials__progress-bar-fill"
                                        animate={{
                                            width: `${((currentIndex + 1) / totalItems) * 100}%`,
                                        }}
                                        transition={{
                                            type: "tween",
                                            ease: "easeOut",
                                            duration: 0.4,
                                        }}
                                    />
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
};

export default Testimonials;
