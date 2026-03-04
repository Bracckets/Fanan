import { useState, useRef, useEffect, useCallback } from "react";
import { format } from "date-fns";
import { Link } from "wouter";
import {
  Check, X, Clock, Loader2, Briefcase,
  Send, Paperclip, MessageSquare, CreditCard,
  Upload, ShieldCheck, RotateCcw, ImageIcon,
  CheckCircle2, Circle, ChevronRight, Lock, FileText,
  Copy, Download, ExternalLink
} from "lucide-react";
import {
  useCommissions,
  useUpdateCommissionStatus,
  usePayCommission,
  useUpdateStage,
  useDeliverCommission,
  useApproveDelivery,
  useRequestRevision,
} from "@/hooks/use-commissions";
import { useAuth } from "@/hooks/use-auth";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Card } from "@/components/ui/card";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, buildUrl } from "@shared/routes";
import { cn } from "@/lib/utils";
import { useLanguage } from "@/lib/i18n";
import { useToast } from "@/hooks/use-toast";
import { RiyalSymbol } from "@/components/RiyalSymbol";
import { useSEO } from "@/hooks/use-seo";

const STAGES = ["sketch", "lineart", "color", "final"] as const;
type Stage = typeof STAGES[number];

const TYPE_KEY_MAP: Record<string, string> = {
  illustration: "typeIllustration",
  portrait: "typePortrait",
  logo: "typeLogo",
  pattern: "typePattern",
  other: "typeOther",
};

