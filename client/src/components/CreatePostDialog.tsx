import { useState, useRef, useEffect } from "react";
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
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { useLanguage } from "@/lib/i18n";
import { cn } from "@/lib/utils";

interface CreatePostDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const MAX_IMAGES = 4;

export function CreatePostDialog({ open, onOpenChange }: CreatePostDialogProps) {
  const [images, setImages] = useState<string[]>([]);
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { user } = useAuth();
  const createPost = useCreatePost();
  const { toast } = useToast();
  const { t } = useLanguage();

  const formSchema = z.object({
    content: z.string().min(1, t("descriptionRequired")),
  });
  type FormValues = z.infer<typeof formSchema>;

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: { content: "" },
  });

  useEffect(() => {
    if (!open) {
      form.reset();
      setImages([]);
    }
  }, [open]);

  const readFileAsDataUrl = (file: File): Promise<string> =>
    new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });

  const handleFiles = async (files: FileList | null) => {
    if (!files) return;
    const remaining = MAX_IMAGES - images.length;
    const toProcess = Array.from(files).slice(0, remaining);
    const results = await Promise.all(
      toProcess
        .filter((f) => f.type.startsWith("image/"))
        .map(readFileAsDataUrl)
    );
    setImages((prev) => [...prev, ...results].slice(0, MAX_IMAGES));
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    handleFiles(e.target.files);
    e.target.value = "";
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    handleFiles(e.dataTransfer.files);
  };

  const removeImage = (idx: number) => {
    setImages((prev) => prev.filter((_, i) => i !== idx));
  };

  const onSubmit = async (data: FormValues) => {
    if (!user?.id) return;
    if (images.length === 0) {
      toast({ title: t("imageRequired"), variant: "destructive" });
      return;
    }
    createPost.mutate(
      {
        content: data.content,
        imageUrl: images[0],
        imageUrls: images,
        userId: user.id,
      },
      {
        onSuccess: () => {
          onOpenChange(false);
          toast({ title: t("artworkPublished"), description: t("postIsNowLive") });
        },
        onError: (err) => {
          toast({ title: t("failedToPublish"), description: err.message, variant: "destructive" });
        },
      }
    );
  };

  const canAddMore = images.length < MAX_IMAGES;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[480px] rounded-3xl">
        <DialogHeader>
          <DialogTitle className="text-2xl font-display">{t("shareYourWork")}</DialogTitle>
          <DialogDescription>{t("uploadMasterpiece")}</DialogDescription>
        </DialogHeader>

        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6 mt-4">
          <div className="space-y-3">
            <Label>{t("uploadImage")}</Label>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              multiple
              className="hidden"
              onChange={handleFileChange}
              data-testid="input-image-file"
            />

            {images.length > 0 && (
              <div
                className={cn(
                  "grid gap-2 rounded-2xl overflow-hidden",
                  images.length === 1 && "grid-cols-1",
                  images.length === 2 && "grid-cols-2",
                  images.length === 3 && "grid-cols-2",
                  images.length === 4 && "grid-cols-2"
                )}
              >
                {images.map((src, idx) => (
                  <div
                    key={idx}
                    className={cn(
                      "relative group",
                      images.length === 3 && idx === 0 && "row-span-2"
                    )}
                  >
                    <img
                      src={src}
                      alt={`Preview ${idx + 1}`}
                      className={cn(
                        "w-full object-cover rounded-xl border border-border/50",
                        images.length === 1 ? "h-48" : "h-28"
                      )}
                    />
                    <button
                      type="button"
                      onClick={() => removeImage(idx)}
                      className="absolute top-1.5 right-1.5 bg-black/70 text-white rounded-full w-6 h-6 flex items-center justify-center hover:bg-black/90 transition-colors opacity-0 group-hover:opacity-100"
                      data-testid={`button-remove-image-${idx}`}
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}

            {canAddMore && (
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                onDrop={handleDrop}
                onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
                onDragLeave={() => setIsDragging(false)}
                className={cn(
                  "w-full rounded-2xl border-2 border-dashed flex flex-col items-center justify-center gap-2 transition-colors cursor-pointer",
                  images.length > 0 ? "h-16" : "h-40",
                  isDragging
                    ? "border-primary bg-primary/5"
                    : "border-border hover:border-primary/50 hover:bg-muted/30 bg-muted/10"
                )}
                data-testid="button-upload-zone"
              >
                <div className="flex items-center gap-2 text-muted-foreground">
                  <ImagePlus className="w-5 h-5" />
                  <span className="text-sm font-medium">
                    {images.length === 0 ? t("clickToUpload") : t("addMoreImages")}
                    {images.length > 0 && (
                      <span className="ml-1 text-xs opacity-60">
                        ({images.length}/{MAX_IMAGES})
                      </span>
                    )}
                  </span>
                </div>
                {images.length === 0 && (
                  <p className="text-xs text-muted-foreground">{t("imageFormats")}</p>
                )}
              </button>
            )}

            {!canAddMore && (
              <p className="text-xs text-muted-foreground text-center">
                {MAX_IMAGES} images selected (max)
              </p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="content">{t("descriptionLabel")}</Label>
            <Textarea
              id="content"
              placeholder={t("tellUsAbout")}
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
            data-testid="button-publish-post"
          >
            {createPost.isPending ? <Loader2 className="w-5 h-5 animate-spin mr-2" /> : null}
            {createPost.isPending ? t("publishing") : t("publish")}
          </Button>

          <div className="pt-2 border-t border-border/50">
            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">
              {t("communityGuidelines")}
            </p>
            <ul className="space-y-1.5">
              <li className="text-xs text-muted-foreground flex items-start gap-2">
                <span className="block w-1 h-1 rounded-full bg-primary mt-1.5 shrink-0" />
                {t("noAiGenerated")}
              </li>
              <li className="text-xs text-muted-foreground flex items-start gap-2">
                <span className="block w-1 h-1 rounded-full bg-primary mt-1.5 shrink-0" />
                {t("noNsfw")}
              </li>
            </ul>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
