import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Home, Compass, GraduationCap, ArrowLeft } from "lucide-react";
import { useLanguage } from "@/hooks/use-language";

export default function NotFound() {
  const { t } = useLanguage();

  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-slate-50 relative overflow-hidden">
      {/* Decorative Background Elements */}
      <div className="absolute top-[-10%] right-[-10%] w-[40%] h-[40%] rounded-full bg-blue-500/5 blur-[120px]" />
      <div className="absolute bottom-[-10%] left-[-10%] w-[40%] h-[40%] rounded-full bg-[#f59e0b]/5 blur-[120px]" />

      <Card className="w-full max-w-lg mx-4 border-none shadow-[0_32px_64px_-16px_rgba(0,0,0,0.1)] rounded-[2.5rem] overflow-hidden bg-white/80 backdrop-blur-sm">
        <div className="h-2 w-full bg-gradient-to-r from-[#1e3a8a] via-[#3b82f6] to-[#f59e0b]" />

        <CardContent className="p-10 md:p-16 text-center">
          <div className="relative inline-flex mb-8">
            <div className="absolute inset-0 bg-blue-100 rounded-full scale-150 blur-xl opacity-50" />
            <div className="relative bg-white shadow-xl p-6 rounded-3xl">
              <Compass className="h-16 w-16 text-[#1e3a8a] animate-spin-slow" />
            </div>
            <div className="absolute -top-2 -right-2 bg-[#f59e0b] p-2 rounded-xl shadow-lg">
              <GraduationCap className="h-5 w-5 text-white" />
            </div>
          </div>

          <h1 className="text-6xl md:text-8xl font-black text-slate-900 mb-4 tracking-tighter">
            404
          </h1>
          <h2 className="text-2xl font-heading font-bold text-slate-800 mb-6">
            {t("notFoundTitle")}
          </h2>

          <p className="text-slate-500 mb-10 max-w-xs mx-auto leading-relaxed">
            {t("notFoundDesc")}
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            {/* <Link href="/">
              <Button className="bg-[#1e3a8a] hover:bg-blue-800 text-white rounded-full px-8 h-14 font-bold shadow-lg shadow-blue-900/20 w-full sm:w-auto transition-all active:scale-95 flex items-center gap-2">
                <Home className="h-4 w-4" />
                Back to Home
              </Button>
            </Link> */}

            <Button
              variant="outline"
              onClick={() => window.history.back()}
              className="rounded-full px-8 h-14 font-bold border-slate-200 text-slate-600 hover:bg-slate-50 w-full sm:w-auto flex items-center gap-2"
            >
              <ArrowLeft className="h-4 w-4" />
              {t("goBack")}
            </Button>
          </div>
        </CardContent>

        <div className="bg-slate-50 py-4 border-t border-slate-100 text-center">
          <p className="text-[10px] uppercase tracking-widest font-bold text-slate-400">
            {t("notFoundFooter")}
          </p>
        </div>
      </Card>
    </div>
  );
}