export function Commissions() {
  const { user } = useAuth();
  const { data: commissions, isLoading } = useCommissions();
  const updateStatus = useUpdateCommissionStatus();
  const [activeTab, setActiveTab] = useState<"received" | "sent">("received");
  const [selectedCommissionId, setSelectedCommissionId] = useState<number | null>(null);
  const { t } = useLanguage();
  useSEO({
    title: "My Commissions",
    description: "Manage your art commission requests, track progress, and chat with artists or clients on Fanan.",
  });

  if (!user) return null;

  const isArtist = user.isArtist;
  const received = commissions?.filter(c => c.artistId === user.id) || [];
  const sent = commissions?.filter(c => c.clientId === user.id) || [];
  const selectedCommission = commissions?.find(c => c.id === selectedCommissionId);

  const activeList = !isArtist ? sent : (activeTab === "received" ? received : sent);

  const handleUpdateStatus = (id: number, status: "accepted" | "rejected" | "completed") => {
    updateStatus.mutate({ id, status });
  };

  const StatusBadge = ({ status }: { status: string }) => {
    const styles: Record<string, string> = {
      pending: "bg-amber-100 text-amber-800 border-amber-200 dark:bg-amber-900/30 dark:text-amber-300",
      accepted: "bg-blue-100 text-blue-800 border-blue-200 dark:bg-blue-900/30 dark:text-blue-300",
      completed: "bg-green-100 text-green-800 border-green-200 dark:bg-green-900/30 dark:text-green-300",
      rejected: "bg-red-100 text-red-800 border-red-200 dark:bg-red-900/30 dark:text-red-300",
    };
    const labelMap: Record<string, string> = {
      pending: t('statusPending'),
      accepted: t('statusAccepted'),
      completed: t('statusCompleted'),
      rejected: t('statusRejected'),
    };
    return (
      <Badge variant="outline" className={`px-2.5 py-0.5 text-[10px] font-medium ${styles[status] || "bg-muted text-muted-foreground"}`}>
        {labelMap[status] || status}
      </Badge>
    );
  };

  return (
    <div className="animate-in fade-in duration-500 max-w-6xl mx-auto flex flex-col h-[calc(100vh-8rem)] md:h-[calc(100vh-6rem)]">
      <div className="flex justify-between items-center mb-4 shrink-0 px-4 md:px-0">
        <div className="flex flex-col gap-1">
          <h1 className="text-2xl md:text-3xl font-display font-bold">{t('commissions')}</h1>
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <p className="text-xs text-muted-foreground">{t('commissionsSubtitle')}</p>
            <Link href="/terms">
              <Button 
                variant="outline" 
                size="sm" 
                className="h-6 rounded-xl px-2 text-[9px] font-semibold gap-1 border-primary/20 hover:bg-primary/5 hover:text-primary transition-all"
                data-testid="button-view-terms"
              >
                <FileText className="w-2.5 h-2.5" />
                {t('readTerms')}
                <ChevronRight className="w-2.5 h-2.5 opacity-50" />
              </Button>
            </Link>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 flex-1 min-h-[500px] overflow-hidden">
        {/* List Column */}
        <div className={cn(
          "lg:col-span-4 flex flex-col gap-4 min-h-0",
          selectedCommissionId && "hidden lg:flex"
        )}>
          {isArtist ? (
            <Tabs value={activeTab} onValueChange={(v) => { setActiveTab(v as any); setSelectedCommissionId(null); }} className="w-full">
              <TabsList className="grid w-full grid-cols-2 bg-muted/50 p-1 rounded-2xl h-12">
                <TabsTrigger value="received" className="rounded-xl" data-testid="tab-received">
                  {t('received')}
                  {received.length > 0 && (
                    <span className="ml-1.5 bg-primary/15 text-primary text-[10px] font-bold px-1.5 py-0.5 rounded-full">{received.length}</span>
                  )}
                </TabsTrigger>
                <TabsTrigger value="sent" className="rounded-xl" data-testid="tab-sent">
                  {t('sent')}
                  {sent.length > 0 && (
                    <span className="ml-1.5 bg-muted-foreground/20 text-muted-foreground text-[10px] font-bold px-1.5 py-0.5 rounded-full">{sent.length}</span>
                  )}
                </TabsTrigger>
              </TabsList>
            </Tabs>
          ) : (
            <div className="flex items-center gap-2 px-1">
              <Briefcase className="w-4 h-4 text-muted-foreground" />
              <span className="text-sm font-semibold">{t('sent')}</span>
              {sent.length > 0 && (
                <span className="bg-primary/15 text-primary text-[10px] font-bold px-1.5 py-0.5 rounded-full">{sent.length}</span>
              )}
            </div>
          )}

          <ScrollArea className="flex-1">
            <div className="space-y-3 pb-4">
              {isLoading ? (
                <div className="flex justify-center py-10"><Loader2 className="w-6 h-6 animate-spin text-primary" /></div>
              ) : activeList.length === 0 ? (
                <Card className="p-8 text-center border-dashed">
                  <Briefcase className="w-8 h-8 mx-auto mb-2 opacity-20" />
                  <p className="text-sm text-muted-foreground">{t('noCommissionsFound')}</p>
                </Card>
              ) : (
                activeList.map(comm => {
                  const otherParty = activeTab === 'received' ? comm.client : comm.artist;
                  const revisionsLeft = (comm.revisions ?? 3) - (comm.revisionsUsed ?? 0);
                  return (
                    <Card
                      key={comm.id}
                      className={cn(
                        "p-4 cursor-pointer transition-all hover:border-primary/50",
                        selectedCommissionId === comm.id ? 'border-primary ring-1 ring-primary/20 bg-primary/5' : ''
                      )}
                      onClick={() => setSelectedCommissionId(comm.id)}
                      data-testid={`card-commission-${comm.id}`}
                    >
                      <div className="flex justify-between items-start mb-2">
                        <h3 className="font-bold line-clamp-1 text-sm flex-1 mr-2">{comm.title}</h3>
                        <p className="font-bold text-primary text-sm shrink-0 flex items-center gap-1" dir="ltr">
                          <RiyalSymbol className="w-3 h-3" />
                          {comm.quotedPrice ?? comm.budget}
                        </p>
                      </div>
                      <div className="flex items-center gap-2 mb-3">
                        <Avatar className="w-5 h-5 text-[10px]">
                          <AvatarImage src={otherParty?.profileImageUrl || ""} />
                          <AvatarFallback>{otherParty?.firstName?.[0] || 'U'}</AvatarFallback>
                        </Avatar>
                        <span className="text-[10px] text-muted-foreground truncate">
                          {otherParty?.firstName || (otherParty?.username ? `@${otherParty.username}` : (activeTab === 'received' ? t('client') : t('artist')))}
                        </span>
                        {comm.commissionType && (
                          <span className="text-[9px] bg-muted px-1.5 py-0.5 rounded-full text-muted-foreground capitalize ml-auto">
                            {t(TYPE_KEY_MAP[comm.commissionType]) || comm.commissionType}
                          </span>
                        )}
                      </div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <StatusBadge status={comm.status} />
                        <PaymentStatusPill paymentStatus={comm.paymentStatus} />
                        {comm.stage && comm.status !== 'completed' && (
                          <span className="text-[9px] bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300 px-2 py-0.5 rounded-full capitalize">
                            {comm.stage}
                          </span>
                        )}
                      </div>
                    </Card>
                  );
                })
              )}
            </div>
          </ScrollArea>
        </div>

        {/* Detail Column */}
        <div className={cn(
          "lg:col-span-8 flex flex-col bg-card rounded-3xl border border-border/50 overflow-hidden shadow-sm min-h-0",
          !selectedCommissionId && "hidden lg:flex"
        )}>
          {selectedCommission ? (
            <div className="flex flex-col h-full overflow-hidden">
              <div className="lg:hidden p-2 border-b border-border/50 shrink-0">
                <Button variant="ghost" size="sm" onClick={() => setSelectedCommissionId(null)}>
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

function PaymentStatusPill({ paymentStatus }: { paymentStatus: string }) {
  if (paymentStatus === 'in_escrow') {
    return (
      <span className="text-[9px] bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300 px-2 py-0.5 rounded-full flex items-center gap-1">
        <CheckCircle2 className="w-2.5 h-2.5" /> Confirmed
      </span>
    );
  }
  if (paymentStatus === 'released') {
    return (
      <span className="text-[9px] bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300 px-2 py-0.5 rounded-full flex items-center gap-1">
        <CheckCircle2 className="w-2.5 h-2.5" /> Complete
      </span>
    );
  }
  return null;
}

function PlatformFeeBox({ feeAmount, number, copied, onCopy, t, testId }: {
  feeAmount: string;
  number: string;
  copied: boolean;
  onCopy: () => void;
  t: (key: any) => string;
  testId: string;
}) {
  if (!number) return null;
  return (
    <div className="bg-amber-50 dark:bg-amber-900/20 text-amber-800 dark:text-amber-300 rounded-xl border border-amber-200 dark:border-amber-800/40 overflow-hidden">
      <div className="px-3 pt-2.5 pb-1.5 space-y-1">
        <div className="flex items-center gap-1.5">
          <CreditCard className="w-3.5 h-3.5 shrink-0" />
          <p className="text-xs font-semibold">{t('platformFeeTitle')} — {feeAmount} SAR</p>
        </div>
        <p className="text-[11px] opacity-80 leading-relaxed flex items-center gap-1" dir="ltr">
          {t('platformFeeNotice').replace("10%", "")}
          <span className="flex items-center gap-1">
            <RiyalSymbol className="w-3 h-3" /> {feeAmount}
          </span>
        </p>
      </div>
      <div className="mx-3 mb-2.5 flex items-center justify-between bg-amber-100 dark:bg-amber-900/40 rounded-lg px-2.5 py-2 border border-amber-200/60 dark:border-amber-700/40">
        <div>
          <p className="text-[10px] text-amber-700/70 dark:text-amber-400/70 font-medium mb-0.5">{t('platformFeeNumber')}</p>
          <p className="text-base font-bold tracking-wider text-amber-900 dark:text-amber-200 font-mono">{number}</p>
        </div>
        <button
          onClick={onCopy}
          className="text-xs font-semibold text-amber-700 dark:text-amber-400 hover:text-amber-900 dark:hover:text-amber-200 transition-colors flex items-center gap-1 shrink-0 ml-2"
          data-testid={testId}
        >
          {copied ? (
            <><Check className="w-3.5 h-3.5" /> {t('platformFeeCopied')}</>
          ) : (
            <Copy className="w-3.5 h-3.5" />
          )}
        </button>
      </div>
    </div>
  );
}

function CommissionDetail({ commission, currentUser, onUpdateStatus, isUpdating }: {
  commission: any;
  currentUser: any;
  onUpdateStatus: (id: number, status: any) => void;
  isUpdating: boolean;
}) {
  const isArtist = currentUser.id === commission.artistId;
  const otherUser = isArtist ? commission.client : commission.artist;
  const { t } = useLanguage();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const payCommission = usePayCommission();
  const updateStage = useUpdateStage();
  const deliverCommission = useDeliverCommission();
  const approveDelivery = useApproveDelivery();
  const requestRevision = useRequestRevision();

  const deliveryFileRef = useRef<HTMLInputElement>(null);

  const handleDeliveryUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      deliverCommission.mutate(
        { id: commission.id, deliveryUrl: reader.result as string },
        {
          onSuccess: () => toast({ title: t('deliveryUploaded') }),
          onError: (err) => toast({ title: err.message, variant: "destructive" }),
        }
      );
    };
    reader.readAsDataURL(file);
    e.target.value = "";
  };

  const handleApprove = () => {
    approveDelivery.mutate(commission.id, {
      onSuccess: () => toast({ title: t('deliveryApproved'), description: t('deliveryApprovedDesc') }),
      onError: (err) => toast({ title: err.message, variant: "destructive" }),
    });
  };

  const handleRevision = () => {
    requestRevision.mutate(commission.id, {
      onSuccess: () => toast({ title: t('revisionRequested'), description: t('revisionRequestedDesc') }),
      onError: (err) => toast({ title: err.message, variant: "destructive" }),
    });
  };

  const handlePay = () => {
    payCommission.mutate(commission.id, {
      onError: (err) => toast({ title: err.message, variant: "destructive" }),
    });
  };

  const handleDownload = async () => {
    const url = commission.deliveryUrl;
    if (!url) return;
    try {
      let href = url;
      if (!url.startsWith('data:')) {
        const res = await fetch(url);
        const blob = await res.blob();
        href = URL.createObjectURL(blob);
      }
      const a = document.createElement('a');
      a.href = href;
      a.download = `commission-${commission.id}-delivery.png`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      if (!url.startsWith('data:')) URL.revokeObjectURL(href);
    } catch {
      toast({ title: t('downloadFailed'), variant: "destructive" });
    }
  };

  const handleStage = (stage: string) => {
    updateStage.mutate({ id: commission.id, stage }, {
      onError: (err) => toast({ title: err.message, variant: "destructive" }),
    });
  };

  const currentStageIndex = commission.stage ? STAGES.indexOf(commission.stage as Stage) : -1;
  const revisionsLeft = (commission.revisions ?? 3) - (commission.revisionsUsed ?? 0);
  const isInEscrow = commission.paymentStatus === 'in_escrow';
  const isReleased = commission.paymentStatus === 'released';
  const hasDelivery = !!commission.deliveryUrl;

  const [mobileView, setMobileView] = useState<"chat" | "details">("chat");
  const [copiedPaymentInfo, setCopiedPaymentInfo] = useState(false);
  const [payConfirmOpen, setPayConfirmOpen] = useState(false);

  const handleCopyPaymentInfo = () => {
    const artist = commission.artist;
    if (artist?.paymentInfo) {
      navigator.clipboard.writeText(artist.paymentInfo).then(() => {
        setCopiedPaymentInfo(true);
        setTimeout(() => setCopiedPaymentInfo(false), 2000);
      });
    }
  };

  const PLATFORM_PAYMENT_NUMBER = import.meta.env.VITE_PLATFORM_PAYMENT_INFO || "";
  const price = commission.quotedPrice ?? commission.budget;
  const feeAmount = price ? (price * 0.1).toFixed(0) : "0";
  const [copiedPlatformNumber, setCopiedPlatformNumber] = useState(false);

  const handleCopyPlatformNumber = () => {
    if (PLATFORM_PAYMENT_NUMBER) {
      navigator.clipboard.writeText(PLATFORM_PAYMENT_NUMBER).then(() => {
        setCopiedPlatformNumber(true);
        setTimeout(() => setCopiedPlatformNumber(false), 2000);
      });
    }
  };

  return (
    <div className="flex flex-col h-full overflow-hidden">
      {/* Header */}
      <div className="p-4 border-b border-border/50 bg-muted/5 flex justify-between items-center shrink-0">
        <div className="flex items-center gap-3">
          <Link href={otherUser?.username ? `/${otherUser.username}` : `/profile`} className="flex items-center gap-3 hover:opacity-80 transition-opacity">
            <Avatar className="w-9 h-9">
              <AvatarImage src={otherUser?.profileImageUrl || ""} />
              <AvatarFallback>{otherUser?.firstName?.[0] || (otherUser?.username?.[0]?.toUpperCase()) || 'U'}</AvatarFallback>
            </Avatar>
            <div>
              <h2 className="text-sm font-bold font-display line-clamp-1">{commission.title}</h2>
              <p className="text-[10px] text-muted-foreground">
                {t('with')} {otherUser?.firstName || (otherUser?.username ? `@${otherUser.username}` : 'User')}
                {otherUser?.username && otherUser?.firstName && (
                  <span className="ml-1 opacity-60">@{otherUser.username}</span>
                )}
              </p>
            </div>
          </Link>
        </div>
        <div className="text-right">
          <p className="text-lg font-bold text-primary flex items-center justify-end gap-1" dir="ltr">
            <RiyalSymbol className="w-4 h-4" />
            {commission.quotedPrice ?? commission.budget}
          </p>
          <span className={cn(
            "text-[10px] font-medium px-2 py-0.5 rounded-full",
            commission.status === 'pending' && "bg-amber-100 text-amber-700",
            commission.status === 'accepted' && "bg-blue-100 text-blue-700",
            commission.status === 'completed' && "bg-green-100 text-green-700",
            commission.status === 'rejected' && "bg-red-100 text-red-700",
          )}>
            {({ pending: t('statusPending'), accepted: t('statusAccepted'), completed: t('statusCompleted'), rejected: t('statusRejected') } as any)[commission.status] || commission.status}
          </span>
        </div>
      </div>

      {/* Mobile tab toggle — only visible below md */}
      <div className="md:hidden flex items-center gap-1 px-3 py-2 border-b border-border/50 bg-muted/5 shrink-0">
        <button
          type="button"
          onClick={() => setMobileView("chat")}
          className={cn(
            "flex items-center gap-1.5 flex-1 justify-center py-1.5 rounded-xl text-xs font-semibold transition-all",
            mobileView === "chat"
              ? "bg-primary text-primary-foreground shadow-sm"
              : "text-muted-foreground hover:bg-muted"
          )}
          data-testid="toggle-mobile-chat"
        >
          <MessageSquare className="w-3.5 h-3.5" /> Chat
        </button>
        <button
          type="button"
          onClick={() => setMobileView("details")}
          className={cn(
            "flex items-center gap-1.5 flex-1 justify-center py-1.5 rounded-xl text-xs font-semibold transition-all",
            mobileView === "details"
              ? "bg-primary text-primary-foreground shadow-sm"
              : "text-muted-foreground hover:bg-muted"
          )}
          data-testid="toggle-mobile-details"
        >
          <FileText className="w-3.5 h-3.5" /> Details
        </button>
      </div>

      {/* Body */}
      <div className="flex-1 flex overflow-hidden min-h-0">
        {/* Chat — hidden on mobile when details tab is active */}
        <div className={cn("flex-1 flex flex-col min-w-0", mobileView === "details" && "hidden md:flex")}>
          <CommissionChat commissionId={commission.id} currentUserId={currentUser.id} />
        </div>

        {/* Sidebar — full-width on mobile when details tab is active */}
        <div className={cn(
          "border-l border-border/50 flex flex-col overflow-y-auto shrink-0",
          "md:w-64 md:flex",
          mobileView === "chat" ? "hidden md:flex" : "flex w-full border-l-0"
        )}>
          <div className="p-4 space-y-5">

            {/* Contract snapshot */}
            <section>
              <h4 className="section-label">{t('contract')}</h4>
              <dl className="space-y-1.5 text-xs">
                {commission.commissionType && (
                  <Row label={t('typeLabel')} value={t(TYPE_KEY_MAP[commission.commissionType]) || commission.commissionType} />
                )}
                {commission.usageRights && (
                  <Row label={t('usageLabel')} value={commission.usageRights === 'commercial' ? `💼 ${t('usageCommercial')}` : `🏠 ${t('usagePersonal')}`} />
                )}
                {commission.deadline && (
                  <Row label={t('deadlineLabel')} value={format(new Date(commission.deadline), 'MMM d, yyyy')} />
                )}
                <Row label={t('revisionsRow')} value={`${revisionsLeft} / ${commission.revisions ?? 3} ${t('revisionsLeft')}`} />
                {commission.revisionsUsed > 0 && (
                  <Row label={t('revisionsUsedLabel')} value={`${commission.revisionsUsed} ${t('revisionUnit')}`} />
                )}
                {commission.description && (
                  <div className="pt-1">
                    <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground mb-1">{t('description')}</p>
                    <p className="text-xs leading-relaxed text-foreground/80">{commission.description}</p>
                  </div>
                )}
              </dl>
            </section>

            {/* Moodboard */}
            {commission.moodboardUrls && commission.moodboardUrls.length > 0 && (
              <section>
                <h4 className="section-label">{t('moodboard')}</h4>
                <div className="grid grid-cols-2 gap-1.5">
                  {commission.moodboardUrls.map((url: string, i: number) => (
                    <img key={i} src={url} className="rounded-lg aspect-square object-cover border border-border/50" alt="Moodboard" />
                  ))}
                </div>
              </section>
            )}

            {/* Progress Tracker */}
            {(isInEscrow || isReleased) && (
              <section>
                <h4 className="section-label">{t('progressTracker')}</h4>
                <div className="space-y-2">
                  {STAGES.map((stage, i) => {
                    const isCompleted = currentStageIndex > i || isReleased;
                    const isCurrent = currentStageIndex === i;
                    const isNext = i === currentStageIndex + 1 || (currentStageIndex === -1 && i === 0);
                    const canAdvance = isArtist && isInEscrow && !hasDelivery && (
                      isNext || (isCurrent && currentStageIndex < STAGES.length - 1)
                    );
                    return (
                      <button
                        key={stage}
                        type="button"
                        disabled={!canAdvance}
                        onClick={() => canAdvance && handleStage(isCurrent ? STAGES[i + 1] : stage)}
                        className={cn(
                          "w-full flex items-center gap-2.5 text-xs py-1.5 px-2 rounded-xl transition-all duration-150 text-left",
                          isCurrent && "bg-primary/10 text-primary font-semibold",
                          isCompleted && !isCurrent && "text-green-600 dark:text-green-400",
                          !isCurrent && !isCompleted && "text-muted-foreground",
                          canAdvance && "hover:bg-muted cursor-pointer active:scale-95 active:bg-primary/10",
                          !canAdvance && "cursor-default"
                        )}
                        data-testid={`button-stage-${stage}`}
                      >
                        {isCompleted ? (
                          <CheckCircle2 className="w-4 h-4 shrink-0 text-green-500" />
                        ) : isCurrent ? (
                          <div className="w-4 h-4 rounded-full border-2 border-primary bg-primary/20 shrink-0 animate-stage-pop" />
                        ) : (
                          <Circle className="w-4 h-4 shrink-0" />
                        )}
                        <span className="capitalize">
                          {(t as any)(`stage${stage.charAt(0).toUpperCase() + stage.slice(1)}`)}
                        </span>
                        {canAdvance && <ChevronRight className="w-3 h-3 ml-auto opacity-50" />}
                      </button>
                    );
                  })}
                </div>
                {isArtist && isInEscrow && currentStageIndex === -1 && (
                  <p className="text-[10px] text-muted-foreground mt-2">{t('paymentSecured')}</p>
                )}
              </section>
            )}

            {/* Payment Panel */}
            <section>
              <h4 className="section-label">{t('payment')}</h4>

              {/* CLIENT — unpaid: show artist payment details + confirm button */}
              {commission.paymentStatus === 'unpaid' && !isArtist && commission.status === 'accepted' && (
                <div className="space-y-2.5">
                  <p className="text-[10px] text-muted-foreground leading-relaxed">{t('paySubtitle')}</p>

                  {/* Price prominently */}
                  <div className="bg-muted/40 rounded-xl px-3 py-2 flex items-center justify-between" dir="ltr">
                    <span className="text-[10px] text-muted-foreground font-medium">{t('amountDue')}</span>
                    <span className="text-sm font-bold text-foreground flex items-center gap-1">
                      <RiyalSymbol className="w-3.5 h-3.5" />
                      {price}
                    </span>
                  </div>

                  {/* Artist payment info */}
                  <div className="rounded-xl border border-border/60 bg-card overflow-hidden">
                    <div className="px-3 py-2 bg-muted/30 flex items-center justify-between border-b border-border/40">
                      <span className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wide">{t('artistPaymentDetails')}</span>
                      {commission.artist?.paymentInfo && (
                        <button
                          onClick={handleCopyPaymentInfo}
                          className="text-[10px] text-primary hover:text-primary/80 font-medium flex items-center gap-1 transition-colors"
                          data-testid="button-copy-payment-info"
                        >
                          <Check className={cn("w-3 h-3 transition-opacity", copiedPaymentInfo ? "opacity-100" : "opacity-0")} />
                          {copiedPaymentInfo ? t('copied') : t('copyToClipboard')}
                        </button>
                      )}
                    </div>
                    <div className="px-3 py-2.5">
                      {commission.artist?.paymentInfo ? (
                        <p className="text-[11px] text-foreground leading-relaxed whitespace-pre-wrap font-mono">{commission.artist.paymentInfo}</p>
                      ) : (
                        <p className="text-[10px] text-muted-foreground italic">{t('noPaymentInfoYet')}</p>
                      )}
                    </div>
                  </div>

                  {/* Confirm button */}
                  {commission.artist?.paymentInfo && (
                    <>
                      <p className="text-[9px] text-muted-foreground leading-relaxed">{t('paymentConfirmDisclaimer')}</p>
                      <Button
                        size="sm"
                        className="w-full rounded-xl bg-green-600 hover:bg-green-700 text-white text-xs h-9"
                        onClick={handlePay}
                        disabled={payCommission.isPending}
                        data-testid="button-pay-confirm"
                      >
                        {payCommission.isPending ? <Loader2 className="w-3.5 h-3.5 animate-spin mr-1.5" /> : <CheckCircle2 className="w-3.5 h-3.5 mr-1.5" />}
                        {t('iSentPayment')}
                      </Button>
                    </>
                  )}
                </div>
              )}

              {/* ARTIST — unpaid: prompt to add payment info */}
              {commission.paymentStatus === 'unpaid' && isArtist && commission.status === 'accepted' && (
                <p className="text-[10px] text-muted-foreground leading-relaxed">{t('waitingForPayment')}</p>
              )}

              {/* Not yet accepted — client waiting */}
              {commission.paymentStatus === 'unpaid' && !isArtist && commission.status !== 'accepted' && (
                <p className="text-[10px] text-muted-foreground">{t('acceptRequired')}</p>
              )}

              {/* CLIENT — payment confirmed */}
              {commission.paymentStatus === 'in_escrow' && !isArtist && (
                <div className="flex items-start gap-2 text-green-700 dark:text-green-300 bg-green-50 dark:bg-green-900/20 px-3 py-2.5 rounded-xl border border-green-200 dark:border-green-800/40">
                  <CheckCircle2 className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                  <div>
                    <p className="text-xs font-semibold">{t('paymentInEscrow')}</p>
                    <p className="text-[10px] opacity-80 mt-0.5">{t('paymentConfirmedClient')}</p>
                  </div>
                </div>
              )}

              {/* ARTIST — payment confirmed: verify + fee reminder */}
              {commission.paymentStatus === 'in_escrow' && isArtist && (
                <div className="space-y-2">
                  <div className="flex items-start gap-2 text-blue-700 dark:text-blue-300 bg-blue-50 dark:bg-blue-900/20 px-3 py-2.5 rounded-xl border border-blue-200 dark:border-blue-800/40">
                    <CheckCircle2 className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                    <div>
                      <p className="text-xs font-semibold">{t('paymentInEscrow')}</p>
                      <p className="text-[10px] opacity-80 mt-0.5">{t('paymentVerifyReceived')}</p>
                    </div>
                  </div>
                  <PlatformFeeBox feeAmount={feeAmount} number={PLATFORM_PAYMENT_NUMBER} copied={copiedPlatformNumber} onCopy={handleCopyPlatformNumber} t={t} testId="link-platform-fee" />
                </div>
              )}

              {/* Released */}
              {commission.paymentStatus === 'released' && !isArtist && (
                <div className="flex items-start gap-2 text-green-700 dark:text-green-300 bg-green-50 dark:bg-green-900/20 px-3 py-2.5 rounded-xl border border-green-200 dark:border-green-800/40">
                  <ShieldCheck className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                  <div>
                    <p className="text-xs font-semibold">{t('paymentReleased')}</p>
                    <p className="text-[10px] opacity-80 mt-0.5">{t('deliveryApprovedDesc')}</p>
                  </div>
                </div>
              )}
              {commission.paymentStatus === 'released' && isArtist && (
                <div className="space-y-2">
                  <div className="flex items-start gap-2 text-green-700 dark:text-green-300 bg-green-50 dark:bg-green-900/20 px-3 py-2.5 rounded-xl border border-green-200 dark:border-green-800/40">
                    <ShieldCheck className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                    <p className="text-xs font-semibold">{t('paymentReleased')}</p>
                  </div>
                  <PlatformFeeBox feeAmount={feeAmount} number={PLATFORM_PAYMENT_NUMBER} copied={copiedPlatformNumber} onCopy={handleCopyPlatformNumber} t={t} testId="link-platform-fee-complete" />
                </div>
              )}
            </section>

            {/* Delivery Panel */}
            {(isInEscrow || isReleased) && (
              <section>
                <h4 className="section-label">{t('delivery')}</h4>

                {/* Artist: upload delivery */}
                {isArtist && isInEscrow && !hasDelivery && (
                  <div className="space-y-2">
                    <p className="text-[10px] text-muted-foreground">{t('uploadDelivery')}</p>
                    <input
                      ref={deliveryFileRef}
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={handleDeliveryUpload}
                      data-testid="input-delivery-file"
                    />
                    <Button
                      size="sm"
                      variant="outline"
                      className="w-full rounded-xl text-xs h-9"
                      onClick={() => deliveryFileRef.current?.click()}
                      disabled={deliverCommission.isPending}
                      data-testid="button-upload-delivery"
                    >
                      {deliverCommission.isPending ? <Loader2 className="w-3.5 h-3.5 animate-spin mr-1.5" /> : <Upload className="w-3.5 h-3.5 mr-1.5" />}
                      {t('deliverWork')}
                    </Button>
                  </div>
                )}

                {/* Delivery preview + client actions */}
                {hasDelivery && (
                  <div className="space-y-2">
                    <div className="relative rounded-xl overflow-hidden border border-border">
                      <img
                        src={commission.deliveryUrl}
                        alt="Delivery"
                        className={cn("w-full aspect-video object-cover", !isReleased && "filter brightness-50")}
                      />
                      {!isReleased && (
                        <div className="absolute inset-0 flex items-center justify-center">
                          <div className="bg-black/60 text-white text-[10px] px-2 py-1 rounded-lg flex items-center gap-1">
                            <Lock className="w-3 h-3" /> {t('awaitingApprovalBadge')}
                          </div>
                        </div>
                      )}
                    </div>

                    {!isArtist && !isReleased && (
                      <>
                        <p className="text-[10px] text-muted-foreground">{t('awaitingApproval')}</p>
                        <Button
                          size="sm"
                          className="w-full rounded-xl bg-green-600 hover:bg-green-700 text-white text-xs h-9"
                          onClick={handleApprove}
                          disabled={approveDelivery.isPending}
                          data-testid="button-approve-delivery"
                        >
                          {approveDelivery.isPending ? <Loader2 className="w-3.5 h-3.5 animate-spin mr-1.5" /> : <Check className="w-3.5 h-3.5 mr-1.5" />}
                          {t('approveDelivery')}
                        </Button>
                        {revisionsLeft > 0 ? (
                          <Button
                            size="sm"
                            variant="outline"
                            className="w-full rounded-xl text-xs h-9 px-2"
                            onClick={handleRevision}
                            disabled={requestRevision.isPending}
                            data-testid="button-request-revision"
                          >
                            {requestRevision.isPending ? <Loader2 className="w-3.5 h-3.5 animate-spin mr-1.5" /> : <RotateCcw className="w-3.5 h-3.5 mr-1.5" />}
                            <span className="truncate">
                              {t('requestRevision')} ({revisionsLeft} {t('revisionsLeft')})
                            </span>
                          </Button>
                        ) : (
                          <p className="text-[10px] text-destructive text-center">{t('noRevisionsLeft')}</p>
                        )}
                      </>
                    )}

                    {isReleased && (
                      <div className="space-y-2">
                        <div className="text-center text-xs text-green-600 font-semibold py-1">
                          ✓ {isArtist ? t('paymentReleasedArtist') : t('deliveryApproved')}
                        </div>
                        {!isArtist && (
                          <Button
                            size="sm"
                            variant="outline"
                            className="w-full rounded-xl text-xs h-9"
                            onClick={handleDownload}
                            data-testid="button-download-delivery"
                          >
                            <Download className="w-3.5 h-3.5 mr-1.5" />
                            {t('downloadDelivery')}
                          </Button>
                        )}
                      </div>
                    )}
                  </div>
                )}

                {/* Awaiting delivery (artist view after payment) */}
                {isArtist && isReleased && !hasDelivery && (
                  <p className="text-[10px] text-muted-foreground">{t('paymentReleasedArtist')}</p>
                )}
              </section>
            )}

            {/* Accept/Decline/Mark Completed (artist actions for pending) */}
            {isArtist && commission.status === 'pending' && (
              <section>
                <h4 className="section-label">{t('actions')}</h4>
                <div className="space-y-2">
                  <Button
                    className="w-full rounded-xl bg-green-600 hover:bg-green-700 text-white h-9 text-xs"
                    onClick={() => onUpdateStatus(commission.id, 'accepted')}
                    disabled={isUpdating}
                    data-testid="button-accept-commission"
                  >
                    <Check className="w-3.5 h-3.5 mr-1.5" /> {t('accept')}
                  </Button>
                  <Button
                    variant="outline"
                    className="w-full rounded-xl text-red-500 border-red-200 hover:bg-red-50 h-9 text-xs"
                    onClick={() => onUpdateStatus(commission.id, 'rejected')}
                    disabled={isUpdating}
                    data-testid="button-decline-commission"
                  >
                    <X className="w-3.5 h-3.5 mr-1.5" /> {t('decline')}
                  </Button>
                </div>
              </section>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between items-start gap-2">
      <dt className="text-muted-foreground shrink-0">{label}</dt>
      <dd className="font-medium text-right truncate">{value}</dd>
    </div>
  );
}

function CommissionChat({ commissionId, currentUserId }: { commissionId: number; currentUserId: string }) {
  const [input, setInput] = useState("");
  const [attachmentPreview, setAttachmentPreview] = useState<string | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const queryClient = useQueryClient();
  const { t } = useLanguage();

  const { data: messages, isLoading } = useQuery({
    queryKey: [buildUrl(api.commissions.messages.path, { id: commissionId })],
    refetchInterval: 4000,
  });

  const sendMessage = useMutation({
    mutationFn: async ({ content, attachmentUrl }: { content?: string; attachmentUrl?: string }) => {
      const res = await fetch(buildUrl(api.commissions.sendMessage.path, { id: commissionId }), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content, attachmentUrl }),
      });
      if (!res.ok) throw new Error("Failed to send message");
      return res.json();
    },
    onSuccess: () => {
      setInput("");
      setAttachmentPreview(null);
      queryClient.invalidateQueries({ queryKey: [buildUrl(api.commissions.messages.path, { id: commissionId })] });
    },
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
    reader.onload = () => setAttachmentPreview(reader.result as string);
    reader.readAsDataURL(file);
    e.target.value = "";
  };

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if ((!input.trim() && !attachmentPreview) || sendMessage.isPending) return;
    sendMessage.mutate({ content: input.trim() || undefined, attachmentUrl: attachmentPreview || undefined });
  };

  return (
    <div className="flex flex-col h-full min-h-0">
      <ScrollArea ref={scrollRef} className="flex-1 p-4">
        <div className="space-y-3">
          {isLoading ? (
            <div className="flex justify-center"><Loader2 className="w-5 h-5 animate-spin opacity-20" /></div>
          ) : (messages as any[])?.length === 0 ? (
            <div className="text-center py-10 opacity-30 text-xs italic">{t('startConversation')}</div>
          ) : (messages as any[])?.map((msg: any) => (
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
        <form className="flex gap-2" onSubmit={handleSend}>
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
