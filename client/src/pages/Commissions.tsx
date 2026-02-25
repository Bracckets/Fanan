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

export function Commissions() {
  const { user } = useAuth();
  const { data: commissions, isLoading } = useCommissions();
  const updateStatus = useUpdateCommissionStatus();
  const [activeTab, setActiveTab] = useState<"received" | "sent">("received");
  const [selectedCommissionId, setSelectedCommissionId] = useState<number | null>(null);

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

    return (
      <Badge variant="outline" className={`capitalize px-3 py-1 text-sm font-medium ${styles}`}>
        {status}
      </Badge>
    );
  };

  return (
    <div className="animate-in fade-in duration-500 max-w-6xl mx-auto h-[calc(100vh-10rem)]">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-3xl font-display font-bold">Commissions</h1>
          <p className="text-muted-foreground">Manage your custom artwork requests and chat with artists.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 h-full">
        {/* List Column */}
        <div className="lg:col-span-4 flex flex-col gap-4 overflow-hidden">
          <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as any)} className="w-full">
            <TabsList className="grid w-full grid-cols-2 bg-muted/50 p-1 rounded-2xl h-12">
              <TabsTrigger value="received" className="rounded-xl">Received</TabsTrigger>
              <TabsTrigger value="sent" className="rounded-xl">Sent</TabsTrigger>
            </TabsList>
          </Tabs>

          <ScrollArea className="flex-1 pr-4">
            <div className="space-y-3">
              {isLoading ? (
                <div className="flex justify-center py-10"><Loader2 className="w-6 h-6 animate-spin text-primary" /></div>
              ) : (activeTab === "received" ? received : sent).length === 0 ? (
                <Card className="p-8 text-center border-dashed">
                  <Briefcase className="w-8 h-8 mx-auto mb-2 opacity-20" />
                  <p className="text-sm text-muted-foreground">No commissions found</p>
                </Card>
              ) : (
                (activeTab === "received" ? received : sent).map(comm => (
                  <Card 
                    key={comm.id} 
                    className={`p-4 cursor-pointer transition-all hover:border-primary/50 ${selectedCommissionId === comm.id ? 'border-primary ring-1 ring-primary/20 bg-primary/5' : ''}`}
                    onClick={() => setSelectedCommissionId(comm.id)}
                  >
                    <div className="flex justify-between items-start mb-2">
                      <h3 className="font-bold line-clamp-1">{comm.title}</h3>
                      <p className="font-bold text-primary">${comm.budget}</p>
                    </div>
                    <div className="flex items-center gap-2 mb-3">
                      <Avatar className="w-5 h-5">
                        <AvatarImage src={(activeTab === 'received' ? comm.client : comm.artist)?.profileImageUrl || ""} />
                        <AvatarFallback>U</AvatarFallback>
                      </Avatar>
                      <span className="text-xs text-muted-foreground truncate">
                        {activeTab === 'received' ? (comm.client?.firstName || 'Client') : (comm.artist?.firstName || 'Artist')}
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
        <div className="lg:col-span-8 flex flex-col h-full bg-card rounded-3xl border border-border/50 overflow-hidden shadow-sm">
          {selectedCommission ? (
            <CommissionDetail 
              commission={selectedCommission} 
              currentUser={user}
              onUpdateStatus={handleUpdateStatus}
              isUpdating={updateStatus.isPending}
            />
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center text-center p-10 opacity-40">
              <MessageSquare className="w-16 h-16 mb-4" />
              <h3 className="text-xl font-bold">Select a commission</h3>
              <p>View details and chat with the {activeTab === 'received' ? 'client' : 'artist'}.</p>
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

  return (
    <div className="flex flex-col h-full">
      {/* Detail Header */}
      <div className="p-6 border-b border-border/50 bg-muted/5 flex justify-between items-center">
        <div className="flex items-center gap-4">
          <Avatar className="w-12 h-12">
            <AvatarImage src={otherUser?.profileImageUrl || ""} />
            <AvatarFallback>{otherUser?.firstName?.[0] || 'U'}</AvatarFallback>
          </Avatar>
          <div>
            <h2 className="text-xl font-bold font-display">{commission.title}</h2>
            <p className="text-sm text-muted-foreground">with {otherUser?.firstName || 'User'}</p>
          </div>
        </div>
        <div className="text-right">
          <p className="text-2xl font-bold text-primary">${commission.budget}</p>
          <div className="flex items-center gap-2 mt-1">
            <Badge variant="outline" className="capitalize">{commission.status}</Badge>
          </div>
        </div>
      </div>

      <div className="flex-1 flex overflow-hidden">
        {/* Chat Area */}
        <div className="flex-1 flex flex-col border-r border-border/50">
          <CommissionChat commissionId={commission.id} currentUserId={currentUser.id} />
        </div>

        {/* Side Panel */}
        <div className="w-72 p-6 overflow-y-auto space-y-6 hidden md:block">
          <section>
            <h4 className="text-xs font-bold uppercase tracking-wider text-muted-foreground mb-3">Description</h4>
            <p className="text-sm leading-relaxed">{commission.description}</p>
          </section>

          {commission.moodboardUrls && commission.moodboardUrls.length > 0 && (
            <section>
              <h4 className="text-xs font-bold uppercase tracking-wider text-muted-foreground mb-3">Moodboard</h4>
              <div className="grid grid-cols-2 gap-2">
                {commission.moodboardUrls.map((url: string, i: number) => (
                  <img key={i} src={url} className="rounded-lg aspect-square object-cover border border-border/50" alt="Moodboard" />
                ))}
              </div>
            </section>
          )}

          <section className="pt-4 border-t border-border/50">
            <h4 className="text-xs font-bold uppercase tracking-wider text-muted-foreground mb-4">Actions</h4>
            <div className="space-y-2">
              {isArtist && commission.status === 'pending' && (
                <>
                  <Button 
                    className="w-full rounded-xl bg-green-500 hover:bg-green-600" 
                    onClick={() => onUpdateStatus(commission.id, 'accepted')}
                    disabled={isUpdating}
                  >
                    <Check className="w-4 h-4 mr-2" /> Accept Request
                  </Button>
                  <Button 
                    variant="outline" 
                    className="w-full rounded-xl text-red-500"
                    onClick={() => onUpdateStatus(commission.id, 'rejected')}
                    disabled={isUpdating}
                  >
                    <X className="w-4 h-4 mr-2" /> Decline
                  </Button>
                </>
              )}
              {isArtist && commission.status === 'accepted' && (
                <Button 
                  className="w-full rounded-xl bg-primary" 
                  onClick={() => onUpdateStatus(commission.id, 'completed')}
                  disabled={isUpdating}
                >
                  Mark Completed
                </Button>
              )}
              
              {commission.status === 'accepted' && (
                <div className="p-4 bg-primary/5 border border-primary/20 rounded-2xl">
                  <div className="flex items-center gap-2 text-primary mb-2">
                    <ShieldCheck className="w-4 h-4" />
                    <span className="text-xs font-bold">Secure Payment</span>
                  </div>
                  <p className="text-[10px] leading-tight text-muted-foreground mb-3">
                    30% initial payment is secured. Artist will receive it after first interaction.
                  </p>
                  <Button size="sm" variant="outline" className="w-full text-[10px] h-7 rounded-lg">
                    <CreditCard className="w-3 h-3 mr-1" /> View Invoice
                  </Button>
                </div>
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
  const scrollRef = useRef<HTMLDivElement>(null);
  const queryClient = useQueryClient();

  const { data: messages, isLoading } = useQuery({
    queryKey: [buildUrl(api.commissions.messages.path, { id: commissionId })],
    refetchInterval: 3000
  });

  const sendMessage = useMutation({
    mutationFn: async (content: string) => {
      const res = await fetch(buildUrl(api.commissions.sendMessage.path, { id: commissionId }), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content })
      });
      return res.json();
    },
    onSuccess: () => {
      setInput("");
      queryClient.invalidateQueries({ queryKey: [buildUrl(api.commissions.messages.path, { id: commissionId })] });
    }
  });

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  return (
    <>
      <ScrollArea ref={scrollRef} className="flex-1 p-6">
        <div className="space-y-4">
          {isLoading ? (
            <div className="flex justify-center"><Loader2 className="w-5 h-5 animate-spin opacity-20" /></div>
          ) : messages?.map((msg: any) => (
            <div key={msg.id} className={`flex ${msg.senderId === currentUserId ? 'justify-end' : 'justify-start'}`}>
              <div className={`max-w-[80%] p-4 rounded-2xl ${msg.senderId === currentUserId ? 'bg-primary text-primary-foreground rounded-tr-none' : 'bg-muted rounded-tl-none'}`}>
                <p className="text-sm">{msg.content}</p>
                <p className="text-[10px] opacity-50 mt-1">{format(new Date(msg.createdAt), 'HH:mm')}</p>
              </div>
            </div>
          ))}
        </div>
      </ScrollArea>
      
      <div className="p-4 bg-muted/30 border-t border-border/50">
        <form 
          className="flex gap-2" 
          onSubmit={(e) => {
            e.preventDefault();
            if (input.trim()) sendMessage.mutate(input);
          }}
        >
          <Button type="button" size="icon" variant="ghost" className="rounded-full shrink-0">
            <Paperclip className="w-5 h-5 text-muted-foreground" />
          </Button>
          <Input 
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Type a message..." 
            className="rounded-full bg-background border-transparent focus-visible:ring-primary/20"
          />
          <Button type="submit" size="icon" className="rounded-full shrink-0 bg-primary shadow-lg shadow-primary/20" disabled={sendMessage.isPending}>
            {sendMessage.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
          </Button>
        </form>
      </div>
    </>
  );
}
