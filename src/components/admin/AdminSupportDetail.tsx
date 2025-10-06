
import { useEffect, useState } from "react";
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
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Layout } from "../layout/Layout";
import { useGetAdminSupport, useGetAdminSupportMessages, useUpdateAdminSupport, useCreateAdminSupportMessage } from "@/zustand/hooks/useAdminSupport";
import { defaultParams, ParamGlobal } from "@/zustand/types/apiT";
import SupportBadgePriority from "./support/SupportBadgePriority";
import SupportBadgeStatus from "./support/SupportBadgeStatus";
import { useForm } from "react-hook-form";
import { AdminSupportMessageReq, adminSupportPriorityOptions, mapAdminSupportStatus } from "@/zustand/types/adminSupportT";
import { appendIfExists } from "@/utils/dataTransform";
import { ConfirmDialog } from "../ui/confirm-dialog";


export const AdminSupportDetail = () => {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();

  const methods = useForm<AdminSupportMessageReq>({
    defaultValues: {
      message: "",
    },
  });

  const [paramsMessage, setParamsMessage] = useState<ParamGlobal>(defaultParams);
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

  const getAdminSupportMessagesZ = useGetAdminSupportMessages(id || "", paramsMessage);
  const messages = getAdminSupportMessagesZ.data?.result.data || [];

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
  }, [getAdminSupportZ.isSuccess]);

  if (!ticket) {
    return (
      <Layout>
        <Button
          variant="outline"
          onClick={() => navigate("/admin/support")}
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

  const handleSendMessage = async (data: AdminSupportMessageReq) => {
    if (!id) return;

    try {
      const formData = new FormData();
      appendIfExists(formData, "message", data.message);
      await createAdminSupportMessageZ.mutateAsync({ id, formData });
      methods.reset();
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
          onClick={() => navigate("/admin/support")}
        >
          <ArrowLeft className="mr-2 h-4 w-4" />
          Terug naar overzicht
        </Button>
        <Button
          variant="outline"
          onClick={() => navigate(`/support/${id}/edit`)}
        >
          <Edit2 className="mr-2 h-4 w-4" />
          Bewerken
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 order-2 lg:order-1">
          <Card className="mb-6">
            <CardHeader>
              <div className="flex justify-between items-start">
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
                      <div className="flex items-baseline justify-between">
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
        </div>

        <div className="order-1 lg:order-2 space-y-6">
          <Card className="mb-6">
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
                  <p className="text-sm text-muted-foreground">
                    Laatste update: {formatIsoToDate(ticket.updated_at)}
                  </p>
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

          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Acties</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {ticket.status === mapAdminSupportStatus.open.value && (
                  <Button
                    variant="outline"
                    className="w-full justify-start"
                    onClick={(() => setModal((prev) => ({ ...prev, resolve: true })))}
                  >
                    <CheckCircle className="h-4 w-4 mr-2" />
                    Markeren als opgelost
                  </Button>
                )}

                {ticket.status === mapAdminSupportStatus.open.value && (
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
                  <DialogContent className="sm:max-w-[425px]">
                    <DialogHeader>
                      <DialogTitle>Prioriteit wijzigen</DialogTitle>
                    </DialogHeader>
                    <div className="py-4">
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
                    </div>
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
      />
    </Layout>
  );
};
