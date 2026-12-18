import classicImg from "../assets/Classic-Home-Meal.png";
import freshImg from "../assets/Fresh-Veg-Combo.png";
import wholesomeImg from "../assets/Wholesome-Lunch.png";
import dailyImg from "../assets/Daily-Special.png";
import balancedImg from "../assets/Balanced-Meal.png";
import chefImg from "../assets/Chef's-Choice.png";

export const featuredMeals = [
    {
        id: "m1",
        title: "Classic Home Meal",
        category: "Tiffin",
        description:
            "Dal Tadka, steamed rice, aloo beans, 4 fresh rotis, and fresh salad.",
        price: 120,
        image: classicImg,
        badge: "Today's Combo",
        deliveryTime: "Lunch & Dinner",
        rating: 4.9,
        calories: "680 kcal",
        protein: "19g",
    },
    {
        id: "m2",
        title: "Fresh Veg Combo",
        category: "Tiffin",
        description:
            "Moong Dal, steamed rice, bhindi masala, 4 fresh rotis, and homemade pickle.",
        price: 120,
        image: freshImg,
        badge: "Seasonal",
        deliveryTime: "Lunch & Dinner",
        rating: 4.8,
        calories: "650 kcal",
        protein: "18g",
    },
    {
        id: "m3",
        title: "Wholesome Lunch",
        category: "Tiffin",
        description:
            "Chana Dal, steamed rice, aloo gobi, 4 fresh rotis, and fresh salad.",
        price: 120,
        image: wholesomeImg,
        badge: "Customer Favorite",
        deliveryTime: "Lunch & Dinner",
        rating: 4.9,
        calories: "690 kcal",
        protein: "20g",
    },
    {
        id: "m4",
        title: "Daily Special",
        category: "Tiffin",
        description:
            "Dal Fry, steamed rice, mixed vegetables, 4 fresh rotis, and homemade pickle.",
        price: 120,
        image: dailyImg,
        badge: "Fresh Daily",
        deliveryTime: "Lunch & Dinner",
        rating: 4.8,
        calories: "670 kcal",
        protein: "19g",
    },
    {
        id: "m5",
        title: "Balanced Meal",
        category: "Tiffin",
        description:
            "Arhar Dal, steamed rice, lauki chana, 4 fresh rotis, and fresh salad.",
        price: 120,
        image: balancedImg,
        badge: "Balanced",
        deliveryTime: "Lunch & Dinner",
        rating: 4.9,
        calories: "640 kcal",
        protein: "18g",
    },
    {
        id: "m6",
        title: "Chef's Choice",
        category: "Tiffin",
        description:
            "Dal Makhani, jeera rice, seasonal sabzi, 4 fresh rotis, and homemade pickle.",
        price: 120,
        image: chefImg,
        badge: "Chef's Choice",
        deliveryTime: "Lunch & Dinner",
        rating: 5.0,
        calories: "720 kcal",
        protein: "22g",
    },
];

export const categories = [
    { id: "all", label: "All Meals" },
    { id: "Tiffin", label: "Daily Tiffins" },
];
