// src/components/FAQ/FAQCard.jsx
import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { FiPlus, FiMinus } from "react-icons/fi";
import { accordionExpand, iconRotation } from "../animations";

export const FAQCard = ({ faq }) => {
    const [isOpen, setIsOpen] = useState(false);
    const { id, indexText, question, answer } = faq;

    return (
        <article className={`faq-card ${isOpen ? "faq-card--expanded" : ""}`}>
            <div className="faq-card__background-accent" />

            <button
                type="button"
                className="faq-card__trigger-button"
                aria-expanded={isOpen}
                aria-controls={`faq-panel-${id}`}
                id={`faq-header-${id}`}
                onClick={() => setIsOpen(!isOpen)}
            >
                <span className="faq-card__interactive-layout">
                    <span className="faq-card__identity-group">
                        <span
                            className="faq-card__index-tag"
                            aria-hidden="true"
                        >
                            {indexText}
                        </span>
                        <span className="faq-card__question-text">
                            {question}
                        </span>
                    </span>

                    <span className="faq-card__icon-outer-wrapper">
                        <motion.span
                            className="faq-card__icon-inner-wrapper"
                            variants={iconRotation}
                            animate={isOpen ? "open" : "closed"}
                        >
                            {isOpen ? (
                                <FiMinus className="faq-card__action-icon" />
                            ) : (
                                <FiPlus className="faq-card__action-icon" />
                            )}
                        </motion.span>
                    </span>
                </span>
            </button>

            <AnimatePresence initial={false}>
                {isOpen && (
                    <motion.div
                        id={`faq-panel-${id}`}
                        role="region"
                        aria-labelledby={`faq-header-${id}`}
                        className="faq-card__panel-wrapper"
                        variants={accordionExpand}
                        initial="collapsed"
                        animate="expanded"
                        exit="collapsed"
                    >
                        <div className="faq-card__content-container">
                            <p className="faq-card__answer-text">{answer}</p>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </article>
    );
};

export default FAQCard;
// Note: Ensure your animations assembly exports accordionExpand: { collapsed: { height: 0, opacity: 0, transition: { duration: 0.3, ease: [0.25, 1, 0.5, 1] } }, expanded: { height: "auto", opacity: 1, transition: { duration: 0.4, ease: [0.25, 1, 0.5, 1] } } }
