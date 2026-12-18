// src/components/FeaturedMeals/FeaturedMeals.jsx
import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { FiArrowRight, FiChevronLeft, FiChevronRight } from "react-icons/fi";
import { IoRestaurantOutline } from "react-icons/io5";
import { featuredMeals, categories } from "../data/featuredMeals";
import FeaturedMealCard from "../ui/FeaturedMealCard";
import {
    fadeIn,
    fadeUp,
    staggerContainer,
    headingReveal,
    paragraphReveal,
    buttonInteraction,
} from "../animations";

export const FeaturedMeals = () => {
    const [activeCategory, setActiveCategory] = useState("all");
    const [currentIndex, setCurrentIndex] = useState(0);
    const [visibleCards, setVisibleCards] = useState(3);
    const containerRef = useRef(null);

    const touchStartX = useRef(0);
    const touchEndX = useRef(0);

    const filteredMeals = featuredMeals.filter(
        (meal) => activeCategory === "all" || meal.category === activeCategory,
    );

    const extendedMeals = [
        ...filteredMeals,
        ...filteredMeals,
        ...filteredMeals,
    ];
    const totalItems = filteredMeals.length;
    const baseOffsetIndex = currentIndex + totalItems;

    useEffect(() => {
        const handleResize = () => {
            if (!window) return;
            if (window.innerWidth < 640) {
                setVisibleCards(1);
            } else if (window.innerWidth < 1024) {
                setVisibleCards(2);
            } else {
                setVisibleCards(3);
            }
        };

        handleResize();
        window.addEventListener("resize", handleResize);
        return () => window.removeEventListener("resize", handleResize);
    }, []);

    useEffect(() => {
        setCurrentIndex(0);
    }, [activeCategory]);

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
        touchStartX.current = e.touches[0].clientX;
    };

    const handleTouchMove = (e) => {
        touchEndX.current = e.touches[0].clientX;
    };

    const handleTouchEnd = () => {
        const swipeDistance = touchStartX.current - touchEndX.current;
        const threshold = 50;

        if (swipeDistance > threshold) {
            handleNext();
        } else if (swipeDistance < -threshold) {
            handlePrev();
        }
    };

    return (
        <section
            className="featured-meals"
            aria-labelledby="featured-meals-title"
            ref={containerRef}
            id="menu"
        >
            <div className="featured-meals__background-layer" />

            <div className="featured-meals__container">
                <motion.header
                    className="featured-meals__header"
                    initial="hidden"
                    whileInView="visible"
                    viewport={{ once: true, margin: "-120px" }}
                    variants={staggerContainer}
                >
                    <div className="featured-meals__subtitle-wrapper">
                        <motion.span
                            className="featured-meals__subtitle"
                            variants={paragraphReveal}
                        >
                            <span className="featured-meals__subtitle-curve">
                                ✨
                            </span>{" "}
                            Made with love, served with care{" "}
                            <span className="featured-meals__subtitle-heart">
                                ♥
                            </span>
                        </motion.span>
                    </div>

                    <h2
                        id="featured-meals-title"
                        className="featured-meals__heading"
                    >
                        <span className="featured-meals__heading-line">
                            <motion.span
                                variants={headingReveal}
                                className="featured-meals__heading-reveal"
                            >
                                Featured Meals
                            </motion.span>
                        </span>
                    </h2>

                    <div className="featured-meals__divider-wrapper">
                        <motion.div
                            className="featured-meals__divider"
                            variants={fadeIn}
                        />
                    </div>

                    <div className="featured-meals__meta-row">
                        <div className="featured-meals__description-wrapper">
                            <motion.p
                                className="featured-meals__description"
                                variants={paragraphReveal}
                            >
                                Wholesome, delicious and 100% vegetarian meals
                                delivered fresh to your doorstep.
                            </motion.p>
                        </div>

                        <div className="featured-meals__top-actions-wrapper">
                            <motion.a
                                href="#menu"
                                className="featured-meals__view-all-link"
                                variants={buttonInteraction}
                                initial="initial"
                                whileHover="hover"
                                whileTap="tap"
                            >
                                <span>View Full Menu</span>
                                <FiArrowRight />
                            </motion.a>
                        </div>
                    </div>

                    <motion.nav
                        className="featured-meals__tabs"
                        variants={fadeUp}
                        aria-label="Meal categories navigation"
                    >
                        <ul className="featured-meals__tabs-list">
                            {categories.map((category) => (
                                <li
                                    key={category.id}
                                    className="featured-meals__tab-item"
                                >
                                    <button
                                        type="button"
                                        className={`featured-meals__tab-btn ${activeCategory === category.id ? "featured-meals__tab-btn--active" : ""}`}
                                        onClick={() =>
                                            setActiveCategory(category.id)
                                        }
                                        aria-current={
                                            activeCategory === category.id
                                                ? "page"
                                                : undefined
                                        }
                                    >
                                        {category.label}
                                    </button>
                                </li>
                            ))}
                        </ul>
                    </motion.nav>
                </motion.header>

                {totalItems > 0 && (
                    <div className="featured-meals__carousel">
                        <div
                            className="featured-meals__viewport"
                            onTouchStart={handleTouchStart}
                            onTouchMove={handleTouchMove}
                            onTouchEnd={handleTouchEnd}
                        >
                            <motion.div
                                className="featured-meals__track"
                                animate={{
                                    x: `-${baseOffsetIndex * (100 / visibleCards)}%`,
                                }}
                                transition={{
                                    type: "tween",
                                    ease: [0.25, 1, 0.5, 1],
                                    duration: 0.75,
                                }}
                            >
                                {extendedMeals.map((meal, index) => (
                                    <div
                                        className="featured-meals__card-slide"
                                        key={`${meal.id}-${index}`}
                                        style={{
                                            width: `${100 / visibleCards}%`,
                                        }}
                                    >
                                        <FeaturedMealCard meal={meal} />
                                    </div>
                                ))}
                            </motion.div>
                        </div>

                        <div className="featured-meals__controls">
                            <div className="featured-meals__navigation">
                                <motion.button
                                    type="button"
                                    className="featured-meals__nav-btn featured-meals__nav-btn--prev"
                                    onClick={handlePrev}
                                    aria-label="Previous meals"
                                    variants={buttonInteraction}
                                    initial="initial"
                                    whileHover="hover"
                                    whileTap="tap"
                                >
                                    <FiChevronLeft />
                                </motion.button>

                                <motion.button
                                    type="button"
                                    className="featured-meals__nav-btn featured-meals__nav-btn--next"
                                    onClick={handleNext}
                                    aria-label="Next meals"
                                    variants={buttonInteraction}
                                    initial="initial"
                                    whileHover="hover"
                                    whileTap="tap"
                                >
                                    <FiChevronRight />
                                </motion.button>
                            </div>

                            <div
                                className="featured-meals__pagination"
                                role="tablist"
                                aria-label="Carousel pagination tabs"
                            >
                                {filteredMeals.map((_, index) => (
                                    <button
                                        key={`dot-${index}`}
                                        type="button"
                                        role="tab"
                                        className={`featured-meals__pagination-dot ${currentIndex === index ? "featured-meals__pagination-dot--active" : ""}`}
                                        onClick={() => handleDotClick(index)}
                                        aria-selected={currentIndex === index}
                                        aria-label={`Go to slide ${index + 1}`}
                                    />
                                ))}
                            </div>
                        </div>
                    </div>
                )}

                <motion.div
                    className="featured-meals__footer-cta-wrapper"
                    initial="hidden"
                    whileInView="visible"
                    viewport={{ once: true }}
                    variants={fadeUp}
                >
                    <motion.a
                        href="#menu"
                        className="featured-meals__bottom-card"
                        variants={buttonInteraction}
                        initial="initial"
                        whileHover="hover"
                        whileTap="tap"
                    >
                        <div className="featured-meals__bottom-card-icon-box">
                            <IoRestaurantOutline />
                        </div>
                        <div className="featured-meals__bottom-card-info">
                            <span className="featured-meals__bottom-card-title">
                                View All Meals
                            </span>
                            <span className="featured-meals__bottom-card-subtitle">
                                Explore our complete menu portfolio
                            </span>
                        </div>
                        <div className="featured-meals__bottom-card-arrow">
                            <FiArrowRight />
                        </div>
                    </motion.a>
                </motion.div>
            </div>
        </section>
    );
};

export default FeaturedMeals;
