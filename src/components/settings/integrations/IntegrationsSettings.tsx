import { useEffect, useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Separator } from "@/components/ui/separator";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import Paginate from "@/components/ui/paginate";
import { useShowMyCompany } from "@/zustand/hooks/useSetting";
import { useGetWebhookLogs, useGetWebhooks, useRegenerateSecret, useSaveWebhook, useUpdateWebhook } from "@/zustand/hooks/useWebhook";
import { WebhookRes } from "@/zustand/types/webhookT";
import { CopyIcon, Loader2, RefreshCw, Webhook } from "lucide-react";
import { format } from "date-fns";
import { cn } from "@/utils/format";
import { toastShow } from "@/components/ui/toast/toast-helper";

type FormValues = {
  name: string;
  allowed_domains_text: string;
};

export const IntegrationsSettings = () => {
  const { data: webhooks, isLoading: webhooksLoading } = useGetWebhooks();
  const wordpressWebhook = useMemo<WebhookRes | undefined>(() => webhooks?.find((item) => item.event === "wordpress.form_submitted"), [webhooks]);
  const { data: companyData } = useShowMyCompany();
  const companyId = companyData?.result?.id;

  const form = useForm<FormValues>({
    defaultValues: {
      name: "WordPress Leads",
      allowed_domains_text: "",
    },
  });

  const [logParams, setLogParams] = useState({ page: 1, per_page: 10 });
  const logsQuery = useGetWebhookLogs({ ...logParams, webhook_id: wordpressWebhook?.id }, Boolean(wordpressWebhook?.id));

  useEffect(() => {
    setLogParams((prev) => ({ ...prev, page: 1 }));
  }, [wordpressWebhook?.id]);

  const saveMutation = useSaveWebhook();
  const updateMutation = useUpdateWebhook();
  const regenerateMutation = useRegenerateSecret();

  const isWorking = saveMutation.isPending || updateMutation.isPending || regenerateMutation.isPending;

  const endpointBase = import.meta.env.VITE_API_URL?.replace(/\/$/, "") || `${window.location.origin}/api`;
  const endpoint = companyId ? `${endpointBase}/public/webhooks/${companyId}/wordpress-lead` : `${endpointBase}/public/webhooks/{company_uuid}/wordpress-lead`;
  const secretPlaceholder = wordpressWebhook?.secret_token ?? "<secret>";

  const jsonSnippet = `POST ${endpoint}
Headers:
  Content-Type: application/json
  X-Flexavi-Webhook-Secret: ${secretPlaceholder}

Body:
{
  "name": "Jan Jansen",
  "email": "jan@example.com",
  "phone": "+31 6 12345678",
  "message": "Ik wil graag een dakinspectie",
  "address": {
    "street": "Dorpsstraat",
    "house_number": "12",
    "postal_code": "1234 AB",
    "city": "Amsterdam"
  }
}`;

  const phpSnippet = `wp_remote_post('${endpoint}', [
  'headers' => [
    'Content-Type' => 'application/json',
    'X-Flexavi-Webhook-Secret' => '${secretPlaceholder}',
    'Origin' => get_site_url(),
  ],
  'body' => wp_json_encode([
    'name' => $form['name'],
    'email' => $form['email'],
    'phone' => $form['phone'],
    'message' => $form['message'],
    'address' => [
      'street' => $form['street'],
      'house_number' => $form['house_number'],
      'postal_code' => $form['postal_code'],
      'city' => $form['city'],
    ],
  ]),
]);`;

  const handleBootstrapIntegration = () => {
    saveMutation.mutate({
      name: "WordPress Leads",
      event: "wordpress.form_submitted",
      is_active: true,
      allowed_domains: [],
    });
  };

  const handleSave = (values: FormValues) => {
    if (!wordpressWebhook) return;
    const domains = values.allowed_domains_text
      .split(/\n|,/)
      .map((domain) => domain.trim())
      .filter(Boolean);

    updateMutation.mutate({
      id: wordpressWebhook.id,
      payload: {
        name: values.name,
        allowed_domains: domains,
      },
    });
  };

  const handleToggleActive = (checked: boolean) => {
    if (!wordpressWebhook) return;
    updateMutation.mutate({ id: wordpressWebhook.id, payload: { is_active: checked } });
  };

  const handleRegenerateSecret = () => {
    if (!wordpressWebhook) return;
    regenerateMutation.mutate(wordpressWebhook.id);
  };

  const copyToClipboard = (value: string, label: string) => {
    navigator.clipboard
      .writeText(value)
      .then(() => {
        toastShow({
          type: "success",
          title: `${label} gekopieerd`,
          description: `${label} staat nu op je klembord.`,
        });
      })
      .catch(() => {
        toastShow({
          type: "error",
          title: `Kopiëren mislukt`,
          description: `Kon ${label.toLowerCase()} niet kopiëren. Probeer opnieuw.`,
        });
      });
  };

  useEffect(() => {
    if (wordpressWebhook) {
      form.reset({
        name: wordpressWebhook.name,
        allowed_domains_text: (wordpressWebhook.allowed_domains ?? []).join("\n"),
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [wordpressWebhook?.id]);

  if (webhooksLoading) {
    return (
      <div className="flex flex-col gap-4">
        <div className="h-8 w-1/3 bg-muted animate-pulse rounded" />
        <div className="h-32 w-full bg-muted animate-pulse rounded" />
      </div>
    );
  }

  if (!wordpressWebhook) {
    return (
      <Card className="border-dashed border-2">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Webhook className="h-5 w-5 text-primary" />
            WordPress Webhook
          </CardTitle>
          <CardDescription>
            Koppel je WordPress formulier zodat leads automatisch in Flexavi terechtkomen.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-muted-foreground">
            Activeer de integratie en krijg direct toegang tot een beveiligde endpoint, secret token en realtime logging.
          </p>
          <Button onClick={handleBootstrapIntegration} disabled={saveMutation.isPending}>
            {saveMutation.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Activeer WordPress webhook
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-8 max-w-5xl">
      <Card>
        <CardHeader>
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div className="space-y-1">
              <CardTitle className="text-xl">WordPress lead webhooks</CardTitle>
              <CardDescription>Stel je veilige endpoint, domeinen en secret token in.</CardDescription>
            </div>
            <div className="flex items-center gap-3 w-full md:w-auto justify-between md:justify-end">
              <span className="text-sm text-muted-foreground">Status</span>
              <Switch checked={wordpressWebhook.is_active} onCheckedChange={handleToggleActive} disabled={isWorking} className="shrink-0" />
              <Badge variant={wordpressWebhook.is_active ? "default" : "secondary"}>
                {wordpressWebhook.is_active ? "Actief" : "Uitgeschakeld"}
              </Badge>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <label className="text-sm font-medium">Webhook naam</label>
              <Input {...form.register("name")} disabled={isWorking} />
            </div>
            <div>
              <label className="text-sm font-medium">Secret token</label>
              <div className="flex flex-col gap-2 md:flex-row">
                <Input value={wordpressWebhook.secret_token} readOnly className="font-mono" />
                <div className="flex gap-2">
                  <Button type="button" variant="ghost" onClick={() => copyToClipboard(wordpressWebhook.secret_token, "Secret token")}>
                    <CopyIcon className="h-4 w-4" />
                  </Button>
                  <Button type="button" variant="ghost" onClick={handleRegenerateSecret} disabled={regenerateMutation.isPending}>
                    <RefreshCw className={cn("h-4 w-4", regenerateMutation.isPending && "animate-spin")} />
                  </Button>
                </div>
              </div>
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium">Allowed domains</label>
            <Textarea rows={4} placeholder="example.com\nroofers.nl" {...form.register("allowed_domains_text")} disabled={isWorking} />
            <p className="text-xs text-muted-foreground">Eén domein per regel. Laat leeg om alle domeinen toe te staan.</p>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium">Inbound endpoint</label>
            <div className="flex flex-col gap-2 md:flex-row">
              <Input value={`POST ${endpoint}`} readOnly className="font-mono" />
              <Button type="button" variant="ghost" onClick={() => copyToClipboard(endpoint, "Endpoint URL")}>
                <CopyIcon className="h-4 w-4" />
              </Button>
            </div>
          </div>

          <div className="flex justify-end">
            <Button onClick={form.handleSubmit(handleSave)} disabled={isWorking}>
              {(updateMutation.isPending || saveMutation.isPending) && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Instellingen opslaan
            </Button>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Webhook logs</CardTitle>
          <CardDescription>Volledige audit trail van iedere webhook-aanroep.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Tijdstip</TableHead>
                <TableHead>Domein</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>HTTP</TableHead>
                <TableHead>Bericht</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {logsQuery.data?.result?.data?.map((log) => (
                <TableRow key={log.id}>
                  <TableCell>{format(new Date(log.created_at), "dd-MM-yyyy HH:mm")}</TableCell>
                  <TableCell>{log.origin_domain || "—"}</TableCell>
                  <TableCell>
                    <Badge variant={log.status === "success" ? "default" : "destructive"}>{log.status}</Badge>
                  </TableCell>
                  <TableCell>{log.http_code ?? "—"}</TableCell>
                  <TableCell className="max-w-sm truncate text-muted-foreground">
                    {log.error_message || log.response_body || "—"}
                  </TableCell>
                </TableRow>
              )) || (
                <TableRow>
                  <TableCell colSpan={5} className="text-center text-muted-foreground">
                    Geen logs beschikbaar.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
          {logsQuery.data?.result?.meta && (
            <Paginate
              current_page={logsQuery.data.result.meta.current_page}
              last_page={logsQuery.data.result.meta.last_page}
              total={logsQuery.data.result.meta.total}
              from={logsQuery.data.result.meta.from}
              to={logsQuery.data.result.meta.to}
              per_page={logsQuery.data.result.meta.per_page}
              onParamsChange={({ page, per_page }) =>
                setLogParams((prev) => ({
                  ...prev,
                  page: page ?? prev.page,
                  per_page: per_page ?? prev.per_page,
                }))
              }
            />
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>WordPress implementatie</CardTitle>
          <CardDescription>Gebruik dit voorbeeld om het webhook verzoek vanaf WordPress te versturen.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <p className="text-sm font-medium mb-2 flex items-center justify-between">
              <span>JSON payload</span>
              <Button size="sm" variant="outline" onClick={() => copyToClipboard(jsonSnippet, "JSON payload")}>
                <CopyIcon className="h-4 w-4" />
              </Button>
            </p>
            <pre className="bg-slate-950 text-white p-4 rounded-lg text-sm overflow-x-auto whitespace-pre-wrap break-all">
{jsonSnippet}
            </pre>
          </div>

          <Separator />

          <div>
            <p className="text-sm font-medium mb-2 flex items-center justify-between">
              <span>WordPress PHP snippet</span>
              <Button size="sm" variant="outline" onClick={() => copyToClipboard(phpSnippet, "WordPress snippet")}>
                <CopyIcon className="h-4 w-4" />
              </Button>
            </p>
            <pre className="bg-slate-950 text-white p-4 rounded-lg text-sm overflow-x-auto whitespace-pre-wrap break-all">
{phpSnippet}
            </pre>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
