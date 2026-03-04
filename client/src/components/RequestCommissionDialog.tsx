import { useState, useRef } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Brush, Loader2, Upload, X, ImagePlus, Info } from "lucide-react";
import { useCreateCommission } from "@/hooks/use-commissions";
import { useAuth } from "@/hooks/use-auth";
import { useToast } from "@/hooks/use-toast";
import type { User } from "@shared/schema";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useLanguage } from "@/lib/i18n";
import { RiyalSymbol } from "@/components/RiyalSymbol";
import { useAuthPrompt } from "@/contexts/auth-prompt";
import riyalSymbol from "@assets/Saudi_Riyal_Symbol-2.svg";

export function RequestCommissionDialog({ artist }: { artist: User }) {
  const [open, setOpen] = useState(false);
  const [moodboardPreviews, setMoodboardPreviews] = useState<string[]>([]);
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { user } = useAuth();
  const { requireAuth } = useAuthPrompt();
  const createCommission = useCreateCommission();
  const { toast } = useToast();
  const { t } = useLanguage();

  const formSchema = z.object({
    title: z.string().min(3, t('titleRequired')),
    commissionType: z.string().default("illustration"),
    description: z.string().min(10, t('provideMoreDetails')),
    budget: z.coerce.number().min(5, t('budgetMinimum')),
    usageRights: z.string().default("personal"),
    deadline: z.string().optional().refine((val) => {
      if (!val) return true;
      const selectedDate = new Date(val);
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      return selectedDate >= today;
    }, {
      message: t('deadlineInPast') || "Deadline cannot be in the past",
    }),
  });

  type FormValues = z.infer<typeof formSchema>;

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      title: "",
      commissionType: "illustration",
      description: "",
      budget: artist.minCommissionPrice || 50,
      usageRights: "personal",
      deadline: "",
    },
  });

  const readFileAsDataUrl = (file: File): Promise<string> =>
    new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });

  const handleFiles = async (files: FileList) => {
    const imageFiles = Array.from(files).filter(f => f.type.startsWith("image/"));
    const dataUrls = await Promise.all(imageFiles.map(readFileAsDataUrl));
    setMoodboardPreviews(prev => [...prev, ...dataUrls]);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files?.length) handleFiles(e.target.files);
    e.target.value = "";
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files?.length) handleFiles(e.dataTransfer.files);
  };

  const removeImage = (index: number) => {
    setMoodboardPreviews(prev => prev.filter((_, i) => i !== index));
  };

  const onSubmit = async (data: FormValues) => {
    if (!user?.id) return;

    const deadlineDate = data.deadline ? new Date(data.deadline) : undefined;

    createCommission.mutate(
      {
        ...data,
        revisions: 3,
        deadline: deadlineDate,
        moodboardUrls: moodboardPreviews,
        clientId: user.id,
        artistId: artist.id,
      },
      {
        onSuccess: () => {
          setOpen(false);
          form.reset();
          setMoodboardPreviews([]);
          toast({
            title: t('requestSent'),
            description: `${t('commissionRequestSentTo')} ${artist.firstName || t('artist')}.`,
          });
        },
        onError: (err) => {
          toast({ title: t('failedToSend'), description: err.message, variant: "destructive" });
        },
      }
    );
  };

  const handleOpenChange = (val: boolean) => {
    setOpen(val);
    if (!val) {
      form.reset();
      setMoodboardPreviews([]);
    }
  };

  const handleTriggerClick = () => {
    if (requireAuth()) setOpen(true);
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <Button
        onClick={handleTriggerClick}
        className="w-full rounded-xl bg-primary text-primary-foreground hover:bg-primary/90 border-0 shadow-none"
        data-testid="button-request-commission-trigger"
      >
        <Brush className="w-4 h-4 mr-2" />
        {t('requestCommission')}
      </Button>
      <DialogContent className="sm:max-w-[460px] rounded-3xl max-h-[92vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-2xl font-display">
            {t('commissionArtist')} {artist.firstName || t('artist')}
          </DialogTitle>
          <DialogDescription>
            {artist.minCommissionPrice ? (
              <span className="flex items-center gap-1" dir="ltr">
                {t('artistMinimum')} <RiyalSymbol className="w-3 h-3" /> {artist.minCommissionPrice}.
              </span>
            ) : ''}
            {t('describeWhatYouLike')}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 mt-2">
          {/* Project Title */}
          <div className="space-y-1.5">
            <Label htmlFor="title">{t('projectTitle')}</Label>
            <Input
              id="title"
              placeholder={t('projectTitlePlaceholder')}
              className="rounded-xl bg-muted/50 border-transparent focus:bg-background"
              {...form.register("title")}
            />
            {form.formState.errors.title && (
              <p className="text-xs text-destructive">{form.formState.errors.title.message}</p>
            )}
          </div>

          {/* Art Type + Usage Rights */}
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label>{t('commissionType')}</Label>
              <Select
                defaultValue="illustration"
                onValueChange={(v) => form.setValue("commissionType", v)}
              >
                <SelectTrigger className="rounded-xl bg-muted/50 border-transparent h-10" data-testid="select-commission-type">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="illustration">{t('typeIllustration')}</SelectItem>
                  <SelectItem value="portrait">{t('typePortrait')}</SelectItem>
                  <SelectItem value="logo">{t('typeLogo')}</SelectItem>
                  <SelectItem value="pattern">{t('typePattern')}</SelectItem>
                  <SelectItem value="other">{t('typeOther')}</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <Label>{t('usageRights')}</Label>
              <Select
                defaultValue="personal"
                onValueChange={(v) => form.setValue("usageRights", v)}
              >
                <SelectTrigger className="rounded-xl bg-muted/50 border-transparent h-10" data-testid="select-usage-rights">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="personal">{t('usagePersonal')}</SelectItem>
                  <SelectItem value="commercial">{t('usageCommercial')}</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Budget + Deadline */}
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <div className="flex items-center gap-1.5 overflow-hidden">
                <Label htmlFor="budget" className="text-[13px] sm:text-sm truncate block">{t("budget")}</Label>
                <img src={riyalSymbol} alt="SAR" className="w-3.5 h-3.5 opacity-70 flex-shrink-0" />
              </div>
              <Input
                id="budget"
                type="number"
                className="rounded-xl bg-muted/50 border-transparent focus:bg-background"
                {...form.register("budget")}
              />
              {form.formState.errors.budget && (
                <p className="text-xs text-destructive">
                  {form.formState.errors.budget.message}
                </p>
              )}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="deadline" className="text-[13px] sm:text-sm truncate block">{t('deadline')}</Label>
              <Input
                id="deadline"
                type="date"
                min={new Date().toISOString().split('T')[0]}
                className="rounded-xl bg-muted/50 border-transparent focus:bg-background"
                {...form.register("deadline")}
              />
              {form.formState.errors.deadline && (
                <p className="text-xs text-destructive">{form.formState.errors.deadline.message}</p>
              )}
            </div>
          </div>

          {/* Moodboard Upload */}
          <div className="space-y-1.5">
            <div className="flex items-center gap-1.5">
              <Label>{t('moodboardOptional')}</Label>
              <span className="relative group cursor-default">
                <Info className="w-3.5 h-3.5 text-muted-foreground/60 hover:text-muted-foreground transition-colors" />
                <span className="pointer-events-none absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-52 rounded-xl bg-popover border border-border/50 shadow-lg px-3 py-2 text-[11px] leading-relaxed text-popover-foreground opacity-0 group-hover:opacity-100 transition-opacity duration-150 z-50 text-center">
                  {t('moodboardTooltip')}
                </span>
              </span>
            </div>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              multiple
              className="hidden"
              onChange={handleFileChange}
              data-testid="input-moodboard-files"
            />

            {moodboardPreviews.length > 0 && (
              <div className="grid grid-cols-4 gap-2 mb-2">
                {moodboardPreviews.map((src, i) => (
                  <div key={i} className="relative aspect-square rounded-xl overflow-hidden border border-border">
                    <img src={src} alt={`Moodboard ${i + 1}`} className="w-full h-full object-cover" />
                    <button
                      type="button"
                      onClick={() => removeImage(i)}
                      className="absolute top-1 right-1 bg-black/60 text-white rounded-full w-5 h-5 flex items-center justify-center hover:bg-black/80 transition-colors"
                      data-testid={`button-remove-moodboard-${i}`}
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </div>
                ))}
              </div>
            )}

            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              onDrop={handleDrop}
              onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
              onDragLeave={() => setIsDragging(false)}
              className={`w-full rounded-xl border-2 border-dashed flex items-center justify-center gap-2 py-3 transition-colors cursor-pointer text-sm ${
                isDragging
                  ? "border-primary bg-primary/5"
                  : "border-border hover:border-primary/50 hover:bg-muted/30 bg-muted/10"
              }`}
              data-testid="button-moodboard-upload"
            >
              {moodboardPreviews.length === 0 ? (
                <>
                  <Upload className="w-4 h-4 text-muted-foreground" />
                  <span className="text-muted-foreground">{t('clickToUpload')}</span>
                </>
              ) : (
                <>
                  <ImagePlus className="w-4 h-4 text-muted-foreground" />
                  <span className="text-muted-foreground">{t('addMoreImages')}</span>
                </>
              )}
            </button>
          </div>

          {/* Description */}
          <div className="space-y-1.5">
            <Label htmlFor="description">{t('details')}</Label>
            <Textarea
              id="description"
              placeholder={t('describeStyle')}
              className="rounded-xl min-h-[100px] bg-muted/50 border-transparent focus:bg-background resize-none"
              {...form.register("description")}
            />
            {form.formState.errors.description && (
              <p className="text-xs text-destructive">{form.formState.errors.description.message}</p>
            )}
          </div>

          <Button
            type="submit"
            className="w-full rounded-xl h-12 text-base font-semibold shadow-lg shadow-primary/20"
            disabled={createCommission.isPending}
            data-testid="button-send-commission"
          >
            {createCommission.isPending ? <Loader2 className="w-5 h-5 animate-spin mr-2" /> : null}
            {createCommission.isPending ? t('sending') : t('sendRequest')}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
