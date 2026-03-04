import { ReactNode } from "react";
import { Link, useLocation } from "wouter";
import { Home, Briefcase, User as UserIcon, Search, ImagePlus, Shield, MessageCircle, LogIn, Globe, Settings, Moon, Sun } from "lucide-react";
import { useAuth } from "@/hooks/use-auth";
import { cn } from "@/lib/utils";
import { useLanguage } from "@/lib/i18n";
import { UploadModalProvider, useUploadModal } from "@/contexts/upload-modal";
import { CreatePostDialog } from "@/components/CreatePostDialog";
import { useAuthPrompt } from "@/contexts/auth-prompt";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
  DropdownMenuLabel,
} from "@/components/ui/dropdown-menu";
import { useEffect, useState } from "react";

import logoPath from "@assets/Fanan Logo Extended.svg";

function AppLayoutInner({ children }: { children: ReactNode }) {
  const [location] = useLocation();
  const { user } = useAuth();
  const { t, lang, setLang } = useLanguage();
  const { open, setOpen, openUploadModal } = useUploadModal();
  const { requireAuth } = useAuthPrompt();
  const [theme, setTheme] = useState<"light" | "dark">(() => {
    return (localStorage.getItem("theme") as "light" | "dark") || "light";
  });

  useEffect(() => {
    const root = window.document.documentElement;
    root.classList.remove("light", "dark");
    root.classList.add(theme);
    localStorage.setItem("theme", theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme(prev => prev === "light" ? "dark" : "light");
  };

  const toggleLanguage = () => {
    setLang(lang === 'en' ? 'ar' : 'en');
  };

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handlePostClick = () => {
    if (requireAuth()) openUploadModal();
  };

  const navItems = [
    { href: "/", icon: Home, label: t('explore'), public: true },
    { href: "/search", icon: Search, label: t('search'), public: true },
    { href: "/commissions", icon: Briefcase, label: t('commissions'), public: false },
    { href: user?.username ? `/${user.username}` : "/profile", icon: UserIcon, label: t('profile'), public: false },
  ];

  const WHATSAPP_NUMBER = import.meta.env.VITE_PLATFORM_PAYMENT_INFO || "";

  const handleNavClick = (item: typeof navItems[0], e: React.MouseEvent) => {
    if (!item.public && !user) {
      e.preventDefault();
      requireAuth();
      return;
    }
    scrollToTop();
  };

  return (
    <div className={cn(
      "min-h-screen bg-background pb-20 md:pb-0",
      lang === "ar" ? "md:pr-64" : "md:pl-64"
    )}>
      {/* Desktop Sidebar */}
      <aside className={cn(
        "hidden md:flex flex-col fixed inset-y-0 w-64 bg-card z-50",
        lang === "ar" ? "right-0 border-l border-border/50" : "left-0 border-r border-border/50",
        "px-6 py-8"
      )}>
        <Link href="/" className={cn("mb-12 group block", lang === "ar" ? "text-right" : "text-left")} onClick={scrollToTop}>
          <img src={logoPath} alt="Fanan Logo" className={cn("h-8 w-auto group-hover:scale-105 transition-transform", lang === "ar" ? "mr-0 ml-auto" : "ml-0 mr-auto")} />
        </Link>

        <nav className="flex-1 space-y-2">
          {navItems.map((item) => {
            const isActive = location === item.href;
            return (
              <Link key={item.href} href={item.href}
                onClick={(e) => handleNavClick(item, e)}
                className={cn(
                  "flex items-center gap-4 px-4 py-3 rounded-2xl transition-all duration-200 font-medium",
                  isActive
                    ? "bg-primary/10 text-primary"
                    : "text-muted-foreground hover:bg-muted hover:text-foreground",
                  lang === "ar" ? "flex-row-reverse" : "flex-row"
                )}
              >
                <item.icon className={cn("w-5 h-5", isActive ? "stroke-primary/20" : "")} />
                <span>{item.label}</span>
              </Link>
            );
          })}

          {/* Desktop "+ Post" Navbar CTA */}
          <button
            onClick={handlePostClick}
            data-testid="button-sidebar-post"
            className={cn(
              "w-full flex items-center gap-4 px-4 py-3 rounded-2xl transition-all duration-200 font-medium mt-2",
              "text-primary hover:bg-primary/10 active:scale-95",
              lang === "ar" ? "flex-row-reverse" : "flex-row"
            )}
          >
            <ImagePlus className="w-5 h-5" />
            <span>+ {t('postArtwork')}</span>
          </button>
        </nav>

        {/* Sidebar Settings Card */}
        <div className="mt-auto mb-4">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button
                data-testid="button-sidebar-settings"
                className={cn(
                  "w-full flex items-center gap-3 px-4 py-3 rounded-2xl border border-border/60 bg-muted/30 hover:bg-muted/60 transition-colors text-sm font-medium text-muted-foreground hover:text-foreground",
                  lang === "ar" ? "flex-row-reverse" : "flex-row"
                )}
              >
                <Settings className="w-4 h-4 shrink-0" />
                <span className={cn("flex-1", lang === "ar" ? "text-right" : "text-left")}>{t('settings')}</span>
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent side="top" align={lang === "ar" ? "end" : "start"} className="w-52 rounded-2xl mb-1">
              <DropdownMenuLabel className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground px-3 py-2">
                {t('settings')}
              </DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={toggleLanguage} className="flex items-center gap-2 px-3 py-2 cursor-pointer rounded-xl" data-testid="button-sidebar-lang-toggle">
                <Globe className="w-4 h-4" />
                <span className="flex-1">{lang === 'en' ? 'العربية' : 'English'}</span>
              </DropdownMenuItem>
              <DropdownMenuItem onClick={toggleTheme} className="flex items-center gap-2 px-3 py-2 cursor-pointer rounded-xl" data-testid="button-sidebar-theme-toggle">
                {theme === "light" ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
                <span className="flex-1">{theme === "light" ? (lang === "ar" ? "الوضع الداكن" : "Dark Mode") : (lang === "ar" ? "الوضع الفاتح" : "Light Mode")}</span>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        {user ? (
          <Link 
            href={user.username ? `/${user.username}` : "/profile"}
            className={cn(
              "pt-6 border-t border-border/50 flex items-center gap-3 hover:opacity-80 transition-opacity cursor-pointer",
              lang === "ar" ? "flex-row-reverse" : "flex-row"
            )}
          >
            <div className="w-10 h-10 rounded-full bg-muted flex items-center justify-center overflow-hidden shrink-0">
              {user.profileImageUrl ? (
                <img src={user.profileImageUrl} alt="Profile" className="w-full h-full object-cover" />
              ) : (
                <UserIcon className="w-5 h-5 text-muted-foreground" />
              )}
            </div>
            <div className={cn("flex-1 min-w-0", lang === "ar" ? "text-right" : "text-left")}>
              <p className="text-sm font-semibold truncate">{user.firstName || (user as any).username || user.email?.split('@')[0]}</p>
              {(user as any).username && (
                <p className="text-xs text-muted-foreground truncate" dir="ltr">@{(user as any).username}</p>
              )}
            </div>
          </Link>
        ) : (
          <div className="mt-auto pt-6 border-t border-border/50 space-y-4">
            <Button
              onClick={() => { window.location.href = '/api/login'; }}
              variant="outline"
              className="w-full rounded-2xl h-10 font-medium"
              data-testid="button-sidebar-login"
            >
              <LogIn className="w-4 h-4 mr-2" />
              {t('continueWithReplit')}
            </Button>
          </div>
        )}
      </aside>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto w-full min-h-screen">
        <header className="md:hidden flex items-center justify-between p-4 bg-background/80 backdrop-blur-md sticky top-0 z-40 border-b border-border/50">
          <Link href="/" className="block" onClick={scrollToTop}>
            <img src={logoPath} alt="Fanan Logo" className="h-6 w-auto" />
          </Link>
          <div className="flex items-center gap-2">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  size="sm"
                  variant="ghost"
                  className="rounded-xl h-8 w-8 p-0"
                  data-testid="button-header-settings"
                >
                  <Settings className="w-4 h-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-48 rounded-2xl">
                <DropdownMenuLabel className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground px-3 py-2">
                  {t('settings')}
                </DropdownMenuLabel>
                <DropdownMenuItem onClick={toggleLanguage} className="flex items-center gap-2 px-3 py-2 cursor-pointer rounded-xl">
                  <Globe className="w-4 h-4" />
                  <span className="flex-1">{lang === 'en' ? 'العربية' : 'English'}</span>
                </DropdownMenuItem>
                <DropdownMenuItem onClick={toggleTheme} className="flex items-center gap-2 px-3 py-2 cursor-pointer rounded-xl">
                  {theme === "light" ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
                  <span className="flex-1">{theme === "light" ? "Dark Mode" : "Light Mode"}</span>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>

            {!user && (
              <Button
                size="sm"
                onClick={() => { window.location.href = '/api/login'; }}
                className="rounded-xl h-8 px-3 text-xs font-semibold"
                data-testid="button-header-login"
              >
                <LogIn className="w-3.5 h-3.5 mr-1.5" />
                {t('continueWithReplit')}
              </Button>
            )}
          </div>
        </header>

        <div className="p-4 sm:p-6 lg:p-8">
          {children}
        </div>

        {/* Footer */}
        <footer className="mt-auto border-t border-border/50 bg-muted/5 py-12 px-4 sm:px-6 lg:px-8">
          <div className="max-w-7xl mx-auto">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
              {/* Brand */}
              <div className="space-y-4">
                <Link href="/" onClick={scrollToTop}>
                  <img src={logoPath} alt="Fanan Logo" className="h-8 w-auto opacity-80 grayscale hover:opacity-100 hover:grayscale-0 transition-all" />
                </Link>
                <p className="text-sm text-muted-foreground leading-relaxed max-w-xs">
                  {t('authSubtitle')}
                </p>
              </div>

              {/* Quick Links */}
              <div>
                <h4 className="font-bold text-sm mb-4 uppercase tracking-wider">{t('explore')}</h4>
                <ul className="space-y-2">
                  {navItems.map(item => (
                    <li key={item.href}>
                      <Link
                        href={item.href}
                        onClick={scrollToTop}
                        className="text-sm text-muted-foreground hover:text-primary transition-colors"
                      >
                        {item.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Legal */}
              <div>
                <h4 className="font-bold text-sm mb-4 uppercase tracking-wider">Legal</h4>
                <ul className="space-y-2">
                  <li>
                    <Link
                      href="/terms"
                      onClick={scrollToTop}
                      className="text-sm text-muted-foreground hover:text-primary transition-colors"
                    >
                      {t('termsAndPrivacy')}
                    </Link>
                  </li>
                </ul>
              </div>

              {/* Support */}
              <div>
                <h4 className="font-bold text-sm mb-4 uppercase tracking-wider">{t('reachUs')}</h4>
                {WHATSAPP_NUMBER && (
                  <a
                    href={`https://wa.me/${WHATSAPP_NUMBER}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2 text-sm text-muted-foreground hover:text-green-600 transition-colors"
                  >
                    <MessageCircle className="w-4 h-4" />
                    WhatsApp Support
                  </a>
                )}
              </div>
            </div>

            <div className="mt-12 pt-8 border-t border-border/50 flex flex-col sm:flex-row justify-between items-center gap-4">
              <p className="text-xs text-muted-foreground">
                © {new Date().getFullYear()} Fanan. {t('allRightsReserved')}
              </p>
            </div>
          </div>
        </footer>
      </main>

      {/* Mobile Bottom Nav */}
      <nav className="md:hidden fixed bottom-0 inset-x-0 glass border-t-0 border-white/20 pb-safe z-50" dir="ltr">
        <div className="flex items-center justify-around p-2">
          {navItems.map((item) => {
            const isActive = location === item.href;
            return (
              <Link key={item.href} href={item.href}
                onClick={(e) => handleNavClick(item, e)}
                className={cn(
                  "flex flex-col items-center justify-center w-16 h-14 rounded-2xl transition-all",
                  isActive ? "text-primary" : "text-muted-foreground hover:text-foreground"
                )}
              >
                <div className={cn(
                  "p-1.5 rounded-xl transition-all duration-300",
                  isActive ? "bg-primary/10 scale-110" : "transparent"
                )}>
                  <item.icon className={cn("w-5 h-5", isActive ? "stroke-primary/20" : "")} />
                </div>
                <span className="font-medium mt-1 text-[9px]">{item.label}</span>
              </Link>
            );
          })}
        </div>
      </nav>

      {/* Floating Action Button */}
      {!open && (
        <button
          onClick={handlePostClick}
          data-testid="button-fab-post"
          aria-label={t('postArtwork')}
          className={cn(
            "fixed z-40 shadow-lg shadow-primary/30 bg-primary text-primary-foreground",
            "flex items-center justify-center gap-2 transition-all duration-200",
            "hover:bg-primary/90 hover:shadow-xl hover:-translate-y-0.5 active:scale-95",
            "bottom-24 right-4 w-14 h-14 rounded-full md:hidden",
          )}
        >
          <ImagePlus className="w-6 h-6" />
        </button>
      )}
      {!open && (
        <button
          onClick={handlePostClick}
          data-testid="button-fab-post-desktop"
          aria-label={t('postArtwork')}
          className={cn(
            "hidden md:flex fixed z-40 shadow-lg shadow-primary/30 bg-primary text-primary-foreground",
            "items-center justify-center gap-2 transition-all duration-200",
            "hover:bg-primary/90 hover:shadow-xl hover:-translate-y-0.5 active:scale-95",
            lang === "ar" ? "bottom-8 right-8" : "bottom-8 left-8",
            "h-12 px-5 rounded-full text-sm font-semibold"
          )}
        >
          <ImagePlus className="w-5 h-5" />
          {t('postArtwork')}
        </button>
      )}

      {/* Single upload dialog instance — shared across the entire app */}
      {user && (
        <CreatePostDialog open={open} onOpenChange={setOpen} />
      )}
    </div>
  );
}

export function AppLayout({ children }: { children: ReactNode }) {
  return (
    <UploadModalProvider>
      <AppLayoutInner>{children}</AppLayoutInner>
    </UploadModalProvider>
  );
}
