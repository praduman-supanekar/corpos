import { createFileRoute } from "@tanstack/react-router";
import { Portal } from "./parent-portal";

export const Route = createFileRoute("/student-portal")({
  head: () => ({
    meta: [
      { title: "Student Portal — Maa Saraswati Academy" },
      { name: "description", content: "Sign in to view assignments, timetable, results and notices." },
      { property: "og:url", content: "/student-portal" },
    ],
    links: [{ rel: "canonical", href: "/student-portal" }],
  }),
  component: () => <Portal kind="Student" />,
});
