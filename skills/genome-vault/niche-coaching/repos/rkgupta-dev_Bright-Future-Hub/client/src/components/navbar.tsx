import { useState, useEffect } from "react";
import { Link } from "wouter";
import {
  Menu,
  X,
  BookOpen,
  Phone,
  Languages,
  ChevronRight,
  ArrowRight,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/hooks/use-language";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export function Navbar() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { t, language, setLanguage } = useLanguage();

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 20);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const navLinks = [
    { name: t("home"), href: "/" },
    { name: t("about"), href: "#about" },
    { name: t("courses"), href: "#courses" },
    { name: t("director"), href: "#director" },
    { name: t("contact"), href: "#contact" },
  ];

  return (
    <header
      className={`fixed top-0 w-full z-50 transition-all duration-500 ease-in-out ${
        isScrolled
          ? "bg-white/80 backdrop-blur-xl shadow-[0_8px_30px_rgb(0,0,0,0.04)] border-b border-white/20 py-2"
          : "bg-transparent py-5"
      }`}
    >
      <div className="container mx-auto px-4 md:px-8">
        <div className="flex items-center justify-between">
          {/* Logo Section */}
          <Link href="/" className="flex items-center gap-3 group">
            <div className="relative overflow-hidden bg-gradient-to-br from-orange-400 to-primary-foreground p-2 rounded-lg shadow-lg shadow-primary/20 group-hover:scale-110 transition-transform duration-500">
              <BookOpen className="h-6 w-6 text-black relative z-10" />
              <div className="absolute inset-0 bg-white/20 translate-y-full group-hover:translate-y-0 transition-transform duration-500" />
            </div>
            <div className="flex flex-col">
              <span className="text-xl md:text-2xl font-bold tracking-tight text-slate-900 leading-none">
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-secondary to-orange-400">
                  MI Coaching
                </span>
              </span>
              <span className="hidden md:block text-[10px] font-bold text-slate-400 tracking-[0.2em] uppercase mt-1">
                {t("tagline")}
              </span>
            </div>
          </Link>

          {/* Desktop Nav */}
          <nav className="hidden lg:flex items-center gap-2">
            <div className="flex items-center bg-slate-100/50 rounded-full px-2 py-1 mr-4 border border-slate-200/50">
              {navLinks.map((link) => (
                <a
                  key={link.name}
                  href={link.href}
                  className="relative px-4 py-2 text-sm font-semibold text-slate-600 hover:text-orange transition-colors group"
                >
                  {link.name}
                  <span className="absolute bottom-1 left-1/2 w-0 h-1 bg-primary/20 rounded-full transition-all duration-300 group-hover:w-3/4 group-hover:left-[12.5%]" />
                </a>
              ))}
            </div>

            <div className="flex items-center gap-3">
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="rounded-full gap-2 bg-orange-50 hover:bg-orange-100 shadow-sm border border-orange-200 hover:border-orange-300"
                  >
                    <Languages className="h-4 w-4 " />
                    <span className="font-bold text-xs ">
                      {language === "en" ? "EN" : "HI"}
                    </span>
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent
                  align="end"
                  className="rounded-2xl p-2 border-slate-100 shadow-2xl"
                >
                  <DropdownMenuItem
                    onClick={() => setLanguage("en")}
                    className="rounded-lg cursor-pointer font-medium"
                  >
                    English
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    onClick={() => setLanguage("hi")}
                    className="rounded-lg cursor-pointer font-medium"
                  >
                    हिन्दी
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>

              <a href="tel:+918002048597">
                <Button className="bg-slate-900 hover:bg-primary text-white rounded-full px-6 h-11 transition-all duration-300 shadow-xl  hover:shadow-primary/40 active:scale-95 group">
                  <Phone className="h-4 w-4 mr-2 group-hover:animate-bounce" />
                  <span className="font-bold tracking-wide text-xs uppercase">
                    {t("callNow")}
                  </span>
                </Button>
              </a>
            </div>
          </nav>

          {/* Mobile UI */}
          <div className="flex lg:hidden items-center gap-3">
            <a
              href="tel:+918002048597"
              className="w-10 h-10 flex items-center justify-center bg-primary text-white rounded-full shadow-lg shadow-primary/30"
            >
              <Phone className="h-5 w-5" />
            </a>
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="w-10 h-10 flex items-center justify-center bg-white rounded-xl border border-slate-200 shadow-sm"
            >
              {mobileMenuOpen ? (
                <X className="h-6 w-6 text-slate-900" />
              ) : (
                <Menu className="h-6 w-6 text-slate-900" />
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Advanced Mobile Menu Overlay */}
      <div
        className={`lg:hidden fixed inset-x-4 top-[76px] bg-white/95 backdrop-blur-2xl rounded-3xl border border-slate-200 shadow-[0_20px_50px_rgba(0,0,0,0.1)] transition-all duration-500 ease-[underline] ${
          mobileMenuOpen
            ? "opacity-100 translate-y-0 scale-100"
            : "opacity-0 -translate-y-10 scale-95 pointer-events-none"
        }`}
      >
        <div className="p-6">
          <p className="text-[10px] font-bold text-slate-400 tracking-[0.2em] uppercase mb-4 px-4">
            {t("navigation")}
          </p>
          <div className="space-y-1">
            {navLinks.map((link, i) => (
              <a
                key={link.name}
                href={link.href}
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center justify-between p-4 rounded-2xl hover:bg-primary/5 group transition-colors"
                style={{ transitionDelay: `${i * 50}ms` }}
              >
                <span className="text-lg font-bold text-slate-800 group-hover:text-primary transition-colors">
                  {link.name}
                </span>
                <div className="w-8 h-8 rounded-full bg-slate-50 flex items-center justify-center group-hover:bg-primary group-hover:text-white transition-all">
                  <ArrowRight className="h-4 w-4" />
                </div>
              </a>
            ))}
          </div>

          <div className="mt-6 pt-6 border-t border-slate-100 flex flex-col gap-3">
            <Button
              variant="outline"
              className="w-full h-14 rounded-2xl border-2 font-bold"
              onClick={() => {
                setLanguage(language === "en" ? "hi" : "en");
                setMobileMenuOpen(false);
              }}
            >
              <Languages className="mr-2 h-5 w-5 text-primary" />
              {language === "en" ? "Switch to हिन्दी" : "English में बदलें"}
            </Button>
          </div>
        </div>
      </div>
    </header>
  );
}
