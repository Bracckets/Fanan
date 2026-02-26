import { useState, useRef } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Brush, Loader2, Upload, X, ImagePlus } from "lucide-react";
import { useCreateCommission } from "@/hooks/use-commissions";
import { useAuth } from "@/hooks/use-auth";
import { useToast } from "@/hooks/use-toast";
import type { User } from "@shared/schema";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useLanguage } from "@/lib/i18n";

export function RequestCommissionDialog({ artist }: { artist: User }) {
  const [open, setOpen] = useState(false);
  const [moodboardPreviews, setMoodboardPreviews] = useState<string[]>([]);
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { user } = useAuth();
  const createCommission = useCreateCommission();
  const { toast } = useToast();
  const { t } = useLanguage();

  const formSchema = z.object({
    title: z.string().min(3, t('titleRequired')),
    description: z.string().min(10, t('provideMoreDetails')),
    budget: z.coerce.number().min(5, t('budgetMinimum')),
  });

  type FormValues = z.infer<typeof formSchema>;

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      title: "",
      description: "",
      budget: artist.minCommissionPrice || 50,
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

    createCommission.mutate(
      {
        ...data,
        moodboardUrls: moodboardPreviews,
        clientId: user.id,
        artistId: artist.id,
      },
      {
        onSuccess: () => {
          setOpen(false);
          form.reset();
          setMoodboardPreviews([]);
          toast({ title: t('requestSent'), description: `${t('commissionRequestSentTo')} ${artist.firstName || t('artist')}.` });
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

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>
        <Button className="w-full rounded-xl bg-primary text-primary-foreground hover:bg-primary/90">
          <Brush className="w-4 h-4 mr-2" />
          {t('requestCommission')}
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[425px] rounded-3xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-2xl font-display">{t('commissionArtist')} {artist.firstName || t('artist')}</DialogTitle>
          <DialogDescription>
            {artist.minCommissionPrice ? `${t('artistMinimum')} $${artist.minCommissionPrice}. ` : ''}
            {t('describeWhatYouLike')}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5 mt-2">
          <div className="space-y-2">
            <Label htmlFor="title">{t('projectTitle')}</Label>
            <Input
              id="title"
              placeholder={t('projectTitlePlaceholder')}
              className="rounded-xl bg-muted/50 border-transparent focus:bg-background"
              {...form.register("title")}
            />
            {form.formState.errors.title && (
              <p className="text-sm text-destructive">{form.formState.errors.title.message}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="budget">{t('budget')}</Label>
            <Input
              id="budget"
              type="number"
              className="rounded-xl bg-muted/50 border-transparent focus:bg-background"
              {...form.register("budget")}
            />
            {form.formState.errors.budget && (
              <p className="text-sm text-destructive">{form.formState.errors.budget.message}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label>{t('moodboardOptional')}</Label>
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
              <div className="grid grid-cols-3 gap-2 mb-2">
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
              className={`w-full rounded-xl border-2 border-dashed flex flex-col items-center justify-center gap-1.5 py-4 transition-colors cursor-pointer ${
                isDragging
                  ? "border-primary bg-primary/5"
                  : "border-border hover:border-primary/50 hover:bg-muted/30 bg-muted/10"
              }`}
              data-testid="button-moodboard-upload"
            >
              {moodboardPreviews.length === 0 ? (
                <>
                  <Upload className="w-6 h-6 text-muted-foreground" />
                  <p className="text-sm font-medium">{t('clickToUpload')}</p>
                  <p className="text-xs text-muted-foreground">{t('imageFormats')}</p>
                </>
              ) : (
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <ImagePlus className="w-4 h-4" />
                  {t('addMoreImages')}
                </div>
              )}
            </button>
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">{t('details')}</Label>
            <Textarea
              id="description"
              placeholder={t('describeStyle')}
              className="rounded-xl min-h-[120px] bg-muted/50 border-transparent focus:bg-background resize-none"
              {...form.register("description")}
            />
            {form.formState.errors.description && (
              <p className="text-sm text-destructive">{form.formState.errors.description.message}</p>
            )}
          </div>

          <Button
            type="submit"
            className="w-full rounded-xl h-12 text-lg font-semibold shadow-lg shadow-primary/20"
            disabled={createCommission.isPending}
          >
            {createCommission.isPending ? <Loader2 className="w-5 h-5 animate-spin mr-2" /> : null}
            {createCommission.isPending ? t('sending') : t('sendRequest')}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
