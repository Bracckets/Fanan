import { useState } from "react";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { ImageUploadField } from "@/components/ImageUploadField";
import { useUpdateProfile } from "@/hooks/use-users";
import { useLanguage } from "@/lib/i18n";
import { Loader2, Check, ChevronRight, Palette, Image, UserCircle } from "lucide-react";
import { cn } from "@/lib/utils";
import logoPath from "@assets/Fanan Logo Extended.svg";

interface OnboardingModalProps {
  user: { id: string; firstName?: string | null; email?: string | null; profileImageUrl?: string | null };
  onComplete: () => void;
}

const STEPS = ["welcome", "photo", "header", "bio"] as const;
type Step = typeof STEPS[number];

export function OnboardingModal({ user, onComplete }: OnboardingModalProps) {
  const { lang } = useLanguage();
  const isAr = lang === 'ar';
  const updateProfile = useUpdateProfile();

  const [step, setStep] = useState<Step>("welcome");
  const [profileImageUrl, setProfileImageUrl] = useState(user.profileImageUrl || "");
  const [headerImageUrl, setHeaderImageUrl] = useState("");
  const [bio, setBio] = useState("");

  const stepIndex = STEPS.indexOf(step);
  const displayName = user.firstName || user.email?.split('@')[0] || 'there';

  const handleFinish = () => {
    updateProfile.mutate(
      { profileImageUrl, headerImageUrl, bio },
      { onSuccess: onComplete, onError: onComplete }
    );
  };

  const steps = [
    { key: "photo", icon: UserCircle, label: isAr ? "صورة الملف" : "Profile Photo" },
    { key: "header", icon: Image, label: isAr ? "صورة الغلاف" : "Cover Image" },
    { key: "bio", icon: Palette, label: isAr ? "نبذة عنك" : "About You" },
  ];

  return (
    <Dialog open>
      <DialogContent className="sm:max-w-lg rounded-3xl p-0 overflow-hidden border-none shadow-2xl" hideClose>
        {step === "welcome" && (
          <div className="p-8 text-center space-y-6">
            <img src={logoPath} alt="Fanan" className="h-8 w-auto mx-auto" />
            <div className="space-y-2">
              <h2 className="text-3xl font-display font-bold">
                {isAr ? `مرحباً، ${displayName}!` : `Welcome, ${displayName}!`}
              </h2>
              <p className="text-muted-foreground leading-relaxed">
                {isAr
                  ? 'لنُعدّ ملفك الشخصي. يستغرق الأمر 30 ثانية فقط.'
                  : "Let's set up your profile. It only takes 30 seconds."}
              </p>
            </div>

            <div className="flex justify-center gap-4">
              {steps.map((s) => {
                const Icon = s.icon;
                return (
                  <div key={s.key} className="flex flex-col items-center gap-2 text-center w-20">
                    <div className="w-12 h-12 rounded-2xl bg-primary/10 flex items-center justify-center">
                      <Icon className="w-5 h-5 text-primary" />
                    </div>
                    <span className="text-[11px] font-medium text-muted-foreground">{s.label}</span>
                  </div>
                );
              })}
            </div>

            <Button
              onClick={() => setStep("photo")}
              className="w-full h-12 rounded-2xl font-semibold text-base"
              data-testid="button-onboarding-start"
            >
              {isAr ? 'ابدأ الآن' : "Let's go"} <ChevronRight className="w-4 h-4 ml-1" />
            </Button>

            <button
              onClick={onComplete}
              className="text-xs text-muted-foreground hover:text-foreground transition-colors"
              data-testid="button-onboarding-skip"
            >
              {isAr ? 'تخطّى الآن' : 'Skip for now'}
            </button>
          </div>
        )}

        {step === "photo" && (
          <div className="p-8 space-y-6">
            <StepHeader current={1} total={3} title={isAr ? 'اختر صورة ملفك الشخصي' : 'Your profile photo'} subtitle={isAr ? 'يُنصح: 800×800 بكسل · نسبة 1:1' : 'Recommended: 800×800 px · 1:1 ratio'} />
            <div className="flex flex-col items-center gap-4">
              <Avatar className="w-24 h-24 border-4 border-primary/20 shadow-lg">
                <AvatarImage src={profileImageUrl} />
                <AvatarFallback className="text-2xl bg-primary/10 text-primary font-display">
                  {displayName[0]?.toUpperCase()}
                </AvatarFallback>
              </Avatar>
              <div className="w-full">
                <ImageUploadField
                  label={isAr ? 'صورة الملف الشخصي' : 'Profile photo'}
                  value={profileImageUrl}
                  onChange={setProfileImageUrl}
                  aspect={1}
                  testId="input-onboarding-profile-image"
                />
              </div>
            </div>
            <StepFooter
              onBack={() => setStep("welcome")}
              onNext={() => setStep("header")}
              nextLabel={isAr ? 'التالي' : 'Next'}
              backLabel={isAr ? 'رجوع' : 'Back'}
              skipLabel={isAr ? 'تخطّى' : 'Skip'}
              onSkip={() => setStep("header")}
            />
          </div>
        )}

        {step === "header" && (
          <div className="p-8 space-y-6">
            <StepHeader current={2} total={3} title={isAr ? 'اختر صورة الغلاف' : 'Your cover image'} subtitle={isAr ? 'يُنصح: 1500×500 بكسل · نسبة 3:1' : 'Recommended: 1500×500 px · 3:1 ratio'} />
            {headerImageUrl && (
              <div className="h-24 rounded-2xl overflow-hidden bg-muted">
                <img src={headerImageUrl} className="w-full h-full object-cover" alt="Header preview" />
              </div>
            )}
            <ImageUploadField
              label={isAr ? 'صورة الغلاف' : 'Cover image'}
              value={headerImageUrl}
              onChange={setHeaderImageUrl}
              aspect={3}
              testId="input-onboarding-header-image"
            />
            <StepFooter
              onBack={() => setStep("photo")}
              onNext={() => setStep("bio")}
              nextLabel={isAr ? 'التالي' : 'Next'}
              backLabel={isAr ? 'رجوع' : 'Back'}
              skipLabel={isAr ? 'تخطّى' : 'Skip'}
              onSkip={() => setStep("bio")}
            />
          </div>
        )}

        {step === "bio" && (
          <div className="p-8 space-y-6">
            <StepHeader current={3} total={3} title={isAr ? 'أخبرنا عن نفسك' : 'Tell us about yourself'} subtitle={isAr ? 'نبذة قصيرة تظهر في ملفك الشخصي' : 'A short bio shown on your profile'} />
            <div className="space-y-2">
              <Label>{isAr ? 'نبذة عنك' : 'Bio'}</Label>
              <Textarea
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                placeholder={isAr ? 'أنا فنان رقمي مولع بـ...' : "I'm a digital artist who loves..."}
                className="rounded-2xl min-h-[120px] resize-none"
                maxLength={280}
                data-testid="input-onboarding-bio"
              />
              <p className="text-[11px] text-muted-foreground text-right">{bio.length}/280</p>
            </div>
            <div className="flex flex-col gap-3">
              <Button
                onClick={handleFinish}
                disabled={updateProfile.isPending}
                className="w-full h-12 rounded-2xl font-semibold"
                data-testid="button-onboarding-finish"
              >
                {updateProfile.isPending
                  ? <><Loader2 className="w-4 h-4 animate-spin mr-2" /> {isAr ? 'جارٍ الحفظ...' : 'Saving...'}</>
                  : <><Check className="w-4 h-4 mr-2" /> {isAr ? 'إنهاء الإعداد' : 'Complete setup'}</>
                }
              </Button>
              <Button variant="ghost" onClick={() => setStep("header")} className="rounded-2xl text-muted-foreground">
                {isAr ? 'رجوع' : 'Back'}
              </Button>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}

function StepHeader({ current, total, title, subtitle }: { current: number; total: number; title: string; subtitle: string }) {
  return (
    <div className="space-y-3">
      <div className="flex items-center gap-1.5">
        {Array.from({ length: total }).map((_, i) => (
          <div
            key={i}
            className={cn(
              "h-1.5 flex-1 rounded-full transition-all duration-300",
              i < current ? "bg-primary" : "bg-muted"
            )}
          />
        ))}
      </div>
      <div>
        <p className="text-xs text-muted-foreground">{current} / {total}</p>
        <h3 className="text-xl font-display font-bold mt-0.5">{title}</h3>
        <p className="text-sm text-muted-foreground">{subtitle}</p>
      </div>
    </div>
  );
}

function StepFooter({ onBack, onNext, onSkip, nextLabel, backLabel, skipLabel }: {
  onBack: () => void;
  onNext: () => void;
  onSkip: () => void;
  nextLabel: string;
  backLabel: string;
  skipLabel: string;
}) {
  return (
    <div className="flex flex-col gap-2">
      <Button onClick={onNext} className="w-full h-12 rounded-2xl font-semibold">
        {nextLabel} <ChevronRight className="w-4 h-4 ml-1" />
      </Button>
      <div className="flex gap-2">
        <Button variant="ghost" onClick={onBack} className="flex-1 rounded-2xl text-muted-foreground">
          {backLabel}
        </Button>
        <button onClick={onSkip} className="flex-1 text-sm text-muted-foreground hover:text-foreground transition-colors">
          {skipLabel}
        </button>
      </div>
    </div>
  );
}
