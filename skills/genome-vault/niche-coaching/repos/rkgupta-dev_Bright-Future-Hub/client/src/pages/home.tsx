import { Navbar } from "@/components/navbar";
import { Footer } from "@/components/footer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { Card, CardContent } from "@/components/ui/card";
import {
  CheckCircle2,
  BookOpen,
  GraduationCap,
  Users,
  MapPin,
  Phone,
  Mail,
  ArrowRight,
  MessageCircle,
  Star,
  Sparkles,
} from "lucide-react";
import { useLanguage } from "@/hooks/use-language";
import heroImg from "@/assets/images/hero.jpg";
import aboutImg from "@/assets/images/about.jpg";
import directorImg from "@/assets/images/director.jpg";

export default function Home() {
  const { toast } = useToast();
  const { t, language } = useLanguage();

  const handleEnquirySubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    toast({
      title: t("enquirySuccess"),
      description: t("contactSoon"),
      variant: "default",
    });
    e.currentTarget.reset();
  };

  return (
    <div className="min-h-screen bg-white flex flex-col font-sans selection:bg-primary/10 selection:text-primary">
      <Navbar />

      <main className="flex-grow">
        {/* HERO SECTION - REIMAGINED */}
        <section
          id="home"
          className="relative min-h-[100vh] flex items-center pt-20 overflow-hidden bg-slate-900"
        >
          <div className="absolute inset-0 z-0">
            <img
              src={heroImg}
              alt="Students"
              className="w-full h-full object-cover opacity-40 scale-105 animate-pulse-slow"
            />
            <div className="absolute inset-0 bg-gradient-to-tr from-slate-950 via-slate-900/80 to-transparent" />
          </div>

          {/* Subtle Decorative Elements */}
          <div className="absolute top-1/4 -right-20 w-96 h-96 bg-primary/20 rounded-full blur-[120px]" />
          <div className="absolute bottom-1/4 -left-20 w-96 h-96 bg-secondary/10 rounded-full blur-[120px]" />

          <div className="container mx-auto px-4 md:px-8 relative z-20">
            <div className="max-w-3xl">
              <div className="inline-flex items-center gap-2 py-1.5 px-4 rounded-full bg-white/10 backdrop-blur-md border border-white/20 text-white text-xs font-bold tracking-widest uppercase mb-8 animate-in fade-in slide-in-from-bottom-4">
                <Sparkles className="h-3.5 w-3.5 text-secondary" />
                {t("classes")}
              </div>
              <h1 className="text-5xl md:text-7xl font-heading font-black leading-[1.1] mb-8 text-white">
                {t("heroTitle").split("Bright Future")[0]}
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-secondary to-orange-400">
                  {t("heroTitle").includes("Bright Future")
                    ? "Bright Future"
                    : "उज्ज्वल भविष्य"}
                </span>
              </h1>
              <p className="text-xl md:text-2xl text-slate-300 mb-10 max-w-xl leading-relaxed font-light">
                {t("heroDesc")}
              </p>
              <div className="flex flex-wrap gap-5">
                <a href="#contact">
                  <Button
                    size="lg"
                    className="bg-primary hover:bg-primary/90 text-white rounded-full text-lg px-10 h-16 shadow-[0_0_20px_rgba(59,130,246,0.5)] transition-all hover:scale-105"
                  >
                    {t("enrollNow")}
                    <ArrowRight className="ml-2 h-5 w-5" />
                  </Button>
                </a>
                <a href="#courses">
                  <Button
                    size="lg"
                    variant="outline"
                    className="bg-white/5 hover:bg-white/10 text-white border-white/20 rounded-full text-lg px-10 h-16 backdrop-blur-md"
                  >
                    {t("exploreCourses")}
                  </Button>
                </a>
              </div>
            </div>
          </div>
        </section>

        {/* STATS/FEATURES STRIP - FLOATING EFFECT */}
        <div className="relative z-30 mt-20 container mx-auto px-4">
          <div className="bg-white rounded-[2.5rem] shadow-[0_32px_64px_-16px_rgba(0,0,0,0.1)] p-8 md:p-12 border border-slate-100">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-12 divide-y md:divide-y-0 md:divide-x divide-slate-100">
              {[
                {
                  icon: BookOpen,
                  title: t("expertFaculty"),
                  desc: t("expertFacultyDesc"),
                  color: "text-blue-600",
                  bg: "bg-blue-50",
                },
                {
                  icon: GraduationCap,
                  title: t("boardFocus"),
                  desc: t("boardFocusDesc"),
                  color: "text-orange-600",
                  bg: "bg-orange-50",
                },
                {
                  icon: Users,
                  title: t("smallBatches"),
                  desc: t("smallBatchesDesc"),
                  color: "text-emerald-600",
                  bg: "bg-emerald-50",
                },
              ].map((item, i) => (
                <div
                  key={i}
                  className="flex flex-col items-center text-center px-6"
                >
                  <div
                    className={`h-16 w-16 rounded-2xl ${item.bg} ${item.color} flex items-center justify-center mb-6 transform transition-transform hover:rotate-12`}
                  >
                    <item.icon className="h-8 w-8" />
                  </div>
                  <h3 className="text-xl font-heading font-bold mb-3 text-slate-900">
                    {item.title}
                  </h3>
                  <p className="text-slate-500 leading-relaxed">{item.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* ABOUT SECTION - REFINED LAYOUT */}
        <section id="about" className="py-32 bg-white">
          <div className="container mx-auto px-4 md:px-8">
            <div className="grid lg:grid-cols-2 gap-20 items-center">
              <div className="relative">
                <div className="relative z-10 rounded-[2rem] overflow-hidden shadow-2xl">
                  <img
                    src={aboutImg}
                    alt="Students"
                    className="w-full aspect-[4/5] object-cover"
                  />
                </div>
                <div className="absolute -bottom-10 -left-10 w-48 h-48 bg-secondary/10 rounded-full -z-10 blur-2xl" />
                <div className="absolute -top-10 -right-10 w-64 h-64 bg-primary/5 rounded-full -z-10 blur-3xl" />

                {/* Floating Experience Badge */}
                <div className="absolute -bottom-8 -right-8 bg-slate-900 text-white p-8 rounded-[2rem] shadow-2xl z-20">
                  <p className="text-4xl font-black text-secondary mb-1">10+</p>
                  <p className="text-xs uppercase tracking-widest font-bold text-slate-400">
                    {t("yearsExcellence")}
                  </p>
                </div>
              </div>

              <div className="space-y-8">
                <div className="space-y-4">
                  <span className="text-primary font-bold tracking-[0.2em] uppercase text-sm">
                    {t("aboutUs")}
                  </span>
                  <h2 className="text-4xl md:text-5xl font-heading font-black text-slate-900 leading-tight">
                    {(() => {
                      const brand =
                        language === "en" ? "MI Coaching" : "MI कोचिंग";
                      const [before, after] =
                        t("aboutHeading").split(brand);
                      return (
                        <>
                          {before}
                          <span className="text-primary underline decoration-secondary/30 underline-offset-8">
                            {brand}
                          </span>
                          {after}
                        </>
                      );
                    })()}
                  </h2>
                  <p className="text-lg text-slate-600 leading-relaxed">
                    {t("aboutDesc")}
                  </p>
                </div>

                <div className="grid sm:grid-cols-2 gap-4">
                  {[
                    t("feature1"),
                    t("feature2"),
                    t("feature3"),
                    t("feature4"),
                  ].map((item, i) => (
                    <div
                      key={i}
                      className="flex items-center gap-3 p-4 bg-slate-50 rounded-xl border border-slate-100"
                    >
                      <div className="h-6 w-6 rounded-full bg-secondary/20 flex items-center justify-center shrink-0">
                        <CheckCircle2 className="h-4 w-4 text-secondary" />
                      </div>
                      <span className="text-slate-700 font-semibold text-sm">
                        {item}
                      </span>
                    </div>
                  ))}
                </div>

                <Button className="h-16 px-10 rounded-full text-lg font-bold shadow-xl shadow-primary/20">
                  <a href="#contact"> {t("joinToday")}</a>
                </Button>
              </div>
            </div>
          </div>
        </section>

        {/* COURSES - CARD OVERHAUL */}
        <section
          id="courses"
          className="py-32 bg-slate-50 relative overflow-hidden"
        >
          <div className="container mx-auto px-4 md:px-8">
            <div className="text-center max-w-3xl mx-auto mb-20">
              <h2 className="text-4xl md:text-5xl font-heading font-black text-slate-900 mb-6">
                {t("subjectsCovered")}
              </h2>
              <div className="h-1.5 w-24 bg-secondary mx-auto rounded-full mb-8" />
              <p className="text-lg text-slate-600">{t("programsDesc")}</p>
            </div>

            <div className="grid md:grid-cols-3 gap-10">
              {[
                {
                  title: t("math"),
                  desc: t("mathDesc"),
                  icon: "∑",
                  theme: "from-blue-600 to-indigo-700",
                },
                {
                  title: t("science"),
                  desc: t("scienceDesc"),
                  icon: "⚛",
                  theme: "from-orange-500 to-red-600",
                },
                {
                  title: t("english"),
                  desc: t("englishDesc"),
                  icon: "A",
                  theme: "from-emerald-500 to-teal-600",
                },
              ].map((course, idx) => (
                <div
                  key={idx}
                  className="group relative bg-white rounded-[2rem] p-10 shadow-sm hover:shadow-2xl transition-all duration-500 border border-slate-100 overflow-hidden"
                >
                  <div
                    className={`absolute top-0 right-0 w-32 h-32 bg-gradient-to-br ${course.theme} opacity-[0.03] rounded-bl-[100px] group-hover:scale-150 transition-transform duration-700`}
                  />

                  <div
                    className={`w-16 h-16 rounded-2xl bg-gradient-to-br ${course.theme} flex items-center justify-center text-white text-3xl font-bold mb-8 shadow-lg transform group-hover:-rotate-6 transition-transform`}
                  >
                    {course.icon}
                  </div>

                  <h3 className="text-2xl font-heading font-black text-slate-900 mb-4">
                    {course.title}
                  </h3>
                  <p className="text-slate-500 leading-relaxed mb-8">
                    {course.desc}
                  </p>

                  <div className="flex items-center justify-between pt-6 border-t border-slate-50">
                    <span className="text-sm font-bold text-slate-400 uppercase tracking-widest">
                      {t("classes").split("(")[0]}
                    </span>
                    <div className="h-8 w-8 rounded-full bg-slate-100 flex items-center justify-center group-hover:bg-primary group-hover:text-white transition-colors">
                      <ArrowRight className="h-4 w-4" />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* DIRECTOR PROFILE - DRAMATIC DARK THEME */}
        <section id="director" className="py-32 bg-slate-950 relative">
          <div className="container mx-auto px-4 md:px-8">
            <div className="bg-gradient-to-br from-slate-900 to-slate-950 rounded-[3rem] p-8 md:p-20 border border-white/10 relative overflow-hidden">
              <div className="absolute top-0 left-0 w-full h-full opacity-10 pointer-events-none">
                <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] rounded-full bg-primary blur-[120px]" />
              </div>

              <div className="flex flex-col lg:flex-row items-center gap-16 relative z-10">
                <div className="lg:w-1/3">
                  <div className="relative group">
                    <div className="absolute -inset-4 bg-gradient-to-tr from-primary to-secondary rounded-[2.5rem] opacity-30 blur-2xl group-hover:opacity-50 transition-opacity" />
                    <div className="relative rounded-[2rem] overflow-hidden border-2 border-white/10 shadow-2xl">
                      {/* src={directorImg} */}
                      <img
                        src="https://rohitt-a020b.web.app/rohit_profile1.png"
                        alt="Sudhir Kumar"
                        className="w-full aspect-square object-cover grayscale hover:grayscale-0 transition-all duration-700"
                      />
                    </div>
                  </div>
                </div>

                <div className="lg:w-2/3">
                  <MessageCircle className="h-12 w-12 text-secondary mb-8 opacity-50" />
                  <h2 className="text-4xl md:text-5xl font-heading font-black text-white mb-2">
                    {t("directorName")}
                  </h2>
                  <p className="text-secondary font-bold tracking-widest uppercase text-sm mb-8">
                    {t("directorQual")}
                  </p>
                  <blockquote className="text-xl md:text-2xl text-slate-300 leading-relaxed italic font-light">
                    "{t("directorQuote")}"
                  </blockquote>
                  <div className="mt-10 h-1 w-20 bg-gradient-to-r from-secondary to-transparent" />
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* TESTIMONIALS - MODERN GRID */}
        <section className="py-32 bg-white">
          <div className="container mx-auto px-4 md:px-8 text-center">
            <h2 className="text-4xl md:text-5xl font-heading font-black text-slate-900 mb-20">
              {t("testimonialsTitle")}
            </h2>
            <div className="grid md:grid-cols-3 gap-8">
              {[
                { name: t("t1Name"), class: t("t1Class"), text: t("t1Text") },
                { name: t("t2Name"), class: t("t2Class"), text: t("t2Text") },
                { name: t("t3Name"), class: t("t3Class"), text: t("t3Text") },
              ].map((t, idx) => (
                <div
                  key={idx}
                  className="bg-slate-50 p-10 rounded-[2rem] text-left relative group hover:bg-slate-900 transition-all duration-500"
                >
                  <div className="flex gap-1 text-orange-400 mb-6">
                    {[1, 2, 3, 4, 5].map((s) => (
                      <Star key={s} className="h-4 w-4 fill-current" />
                    ))}
                  </div>
                  <p className="text-slate-600 group-hover:text-slate-300 transition-colors leading-relaxed mb-8 text-lg">
                    "{t.text}"
                  </p>
                  <div className="flex items-center gap-4">
                    <div className="h-12 w-12 rounded-full bg-primary flex items-center justify-center text-white font-bold text-lg shadow-lg">
                      {t.name.charAt(0)}
                    </div>
                    <div>
                      <h4 className="font-bold text-slate-900 group-hover:text-white transition-colors">
                        {t.name}
                      </h4>
                      <p className="text-sm text-slate-400">{t.class}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* CONTACT SECTION - TWO-TONE DESIGN */}
        <section id="contact" className="py-32 bg-slate-50">
          <div className="container mx-auto px-4 md:px-8">
            <div className="bg-white rounded-[3rem] shadow-2xl overflow-hidden border border-slate-100">
              <div className="flex flex-col lg:flex-row">
                {/* Info Sidebar */}
                <div className="lg:w-2/5 bg-slate-900 p-12 md:p-20 text-white">
                  <h2 className="text-4xl font-heading font-black mb-8">
                    {t("admissionEnquiry")}
                  </h2>
                  <p className="text-slate-400 mb-12 text-lg">
                    {t("contactDesc")}
                  </p>

                  <div className="space-y-10">
                    {[
                      {
                        icon: MapPin,
                        label: t("ourLocation"),
                        val: "Near Post Office Bairiya, Deori, Giridih",
                      },
                      {
                        icon: Phone,
                        label: t("phoneNumber"),
                        val: "+91 8002048597",
                        link: "tel:+918002048597",
                      },
                      {
                        icon: Mail,
                        label: t("emailAddress"),
                        val: "info@micoaching.com",
                        link: "mailto:info@micoaching.com",
                      },
                    ].map((item, i) => (
                      <div key={i} className="flex gap-6">
                        <div className="h-12 w-12 rounded-2xl bg-white/10 flex items-center justify-center shrink-0">
                          <item.icon className="h-6 w-6 text-secondary" />
                        </div>
                        <div>
                          <p className="text-xs uppercase tracking-widest text-slate-500 font-bold mb-1">
                            {item.label}
                          </p>
                          {item.link ? (
                            <a
                              href={item.link}
                              className="text-lg font-semibold hover:text-secondary transition-colors"
                            >
                              {item.val}
                            </a>
                          ) : (
                            <p className="text-lg font-semibold">{item.val}</p>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Form Area */}
                <div className="lg:w-3/5 p-12 md:p-20">
                  <form onSubmit={handleEnquirySubmit} className="space-y-6">
                    <div className="grid md:grid-cols-2 gap-6">
                      <div className="space-y-2">
                        <label className="text-sm font-bold text-slate-700 uppercase tracking-wide">
                          {t("studentName")}
                        </label>
                        <Input
                          required
                          className="h-14 rounded-xl bg-slate-50 border-none focus-visible:ring-2 focus-visible:ring-primary/20"
                        />
                      </div>
                      <div className="space-y-2">
                        <label className="text-sm font-bold text-slate-700 uppercase tracking-wide">
                          {t("phoneNumber")}
                        </label>
                        <Input
                          required
                          type="tel"
                          className="h-14 rounded-xl bg-slate-50 border-none focus-visible:ring-2 focus-visible:ring-primary/20"
                        />
                      </div>
                    </div>
                    <div className="grid md:grid-cols-2 gap-6">
                      <div className="space-y-2">
                        <label className="text-sm font-bold text-slate-700 uppercase tracking-wide">
                          {t("selectClass")}
                        </label>
                        <select className="w-full h-14 px-4 rounded-xl bg-slate-50 border-none text-slate-600 font-medium">
                          <option>{t("selectClass")}</option>
                          <option>{t("class9")}</option>
                          <option>{t("class10")}</option>
                        </select>
                      </div>
                      <div className="space-y-2">
                        <label className="text-sm font-bold text-slate-700 uppercase tracking-wide">
                          {t("selectBoard")}
                        </label>
                        <select className="w-full h-14 px-4 rounded-xl bg-slate-50 border-none text-slate-600 font-medium">
                          <option>{t("selectBoard")}</option>
                          <option>JAC</option>
                          <option>CBSE</option>
                        </select>
                      </div>
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-bold text-slate-700 uppercase tracking-wide">
                        {t("query")}
                      </label>
                      <Textarea
                        required
                        className="min-h-[150px] rounded-xl bg-slate-50 border-none p-4"
                      />
                    </div>
                    <Button
                      type="submit"
                      className="w-full h-16 rounded-xl text-xl font-bold bg-primary hover:bg-primary/90 shadow-2xl shadow-primary/30"
                    >
                      {t("submitEnquiry")}
                    </Button>
                  </form>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      <Footer />

      {/* WhatsApp FAB - REFINED ANIMATION */}
      <a
        href={`https://wa.me/918002048597?text=${encodeURIComponent(language === "en" ? "Hello, I would like to know more about MI Coaching Center." : "नमस्ते, मैं MI कोचिंग सेंटर के बारे में और जानना चाहता हूँ।")}`}
        target="_blank"
        rel="noopener noreferrer"
        className="fixed bottom-10 right-10 h-16 w-16 bg-[#25D366] text-white rounded-full shadow-[0_20px_40px_rgba(37,211,102,0.4)] flex items-center justify-center hover:scale-110 active:scale-95 transition-all duration-300 z-50 group"
      >
        <MessageCircle className="h-8 w-8 transition-transform group-hover:rotate-12" />
        <span className="absolute right-20 bg-slate-900 text-white px-4 py-2 rounded-lg text-sm font-bold opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none shadow-xl">
          {t("chatWithUs")}
        </span>
      </a>
    </div>
  );
}
