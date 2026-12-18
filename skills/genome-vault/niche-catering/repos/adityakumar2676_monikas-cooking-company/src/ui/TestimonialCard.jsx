// src/components/Testimonials/TestimonialCard.jsx
import React from "react";
import { motion } from "framer-motion";
import { FaStar } from "react-icons/fa";
import { RiDoubleQuotesL } from "react-icons/ri";
import { FiUser, FiCalendar, FiMapPin } from "react-icons/fi";
import { fadeUp } from "../animations";

export const TestimonialCard = ({ testimonial, isActive }) => {
    const { name, location, avatar, rating, review, duration } = testimonial;

    return (
        <motion.article
            className={`testimonial-card ${isActive ? "testimonial-card--active" : ""}`}
            variants={fadeUp}
        >
            <div className="testimonial-card__layout-container">
                <div className="testimonial-card__avatar-outer-frame">
                    <div className="testimonial-card__avatar-inner-frame">
                        <img
                            className="testimonial-card__avatar-img"
                            src={avatar}
                            alt={`Portrait asset profile snapshot of ${name}`}
                        />
                    </div>
                </div>

                <div className="testimonial-card__speech-bubble-wrapper">
                    <div className="testimonial-card__speech-bubble">
                        <div className="testimonial-card__quote-icon-root">
                            <RiDoubleQuotesL aria-hidden="true" />
                        </div>

                        <div className="testimonial-card__body-content">
                            <blockquote className="testimonial-card__blockquote">
                                <p className="testimonial-card__review-text">
                                    {review}
                                </p>
                            </blockquote>

                            <div
                                className="testimonial-card__stars-row"
                                aria-label={`Rated ${rating} out of 5 stars`}
                            >
                                {[...Array(rating)].map((_, i) => (
                                    <FaStar
                                        key={i}
                                        className="testimonial-card__star-icon"
                                        aria-hidden="true"
                                    />
                                ))}
                            </div>
                        </div>

                        <div className="testimonial-card__metadata-row">
                            <div className="testimonial-card__meta-field testimonial-card__meta-field--name">
                                <FiUser
                                    className="testimonial-card__meta-icon"
                                    aria-hidden="true"
                                />
                                <span className="testimonial-card__meta-text">
                                    {name}
                                </span>
                            </div>

                            <div className="testimonial-card__meta-field testimonial-card__meta-field--duration">
                                <FiCalendar
                                    className="testimonial-card__meta-icon"
                                    aria-hidden="true"
                                />
                                <span className="testimonial-card__meta-text">
                                    {duration}
                                </span>
                            </div>

                            <div className="testimonial-card__meta-field testimonial-card__meta-field--location">
                                <FiMapPin
                                    className="testimonial-card__meta-icon"
                                    aria-hidden="true"
                                />
                                <span className="testimonial-card__meta-text">
                                    {location}
                                </span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </motion.article>
    );
};

export default TestimonialCard;
