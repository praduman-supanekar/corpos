// src/components/FeaturedMeals/FeaturedMealCard.jsx
import React from "react";
import { motion } from "framer-motion";
import { FiArrowRight, FiHeart, FiClock } from "react-icons/fi";
import { IoLeafOutline, IoStar } from "react-icons/io5";
import { fadeUp, imageZoom, buttonInteraction } from "../animations";

export const FeaturedMealCard = ({ meal }) => {
    const {
        title,
        description,
        category,
        price,
        rating,
        image,
        badge,
        deliveryTime,
        calories,
        protein,
    } = meal;

    return (
        <motion.article
            className="featured-card"
            variants={fadeUp}
            whileHover="hover"
        >
            <div className="featured-card__image-wrapper">
                <div className="featured-card__image-frame">
                    <motion.img
                        className="featured-card__img"
                        src={image}
                        alt={title}
                        variants={imageZoom}
                    />
                </div>
                <div className="featured-card__image-overlay" />

                <div className="featured-card__badge-wrapper">
                    <span className="featured-card__badge">
                        <span className="featured-card__badge-icon">
                            <IoLeafOutline />
                        </span>
                        <span className="featured-card__badge-text">
                            {badge}
                        </span>
                    </span>
                </div>

                <div className="featured-card__favorite-wrapper">
                    <button
                        type="button"
                        className="featured-card__favorite-btn"
                        aria-label={`Save ${title} to favorites`}
                    >
                        <FiHeart className="featured-card__favorite-icon" />
                    </button>
                </div>
            </div>

            <div className="featured-card__content-wrapper">
                <div className="featured-card__meta-info">
                    <span className="featured-card__category">{category}</span>
                    {deliveryTime && (
                        <div className="featured-card__delivery-wrapper">
                            <FiClock className="featured-card__delivery-icon" />
                            <span className="featured-card__delivery-text">
                                {deliveryTime}
                            </span>
                        </div>
                    )}
                </div>

                <h3 className="featured-card__title">{title}</h3>
                <p className="featured-card__description">{description}</p>

                <div className="featured-card__nutrition-wrapper">
                    {calories && (
                        <span className="featured-card__nutrition-tag">
                            {calories}
                        </span>
                    )}
                    {protein && (
                        <span className="featured-card__nutrition-tag">
                            {protein}
                        </span>
                    )}
                </div>

                <div className="featured-card__rating-wrapper">
                    <IoStar className="featured-card__star-icon" />
                    <span className="featured-card__rating-value">
                        {rating.toFixed(1)}
                    </span>
                </div>

                <div className="featured-card__footer-row">
                    <div className="featured-card__price-wrapper">
                        <span className="featured-card__currency">₹</span>
                        <span className="featured-card__amount">{price}</span>
                    </div>

                    <div className="featured-card__button-wrapper">
                        <motion.button
                            type="button"
                            className="featured-card__order-btn"
                            variants={buttonInteraction}
                            initial="initial"
                            whileHover="hover"
                            whileTap="tap"
                        >
                            <span>Order Now</span>
                            <FiArrowRight className="featured-card__order-icon" />
                        </motion.button>
                    </div>
                </div>
            </div>
        </motion.article>
    );
};

export default FeaturedMealCard;
