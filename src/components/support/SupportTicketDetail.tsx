import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import {
  AlertCircle,
  ArrowLeft,
  Calendar,
  CheckCircle,
  MessageCircle,
  Send,
  Tag,
  User,
  User2Icon,
  XCircle,
} from "lucide-react";
import { Layout } from "@/components/layout/Layout";
import { useForm } from "react-hook-form";
import { defaultParams } from "@/zustand/types/apiT";
import { SupportMessageReq, SupportMessageRes, SupportStatus, supportPriorityOptions } from "@/zustand/types/supportT";
import { useCreateSupportMessage, useGetSupport, useGetSupportMessages, useUpdateSupport } from "@/zustand/hooks/useSupport";
import { appendIfExists } from "@/utils/dataTransform";
import SupportBadgePriority from "@/components/admin/support/SupportBadgePriority";
import SupportBadgeStatus from "@/components/admin/support/SupportBadgeStatus";
import { formatIsoToDate, formatRelativeDate } from "@/utils/format";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { getSupportMessagesService } from "@/zustand/services/supportService";

export const SupportTicketDetail = () => {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();

  const methods = useForm<SupportMessageReq>({
    defaultValues: {
      message: "",
    },
  });

  const baseParams = useMemo(() => ({ ...defaultParams, per_page: 20, page: 1 }), []);
  const [messageList, setMessageList] = useState<SupportMessageRes[]>([]);
  const [hasMoreMessages, setHasMoreMessages] = useState(false);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [nextPage, setNextPage] = useState(2);
  const [showPriorityDialog, setShowPriorityDialog] = useState(false);
  const [selectedPriority, setSelectedPriority] = useState("");
  const [showCloseDialog, setShowCloseDialog] = useState(false);
  const [showResolveDialog, setShowResolveDialog] = useState(false);
  const messageContainerRef = useRef<HTMLDivElement>(null);
  const scrollSnapshotRef = useRef<{ height: number; top: number } | null>(null);
  const shouldAutoScrollRef = useRef(true);
  const isFetchingMoreRef = useRef(false);

  const createSupportMessageZ = useCreateSupportMessage();
  const updateSupportZ = useUpdateSupport();

  const getSupportZ = useGetSupport(id || "");
  const ticket = getSupportZ.data?.result;

  const getSupportMessagesZ = useGetSupportMessages(id || "", baseParams);

  useEffect(() => {
    if (ticket) {
      setSelectedPriority(ticket.priority);
    }
  }, [ticket]);

  useEffect(() => {
    setMessageList([]);
    setHasMoreMessages(false);
    setIsLoadingMore(false);
    setNextPage(2);
    shouldAutoScrollRef.current = true;
  }, [id]);

  useEffect(() => {
    const result = getSupportMessagesZ.data?.result;
    if (!result) return;
    const incoming = result.data ?? [];
    if (!incoming.length) {
      setMessageList([]);
      setHasMoreMessages(false);
      return;
    }
    setMessageList(prev => {
      const map = new Map<string, SupportMessageRes>();
      [...prev, ...incoming].forEach((msg) => map.set(msg.id, msg));
      const sorted = Array.from(map.values()).sort((a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime());
      return sorted;
    });
    const currentPage = result.meta?.current_page ?? 1;
    const lastPage = result.meta?.last_page ?? currentPage;
    setHasMoreMessages(currentPage < lastPage);
    setNextPage(prev => Math.max(prev, currentPage + 1));
    shouldAutoScrollRef.current = true;
  }, [getSupportMessagesZ.data]);

  useEffect(() => {
    if (!scrollSnapshotRef.current || isLoadingMore) return;
    const container = messageContainerRef.current;
    if (!container) return;
    const { height, top } = scrollSnapshotRef.current;
    const newHeight = container.scrollHeight;
    container.scrollTop = newHeight - (height - top);
    scrollSnapshotRef.current = null;
  }, [isLoadingMore, messageList]);

  useEffect(() => {
    if (!messageList.length) return;
    if (isLoadingMore) return;
    if (!shouldAutoScrollRef.current) return;
    const container = messageContainerRef.current;
    if (!container) return;
    container.scrollTop = container.scrollHeight;
  }, [messageList, isLoadingMore]);

  useEffect(() => {
    isFetchingMoreRef.current = isLoadingMore;
  }, [isLoadingMore]);

  const loadOlderMessages = useCallback(async () => {
    if (!id || isLoadingMore || !hasMoreMessages) return;
    const container = messageContainerRef.current;
    if (container) {
      scrollSnapshotRef.current = {
        height: container.scrollHeight,
        top: container.scrollTop,
      };
    }
    shouldAutoScrollRef.current = false;
    setIsLoadingMore(true);
    try {
      const response = await getSupportMessagesService(id, { ...baseParams, page: nextPage });
      const incoming = response.result?.data ?? [];
      if (incoming.length) {
        setMessageList(prev => {
          const map = new Map<string, SupportMessageRes>();
          [...prev, ...incoming].forEach((msg) => map.set(msg.id, msg));
          const sorted = Array.from(map.values()).sort((a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime());
          return sorted;
        });
      }
      const currentPage = response.result?.meta?.current_page ?? nextPage;
      const lastPage = response.result?.meta?.last_page ?? currentPage;
      setHasMoreMessages(currentPage < lastPage);
      setNextPage(prev => prev + 1);
    } catch (error) {
      console.error("Error loading older messages:", error);
    } finally {
      setIsLoadingMore(false);
    }
  }, [id, isLoadingMore, hasMoreMessages, baseParams, nextPage]);

  useEffect(() => {
    const container = messageContainerRef.current;
    if (!container) return;
    const handleScroll = () => {
      if (container.scrollTop <= 80 && hasMoreMessages && !isLoadingMore && !isFetchingMoreRef.current) {
        void loadOlderMessages();
      }
      const distanceFromBottom = container.scrollHeight - container.scrollTop - container.clientHeight;
      shouldAutoScrollRef.current = distanceFromBottom < 80;
    };
    container.addEventListener("scroll", handleScroll);
    return () => container.removeEventListener("scroll", handleScroll);
  }, [hasMoreMessages, isLoadingMore, loadOlderMessages]);

  if (!ticket) {
    return (
      <Layout>
        <Button
          variant="outline"
          onClick={() => navigate("/support")}
        >
          <ArrowLeft className="mr-2 h-4 w-4" />
          Terug naar overzicht
        </Button>
        <Card>
          <CardContent className="pt-6">
            <div className="text-center py-12">
              <AlertCircle className="mx-auto h-12 w-12 text-muted-foreground" />
              <h2 className="mt-4 text-xl font-semibold">Ticket niet gevonden</h2>
              <p className="text-muted-foreground">
                Het opgevraagde support ticket bestaat niet of is verwijderd.
              </p>
              <Button
                className="mt-4"
                onClick={() => navigate("/support")}
              >
                Terug naar support
              </Button>
            </div>
          </CardContent>
        </Card>
      </Layout>
    );
  }

  const handleSendMessage = async (data: SupportMessageReq) => {
    if (!id) return;

    try {
      const formData = new FormData();
      appendIfExists(formData, "message", data.message);
      await createSupportMessageZ.mutateAsync({ id, payload: formData });
       await getSupportMessagesZ.refetch();
      methods.reset();
      shouldAutoScrollRef.current = true;
    } catch (error) {
      console.error("Error creating support message:", error);
    }
  };

  const handleUpdatePriority = async () => {
    if (!id || !selectedPriority) return;

    try {
      const formData = new FormData();
      appendIfExists(formData, "_method", "PUT");
      appendIfExists(formData, "priority", selectedPriority);
      await updateSupportZ.mutateAsync({ id, payload: formData });
      setShowPriorityDialog(false);
    } catch (error) {
      console.error("Error updating support priority:", error);
    }
  };

  const updateTicketStatus = async (status: SupportStatus) => {
    if (!id) return;

    try {
      const formData = new FormData();
      appendIfExists(formData, "_method", "PUT");
      appendIfExists(formData, "status", status);
      await updateSupportZ.mutateAsync({ id, payload: formData });
    } catch (error) {
      console.error("Error updating support status:", error);
    }
  };

  return (
    <Layout>
      <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
        <Button
          variant="outline"
          onClick={() => navigate("/support")}
        >
          <ArrowLeft className="mr-2 h-4 w-4" />
          Terug naar overzicht
        </Button>
        <div className="flex flex-wrap gap-2">
          <Button
            variant="outline"
            onClick={() => setShowPriorityDialog(true)}
          >
            Prioriteit wijzigen
          </Button>
          {/* <Button
            variant="outline"
            onClick={() => setShowResolveDialog(true)}
            disabled={ticket.status === "dissolved"}
          >
            <CheckCircle className="mr-2 h-4 w-4" />
            Markeer als opgelost
          </Button>
          <Button
            variant="outline"
            onClick={() => setShowCloseDialog(true)}
            disabled={ticket.status === "closed"}
          >
            <XCircle className="mr-2 h-4 w-4" />
            Sluit ticket
          </Button> */}
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        <div className="xl:col-span-2 space-y-6">
          <Card className="mb-6">
            <CardHeader>
              <div className="flex flex-col sm:flex-row justify-between items-start gap-2">
                <div>
                  <CardTitle className="text-xl">{ticket.subject}</CardTitle>
                  <CardDescription>{ticket.ticket_number}</CardDescription>
                </div>
                <div className="flex items-center gap-2">
                  <SupportBadgeStatus status={ticket.status} />
                  <SupportBadgePriority priority={ticket.priority} />
                </div>
              </div>
          </CardHeader>
            <CardContent>
              <div
                ref={messageContainerRef}
                className="flex flex-col space-y-6 max-h-[60vh] overflow-y-auto pr-2"
              >
                {hasMoreMessages && (
                  <div className="flex justify-center py-2">
                    <span className="text-xs text-muted-foreground">
                      {isLoadingMore ? "Oudere berichten laden..." : "Scrol omhoog om oudere berichten te laden"}
                    </span>
                  </div>
                )}
                {messageList.map((message) => (
                  <div key={message.id} className={`flex ${message.is_me ? 'justify-end' : 'justify-start'}`}>
                    <div className={`flex w-full max-w-3xl gap-3 ${message.is_me ? 'flex-row-reverse text-right' : ''}`}>
                      <Avatar className="h-10 w-10 shrink-0">
                        <AvatarImage src={message.user.avatar} />
                        <AvatarFallback>{message.user.name.charAt(0)}</AvatarFallback>
                      </Avatar>
                      <div className={`flex w-full max-w-xl flex-col gap-2 ${message.is_me ? 'items-end' : 'items-start'}`}>
                        <div className={`flex items-center gap-2 text-sm font-semibold ${message.is_me ? 'flex-row-reverse' : ''}`}>
                          <span>{message.user.name}</span>
                          {message.is_me && <Badge variant="outline">Interne notitie</Badge>}
                        </div>
                        <div
                          className={`relative rounded-2xl px-4 py-3 text-sm shadow-sm whitespace-pre-wrap ${
                            message.is_me
                              ? 'bg-primary text-primary-foreground rounded-br-sm'
                              : 'bg-muted text-foreground border border-border/60 rounded-bl-sm'
                          }`}
                        >
                          {message.message}
                          <span className={`mt-2 block text-xs opacity-70 ${message.is_me ? 'text-right' : 'text-left'}`}>
                            {formatIsoToDate(message.created_at, "dd/MM/yyyy HH:mm")}
                          </span>
                        </div>
                        {/* {message.attachments && message.attachments.length > 0 && (
                          <div className="flex flex-wrap gap-2">
                            {message.attachments.map((attachment, index) => (
                              <Badge key={index} variant="secondary">
                                {attachment}
                              </Badge>
                            ))}
                          </div>
                        )} */}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
            <CardFooter>
              <form onSubmit={methods.handleSubmit(handleSendMessage)} className="w-full">
                <div className="flex flex-col space-y-2">
                  <Textarea
                    placeholder="Typ hier je bericht..."
                    className="min-h-32"
                    rules={{
                      register: methods.register,
                      name: "message",
                      options: {
                        required: "Vul een bericht in",
                      },
                      errors: methods.formState.errors,
                    }}
                  />
                  <div className="flex justify-end gap-2">
                    <Button type="submit" disabled={!methods.watch("message")?.trim()}>
                      <Send className="mr-2 h-4 w-4" />
                      Versturen
                    </Button>
                  </div>
                </div>
              </form>
            </CardFooter>
          </Card>
        </div>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Ticket Informatie</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div>
                  <h3 className="text-sm font-medium flex items-center gap-2 text-muted-foreground">
                    <User className="h-4 w-4" /> Bedrijf
                  </h3>
                  <p className="mt-1">{ticket.company.name}</p>
                  <p className="text-sm text-muted-foreground">{ticket.company.email}</p>
                </div>

                <div>
                  <h3 className="text-sm font-medium flex items-center gap-2 text-muted-foreground">
                    <Calendar className="h-4 w-4" /> Datum
                  </h3>
                  <p className="mt-1">Aangemaakt: {formatIsoToDate(ticket.created_at)}</p>
                </div>

                <div>
                  <h3 className="text-sm font-medium flex items-center gap-2 text-muted-foreground">
                    <MessageCircle className="h-4 w-4" /> Categorie
                  </h3>
                  <p className="mt-1">{ticket.category.replace('-', ' ')}</p>
                </div>

                {ticket.user && (
                  <div>
                    <h3 className="text-sm font-medium flex items-center gap-2 text-muted-foreground">
                      <User2Icon className="h-4 w-4" /> Toegewezen aan
                    </h3>
                    <p className="mt-1">{ticket.user.name}</p>
                  </div>
                )}

                {ticket.tags && ticket.tags.length > 0 && (
                  <div>
                    <h3 className="text-sm font-medium flex items-center gap-2 text-muted-foreground">
                      <Tag className="h-4 w-4" /> Tags
                    </h3>
                    <div className="mt-1 flex flex-wrap gap-1">
                      {ticket.tags.map((tag, index) => (
                        <Badge key={index} variant="secondary">{tag}</Badge>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

        </div>
      </div>

      <Dialog open={showPriorityDialog} onOpenChange={setShowPriorityDialog}>
        <DialogContent className="sm:max-w-[425px] space-y-4">
          <DialogHeader>
            <DialogTitle>Prioriteit wijzigen</DialogTitle>
            <DialogDescription>
              Wijzig de prioriteit van dit support ticket.
            </DialogDescription>
          </DialogHeader>
          <Select value={selectedPriority} onValueChange={setSelectedPriority}>
            <SelectTrigger>
              <SelectValue placeholder="Selecteer prioriteit" />
            </SelectTrigger>
            <SelectContent>
              {supportPriorityOptions.map((option) => (
                <SelectItem key={option.value} value={option.value}>
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowPriorityDialog(false)}>
              Annuleren
            </Button>
            <Button onClick={handleUpdatePriority} disabled={updateSupportZ.isPending}>
              Opslaan
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={showResolveDialog}
        onCancel={() => setShowResolveDialog(false)}
        title="Markeer als opgelost"
        description="Weet je zeker dat je dit ticket als opgelost wilt markeren?"
        loading={updateSupportZ.isPending}
        onConfirm={async () => {
          await updateTicketStatus("dissolved");
          setShowResolveDialog(false);
        }}
      />

      <ConfirmDialog
        open={showCloseDialog}
        onCancel={() => setShowCloseDialog(false)}
        title="Sluit ticket"
        description="Na het sluiten van dit ticket kan je geen nieuwe berichten meer versturen."
        loading={updateSupportZ.isPending}
        onConfirm={async () => {
          await updateTicketStatus("closed");
          setShowCloseDialog(false);
        }}
      />
    </Layout>
  );
};
