import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { ImagePlus, Loader2 } from "lucide-react";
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
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const formSchema = z.object({
  content: z.string().min(1, "Description is required"),
  imageUrl: z.string().url("Must be a valid URL"),
});

type FormValues = z.infer<typeof formSchema>;

export function CreatePostDialog() {
  const [open, setOpen] = useState(false);
  const { user } = useAuth();
  const createPost = useCreatePost();
  const { toast } = useToast();

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      content: "",
      imageUrl: "",
    },
  });

  const onSubmit = async (data: FormValues) => {
    if (!user?.id) return;
    
    createPost.mutate(
      { ...data, userId: user.id },
      {
        onSuccess: () => {
          setOpen(false);
          form.reset();
          toast({ title: "Artwork published!", description: "Your post is now live." });
        },
        onError: (err) => {
          toast({ 
            title: "Failed to publish", 
            description: err.message, 
            variant: "destructive" 
          });
        }
      }
    );
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button className="rounded-full shadow-lg shadow-primary/25 hover:shadow-xl hover:-translate-y-0.5 transition-all">
          <ImagePlus className="w-5 h-5 mr-2" />
          Post Artwork
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[425px] rounded-3xl">
        <DialogHeader>
          <DialogTitle className="text-2xl font-display">Share your work</DialogTitle>
          <DialogDescription>Upload your latest masterpiece to the gallery.</DialogDescription>
        </DialogHeader>
        
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6 mt-4">
          <div className="space-y-2">
            <Label htmlFor="imageUrl">Image URL</Label>
            <Input 
              id="imageUrl" 
              placeholder="https://images.unsplash.com/..." 
              className="rounded-xl bg-muted/50 border-transparent focus:bg-background"
              {...form.register("imageUrl")} 
            />
            {form.formState.errors.imageUrl && (
              <p className="text-sm text-destructive">{form.formState.errors.imageUrl.message}</p>
            )}
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="content">Description</Label>
            <Textarea 
              id="content" 
              placeholder="Tell us about this piece..." 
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
            {createPost.isPending ? "Publishing..." : "Publish"}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
