// src/components/Footer/Footer.jsx
import React from "react";
import { motion } from "framer-motion";
import {
    FaWhatsapp,
    FaInstagram,
    FaFacebookF,
    FaYoutube,
    FaPhoneAlt,
    FaRegClock,
} from "react-icons/fa";
import { FiMail, FiMapPin, FiArrowRight } from "react-icons/fi";
import { IoLeafOutline } from "react-icons/io5";
import { footerData } from "../data/footer";
import {
    staggerContainer,
    fadeUp,
    fadeIn,
    buttonInteraction,
} from "../animations";

export const Footer = () => {
    const {
        brand,
        quickLinks,
        contactInfo,
        deliveryAreas,
        businessHours,
        socialLinks,
        features,
        legalLinks,
    } = footerData;

    const getSocialIcon = (platform) => {
        switch (platform) {
            case "whatsapp":
                return <FaWhatsapp />;
            case "instagram":
                return <FaInstagram />;
            case "facebook":
                return <FaFacebookF />;
            case "youtube":
                return <FaYoutube />;
            default:
                return null;
        }
    };

    return (
        <footer className="site-footer" aria-label="Site Footer">
            <div className="site-footer__background-layer" />
            <div className="site-footer__background-decoration-layer" />

            <div className="site-footer__decorations" aria-hidden="true">
                <div className="site-footer__bg-illustration" />
                <div className="site-footer__corner-decorations" />
                <div className="site-footer__leaf-decorations" />
                <div className="site-footer__kitchen-illustrations" />
            </div>

            <div className="site-footer__container">
                <motion.div
                    className="site-footer__pre-banner"
                    initial="hidden"
                    whileInView="visible"
                    viewport={{ once: true, margin: "-50px" }}
                    variants={fadeUp}
                >
                    <div className="site-footer__pre-banner-decorations">
                        <div className="site-footer__pre-banner-leaves" />
                        <div className="site-footer__pre-banner-sketch" />
                    </div>
                    <div className="site-footer__pre-banner-content">
                        <div className="site-footer__pre-banner-left">
                            <span className="site-footer__pre-banner-tagline">
                                {brand.tagline}
                            </span>
                            <div className="site-footer__pre-banner-divider" />
                            <p className="site-footer__pre-banner-sub text-muted">
                                Thank you for supporting homemade food. We can’t
                                wait to serve you!
                            </p>
                        </div>
                        <div className="site-footer__pre-banner-right">
                            <div className="site-footer__pre-banner-food-showcase" />
                        </div>
                    </div>
                </motion.div>

                <motion.div
                    className="site-footer__top-section"
                    initial="hidden"
                    whileInView="visible"
                    viewport={{ once: true, margin: "-50px" }}
                    variants={staggerContainer}
                >
                    <div className="site-footer__column site-footer__column--logo-section">
                        <div className="site-footer__logo-wrapper">
                            <div className="site-footer__logo-icon-box" />
                            <div className="site-footer__brand-identity">
                                <span className="site-footer__brand-name">
                                    {brand.name}
                                </span>
                                <span className="site-footer__brand-title">
                                    {brand.title}
                                </span>
                            </div>
                        </div>
                        <div className="site-footer__description-wrapper">
                            <p className="site-footer__description">
                                {brand.description}
                            </p>
                        </div>
                        <div className="site-footer__social-icons-wrapper">
                            {socialLinks.map((social, index) => (
                                <motion.a
                                    key={index}
                                    href={social.href}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className={`site-footer__social-link site-footer__social-link--${social.platform}`}
                                    aria-label={social.ariaLabel}
                                    variants={buttonInteraction}
                                    initial="initial"
                                    whileHover="hover"
                                    whileTap="tap"
                                >
                                    {getSocialIcon(social.platform)}
                                </motion.a>
                            ))}
                        </div>
                        <div className="site-footer__newsletter-wrapper" />
                    </div>

                    <div className="site-footer__column site-footer__column--quick-links-section">
                        <h3 className="site-footer__column-heading">
                            Quick Links
                        </h3>
                        <nav
                            className="site-footer__nav"
                            aria-label="Footer Quick Links"
                        >
                            <ul className="site-footer__links-list">
                                {quickLinks.map((link, index) => (
                                    <motion.li
                                        key={index}
                                        className="site-footer__link-item"
                                        variants={fadeUp}
                                    >
                                        <a
                                            href={link.href}
                                            className="site-footer__link"
                                        >
                                            <span className="site-footer__link-bullet">
                                                🍃
                                            </span>
                                            <span className="site-footer__link-text">
                                                {link.label}
                                            </span>
                                        </a>
                                    </motion.li>
                                ))}
                            </ul>
                        </nav>
                    </div>

                    <div className="site-footer__column site-footer__column--contact-section">
                        <h3 className="site-footer__column-heading">
                            Contact Us
                        </h3>
                        <address className="site-footer__address">
                            <ul className="site-footer__contact-list">
                                <motion.li
                                    className="site-footer__contact-item"
                                    variants={fadeUp}
                                >
                                    <a
                                        href={`tel:${contactInfo.phone.value}`}
                                        className="site-footer__contact-link"
                                    >
                                        <span className="site-footer__contact-icon site-footer__contact-icon--phone">
                                            <FaPhoneAlt />
                                        </span>
                                        <span className="site-footer__contact-text">
                                            {contactInfo.phone.label}
                                        </span>
                                    </a>
                                </motion.li>
                                <motion.li
                                    className="site-footer__contact-item"
                                    variants={fadeUp}
                                >
                                    <a
                                        href={`https://wa.me/${contactInfo.whatsapp.value}`}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="site-footer__contact-link"
                                    >
                                        <span className="site-footer__contact-icon site-footer__contact-icon--whatsapp">
                                            <FaWhatsapp />
                                        </span>
                                        <span className="site-footer__contact-text">
                                            {contactInfo.whatsapp.label}
                                        </span>
                                    </a>
                                </motion.li>
                                <motion.li
                                    className="site-footer__contact-item"
                                    variants={fadeUp}
                                >
                                    <a
                                        href={`mailto:${contactInfo.email.value}`}
                                        className="site-footer__contact-link"
                                    >
                                        <span className="site-footer__contact-icon site-footer__contact-icon--mail">
                                            <FiMail />
                                        </span>
                                        <span className="site-footer__contact-text">
                                            {contactInfo.email.label}
                                        </span>
                                    </a>
                                </motion.li>
                                <motion.li
                                    className="site-footer__contact-item site-footer__contact-item--address"
                                    variants={fadeUp}
                                >
                                    <a
                                        href={contactInfo.address.mapUrl}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="site-footer__contact-link"
                                    >
                                        <span className="site-footer__contact-icon site-footer__contact-icon--map">
                                            <FiMapPin />
                                        </span>
                                        <span className="site-footer__contact-text">
                                            {contactInfo.address.label}
                                        </span>
                                    </a>
                                </motion.li>
                            </ul>
                        </address>
                        <div className="site-footer__cta-action-wrapper">
                            <motion.a
                                href={`https://wa.me/${contactInfo.whatsapp.value}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="site-footer__whatsapp-cta"
                                variants={buttonInteraction}
                                initial="initial"
                                whileHover="hover"
                                whileTap="tap"
                            >
                                <span className="site-footer__cta-icon">
                                    <FaWhatsapp />
                                </span>
                                <span className="site-footer__cta-text">
                                    Chat on WhatsApp
                                </span>
                            </motion.a>
                        </div>
                    </div>

                    <div className="site-footer__column site-footer__column--delivery-areas-section">
                        <h3 className="site-footer__column-heading">
                            Delivery Areas
                        </h3>
                        <ul className="site-footer__delivery-list">
                            {deliveryAreas.map((area, index) => (
                                <motion.li
                                    key={index}
                                    className="site-footer__delivery-item"
                                    variants={fadeUp}
                                >
                                    <span className="site-footer__delivery-icon">
                                        <FiMapPin />
                                    </span>
                                    <span className="site-footer__delivery-text">
                                        {area}
                                    </span>
                                </motion.li>
                            ))}
                        </ul>
                        <div className="site-footer__delivery-badge-wrapper">
                            <div className="site-footer__delivery-badge">
                                <span className="site-footer__badge-icon">
                                    <IoLeafOutline />
                                </span>
                                <span className="site-footer__badge-text">
                                    Free delivery in all service areas
                                </span>
                            </div>
                        </div>
                    </div>

                    <div className="site-footer__column site-footer__column--business-hours-section">
                        <h3 className="site-footer__column-heading">
                            Business Hours
                        </h3>
                        <div className="site-footer__hours-wrapper">
                            <ul className="site-footer__hours-list">
                                <motion.li
                                    className="site-footer__hours-item"
                                    variants={fadeUp}
                                >
                                    <div className="site-footer__hours-header">
                                        <span className="site-footer__hours-icon">
                                            <FaRegClock />
                                        </span>
                                        <span className="site-footer__hours-title">
                                            {businessHours.lunch.label}
                                        </span>
                                    </div>
                                    <span className="site-footer__hours-time">
                                        {businessHours.lunch.time}
                                    </span>
                                </motion.li>
                                <motion.li
                                    className="site-footer__hours-item"
                                    variants={fadeUp}
                                >
                                    <div className="site-footer__hours-header">
                                        <span className="site-footer__hours-icon">
                                            <FaRegClock />
                                        </span>
                                        <span className="site-footer__hours-title">
                                            {businessHours.dinner.label}
                                        </span>
                                    </div>
                                    <span className="site-footer__hours-time">
                                        {businessHours.dinner.time}
                                    </span>
                                </motion.li>
                            </ul>
                            <div className="site-footer__schedule-info-wrapper">
                                <div className="site-footer__schedule-alert">
                                    <span className="site-footer__schedule-icon">
                                        <FaRegClock />
                                    </span>
                                    <p className="site-footer__schedule-text">
                                        {businessHours.schedule}
                                    </p>
                                </div>
                                <div className="site-footer__schedule-status">
                                    <span className="site-footer__status-tag site-footer__status-tag--closed">
                                        {businessHours.note}
                                    </span>
                                </div>
                            </div>
                        </div>
                    </div>
                </motion.div>

                <div className="site-footer__bottom-divider" />

                <motion.div
                    className="site-footer__features-bar"
                    initial="hidden"
                    whileInView="visible"
                    viewport={{ once: true }}
                    variants={staggerContainer}
                >
                    {features.map((feature, index) => (
                        <motion.div
                            key={index}
                            className="site-footer__feature-badge-item"
                            variants={fadeIn}
                        >
                            <span className="site-footer__feature-badge-icon">
                                <IoLeafOutline />
                            </span>
                            <span className="site-footer__feature-badge-text">
                                {feature}
                            </span>
                        </motion.div>
                    ))}
                </motion.div>

                <motion.div
                    className="site-footer__bottom-bar"
                    initial="hidden"
                    whileInView="visible"
                    viewport={{ once: true }}
                    variants={fadeIn}
                >
                    <div className="site-footer__copyright">
                        <p className="site-footer__copyright-text">
                            © {new Date().getFullYear()} Monika's Kitchen. All
                            rights reserved.
                        </p>
                    </div>

                    <div className="site-footer__made-with-love">
                        <p className="site-footer__love-text">
                            Made with{" "}
                            <span className="site-footer__heart">❤️</span> in
                            Ghaziabad
                        </p>
                    </div>

                    <nav
                        className="site-footer__legal-nav"
                        aria-label="Footer Legal Links"
                    >
                        <ul className="site-footer__legal-list">
                            {legalLinks.map((link, index) => (
                                <li
                                    key={index}
                                    className="site-footer__legal-item"
                                >
                                    <a
                                        href={link.href}
                                        className="site-footer__legal-link"
                                    >
                                        {link.label}
                                    </a>
                                </li>
                            ))}
                        </ul>
                    </nav>
                </motion.div>
            </div>
        </footer>
    );
};

export default Footer;
