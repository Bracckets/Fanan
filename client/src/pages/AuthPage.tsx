import { Palette } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/lib/i18n";
import { useSEO } from "@/hooks/use-seo";

export function AuthPage() {
  const { t } = useLanguage();
  useSEO({
    title: "Join Fanan — The Art Commission Platform",
    description: "Sign up to discover and commission amazing artwork. Connect with talented artists, showcase your portfolio, and manage creative projects on Fanan.",
  });

  const handleLogin = () => {
    window.location.href = '/api/login';
  };

  return (
    <div className="min-h-screen flex w-full bg-background">
      {/* Left side - Content */}
      <div className="flex-1 flex flex-col justify-center px-8 sm:px-16 lg:px-24 xl:px-32 z-10 bg-background relative">
        <div className="max-w-md w-full mx-auto">
          <div className="flex items-center gap-3 mb-12">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-primary to-orange-400 flex items-center justify-center shadow-lg shadow-primary/25">
              <Palette className="w-7 h-7 text-white" />
            </div>
            <span className="text-3xl font-display font-bold tracking-tight">Fanan</span>
          </div>

          <h1 className="text-4xl sm:text-5xl font-display font-bold text-foreground mb-6 leading-tight">
            {t('authHeadline').split('\n')[0]} <br/>
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-orange-400">
              {t('authHeadlineHighlight')}
            </span>
          </h1>
          
          <p className="text-lg text-muted-foreground mb-10 leading-relaxed">
            {t('authSubtitle')}
          </p>

          <Button 
            onClick={handleLogin}
            className="w-full sm:w-auto px-8 h-14 rounded-2xl text-lg font-semibold bg-foreground text-background hover:bg-foreground/90 hover:-translate-y-1 hover:shadow-xl transition-all duration-300"
          >
            {t('continueWithReplit')}
          </Button>
          
          <p className="mt-6 text-sm text-muted-foreground text-center sm:text-left">
            {t('authTerms')}
          </p>
        </div>
      </div>

      {/* Right side - Image Cover (hidden on mobile) */}
      <div className="hidden lg:block lg:flex-1 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-orange-100 to-rose-100 dark:from-orange-950 dark:to-rose-950">
          <img 
            src="https://images.unsplash.com/photo-1541961017774-22349e4a1262?w=1200&q=80" 
            alt="Artistic background" 
            className="w-full h-full object-cover mix-blend-overlay opacity-60"
          />
        </div>
        
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="relative w-80 h-96 glass rounded-3xl p-4 shadow-2xl rotate-[-6deg] transform hover:rotate-0 transition-transform duration-500">
            <img src="https://images.unsplash.com/photo-1543857778-c4a1a3e0b2eb?w=600&q=80" className="w-full h-4/5 object-cover rounded-2xl mb-4" />
            <div className="h-4 w-1/2 bg-muted rounded-full mb-2"></div>
            <div className="h-3 w-1/3 bg-muted rounded-full"></div>
          </div>
          <div className="absolute top-1/4 right-10 w-48 h-56 glass rounded-2xl p-3 shadow-xl rotate-[12deg] blur-[1px]">
            <img src="https://images.unsplash.com/photo-1550684848-fac1c5b4e853?w=400&q=80" className="w-full h-full object-cover rounded-xl" />
          </div>
        </div>
      </div>
    </div>
  );
}
