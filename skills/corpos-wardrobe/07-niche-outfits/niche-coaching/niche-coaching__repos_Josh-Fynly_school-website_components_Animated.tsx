/* SOURCE: genome-vault/niche-coaching/repos/Josh-Fynly_school-website/components/Animated.tsx */
"use client";

import { ReactNode } from "react";

export default function Animated({
  children,
}: {
  children: ReactNode;
}) {
  return <div className="transition-all duration-300">{children}</div>;
}