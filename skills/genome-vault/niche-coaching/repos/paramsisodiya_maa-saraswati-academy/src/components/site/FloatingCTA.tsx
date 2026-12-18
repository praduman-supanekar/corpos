import { Link } from "@tanstack/react-router";
import { MessageCircle } from "lucide-react";

export function FloatingCTA() {
  return (
    <div className="fixed bottom-6 right-6 z-40 flex flex-col gap-3 items-end">
      <a
        href="https://wa.me/911234567890"
        target="_blank"
        rel="noopener"
        aria-label="Chat with admissions on WhatsApp"
        className="h-14 w-14 rounded-full bg-emerald text-emerald-foreground grid place-items-center shadow-[var(--shadow-luxury)] hover:scale-110 transition-transform animate-float"
      >
        <MessageCircle className="h-6 w-6" />
      </a>
      <Link to="/admissions" className="btn-luxury shadow-[var(--shadow-luxury)]">
        Enquire
      </Link>
    </div>
  );
}
