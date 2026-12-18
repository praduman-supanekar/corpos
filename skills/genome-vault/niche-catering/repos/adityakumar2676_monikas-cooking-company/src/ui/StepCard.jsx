// src/components/HowItWorks/StepCard.jsx
import React from "react";
import { motion } from "framer-motion";
import { FiCalendar, FiClock, FiTruck } from "react-icons/fi";
import { PiCookingPot } from "react-icons/pi";
import { fadeUp, imageZoom } from "../animations";

const iconMap = {
    calendar: FiCalendar,
    cooking: PiCookingPot,
    delivery: FiTruck,
};

export const StepCard = ({ step, isLast }) => {
    const {
        stepNumber,
        title,
        description,
        image,
        iconType,
        hasFloatingBadge,
    } = step;
    const IconComponent = iconMap[iconType] || FiCalendar;

    return (
        <motion.article
            className="step-card"
            variants={fadeUp}
            whileHover="hover"
        >
            <div className="step-card__media-container">
                <div className="step-card__step-number-root-wrapper">
                    <div className="step-card__step-number-bubble">
                        <span className="step-card__step-number-digit">
                            {stepNumber}
                        </span>
                    </div>
                </div>

                <figure className="step-card__image-wrapper">
                    <div className="step-card__image-frame">
                        <motion.img
                            className="step-card__img"
                            src={image}
                            alt={`Visual depiction for step ${stepNumber}: ${title}`}
                            variants={imageZoom}
                        />
                    </div>
                    <div className="step-card__image-overlay" />
                </figure>

                {hasFloatingBadge && (
                    <div className="step-card__floating-badge-wrapper">
                        <div className="step-card__floating-badge">
                            <FiCalendar className="step-card__floating-badge-icon" />
                        </div>
                    </div>
                )}
            </div>

            <div className="step-card__content-wrapper">
                <div className="step-card__icon-outer-wrapper">
                    <div className="step-card__icon-inner-wrapper">
                        <IconComponent
                            className="step-card__icon"
                            aria-hidden="true"
                        />
                    </div>
                </div>

                <div className="step-card__text-block">
                    <h3 className="step-card__title">
                        <span className="step-card__title-prefix">
                            {stepNumber}.{" "}
                        </span>
                        {title}
                    </h3>
                    <p className="step-card__description">{description}</p>
                </div>
            </div>

            {!isLast && (
                <div
                    className="step-card__connector-wrapper"
                    aria-hidden="true"
                >
                    <div className="step-card__connector-line" />
                    <div className="step-card__connector-icon-node">
                        <FiClock />
                    </div>
                </div>
            )}
        </motion.article>
    );
};

export default StepCard;
