// src/components/Plans/PlanCard.jsx
import React from "react";
import { motion } from "framer-motion";
import {
    FiArrowRight,
    FiCalendar,
    FiStar,
    FiUsers,
    FiCheck,
} from "react-icons/fi";
import { fadeUp, buttonInteraction } from "../animations";
import { sendToWhatsApp } from "../utils/whatsapp";

const iconMap = {
    calendar: FiCalendar,
    star: FiStar,
    users: FiUsers,
};

export const PlanCard = ({ plan }) => {
    const {
        name,
        subtitle,
        price,
        billingPeriod,
        isPopular,
        badgeText,
        iconType,
        features,
        buttonText,
        buttonLink,
        whatsappMessage,
    } = plan;

    // This fallback exactly matches your original layout alignment code
    const IconComponent = iconMap[iconType] || FiCalendar;

    const handlePlanSelection = (e) => {
        e.preventDefault();
        sendToWhatsApp(whatsappMessage);
    };

    return (
        <motion.article
            className={`plan-card ${isPopular ? "plan-card--popular" : ""}`}
            variants={fadeUp}
            whileHover="hover"
        >
            {isPopular && badgeText && (
                <div className="plan-card__popular-badge-wrapper">
                    <span className="plan-card__popular-badge">
                        <span className="plan-card__popular-badge-icon">
                            <FiStar />
                        </span>
                        <span className="plan-card__popular-badge-text">
                            {badgeText}
                        </span>
                    </span>
                </div>
            )}

            <div className="plan-card__header">
                <div className="plan-card__icon-box" aria-hidden="true">
                    <IconComponent />
                </div>
                <h3 className="plan-card__title">{name}</h3>
                <p className="plan-card__subtitle">{subtitle}</p>
            </div>

            <div className="plan-card__price-wrapper">
                <span className="plan-card__price">
                    {typeof price === "number" ? `₹${price}` : price}
                </span>
                <span className="plan-card__billing-period">
                    {billingPeriod}
                </span>
            </div>

            <div className="plan-card__features-wrapper">
                <ul
                    className="plan-card__features-list"
                    aria-label={`Features of ${name}`}
                >
                    {features.map((feature, index) => (
                        <li key={index} className="plan-card__feature-item">
                            <span
                                className="plan-card__feature-icon-box"
                                aria-hidden="true"
                            >
                                <FiCheck />
                            </span>
                            <span className="plan-card__feature-text">
                                {feature}
                            </span>
                        </li>
                    ))}
                </ul>
            </div>

            <div className="plan-card__cta-wrapper">
                <motion.a
                    href={buttonLink}
                    onClick={handlePlanSelection}
                    className="plan-card__cta-btn"
                    variants={buttonInteraction}
                    initial="initial"
                    whileHover="hover"
                    whileTap="tap"
                >
                    <span>{buttonText}</span>
                    <FiArrowRight className="plan-card__cta-icon" />
                </motion.a>
            </div>
        </motion.article>
    );
};

export default PlanCard;
