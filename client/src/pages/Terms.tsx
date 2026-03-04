import { useLanguage, TranslationKey } from "@/lib/i18n";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Shield, Lock, Info, Landmark, Sparkles } from "lucide-react";
import { useSEO } from "@/hooks/use-seo";

export function Terms() {
  const { t } = useLanguage();
  useSEO({
    title: "Terms of Service & Privacy Policy",
    description: "Read Fanan's Terms of Service and Privacy Policy. Learn how we handle your data, commissions, and platform fees.",
  });

  return (
    <div className="container max-w-4xl mx-auto py-12 px-4 animate-in fade-in slide-in-from-bottom-4 duration-700">
      <div className="text-center mb-12">
        <h1 className="text-4xl font-display font-bold mb-4">{t('termsAndPrivacy')}</h1>
        <p className="text-muted-foreground">{t('lastUpdated')}: March 2026</p>
      </div>

      <div className="space-y-8">
        <Card className="border-none shadow-sm bg-muted/30 rounded-3xl overflow-hidden">
          <CardHeader className="bg-primary/5 pb-8">
            <div className="w-12 h-12 rounded-2xl bg-primary/10 flex items-center justify-center mb-4">
              <Landmark className="w-6 h-6 text-primary" />
            </div>
            <CardTitle className="text-2xl font-display">{t('c2cModuleTitle')}</CardTitle>
          </CardHeader>
          <CardContent className="pt-6 text-lg leading-relaxed space-y-4">
            <p>{t('c2cModuleDesc')}</p>
            <div className="bg-background/50 rounded-2xl p-6 border border-border/50">
              <h4 className="font-bold mb-2 flex items-center gap-2">
                <Info className="w-4 h-4 text-primary" />
                {t('howItWorks')}
              </h4>
              <ul className="list-disc list-inside space-y-2 text-muted-foreground">
                <li>{t('step1PayDirect')}</li>
                <li>{t('step2Confirm')}</li>
                <li>{t('step3WorkBegins')}</li>
              </ul>
            </div>
          </CardContent>
        </Card>

        <Card className="border-none shadow-sm bg-muted/30 rounded-3xl overflow-hidden">
          <CardHeader className="bg-amber-500/5 pb-8">
            <div className="w-12 h-12 rounded-2xl bg-amber-500/10 flex items-center justify-center mb-4">
              <Shield className="w-6 h-6 text-amber-600" />
            </div>
            <CardTitle className="text-2xl font-display">{t('platformFeeTitleTerms')}</CardTitle>
          </CardHeader>
          <CardContent className="pt-6 text-lg leading-relaxed space-y-4">
            <p className="font-bold text-amber-700 dark:text-amber-400">{t('feeExplanation')}</p>
            <p>{t('feeReasoning')}</p>
            <div className="bg-amber-500/5 rounded-2xl p-6 border border-amber-500/10 italic text-muted-foreground">
              "{t('feeSupportNote')}"
            </div>
          </CardContent>
        </Card>

        <Card className="border-none shadow-sm bg-muted/30 rounded-3xl overflow-hidden">
          <CardHeader className="bg-blue-500/5 pb-8">
            <div className="w-12 h-12 rounded-2xl bg-blue-500/10 flex items-center justify-center mb-4">
              <Lock className="w-6 h-6 text-blue-600" />
            </div>
            <CardTitle className="text-2xl font-display">{t('privacyNoticeTitle')}</CardTitle>
          </CardHeader>
          <CardContent className="pt-6 text-lg leading-relaxed space-y-4 text-muted-foreground">
            <p>{t('privacyDesc')}</p>
            <p>{t('dataUsage')}</p>
          </CardContent>
        </Card>

        <Card className="border-none shadow-sm bg-muted/30 rounded-3xl overflow-hidden">
          <CardHeader className="bg-purple-500/5 pb-8">
            <div className="w-12 h-12 rounded-2xl bg-purple-500/10 flex items-center justify-center mb-4">
              <Sparkles className="w-6 h-6 text-purple-600" />
            </div>
            <CardTitle className="text-2xl font-display">{t('aiPolicyTitle')}</CardTitle>
          </CardHeader>
          <CardContent className="pt-6 text-lg leading-relaxed space-y-4">
            <ul className="list-disc list-outside ml-6 space-y-3 text-muted-foreground">
              {(t('aiPolicyRules') as unknown as string[]).map((rule, i) => (
                <li key={i}>{rule}</li>
              ))}
            </ul>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
