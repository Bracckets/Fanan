import { useState, useRef } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { ImagePlus, Loader2, Upload, X } from "lucide-react";
import { useCreatePost } from "@/hooks/use-posts";
import { useAuth } from "@/hooks/use-auth";
import { useToast } from "@/hooks/use-toast";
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
import { Label } from "@/components/ui/label";
import { useLanguage } from "@/lib/i18n";

export function CreatePostDialog({ 
  open: externalOpen, 
  onOpenChange: externalOnOpenChange,
  trigger = true
}: { 
  open?: boolean; 
  onOpenChange?: (open: boolean) => void;
  trigger?: React.ReactNode | null;
}) {
  const [internalOpen, setInternalOpen] = useState(false);
  
  const open = externalOpen !== undefined ? externalOpen : internalOpen;
  const setOpen = externalOnOpenChange !== undefined ? externalOnOpenChange : setInternalOpen;
  
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { user } = useAuth();
  const createPost = useCreatePost();
  const { toast } = useToast();
  const { t } = useLanguage();

  const formSchema = z.object({
    content: z.string().min(1, t('descriptionRequired')),
  });

  type FormValues = z.infer<typeof formSchema>;

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: { content: "" },
  });

  const readFileAsDataUrl = (file: File): Promise<string> =>
    new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });

  const handleFile = async (file: File) => {
    if (!file.type.startsWith("image/")) return;
    const dataUrl = await readFileAsDataUrl(file);
    setImagePreview(dataUrl);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) handleFile(file);
    e.target.value = "";
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) handleFile(file);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => setIsDragging(false);

  const onSubmit = async (data: FormValues) => {
    if (!user?.id) return;
    if (!imagePreview) {
      toast({ title: t('imageRequired'), variant: "destructive" });
      return;
    }

    createPost.mutate(
      { content: data.content, imageUrl: imagePreview, userId: user.id },
      {
        onSuccess: () => {
          setOpen(false);
          form.reset();
          setImagePreview(null);
          toast({ title: t('artworkPublished'), description: t('postIsNowLive') });
        },
        onError: (err) => {
          toast({ title: t('failedToPublish'), description: err.message, variant: "destructive" });
        },
      }
    );
  };

  const handleOpenChange = (val: boolean) => {
    setOpen(val);
    if (!val) {
      form.reset();
      setImagePreview(null);
    }
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      {trigger !== null && (
        <DialogTrigger asChild>
          {trigger || (
            <Button className="rounded-full shadow-lg shadow-primary/25 hover:shadow-xl hover:-translate-y-0.5 transition-all">
              <ImagePlus className="w-5 h-5 mr-2" />
              {t('postArtwork')}
            </Button>
          )}
        </DialogTrigger>
      )}
      <DialogContent className="sm:max-w-[425px] rounded-3xl">
        <DialogHeader>
          <DialogTitle className="text-2xl font-display">{t('shareYourWork')}</DialogTitle>
          <DialogDescription>{t('uploadMasterpiece')}</DialogDescription>
        </DialogHeader>

        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6 mt-4">
          <div className="space-y-2">
            <Label>{t('uploadImage')}</Label>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={handleFileChange}
              data-testid="input-image-file"
            />

            {imagePreview ? (
              <div className="relative rounded-2xl overflow-hidden border border-border">
                <img
                  src={imagePreview}
                  alt="Preview"
                  className="w-full h-48 object-cover"
                />
                <button
                  type="button"
                  onClick={() => setImagePreview(null)}
                  className="absolute top-2 right-2 bg-black/60 text-white rounded-full w-7 h-7 flex items-center justify-center hover:bg-black/80 transition-colors"
                  data-testid="button-remove-image"
                >
                  <X className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="absolute bottom-2 right-2 bg-black/60 text-white rounded-xl px-3 py-1 text-xs hover:bg-black/80 transition-colors"
                  data-testid="button-change-image"
                >
                  {t('changeImage')}
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                onDrop={handleDrop}
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                className={`w-full h-40 rounded-2xl border-2 border-dashed flex flex-col items-center justify-center gap-2 transition-colors cursor-pointer ${
                  isDragging
                    ? "border-primary bg-primary/5"
                    : "border-border hover:border-primary/50 hover:bg-muted/30 bg-muted/10"
                }`}
                data-testid="button-upload-zone"
              >
                <Upload className="w-8 h-8 text-muted-foreground" />
                <p className="text-sm font-medium text-foreground">{t('clickToUpload')}</p>
                <p className="text-xs text-muted-foreground">{t('imageFormats')}</p>
              </button>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="content">{t('descriptionLabel')}</Label>
            <Textarea
              id="content"
              placeholder={t('tellUsAbout')}
              className="rounded-xl min-h-[100px] bg-muted/50 border-transparent focus:bg-background resize-none"
              {...form.register("content")}
            />
            {form.formState.errors.content && (
              <p className="text-sm text-destructive">{form.formState.errors.content.message}</p>
            )}
          </div>

          <Button
            type="submit"
            className="w-full rounded-xl h-12 text-lg font-semibold"
            disabled={createPost.isPending}
          >
            {createPost.isPending ? <Loader2 className="w-5 h-5 animate-spin mr-2" /> : null}
            {createPost.isPending ? t('publishing') : t('publish')}
          </Button>

          <div className="pt-2 border-t border-border/50">
            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">
              {t('communityGuidelines')}
            </p>
            <ul className="space-y-1.5">
              <li className="text-xs text-muted-foreground flex items-start gap-2">
                <span className="block w-1 h-1 rounded-full bg-primary mt-1.5 shrink-0" />
                {t('noAiGenerated')}
              </li>
              <li className="text-xs text-muted-foreground flex items-start gap-2">
                <span className="block w-1 h-1 rounded-full bg-primary mt-1.5 shrink-0" />
                {t('noNsfw')}
              </li>
            </ul>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
