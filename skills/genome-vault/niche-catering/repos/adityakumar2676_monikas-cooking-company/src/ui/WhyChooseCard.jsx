// src/components/WhyChoose/WhyChooseCard.jsx
import React from "react";
import { motion } from "framer-motion";
import {
    PiCookingPot,
    PiShieldCheck,
    PiPlant,
    PiTag,
    PiMotorcycle,
    PiBowlFood,
} from "react-icons/pi";
import { fadeUp } from "../animations";

const iconMap = {
    pot: PiCookingPot,
    shield: PiShieldCheck,
    sprout: PiPlant,
    tag: PiTag,
    delivery: PiMotorcycle,
    bowl: PiBowlFood,
};

export const WhyChooseCard = ({ feature }) => {
    const { title, description, iconType } = feature;
    const IconComponent = iconMap[iconType] || PiCookingPot;

    return (
        <motion.article className="why-choose-card" variants={fadeUp}>
            <div className="why-choose-card__left-wrapper">
                <div className="why-choose-card__icon-outer-wrapper">
                    <div className="why-choose-card__icon-inner-wrapper">
                        <IconComponent
                            className="why-choose-card__icon"
                            aria-hidden="true"
                        />
                    </div>
                </div>
            </div>

            <div className="why-choose-card__center-wrapper">
                <div className="why-choose-card__content-group">
                    <h3 className="why-choose-card__title">{title}</h3>
                    <p className="why-choose-card__description">
                        {description}
                    </p>
                </div>
            </div>

            <div className="why-choose-card__right-wrapper">
                <div className="why-choose-card__graphic-frame">
                    <div
                        className={`why-choose-card__illustration why-choose-card__illustration--${iconType}`}
                        aria-hidden="true"
                    />
                </div>
            </div>
        </motion.article>
    );
};

export default WhyChooseCard;
