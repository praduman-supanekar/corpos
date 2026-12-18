import React from "react";
import ReactDOM from "react-dom/client";
import { MotionConfig } from "framer-motion";
import App from "./App";
import { useLenis } from "./hooks/useLenis";
import "./styles/index.css";

const AppProviders = ({ children }) => {
    useLenis();

    return (
        <React.StrictMode>
            <MotionConfig
                transition={{
                    type: "tween",
                    ease: [0.25, 1, 0.5, 1],
                    duration: 0.6,
                }}
            >
                {children}
            </MotionConfig>
        </React.StrictMode>
    );
};

ReactDOM.createRoot(document.getElementById("root")).render(
    <AppProviders>
        <App />
    </AppProviders>,
);
