import { ReactNode, useState } from "react";
import { Link, useLocation } from "wouter";
import { Home, Briefcase, User as UserIcon, Search, Palette, Plus, ImagePlus } from "lucide-react";
import { useAuth } from "@/hooks/use-auth";
import { cn } from "@/lib/utils";
import { useLanguage } from "@/lib/i18n";
import { CreatePostDialog } from "@/components/CreatePostDialog";
import { Button } from "@/components/ui/button";

import logoPath from "@assets/Fanan Logo Extended.svg";

export function AppLayout({ children }: { children: ReactNode }) {
  const [location] = useLocation();
  const { user } = useAuth();
  const { t } = useLanguage();
  const [isUploadOpen, setIsUploadOpen] = useState(false);

  const navItems = [
    { href: "/", icon: Home, label: t('explore') },
    { href: "/search", icon: Search, label: t('search') },
    { href: "/commissions", icon: Briefcase, label: t('commissions') },
    { href: "/profile", icon: UserIcon, label: t('profile') },
  ];

  return (
    <div className="min-h-screen bg-background pb-20 md:pb-0 md:pl-64">
      {/* Desktop Sidebar */}
      <aside className="hidden md:flex flex-col fixed inset-y-0 left-0 w-64 bg-card border-r border-border/50 px-6 py-8 z-50">
        <Link href="/" className="mb-12 group block">
          <img src={logoPath} alt="Fanan Logo" className="h-8 w-auto group-hover:scale-105 transition-transform" />
        </Link>

        <nav className="flex-1 space-y-2">
          {user && (
            <div className="hidden min-[900px]:block mb-6">
              <Button 
                onClick={() => setIsUploadOpen(true)}
                className="w-full justify-start gap-4 px-4 py-6 rounded-2xl bg-primary text-primary-foreground shadow-lg shadow-primary/20 hover:shadow-xl hover:-translate-y-0.5 transition-all duration-200 font-bold text-base"
              >
                <Plus className="w-5 h-5" />
                {t('postArtwork') || "+ Post"}
              </Button>
            </div>
          )}
          {navItems.map((item) => {
            const isActive = location === item.href;
            return (
              <Link key={item.href} href={item.href}
                className={cn(
                  "flex items-center gap-4 px-4 py-3 rounded-2xl transition-all duration-200 font-medium",
                  isActive 
                    ? "bg-primary/10 text-primary" 
                    : "text-muted-foreground hover:bg-muted hover:text-foreground"
                )}
              >
                <item.icon className={cn("w-5 h-5", isActive ? "stroke-primary/20" : "")} />
                {item.label}
              </Link>
            );
          })}
        </nav>

        {user && (
          <div className="mt-auto pt-6 border-t border-border/50 flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-muted flex items-center justify-center overflow-hidden">
              {user.profileImageUrl ? (
                <img src={user.profileImageUrl} alt="Profile" className="w-full h-full object-cover" />
              ) : (
                <UserIcon className="w-5 h-5 text-muted-foreground" />
              )}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold truncate">{user.firstName || user.email?.split('@')[0]}</p>
            </div>
          </div>
        )}
      </aside>
      
      {/* Main Content */}
      <main className="max-w-7xl mx-auto w-full min-h-screen">
        {/* Mobile Header */}
        <header className="md:hidden flex items-center justify-between p-4 bg-background/80 backdrop-blur-md sticky top-0 z-40 border-b border-border/50">
          <Link href="/" className="block">
            <img src={logoPath} alt="Fanan Logo" className="h-6 w-auto" />
          </Link>
          {user && (
            <Button 
              size="sm"
              variant="ghost"
              onClick={() => setIsUploadOpen(true)}
              className="rounded-full w-10 h-10 p-0 hidden max-[900px]:flex items-center justify-center bg-primary/10 text-primary"
            >
              <Plus className="w-5 h-5" />
            </Button>
          )}
        </header>

        <div className="p-4 sm:p-6 lg:p-8">
          {children}
        </div>
      </main>

      {/* FAB - Primary CTA */}
      {user && (
        <button
          id="post-fab"
          onClick={() => setIsUploadOpen(true)}
          className={cn(
            "fixed bottom-[28px] right-[28px] z-[999] rounded-full bg-primary text-primary-foreground shadow-md transition-all duration-[120ms] ease-in-out hover:scale-105 active:scale-[0.96] flex items-center justify-center gap-2",
            "min-[900px]:px-6 min-[900px]:h-14 min-[900px]:rounded-2xl",
            "max-[900px]:w-14 max-[900px]:h-14",
            "max-[480px]:scale-[0.85]"
          )}
        >
          <ImagePlus className="w-6 h-6" />
          <span className="hidden min-[900px]:inline font-bold">{t('postArtwork')}</span>
        </button>
      )}

      {/* Global Upload Modal */}
      {user && (
        <CreatePostDialog 
          open={isUploadOpen} 
          onOpenChange={setIsUploadOpen} 
          trigger={null}
        />
      )}

      {/* Mobile Bottom Nav */}
      <nav className="md:hidden fixed bottom-0 inset-x-0 glass border-t-0 border-white/20 pb-safe z-50">
        <div className="flex items-center justify-around p-2">
          {navItems.map((item) => {
            const isActive = location === item.href;
            return (
              <Link key={item.href} href={item.href}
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
    </div>
  );
}

