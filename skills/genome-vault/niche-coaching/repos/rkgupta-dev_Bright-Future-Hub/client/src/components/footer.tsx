import { Link } from "wouter";
import {
  Phone,
  MapPin,
  Mail,
  BookOpen,
  Facebook,
  Twitter,
  Instagram,
  ChevronRight,
  GraduationCap,
} from "lucide-react";
import { useLanguage } from "@/hooks/use-language";

export function Footer() {
  const { t } = useLanguage();

  return (
    <footer className="bg-[#0f172a] text-slate-300 relative overflow-hidden">
      {/* Subtle Background Pattern */}
      <div className="absolute inset-0 opacity-[0.03] pointer-events-none">
        <svg
          className="h-full w-full"
          xmlns="http://www.w3.org/2000/svg"
          width="100"
          height="100"
          viewBox="0 0 100 100"
        >
          <path
            d="M11 18c3.866 0 7-3.134 7-7s-3.134-7-7-7-7 3.134-7 7 3.134 7 7 7zm48 25c3.866 0 7-3.134 7-7s-3.134-7-7-7-7 3.134-7 7 3.134 7 7 7zm-43-7c1.657 0 3-1.343 3-3s-1.343-3-3-3-3 1.343-3 3 1.343 3 3 3zm63 31c1.657 0 3-1.343 3-3s-1.343-3-3-3-3 1.343-3 3 1.343 3 3 3zM34 90c1.657 0 3-1.343 3-3s-1.343-3-3-3-3 1.343-3 3 1.343 3 3 3zm56-76c1.105 0 2-.895 2-2s-.895-2-2-2-2 .895-2 2 .895 2 2 2zM12 86c1.105 0 2-.895 2-2s-.895-2-2-2-2 .895-2 2 .895 2 2 2zM85 46c1.105 0 2-.895 2-2s-.895-2-2-2-2 .895-2 2 .895 2 2 2z"
            fill="white"
          />
        </svg>
      </div>

      <div className="container mx-auto px-4 md:px-8 relative z-10 pt-20 pb-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12">
          {/* Brand Column */}
          <div className="space-y-6">
            <div className="flex items-center gap-3">
              <div className="bg-[#f59e0b] p-2 rounded-lg shadow-lg shadow-orange-500/20">
                <BookOpen className="h-6 w-6 text-white" />
              </div>
              <span className="text-2xl font-heading font-black text-white tracking-tight">
                MI <span className="text-[#3b82f6]">Coaching</span>
              </span>
            </div>
            <p className="text-slate-400 leading-relaxed text-sm">
              {t("tagline")}. {t("heroDesc").split(".")[0]}. {t("footerDesc2")}
            </p>
            <div className="flex space-x-3">
              {[
                { Icon: Facebook, href: "#", testId: "link-facebook" },
                { Icon: Twitter, href: "#", testId: "link-twitter" },
                { Icon: Instagram, href: "#", testId: "link-instagram" },
              ].map((social, idx) => (
                <a
                  key={idx}
                  href={social.href}
                  className="h-10 w-10 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center hover:bg-[#f59e0b] hover:text-white hover:scale-110 transition-all duration-300"
                  data-testid={social.testId}
                >
                  <social.Icon className="h-5 w-5" />
                </a>
              ))}
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="text-lg font-bold mb-8 text-white uppercase tracking-[0.15em] flex items-center gap-2">
              <div className="h-1 w-4 bg-[#f59e0b] rounded-full" />
              {t("quickLinks")}
            </h3>
            <ul className="space-y-4">
              {[
                { name: t("home"), href: "/" },
                { name: t("about"), href: "#about" },
                { name: t("courses"), href: "#courses" },
                { name: t("director"), href: "#director" },
                { name: t("contact"), href: "#contact" },
              ].map((link) => (
                <li key={link.name}>
                  <Link
                    href={link.href}
                    className="text-slate-400 hover:text-white flex items-center group transition-colors"
                  >
                    <ChevronRight className="h-4 w-4 mr-2 text-[#f59e0b] opacity-0 group-hover:opacity-100 -ml-4 group-hover:ml-0 transition-all" />
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Courses / Subjects */}
          <div>
            <h3 className="text-lg font-bold mb-8 text-white uppercase tracking-[0.15em] flex items-center gap-2">
              <div className="h-1 w-4 bg-[#f59e0b] rounded-full" />
              {t("subjectsCovered") || "Popular Subjects"}
            </h3>
            <ul className="space-y-4">
              {[
                t("footerSubject1"),
                t("footerSubject2"),
                t("footerSubject3"),
                t("footerSubject4"),
              ].map((subject) => (
                <li
                  key={subject}
                  className="flex items-center gap-2 text-slate-400 text-sm"
                >
                  <div className="h-1.5 w-1.5 rounded-full bg-blue-500/50" />
                  {subject}
                </li>
              ))}
            </ul>
          </div>

          {/* Contact Info */}
          <div>
            <h3 className="text-lg font-bold mb-8 text-white uppercase tracking-[0.15em] flex items-center gap-2">
              <div className="h-1 w-4 bg-[#f59e0b] rounded-full" />
              {t("contactInfo")}
            </h3>
            <ul className="space-y-6">
              <li className="flex items-start gap-4 group">
                <div className="h-10 w-10 rounded-xl bg-blue-500/10 flex items-center justify-center shrink-0 group-hover:bg-[#f59e0b]/20 transition-colors">
                  <MapPin className="h-5 w-5 text-[#f59e0b]" />
                </div>
                <span className="text-sm text-slate-400 leading-relaxed">
                  Near Post Office Bairiya, Deori, Giridih, Jharkhand – 815314
                </span>
              </li>
              <li className="flex items-center gap-4 group">
                <div className="h-10 w-10 rounded-xl bg-blue-500/10 flex items-center justify-center shrink-0 group-hover:bg-[#f59e0b]/20 transition-colors">
                  <Phone className="h-5 w-5 text-[#f59e0b]" />
                </div>
                <a
                  href="tel:+918002048597"
                  className="text-sm font-bold text-slate-200 hover:text-white transition-colors"
                >
                  +91 8002048597
                </a>
              </li>
              <li className="flex items-center gap-4 group">
                <div className="h-10 w-10 rounded-xl bg-blue-500/10 flex items-center justify-center shrink-0 group-hover:bg-[#f59e0b]/20 transition-colors">
                  <Mail className="h-5 w-5 text-[#f59e0b]" />
                </div>
                <a
                  href="mailto:info@micoaching.com"
                  className="text-sm font-bold text-slate-200 hover:text-white transition-colors"
                >
                  info@micoaching.com
                </a>
              </li>
            </ul>
          </div>
        </div>
      </div>

      {/* Bottom Bar */}
      <div className="border-t border-white/5 bg-black/20">
        <div className="container mx-auto px-4 md:px-8 py-8 flex flex-col md:flex-row justify-between items-center gap-4">
          <p className="text-xs text-slate-500 font-medium">
            &copy; {new Date().getFullYear()}{" "}
            <span className="text-slate-400">MI Coaching Center</span>.{" "}
            {t("rightsReserved")}
          </p>
          <div className="flex gap-8 text-[10px] uppercase tracking-widest font-bold text-slate-500">
            <a href="#" className="hover:text-[#f59e0b] transition-colors">
              {t("privacyPolicy")}
            </a>
            <a href="#" className="hover:text-[#f59e0b] transition-colors">
              {t("termsOfService")}
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
