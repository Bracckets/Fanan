import { useState, useRef, useEffect } from "react";
import { format } from "date-fns";
import { 
  Check, X, Clock, Palette, Loader2, Briefcase, 
  Send, Paperclip, MessageSquare, ShieldCheck, CreditCard 
} from "lucide-react";
import { useCommissions, useUpdateCommissionStatus } from "@/hooks/use-commissions";
import { useAuth } from "@/hooks/use-auth";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Card } from "@/components/ui/card";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, buildUrl } from "@shared/routes";
import { cn } from "@/lib/utils";
import { useLanguage } from "@/lib/i18n";

export function Commissions() {
  const { user } = useAuth();
  const { data: commissions, isLoading } = useCommissions();
  const updateStatus = useUpdateCommissionStatus();
  const [activeTab, setActiveTab] = useState<"received" | "sent">("received");
  const [selectedCommissionId, setSelectedCommissionId] = useState<number | null>(null);
  const { t } = useLanguage();

  if (!user) return null;

  const received = commissions?.filter(c => c.artistId === user.id) || [];
  const sent = commissions?.filter(c => c.clientId === user.id) || [];
  const selectedCommission = commissions?.find(c => c.id === selectedCommissionId);

  const handleUpdateStatus = (id: number, status: "accepted" | "rejected" | "completed") => {
    updateStatus.mutate({ id, status });
  };

  const StatusBadge = ({ status }: { status: string }) => {
    const styles = {
      pending: "bg-amber-100 text-amber-800 border-amber-200 dark:bg-amber-900/30 dark:text-amber-300",
      accepted: "bg-blue-100 text-blue-800 border-blue-200 dark:bg-blue-900/30 dark:text-blue-300",
      completed: "bg-green-100 text-green-800 border-green-200 dark:bg-green-900/30 dark:text-green-300",
      rejected: "bg-red-100 text-red-800 border-red-200 dark:bg-red-900/30 dark:text-red-300",
    }[status] || "bg-muted text-muted-foreground";

    const labelMap: Record<string, string> = {
      pending: t('statusPending'),
      accepted: t('statusAccepted'),
      completed: t('statusCompleted'),
      rejected: t('statusRejected'),
    };

    return (
      <Badge variant="outline" className={`px-3 py-1 text-[10px] font-medium ${styles}`}>
        {labelMap[status] || status}
      </Badge>
    );
  };

  return (
    <div className="animate-in fade-in duration-500 max-w-6xl mx-auto flex flex-col h-[calc(100vh-12rem)] md:h-[calc(100vh-10rem)]">
      <div className="flex justify-between items-center mb-6 shrink-0">
        <div>
          <h1 className="text-3xl font-display font-bold">{t('commissions')}</h1>
          <p className="text-sm text-muted-foreground">{t('commissionsSubtitle')}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 flex-1 min-h-0 overflow-hidden">
        {/* List Column */}
        <div className={cn(
          "lg:col-span-4 flex flex-col gap-4 min-h-0",
          selectedCommissionId && "hidden lg:flex"
        )}>
          <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as any)} className="w-full">
            <TabsList className="grid w-full grid-cols-2 bg-muted/50 p-1 rounded-2xl h-12">
              <TabsTrigger value="received" className="rounded-xl">{t('received')}</TabsTrigger>
              <TabsTrigger value="sent" className="rounded-xl">{t('sent')}</TabsTrigger>
            </TabsList>
          </Tabs>

          <ScrollArea className="flex-1">
            <div className="space-y-3 pb-4">
              {isLoading ? (
                <div className="flex justify-center py-10"><Loader2 className="w-6 h-6 animate-spin text-primary" /></div>
              ) : (activeTab === "received" ? received : sent).length === 0 ? (
                <Card className="p-8 text-center border-dashed">
                  <Briefcase className="w-8 h-8 mx-auto mb-2 opacity-20" />
                  <p className="text-sm text-muted-foreground">{t('noCommissionsFound')}</p>
                </Card>
              ) : (
                (activeTab === "received" ? received : sent).map(comm => (
                  <Card 
                    key={comm.id} 
                    className={cn(
                      "p-4 cursor-pointer transition-all hover:border-primary/50",
                      selectedCommissionId === comm.id ? 'border-primary ring-1 ring-primary/20 bg-primary/5' : ''
                    )}
                    onClick={() => setSelectedCommissionId(comm.id)}
                  >
                    <div className="flex justify-between items-start mb-2">
                      <h3 className="font-bold line-clamp-1 text-sm">{comm.title}</h3>
                      <p className="font-bold text-primary text-sm">${comm.budget}</p>
                    </div>
                    <div className="flex items-center gap-2 mb-3">
                      <Avatar className="w-5 h-5 text-[10px]">
                        <AvatarImage src={(activeTab === 'received' ? comm.client : comm.artist)?.profileImageUrl || ""} />
                        <AvatarFallback>U</AvatarFallback>
                      </Avatar>
                      <span className="text-[10px] text-muted-foreground truncate">
                        {activeTab === 'received' ? (comm.client?.firstName || t('client')) : (comm.artist?.firstName || t('artist'))}
                      </span>
                    </div>
                    <StatusBadge status={comm.status} />
                  </Card>
                ))
              )}
            </div>
          </ScrollArea>
        </div>

        {/* Chat/Detail Column */}
        <div className={cn(
          "lg:col-span-8 flex flex-col bg-card rounded-3xl border border-border/50 overflow-hidden shadow-sm min-h-0",
          !selectedCommissionId && "hidden lg:flex"
        )}>
          {selectedCommission ? (
            <div className="flex flex-col h-full overflow-hidden">
              <div className="lg:hidden p-2 border-b border-border/50">
                <Button 
                  variant="ghost" 
                  size="sm" 
                  onClick={() => setSelectedCommissionId(null)}
                >
                  <X className="w-4 h-4 mr-2" /> {t('backToList')}
                </Button>
              </div>
              <CommissionDetail 
                commission={selectedCommission} 
                currentUser={user}
                onUpdateStatus={handleUpdateStatus}
                isUpdating={updateStatus.isPending}
              />
            </div>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center text-center p-10 opacity-40">
              <MessageSquare className="w-16 h-16 mb-4" />
              <h3 className="text-xl font-bold">{t('selectACommission')}</h3>
              <p>{t('viewDetailsAndChat')}</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function CommissionDetail({ commission, currentUser, onUpdateStatus, isUpdating }: { 
  commission: any, 
  currentUser: any,
  onUpdateStatus: (id: number, status: any) => void,
  isUpdating: boolean
}) {
  const isArtist = currentUser.id === commission.artistId;
  const otherUser = isArtist ? commission.client : commission.artist;
  const { t } = useLanguage();

  const statusLabelMap: Record<string, string> = {
    pending: t('statusPending'),
    accepted: t('statusAccepted'),
    completed: t('statusCompleted'),
    rejected: t('statusRejected'),
  };

  return (
    <div className="flex flex-col h-full overflow-hidden">
      <div className="p-4 border-b border-border/50 bg-muted/5 flex justify-between items-center shrink-0">
        <div className="flex items-center gap-3">
          <Avatar className="w-10 h-10">
            <AvatarImage src={otherUser?.profileImageUrl || ""} />
            <AvatarFallback>{otherUser?.firstName?.[0] || 'U'}</AvatarFallback>
          </Avatar>
          <div>
            <h2 className="text-sm font-bold font-display line-clamp-1">{commission.title}</h2>
            <p className="text-[10px] text-muted-foreground">{t('with')} {otherUser?.firstName || 'User'}</p>
          </div>
        </div>
        <div className="text-right">
          <p className="text-lg font-bold text-primary">${commission.budget}</p>
          <Badge variant="outline" className="capitalize text-[10px] py-0">
            {statusLabelMap[commission.status] || commission.status}
          </Badge>
        </div>
      </div>

      <div className="flex-1 flex overflow-hidden min-h-0">
        <div className="flex-1 flex flex-col min-w-0">
          <CommissionChat commissionId={commission.id} currentUserId={currentUser.id} />
        </div>

        <div className="w-64 p-4 overflow-y-auto space-y-4 hidden md:block border-l border-border/50 shrink-0">
          <section>
            <h4 className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground mb-2">{t('description')}</h4>
            <p className="text-xs leading-relaxed">{commission.description}</p>
          </section>

          {commission.moodboardUrls && commission.moodboardUrls.length > 0 && (
            <section>
              <h4 className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground mb-2">{t('moodboard')}</h4>
              <div className="grid grid-cols-2 gap-2">
                {commission.moodboardUrls.map((url: string, i: number) => (
                  <img key={i} src={url} className="rounded-lg aspect-square object-cover border border-border/50" alt="Moodboard" />
                ))}
              </div>
            </section>
          )}

          <section className="pt-4 border-t border-border/50">
            <h4 className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground mb-3">{t('actions')}</h4>
            <div className="space-y-2">
              {isArtist && commission.status === 'pending' && (
                <>
                  <Button 
                    className="w-full rounded-xl bg-green-500 hover:bg-green-600 h-9 text-xs" 
                    onClick={() => onUpdateStatus(commission.id, 'accepted')}
                    disabled={isUpdating}
                  >
                    <Check className="w-4 h-4 mr-2" /> {t('accept')}
                  </Button>
                  <Button 
                    variant="outline" 
                    className="w-full rounded-xl text-red-500 h-9 text-xs"
                    onClick={() => onUpdateStatus(commission.id, 'rejected')}
                    disabled={isUpdating}
                  >
                    <X className="w-4 h-4 mr-2" /> {t('decline')}
                  </Button>
                </>
              )}
              {isArtist && commission.status === 'accepted' && (
                <Button 
                  className="w-full rounded-xl bg-primary h-9 text-xs" 
                  onClick={() => onUpdateStatus(commission.id, 'completed')}
                  disabled={isUpdating}
                >
                  {t('markCompleted')}
                </Button>
              )}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}

function CommissionChat({ commissionId, currentUserId }: { commissionId: number, currentUserId: string }) {
  const [input, setInput] = useState("");
  const [attachmentPreview, setAttachmentPreview] = useState<string | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const queryClient = useQueryClient();
  const { t } = useLanguage();

  const { data: messages, isLoading } = useQuery({
    queryKey: [buildUrl(api.commissions.messages.path, { id: commissionId })],
    refetchInterval: 3000
  });

  const sendMessage = useMutation({
    mutationFn: async ({ content, attachmentUrl }: { content?: string; attachmentUrl?: string }) => {
      const res = await fetch(buildUrl(api.commissions.sendMessage.path, { id: commissionId }), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content, attachmentUrl })
      });
      if (!res.ok) throw new Error("Failed to send message");
      return res.json();
    },
    onSuccess: () => {
      setInput("");
      setAttachmentPreview(null);
      queryClient.invalidateQueries({ queryKey: [buildUrl(api.commissions.messages.path, { id: commissionId })] });
    }
  });

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      setAttachmentPreview(reader.result as string);
    };
    reader.readAsDataURL(file);
    e.target.value = "";
  };

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if ((!input.trim() && !attachmentPreview) || sendMessage.isPending) return;
    sendMessage.mutate({ 
      content: input.trim() || undefined, 
      attachmentUrl: attachmentPreview || undefined 
    });
  };

  return (
    <div className="flex flex-col h-full min-h-0">
      <ScrollArea ref={scrollRef} className="flex-1 p-4">
        <div className="space-y-3">
          {isLoading ? (
            <div className="flex justify-center"><Loader2 className="w-5 h-5 animate-spin opacity-20" /></div>
          ) : messages?.length === 0 ? (
            <div className="text-center py-10 opacity-30 text-xs italic">{t('startConversation')}</div>
          ) : messages?.map((msg: any) => (
            <div key={msg.id} className={cn("flex", msg.senderId === currentUserId ? 'justify-end' : 'justify-start')}>
              <div className={cn(
                "max-w-[85%] p-3 rounded-2xl text-xs",
                msg.senderId === currentUserId 
                  ? 'bg-primary text-primary-foreground rounded-tr-none shadow-sm' 
                  : 'bg-muted rounded-tl-none'
              )}>
                {msg.attachmentUrl && (
                  <img 
                    src={msg.attachmentUrl} 
                    alt="Attachment" 
                    className="rounded-xl mb-2 max-w-[200px] max-h-[200px] object-cover cursor-pointer"
                    onClick={() => window.open(msg.attachmentUrl, '_blank')}
                  />
                )}
                {msg.content && <p className="leading-normal">{msg.content}</p>}
                <p className="text-[8px] opacity-50 mt-1 text-right">{format(new Date(msg.createdAt), 'HH:mm')}</p>
              </div>
            </div>
          ))}
        </div>
      </ScrollArea>
      
      <div className="p-3 bg-muted/10 border-t border-border/50 shrink-0">
        {attachmentPreview && (
          <div className="mb-2 relative inline-block">
            <img src={attachmentPreview} alt="Preview" className="h-16 w-16 object-cover rounded-xl border border-border" />
            <button 
              type="button"
              onClick={() => setAttachmentPreview(null)}
              className="absolute -top-1 -right-1 bg-destructive text-destructive-foreground rounded-full w-4 h-4 flex items-center justify-center text-[10px]"
            >✕</button>
          </div>
        )}
        <form className="flex gap-2" onSubmit={handleSendMessage}>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={handleFileChange}
            data-testid="input-file-attachment"
          />
          <Button 
            type="button" 
            size="icon" 
            variant="ghost" 
            className="rounded-full shrink-0 h-9 w-9"
            onClick={() => fileInputRef.current?.click()}
            data-testid="button-attach-file"
          >
            <Paperclip className="w-4 h-4 text-muted-foreground" />
          </Button>
          <Input 
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={t('typeAMessage')}
            className="rounded-full bg-background border-transparent focus-visible:ring-primary/20 h-9 text-xs"
            data-testid="input-message"
          />
          <Button 
            type="submit" 
            size="icon" 
            className="rounded-full shrink-0 bg-primary shadow-lg shadow-primary/20 h-9 w-9" 
            disabled={sendMessage.isPending || (!input.trim() && !attachmentPreview)}
            data-testid="button-send-message"
          >
            {sendMessage.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
          </Button>
        </form>
      </div>
    </div>
  );
}
