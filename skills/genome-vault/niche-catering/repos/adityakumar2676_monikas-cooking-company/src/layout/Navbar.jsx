import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { FiMenu, FiX, FiArrowRight } from "react-icons/fi";
import {
    fadeIn,
    slideLeft,
    staggerContainer,
    headingReveal,
    buttonInteraction,
} from "../animations";

const Navbar = () => {
    const [isScrolled, setIsScrolled] = useState(false);
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

    // Monitor scroll progression to toggle compact backdrop blur state
    useEffect(() => {
        const handleScroll = () => {
            if (window.scrollY > 20) {
                setIsScrolled(true);
            } else {
                setIsScrolled(false);
            }
        };

        window.addEventListener("scroll", handleScroll, { passive: true });
        return () => window.removeEventListener("scroll", handleScroll);
    }, []);

    // Lock body viewport scrolling when mobile overlay navigation is deployed
    useEffect(() => {
        if (isMobileMenuOpen) {
            document.body.style.overflow = "hidden";
        } else {
            document.body.style.overflow = "";
        }
        return () => {
            document.body.style.overflow = "";
        };
    }, [isMobileMenuOpen]);

    const navLinks = [
        { label: "Home", href: "#", isActive: true },
        { label: "Menu", href: "#menu" },
        { label: "Meal Plans", href: "#meal-plans" },
        { label: "How It Works", href: "#how-it-works" },
        { label: "About Us", href: "#about-us" },
        { label: "Contact", href: "https://wa.me/918700055807" },
    ];

    return (
        <>
            <motion.nav
                className={`navbar ${isScrolled ? "navbar--scrolled" : ""}`}
                initial="hidden"
                animate="visible"
                variants={fadeIn}
            >
                <div className="navbar__container">
                    {/* Brand Identity Branding Group */}
                    <a
                        href="#home"
                        className="navbar__logo-link"
                        aria-label="Monika's Kitchen Home"
                    >
                        <div className="navbar__logo-wrapper">
                            <svg
                                className="navbar__logo-icon"
                                viewBox="0 0 24 24"
                                fill="none"
                                xmlns="http://www.w3.org/2000/svg"
                            >
                                <path
                                    d="M12 21C16.9706 21 21 16.9706 21 12C21 7.02944 16.9706 3 12 3C7.02944 3 3 7.02944 3 12C3 16.9706 7.02944 21 12 21Z"
                                    stroke="currentColor"
                                    strokeWidth="2"
                                />
                                <path
                                    d="M9 10H15M12 7V13"
                                    stroke="currentColor"
                                    strokeWidth="2"
                                    strokeLinecap="round"
                                />
                                <path
                                    d="M8 16H16"
                                    stroke="currentColor"
                                    strokeWidth="2"
                                    strokeLinecap="round"
                                />
                            </svg>
                        </div>
                        <div className="navbar__brand">
                            <span className="navbar__brand-title">
                                Monika’s
                            </span>
                            <span className="navbar__brand-subtitle">
                                Kitchen
                            </span>
                        </div>
                    </a>

                    {/* Desktop Central Navigation Menu */}
                    <ul className="navbar__links">
                        {navLinks.map((link) => (
                            <li key={link.label} className="navbar__link-item">
                                <a
                                    href={link.href}
                                    className={`navbar__link ${link.isActive ? "navbar__link--active" : ""}`}
                                >
                                    {link.label}
                                </a>
                            </li>
                        ))}
                    </ul>

                    {/* Premium Desktop Call To Action */}
                    <div className="navbar__actions">
                        <motion.a
                            href="#order"
                            className="navbar__cta"
                            variants={buttonInteraction}
                            initial="initial"
                            whileHover="hover"
                            whileTap="tap"
                        >
                            <span>Order Now</span>
                            <FiArrowRight className="navbar__cta-icon" />
                        </motion.a>
                    </div>

                    {/* Mobile Layout Toggle Command */}
                    <button
                        className="navbar__toggle"
                        onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                        aria-label={
                            isMobileMenuOpen
                                ? "Close main navigation menu"
                                : "Open main navigation menu"
                        }
                        aria-expanded={isMobileMenuOpen}
                        aria-controls="mobile-navigation-drawer"
                    >
                        {isMobileMenuOpen ? <FiX /> : <FiMenu />}
                    </button>
                </div>
            </motion.nav>

            {/* Synchronized Mobile Drawer Presentation System */}
            <AnimatePresence>
                {isMobileMenuOpen && (
                    <>
                        {/* Soft Modal Backdrop Blur Filter Mask */}
                        <motion.div
                            className="navbar__backdrop"
                            initial="hidden"
                            animate="visible"
                            exit="hidden"
                            variants={fadeIn}
                            onClick={() => setIsMobileMenuOpen(false)}
                        />

                        {/* Premium Sliding Side Drawer Panel Context */}
                        <motion.div
                            id="mobile-navigation-drawer"
                            className="navbar__drawer"
                            initial="hidden"
                            animate="visible"
                            exit="hidden"
                            variants={slideLeft}
                            role="dialog"
                            aria-modal="true"
                        >
                            <div className="navbar__drawer-header">
                                <button
                                    className="navbar__drawer-close"
                                    onClick={() => setIsMobileMenuOpen(false)}
                                    aria-label="Close menu"
                                >
                                    <FiX />
                                </button>
                            </div>

                            <motion.ul
                                className="navbar__drawer-links"
                                variants={staggerContainer}
                            >
                                {navLinks.map((link) => (
                                    <motion.li
                                        key={`${link.label}-mobile`}
                                        variants={headingReveal}
                                    >
                                        <a
                                            href={link.href}
                                            className={`navbar__drawer-link ${link.isActive ? "navbar__drawer-link--active" : ""}`}
                                            onClick={() =>
                                                setIsMobileMenuOpen(false)
                                            }
                                        >
                                            {link.label}
                                        </a>
                                    </motion.li>
                                ))}
                            </motion.ul>

                            <div className="navbar__drawer-footer">
                                <motion.a
                                    href="https://wa.me/918700055807"
                                    className="navbar__drawer-cta"
                                    onClick={() => setIsMobileMenuOpen(false)}
                                    variants={buttonInteraction}
                                    initial="initial"
                                    whileHover="hover"
                                    whileTap="tap"
                                >
                                    <span>Order Now</span>
                                    <FiArrowRight />
                                </motion.a>
                            </div>
                        </motion.div>
                    </>
                )}
            </AnimatePresence>
        </>
    );
};

export default Navbar;
