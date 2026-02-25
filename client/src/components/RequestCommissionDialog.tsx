import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Brush, Loader2 } from "lucide-react";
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

const formSchema = z.object({
  title: z.string().min(3, "Title is required"),
  description: z.string().min(10, "Please provide more details"),
  budget: z.coerce.number().min(5, "Budget must be at least $5"),
  moodboardUrls: z.string().optional(),
});

type FormValues = z.infer<typeof formSchema>;

export function RequestCommissionDialog({ artist }: { artist: User }) {
  const [open, setOpen] = useState(false);
  const { user } = useAuth();
  const createCommission = useCreateCommission();
  const { toast } = useToast();

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      title: "",
      description: "",
      budget: artist.minCommissionPrice || 50,
      moodboardUrls: "",
    },
  });

  const onSubmit = async (data: FormValues) => {
    if (!user?.id) return;
    
    const urls = data.moodboardUrls ? data.moodboardUrls.split(',').map(s => s.trim()) : [];
    
    createCommission.mutate(
      { 
        ...data, 
        moodboardUrls: urls,
        clientId: user.id,
        artistId: artist.id
      },
      {
        onSuccess: () => {
          setOpen(false);
          form.reset();
          toast({ title: "Request sent!", description: `Commission request sent to ${artist.firstName || 'the artist'}.` });
        },
        onError: (err) => {
          toast({ title: "Failed to send", description: err.message, variant: "destructive" });
        }
      }
    );
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button className="w-full rounded-xl bg-primary text-primary-foreground hover:bg-primary/90">
          <Brush className="w-4 h-4 mr-2" />
          Request Commission
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[425px] rounded-3xl">
        <DialogHeader>
          <DialogTitle className="text-2xl font-display">Commission {artist.firstName || 'Artist'}</DialogTitle>
          <DialogDescription>
            {artist.minCommissionPrice ? `Artist minimum: $${artist.minCommissionPrice}. ` : ''}
            Describe what you'd like them to create.
          </DialogDescription>
        </DialogHeader>
        
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5 mt-2">
          <div className="space-y-2">
            <Label htmlFor="title">Project Title</Label>
            <Input 
              id="title" 
              placeholder="e.g. Fantasy Character Portrait" 
              className="rounded-xl bg-muted/50 border-transparent focus:bg-background"
              {...form.register("title")} 
            />
            {form.formState.errors.title && (
              <p className="text-sm text-destructive">{form.formState.errors.title.message}</p>
            )}
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="budget">Budget ($)</Label>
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
            <Label htmlFor="moodboard">Moodboard Images (comma-separated URLs)</Label>
            <Input 
              id="moodboard" 
              placeholder="https://image1.jpg, https://image2.jpg"
              className="rounded-xl bg-muted/50 border-transparent focus:bg-background"
              {...form.register("moodboardUrls")} 
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Details</Label>
            <Textarea 
              id="description" 
              placeholder="Describe the style, colors, reference material..." 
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
            {createCommission.isPending ? "Sending..." : "Send Request"}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
