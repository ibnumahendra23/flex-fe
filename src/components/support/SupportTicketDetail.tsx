import { useEffect, useState } from "react";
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
import { defaultParams, ParamGlobal } from "@/zustand/types/apiT";
import { SupportMessageReq, SupportStatus, supportPriorityOptions } from "@/zustand/types/supportT";
import { useCreateSupportMessage, useGetSupport, useGetSupportMessages, useUpdateSupport } from "@/zustand/hooks/useSupport";
import { appendIfExists } from "@/utils/dataTransform";
import SupportBadgePriority from "@/components/admin/support/SupportBadgePriority";
import SupportBadgeStatus from "@/components/admin/support/SupportBadgeStatus";
import { formatIsoToDate, formatRelativeDate } from "@/utils/format";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";

export const SupportTicketDetail = () => {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();

  const methods = useForm<SupportMessageReq>({
    defaultValues: {
      message: "",
    },
  });

  const [paramsMessage] = useState<ParamGlobal>(defaultParams);
  const [showPriorityDialog, setShowPriorityDialog] = useState(false);
  const [selectedPriority, setSelectedPriority] = useState("");
  const [showCloseDialog, setShowCloseDialog] = useState(false);
  const [showResolveDialog, setShowResolveDialog] = useState(false);

  const createSupportMessageZ = useCreateSupportMessage();
  const updateSupportZ = useUpdateSupport();

  const getSupportZ = useGetSupport(id || "");
  const ticket = getSupportZ.data?.result;

  const getSupportMessagesZ = useGetSupportMessages(id || "", paramsMessage);
  const messages = getSupportMessagesZ.data?.result.data ?? [];

  useEffect(() => {
    if (ticket) {
      setSelectedPriority(ticket.priority);
    }
  }, [ticket]);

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
      methods.reset();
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
              <div className="space-y-6">
                {messages && messages.map((message) => (
                  <div
                    key={message.id}
                    // className={`flex gap-4 ${message.isInternal ? 'bg-secondary/20 p-4 rounded-lg' : ''}`}
                    className="flex gap-4"
                  >
                    <Avatar className="h-10 w-10">
                      <AvatarImage src={message.sender.avatar} />
                      <AvatarFallback>
                        {message.sender.name.charAt(0)}
                      </AvatarFallback>
                    </Avatar>
                    <div className="flex-1">
                      <div className="flex flex-col-reverse sm:flex-row items-baseline justify-between">
                        <div className="font-medium flex items-center gap-2">
                          {message.sender.name}
                          {/* {message.isInternal && (
                                      <Badge variant="outline">Interne notitie</Badge>
                                    )} */}
                        </div>
                        <span className="text-sm text-muted-foreground">
                          {formatIsoToDate(message.created_at, "dd/MM/yyyy HH:mm")}
                        </span>
                      </div>
                      <div className="text-sm whitespace-pre-wrap">
                        {message.message}
                      </div>
                      {/* {message.attachments && message.attachments.length > 0 && (
                                  <div className="mt-2">
                                    <p className="text-sm font-medium">Bijlagen:</p>
                                    <div className="flex flex-wrap gap-2 mt-1">
                                      {message.attachments.map((attachment, index) => (
                                        <Badge key={index} variant="secondary">
                                          {attachment}
                                        </Badge>
                                      ))}
                                    </div>
                                  </div>
                                )} */}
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

          {/* <Card>
            <CardHeader>
              <CardTitle>Conversatie</CardTitle>
              <CardDescription>
                Bekijk alle berichten binnen dit support ticket.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {messages.length === 0 ? (
                <div className="text-center py-6 text-muted-foreground">
                  Nog geen berichten in dit ticket.
                </div>
              ) : (
                messages.map((message) => (
                  <div key={message.id} className="flex gap-3">
                    <Avatar className="h-10 w-10">
                      <AvatarImage src={message.sender?.avatar} alt={message.sender?.name} />
                      <AvatarFallback>
                        {(message.sender?.name || "??").slice(0, 2).toUpperCase()}
                      </AvatarFallback>
                    </Avatar>
                    <div className="flex-1 space-y-1">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="font-medium">{message.sender?.name ?? "Onbekend"}</p>
                        </div>
                        <span className="text-xs text-muted-foreground">
                          {formatIsoToDate(message.created_at, "dd/MM/yyyy HH:mm")}
                        </span>
                      </div>
                      <p className="text-sm text-muted-foreground whitespace-pre-line">
                        {message.message}
                      </p>
                    </div>
                  </div>
                ))
              )}
            </CardContent>
            <CardFooter>
              <form onSubmit={methods.handleSubmit(handleSendMessage)} className="w-full space-y-3">
                <Textarea
                  placeholder="Typ je bericht aan het support team…"
                  rows={4}
                  {...methods.register("message", { required: "Bericht is verplicht" })}
                />
                <div className="flex items-center justify-between">
                  <p className="text-xs text-muted-foreground">
                    Antwoord zo duidelijk mogelijk om sneller geholpen te worden.
                  </p>
                  <Button type="submit" disabled={createSupportMessageZ.isPending}>
                    <Send className="mr-2 h-4 w-4" />
                    {createSupportMessageZ.isPending ? "Versturen…" : "Verstuur bericht"}
                  </Button>
                </div>
              </form>
            </CardFooter>
          </Card> */}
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
                    <User className="h-4 w-4" /> Klant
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
                  <p className="mt-1 capitalize">{ticket.category.replace('-', ' ')}</p>
                </div>

                {ticket.lead && (
                  <div>
                    <h3 className="text-sm font-medium flex items-center gap-2 text-muted-foreground">
                      <User2Icon className="h-4 w-4" /> Toegewezen aan
                    </h3>
                    <div className="mt-1 flex items-center gap-2">
                      <Avatar className="h-6 w-6">
                        <AvatarImage src={ticket.lead.name} />
                        <AvatarFallback>{ticket.lead.name.charAt(0)}</AvatarFallback>
                      </Avatar>
                      <span>{ticket.lead.name}</span>
                    </div>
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
