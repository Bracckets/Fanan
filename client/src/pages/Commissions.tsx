import { useState } from "react";
import { format } from "date-fns";
import { Check, X, Clock, Palette, Loader2, Briefcase } from "lucide-react";
import { useCommissions, useUpdateCommissionStatus } from "@/hooks/use-commissions";
import { useAuth } from "@/hooks/use-auth";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

export function Commissions() {
  const { user } = useAuth();
  const { data: commissions, isLoading } = useCommissions();
  const updateStatus = useUpdateCommissionStatus();
  const [activeTab, setActiveTab] = useState<"received" | "sent">("received");

  if (!user) return null;

  const received = commissions?.filter(c => c.artistId === user.id) || [];
  const sent = commissions?.filter(c => c.clientId === user.id) || [];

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
    <div className="space-y-8 animate-in fade-in duration-500 max-w-4xl mx-auto">
      <div>
        <h1 className="text-3xl md:text-4xl font-display font-bold text-foreground">Commissions</h1>
        <p className="text-muted-foreground mt-2 text-lg">Manage your custom artwork requests.</p>
      </div>

      <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as any)} className="w-full">
        <TabsList className="grid w-full grid-cols-2 max-w-md bg-muted/50 p-1 rounded-2xl h-14 mb-8">
          <TabsTrigger value="received" className="rounded-xl data-[state=active]:bg-background data-[state=active]:shadow-sm text-base">
            Received ({received.length})
          </TabsTrigger>
          <TabsTrigger value="sent" className="rounded-xl data-[state=active]:bg-background data-[state=active]:shadow-sm text-base">
            Sent ({sent.length})
          </TabsTrigger>
        </TabsList>

        {isLoading ? (
          <div className="flex justify-center py-20"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>
        ) : (
          <>
            <TabsContent value="received" className="space-y-4 outline-none">
              {received.length === 0 ? (
                <div className="text-center py-16 bg-card rounded-3xl border border-border/50">
                  <Palette className="w-12 h-12 text-muted-foreground mx-auto mb-4 opacity-50" />
                  <h3 className="text-xl font-semibold">No requests yet</h3>
                  <p className="text-muted-foreground mt-1">When clients commission you, they'll appear here.</p>
                </div>
              ) : (
                received.map(comm => (
                  <div key={comm.id} className="bg-card p-6 rounded-3xl shadow-sm border border-border/50 flex flex-col md:flex-row gap-6">
                    <div className="flex-1 space-y-4">
                      <div className="flex items-start justify-between">
                        <div>
                          <h3 className="text-xl font-bold font-display">{comm.title}</h3>
                          <div className="flex items-center gap-2 mt-2">
                            <Avatar className="w-6 h-6">
                              <AvatarImage src={comm.client?.profileImageUrl || ""} />
                              <AvatarFallback>{comm.client?.firstName?.[0] || 'C'}</AvatarFallback>
                            </Avatar>
                            <span className="text-sm text-muted-foreground">from {comm.client?.firstName || comm.client?.email?.split('@')[0]}</span>
                            <span className="text-sm text-muted-foreground">• {format(new Date(comm.createdAt!), 'MMM d, yyyy')}</span>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="text-2xl font-bold text-primary">${comm.budget}</p>
                          <StatusBadge status={comm.status} />
                        </div>
                      </div>
                      <p className="text-foreground/80 bg-muted/30 p-4 rounded-2xl">{comm.description}</p>
                    </div>

                    {comm.status === 'pending' && (
                      <div className="flex md:flex-col gap-2 pt-4 md:pt-0 md:border-l border-border/50 md:pl-6 justify-center">
                        <Button 
                          onClick={() => handleUpdateStatus(comm.id, 'accepted')}
                          className="flex-1 rounded-xl bg-green-500 hover:bg-green-600 text-white"
                        >
                          <Check className="w-4 h-4 mr-2" /> Accept
                        </Button>
                        <Button 
                          variant="outline" 
                          onClick={() => handleUpdateStatus(comm.id, 'rejected')}
                          className="flex-1 rounded-xl text-red-500 hover:bg-red-50 hover:text-red-600 border-red-200"
                        >
                          <X className="w-4 h-4 mr-2" /> Decline
                        </Button>
                      </div>
                    )}
                    {comm.status === 'accepted' && (
                      <div className="flex md:flex-col gap-2 pt-4 md:pt-0 md:border-l border-border/50 md:pl-6 justify-center">
                        <Button 
                          onClick={() => handleUpdateStatus(comm.id, 'completed')}
                          className="w-full rounded-xl bg-primary hover:bg-primary/90"
                        >
                          Mark Completed
                        </Button>
                      </div>
                    )}
                  </div>
                ))
              )}
            </TabsContent>

            <TabsContent value="sent" className="space-y-4 outline-none">
              {sent.length === 0 ? (
                <div className="text-center py-16 bg-card rounded-3xl border border-border/50">
                  <Briefcase className="w-12 h-12 text-muted-foreground mx-auto mb-4 opacity-50" />
                  <h3 className="text-xl font-semibold">No commissions sent</h3>
                  <p className="text-muted-foreground mt-1">Explore artists and request custom artwork.</p>
                </div>
              ) : (
                sent.map(comm => (
                  <div key={comm.id} className="bg-card p-6 rounded-3xl shadow-sm border border-border/50">
                    <div className="flex items-start justify-between mb-4">
                      <div>
                        <h3 className="text-xl font-bold font-display">{comm.title}</h3>
                        <div className="flex items-center gap-2 mt-2">
                          <span className="text-sm text-muted-foreground">To: </span>
                          <Avatar className="w-6 h-6">
                            <AvatarImage src={comm.artist?.profileImageUrl || ""} />
                            <AvatarFallback>{comm.artist?.firstName?.[0] || 'A'}</AvatarFallback>
                          </Avatar>
                          <span className="text-sm font-medium">{comm.artist?.firstName || 'Artist'}</span>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-xl font-bold mb-2">${comm.budget}</p>
                        <StatusBadge status={comm.status} />
                      </div>
                    </div>
                    <div className="flex items-center gap-2 text-sm text-muted-foreground bg-muted/50 p-3 rounded-xl inline-flex">
                      <Clock className="w-4 h-4" />
                      Requested on {format(new Date(comm.createdAt!), 'MMMM d, yyyy')}
                    </div>
                  </div>
                ))
              )}
            </TabsContent>
          </>
        )}
      </Tabs>
    </div>
  );
}
