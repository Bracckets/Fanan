import { useState } from "react";
import { Loader2, MessageCircle, CheckCircle2 } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useLanguage } from "@/lib/i18n";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { useQueryClient } from "@tanstack/react-query";

interface Props {
  open: boolean;
  onClose: () => void;
  onVerified: () => void;
}

export function PhoneVerificationDialog({ open, onClose, onVerified }: Props) {
  const { t } = useLanguage();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const [step, setStep] = useState<"phone" | "otp">("phone");
  const [phone, setPhone] = useState("");
  const [code, setCode] = useState("");
  const [sending, setSending] = useState(false);
  const [verifying, setVerifying] = useState(false);
  const [error, setError] = useState("");

  const handleSend = async () => {
    if (!phone.trim()) return;
    setSending(true);
    setError("");
    try {
      await apiRequest("POST", "/api/verify/send", { phoneNumber: phone.trim() });
      setStep("otp");
      toast({ title: t("otpSentToWhatsapp") });
    } catch (err: any) {
      const msg = await err.text?.().catch(() => "") || err.message || "Failed to send OTP";
      let parsed: any = {};
      try { parsed = JSON.parse(msg); } catch {}
      setError(parsed.message || msg);
    } finally {
      setSending(false);
    }
  };

  const handleVerify = async () => {
    if (code.length !== 6) return;
    setVerifying(true);
    setError("");
    try {
      await apiRequest("POST", "/api/verify/check", { phoneNumber: phone.trim(), code: code.trim() });
      toast({ title: t("phoneVerifiedSuccess") });
      await queryClient.invalidateQueries({ queryKey: ["/api/users/me"] });
      onVerified();
    } catch (err: any) {
      setError(t("invalidOtp"));
    } finally {
      setVerifying(false);
    }
  };

  const handleOpenChange = (open: boolean) => {
    if (!open) {
      setStep("phone");
      setCode("");
      setError("");
      onClose();
    }
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="sm:max-w-[400px] rounded-3xl">
        <DialogHeader>
          <DialogTitle className="text-2xl font-display flex items-center gap-2">
            <MessageCircle className="w-6 h-6 text-green-500" />
            {t("verifyPhone")}
          </DialogTitle>
          <DialogDescription className="text-sm text-muted-foreground mt-1">
            {t("verifyPhoneDesc")}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-5 py-2">
          {step === "phone" ? (
            <>
              <div className="space-y-2">
                <Label htmlFor="phone-input">{t("phoneNumberLabel")}</Label>
                <Input
                  id="phone-input"
                  type="tel"
                  dir="ltr"
                  placeholder={t("phonePlaceholder")}
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handleSend()}
                  className="rounded-xl text-lg tracking-wide"
                  data-testid="input-phone-number"
                />
              </div>
              {error && (
                <p className="text-sm text-destructive" data-testid="text-phone-error">{error}</p>
              )}
              <Button
                className="w-full rounded-xl h-12 bg-green-600 hover:bg-green-700 text-white"
                onClick={handleSend}
                disabled={sending || !phone.trim()}
                data-testid="button-send-otp"
              >
                {sending ? (
                  <Loader2 className="w-4 h-4 animate-spin mr-2" />
                ) : (
                  <MessageCircle className="w-4 h-4 mr-2" />
                )}
                {t("sendOtpWhatsapp")}
              </Button>
            </>
          ) : (
            <>
              <div className="p-3 bg-green-50 dark:bg-green-950/30 rounded-2xl text-sm text-green-700 dark:text-green-300 text-center">
                {t("otpSentToWhatsapp")} <span dir="ltr" className="font-mono font-semibold">{phone}</span>
              </div>
              <div className="space-y-2">
                <Label htmlFor="otp-input">{t("enterOtpCode")}</Label>
                <Input
                  id="otp-input"
                  type="text"
                  inputMode="numeric"
                  maxLength={6}
                  dir="ltr"
                  placeholder="000000"
                  value={code}
                  onChange={(e) => setCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
                  onKeyDown={(e) => e.key === "Enter" && handleVerify()}
                  className="rounded-xl text-center text-2xl tracking-[0.5em] font-mono h-14"
                  data-testid="input-otp-code"
                />
              </div>
              {error && (
                <p className="text-sm text-destructive text-center" data-testid="text-otp-error">{error}</p>
              )}
              <Button
                className="w-full rounded-xl h-12"
                onClick={handleVerify}
                disabled={verifying || code.length !== 6}
                data-testid="button-verify-otp"
              >
                {verifying ? (
                  <Loader2 className="w-4 h-4 animate-spin mr-2" />
                ) : (
                  <CheckCircle2 className="w-4 h-4 mr-2" />
                )}
                {t("verifyCode")}
              </Button>
              <button
                type="button"
                onClick={() => { setStep("phone"); setCode(""); setError(""); }}
                className="w-full text-sm text-muted-foreground hover:text-foreground transition-colors underline-offset-2 hover:underline"
                data-testid="button-resend-code"
              >
                {t("resendCode")}
              </button>
            </>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
