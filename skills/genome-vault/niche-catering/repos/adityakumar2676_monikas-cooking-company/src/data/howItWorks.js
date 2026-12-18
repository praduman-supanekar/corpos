// src/data/howItWorks.js
import howItWorks1 from "../assets/howitworks1.png";
import howItWorks2 from "../assets/howitworks2.png";
import howItWorks3 from "../assets/howitworks3.png";

export const howItWorksData = {
    header: {
        eyebrow: "Fresh homemade meals, made simple",
        title: "How It Works",
        subtitle:
            "We make healthy, homemade vegetarian meals simple and convenient. Just choose, relax and enjoy!",
    },
    steps: [
        {
            id: "step-1",
            stepNumber: 1,
            title: "Choose Your Plan",
            description: "Pick the plan that suits your needs and preferences.",
            image: howItWorks1,
            iconType: "calendar",
            hasFloatingBadge: true,
        },
        {
            id: "step-2",
            stepNumber: 2,
            title: "We Cook Fresh Every Morning",
            description:
                "Our meals are prepared each morning using fresh ingredients and love.",
            image: howItWorks2,
            iconType: "cooking",
            hasFloatingBadge: false,
        },
        {
            id: "step-3",
            stepNumber: 3,
            title: "Delivered To Your Door",
            description:
                "We deliver on time, right to your doorstep, fresh and ready to enjoy.",
            image: howItWorks3,
            iconType: "delivery",
            hasFloatingBadge: false,
        },
    ],
    featuresStrip: [
        {
            id: "feat-1",
            iconType: "leaf",
            title: "100% Vegetarian",
            subtitle: "Pure veg meals",
        },
        {
            id: "feat-2",
            iconType: "shield",
            title: "Hygienic & Safe",
            subtitle: "Cooked with care",
        },
        {
            id: "feat-3",
            iconType: "clock",
            title: "On-time Delivery",
            subtitle: "Right to your doorstep",
        },
        {
            id: "feat-4",
            iconType: "heart",
            title: "Made with Love",
            subtitle: "Like home, always",
        },
    ],
};
