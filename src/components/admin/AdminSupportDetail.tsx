
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
  CardFooter
} from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import {
  ArrowLeft,
  Send,
  User,
  Calendar,
  Tag,
  MessageCircle,
  AlertCircle,
  Edit2,
  CheckCircle,
  AlertTriangle,
  XCircle,
  User2Icon
} from "lucide-react";
import { formatIsoToDate } from "@/utils/format";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Layout } from "../layout/Layout";
import { useGetAdminSupport, useGetAdminSupportMessages, useUpdateAdminSupport, useCreateAdminSupportMessage } from "@/zustand/hooks/useAdminSupport";
import { defaultParams } from "@/zustand/types/apiT";
import SupportBadgePriority from "./support/SupportBadgePriority";
import SupportBadgeStatus from "./support/SupportBadgeStatus";
import { useForm } from "react-hook-form";
import { AdminSupportMessageReq, AdminSupportMessageRes, adminSupportPriorityOptions, mapAdminSupportStatus } from "@/zustand/types/adminSupportT";
import { appendIfExists } from "@/utils/dataTransform";
import { ConfirmDialog } from "../ui/confirm-dialog";
import { getAdminSupportMessagesService } from "@/zustand/services/adminSupportService";


export const AdminSupportDetail = () => {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();

  const methods = useForm<AdminSupportMessageReq>({
    defaultValues: {
      message: "",
    },
  });

  const baseParams = useMemo(() => ({ ...defaultParams, per_page: 20, page: 1 }), []);
  const [messageList, setMessageList] = useState<AdminSupportMessageRes[]>([]);
  const [hasMoreMessages, setHasMoreMessages] = useState(false);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [nextPage, setNextPage] = useState(2);
  const messageContainerRef = useRef<HTMLDivElement>(null);
  const scrollSnapshotRef = useRef<{ height: number; top: number } | null>(null);
  const shouldAutoScrollRef = useRef(true);
  const isFetchingMoreRef = useRef(false);
  const [modal, setModal] = useState({
    resolve: false,
    assign: false,
    priority: false,
    close: false,
  })

  // const [newMessage, setNewMessage] = useState("");
  // const [showAssignDialog, setShowAssignDialog] = useState(false);
  const [showPriorityDialog, setShowPriorityDialog] = useState(false);
  const [selectedPriority, setSelectedPriority] = useState("");
  // const [selectedStaff, setSelectedStaff] = useState("");

  // const ticket = getTicket(id || "");

  const updateAdminSupportZ = useUpdateAdminSupport();
  const createAdminSupportMessageZ = useCreateAdminSupportMessage();

  const getAdminSupportZ = useGetAdminSupport(id || "");
  const ticket = getAdminSupportZ.data?.result;

  const getAdminSupportMessagesZ = useGetAdminSupportMessages(id || "", baseParams);

  // Auto update ticket status to 'in_treatment' when admin views an 'open' ticket
  useEffect(() => {
    if (getAdminSupportZ.isSuccess && ticket) {
      setSelectedPriority(ticket.priority);
      if (ticket.status === mapAdminSupportStatus.open.value) {
        const formData = new FormData();
        appendIfExists(formData, "_method", "PUT");
        appendIfExists(formData, "status", mapAdminSupportStatus.in_treatment.value);
        updateAdminSupportZ.mutate({ id: id || "", formData });
      }
    }
  }, [getAdminSupportZ.isSuccess, ticket, id, updateAdminSupportZ]);

  useEffect(() => {
    setMessageList([]);
    setHasMoreMessages(false);
    setIsLoadingMore(false);
    setNextPage(2);
    shouldAutoScrollRef.current = true;
  }, [id]);

  useEffect(() => {
    const result = getAdminSupportMessagesZ.data?.result;
    if (!result) return;
    const incoming = result.data ?? [];
    if (!incoming.length) {
      setMessageList([]);
      setHasMoreMessages(false);
      return;
    }
    setMessageList(prev => {
      const map = new Map<string, AdminSupportMessageRes>();
      [...prev, ...incoming].forEach((msg) => map.set(msg.id, msg));
      const sorted = Array.from(map.values()).sort((a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime());
      return sorted;
    });
    const currentPage = result.meta?.current_page ?? 1;
    const lastPage = result.meta?.last_page ?? currentPage;
    setHasMoreMessages(currentPage < lastPage);
    setNextPage(prev => Math.max(prev, currentPage + 1));
    shouldAutoScrollRef.current = true;
  }, [getAdminSupportMessagesZ.data]);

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
      const response = await getAdminSupportMessagesService(id, { ...baseParams, page: nextPage });
      const incoming = response.result?.data ?? [];
      if (incoming.length) {
        setMessageList(prev => {
          const map = new Map<string, AdminSupportMessageRes>();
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
      console.error("Error loading admin support messages:", error);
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
          onClick={() => navigate("/support-overview")}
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
                onClick={() => navigate("/support-overview")}
              >
                Terug naar support
              </Button>
            </div>
          </CardContent>
        </Card>
      </Layout>
    );
  }

  const handleSendMessage = async (data: AdminSupportMessageReq) => {
    if (!id) return;

    try {
      const formData = new FormData();
      appendIfExists(formData, "message", data.message);
      await createAdminSupportMessageZ.mutateAsync({ id, formData });
      await getAdminSupportMessagesZ.refetch();
      methods.reset();
      shouldAutoScrollRef.current = true;
    } catch (error) {
      console.error("Error creating support message:", error);
    }
  };


  const handleAssignTicket = () => {

  };

  const handleUpdatePriority = () => {
    if (!id) return;
    if (!selectedPriority) return;

    try {
      const formData = new FormData();
      appendIfExists(formData, "_method", "PUT");
      appendIfExists(formData, "priority", selectedPriority);
      updateAdminSupportZ.mutate({ id, formData });
      setShowPriorityDialog(false);
    } catch (error) {
      console.error("Error updating support ticket priority:", error);
    }
  };

  const handleResolveTicket = () => {
    if (!id) return;

    try {
      const formData = new FormData();
      appendIfExists(formData, "_method", "PUT");
      appendIfExists(formData, "status", mapAdminSupportStatus.dissolved.value);
      updateAdminSupportZ.mutate({ id, formData });
      setModal((prev) => ({ ...prev, resolve: false }));
    } catch (error) {
      console.error("Error updating support ticket:", error);
    }
  };


  const handleCloseTicket = () => {
    if (!id) return;

    try {
      const formData = new FormData();
      appendIfExists(formData, "_method", "PUT");
      appendIfExists(formData, "status", mapAdminSupportStatus.closed.value);
      updateAdminSupportZ.mutate({ id, formData });
      setModal((prev) => ({ ...prev, close: false }));
    } catch (error) {
      console.error("Error updating support ticket:", error);
    }
  };

  return (
    <Layout>
      <div className="flex items-center justify-between mb-6">
        <Button
          variant="outline"
          onClick={() => navigate("/support-overview")}
        >
          <ArrowLeft className="mr-2 h-4 w-4" />
          Terug naar overzicht
        </Button>
        {/* <Button
          variant="outline"
          onClick={() => navigate(`/support/${id}/edit`)}
        >
          <Edit2 className="mr-2 h-4 w-4" />
          Bewerken
        </Button> */}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 order-2 lg:order-1">
          <Card>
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

        <div className="order-1 lg:order-2 space-y-6">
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

          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Acties</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {ticket.status === mapAdminSupportStatus.in_treatment.value && (
                  <Button
                    variant="outline"
                    className="w-full justify-start"
                    onClick={(() => setModal((prev) => ({ ...prev, resolve: true })))}
                  >
                    <CheckCircle className="h-4 w-4 mr-2" />
                    Markeren als opgelost
                  </Button>
                )}

                {ticket.status === mapAdminSupportStatus.in_treatment.value && (
                  <Button
                    variant="outline"
                    className="w-full justify-start"
                    onClick={(() => setModal((prev) => ({ ...prev, close: true })))}
                  >
                    <XCircle className="h-4 w-4 mr-2" />
                    Sluiten
                  </Button>
                )}

                {/* <Dialog open={showAssignDialog} onOpenChange={setShowAssignDialog}>
                  <DialogTrigger asChild>
                    <Button variant="outline" className="w-full justify-start">
                      <UserPlus className="h-4 w-4 mr-2" />
                      Toewijzen aan medewerker
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="sm:max-w-[425px]">
                    <DialogHeader>
                      <DialogTitle>Ticket toewijzen</DialogTitle>
                    </DialogHeader>
                    <div className="py-4">
                      <Select
                        value={selectedStaff}
                        onValueChange={setSelectedStaff}
                      >
                        <SelectTrigger className="w-full">
                          <SelectValue placeholder="Selecteer medewerker" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="staff-1">Henk Visser</SelectItem>
                          <SelectItem value="staff-2">Jessica van der Berg</SelectItem>
                          <SelectItem value="staff-3">Pieter Janssen</SelectItem>
                          <SelectItem value="staff-4">Eva Willemsen</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <DialogFooter>
                      <Button
                        type="submit"
                        onClick={handleAssignTicket}
                        disabled={!selectedStaff}
                      >
                        Toewijzen
                      </Button>
                    </DialogFooter>
                  </DialogContent>
                </Dialog> */}

                <Dialog open={showPriorityDialog} onOpenChange={setShowPriorityDialog}>
                  <DialogTrigger asChild>
                    <Button variant="outline" className="w-full justify-start">
                      <AlertTriangle className="h-4 w-4 mr-2" />
                      Prioriteit wijzigen
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="sm:max-w-[425px] space-y-4">
                    <DialogHeader>
                      <DialogTitle>Prioriteit wijzigen</DialogTitle>
                      <DialogDescription>
                        Wijzig de prioriteit van dit support ticket.
                      </DialogDescription>
                    </DialogHeader>
                    <Select
                      value={selectedPriority}
                      onValueChange={setSelectedPriority}
                    >
                      <SelectTrigger className="w-full">
                        <SelectValue placeholder="Selecteer prioriteit" />
                      </SelectTrigger>
                      <SelectContent>
                        {adminSupportPriorityOptions.map(({ value, label }) => (
                          <SelectItem value={value} key={value}>
                            {label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <DialogFooter>
                      <Button
                        type="submit"
                        onClick={handleUpdatePriority}
                        disabled={!selectedPriority}
                      >
                        Bevestigen
                      </Button>
                    </DialogFooter>
                  </DialogContent>
                </Dialog>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      <ConfirmDialog
        open={modal.close}
        onCancel={() => setModal((prev) => ({ ...prev, close: false }))}
        onConfirm={handleCloseTicket}
        title="Ticket sluiten"
        description="Weet je zeker dat je dit ticket wilt sluiten? Je kunt een gesloten ticket later niet meer heropenen."
        loading={updateAdminSupportZ.isPending}
      />

      <ConfirmDialog
        open={modal.resolve}
        onCancel={() => setModal((prev) => ({ ...prev, resolve: false }))}
        onConfirm={handleResolveTicket}
        title="Ticket markeren als opgelost"
        description="Weet je zeker dat je dit ticket als opgelost wilt markeren?"
        loading={updateAdminSupportZ.isPending}
        isConfirm={true}
      />
    </Layout>
  );
};
