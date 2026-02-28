import { createContext, useContext, useState, ReactNode, useCallback } from "react";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Palette, Sparkles, Lock } from "lucide-react";
import { useLanguage } from "@/lib/i18n";
import logoPath from "@assets/Fanan Logo Extended.svg";

interface AuthPromptContextValue {
  requireAuth: (action?: string) => boolean;
}

const AuthPromptContext = createContext<AuthPromptContextValue | null>(null);

export function AuthPromptProvider({ children, isAuthenticated }: { children: ReactNode; isAuthenticated: boolean }) {
  const [open, setOpen] = useState(false);
  const { lang } = useLanguage();

  const requireAuth = useCallback((action?: string): boolean => {
    if (isAuthenticated) return true;
    setOpen(true);
    return false;
  }, [isAuthenticated]);

  const handleLogin = () => {
    window.location.href = '/api/login';
  };

  return (
    <AuthPromptContext.Provider value={{ requireAuth }}>
      {children}
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="sm:max-w-md rounded-3xl p-0 overflow-hidden border-none shadow-2xl" hideClose>
          <div className="relative bg-gradient-to-br from-primary/10 to-orange-400/10 p-8 text-center">
            <div className="flex justify-center mb-4">
              <img src={logoPath} alt="Fanan" className="h-8 w-auto" />
            </div>

            <div className="w-14 h-14 rounded-2xl bg-primary/10 flex items-center justify-center mx-auto mb-5">
              <Lock className="w-7 h-7 text-primary" />
            </div>

            <h2 className="text-2xl font-display font-bold mb-2">
              {lang === 'ar' ? 'انضم إلى فنان' : 'Join Fanan'}
            </h2>
            <p className="text-muted-foreground text-sm leading-relaxed mb-6">
              {lang === 'ar'
                ? 'سجّل الدخول لتتفاعل مع الأعمال الفنية، تتابع الفنانين، وتطلب لوحاتك المخصصة.'
                : 'Sign in to like artworks, follow artists, and request custom commissions.'}
            </p>

            <div className="flex flex-col gap-3">
              <Button
                onClick={handleLogin}
                className="w-full h-12 rounded-2xl font-semibold text-base bg-foreground text-background hover:bg-foreground/90 transition-all"
                data-testid="button-auth-prompt-login"
              >
                {lang === 'ar' ? 'المتابعة مع Replit' : 'Continue with Replit'}
              </Button>
              <Button
                variant="ghost"
                onClick={() => setOpen(false)}
                className="w-full h-10 rounded-2xl text-muted-foreground"
                data-testid="button-auth-prompt-dismiss"
              >
                {lang === 'ar' ? 'تصفّح كزائر' : 'Continue browsing'}
              </Button>
            </div>

            <div className="mt-5 flex items-center justify-center gap-4 text-[11px] text-muted-foreground">
              <span className="flex items-center gap-1"><Sparkles className="w-3 h-3" /> {lang === 'ar' ? 'اكتشف فنانين' : 'Discover artists'}</span>
              <span className="flex items-center gap-1"><Palette className="w-3 h-3" /> {lang === 'ar' ? 'طلب مخصص' : 'Custom commissions'}</span>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </AuthPromptContext.Provider>
  );
}

export function useAuthPrompt() {
  const ctx = useContext(AuthPromptContext);
  if (!ctx) throw new Error("useAuthPrompt must be used within AuthPromptProvider");
  return ctx;
}
