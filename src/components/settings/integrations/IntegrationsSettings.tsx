import { useCallback, useEffect, useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Separator } from "@/components/ui/separator";
import TableTanstack, { CustomColumnDef } from "@/components/ui/table-tanstack";
import { useShowMyCompany } from "@/zustand/hooks/useSetting";
import { useGetWebhookLogs, useGetWebhooks, useRegenerateSecret, useSaveWebhook, useUpdateWebhook } from "@/zustand/hooks/useWebhook";
import { FilterType, ParamGlobal } from "@/zustand/types/apiT";
import { WebhookLogRes, WebhookRes } from "@/zustand/types/webhookT";
import { CirclePlus, CopyIcon, Loader2, RefreshCw, Webhook, X } from "lucide-react";
import { format } from "date-fns";
import { cn, formatIsoToDate } from "@/utils/format";
import { toastShow } from "@/components/ui/toast/toast-helper";

type FormValues = {
  name: string;
  allowed_domains: string[];
};

export const IntegrationsSettings = () => {
  const { data: webhooks, isLoading: webhooksLoading } = useGetWebhooks();
  const wordpressWebhook = useMemo<WebhookRes | undefined>(() => webhooks?.find((item) => item.event === "wordpress.form_submitted"), [webhooks]);
  const { data: companyData } = useShowMyCompany();
  const companyId = companyData?.result?.id;

  const form = useForm<FormValues>({
    defaultValues: {
      name: "WordPress Leads",
      allowed_domains: [],
    },
  });
  const domains = form.watch("allowed_domains");
  const [domainInput, setDomainInput] = useState("");
  const [domainError, setDomainError] = useState<string | null>(null);

  const [logParams, setLogParams] = useState<ParamGlobal>({
    page: 1,
    per_page: 10,
    search: "",
    filters: {},
    sorts: {},
  });
  const logsQuery = useGetWebhookLogs({ ...logParams, webhook_id: wordpressWebhook?.id }, Boolean(wordpressWebhook?.id));

  useEffect(() => {
    setLogParams((prev) => ({
      ...prev,
      page: 1,
      search: "",
      filters: {},
      sorts: {},
    }));
  }, [wordpressWebhook?.id]);

  const saveMutation = useSaveWebhook();
  const updateMutation = useUpdateWebhook();
  const regenerateMutation = useRegenerateSecret();

  const isWorking = saveMutation.isPending || updateMutation.isPending || regenerateMutation.isPending;

  const endpointBase = import.meta.env.VITE_API_URL?.replace(/\/$/, "") || `${window.location.origin}/api`;
  const endpoint = companyId ? `${endpointBase}/public/webhooks/${companyId}/wordpress-lead` : `${endpointBase}/public/webhooks/{company_uuid}/wordpress-lead`;
  const secretPlaceholder = wordpressWebhook?.secret_token ?? "<secret>";

  const sanitizeDomain = (domain: string): string => {
    let value = domain.trim().toLowerCase();
    value = value.replace(/^https?:\/\//, "");
    value = value.replace(/\/.*$/, "");
    return value;
  };

  const isValidDomain = (domain: string): boolean => {
    const standardDomain = /^(?!-)(?:[a-z0-9-]{1,63}\.)+[a-z]{2,}$/;
    const localhostDomain = /^localhost(?:\:\d{1,5})?$/;
    const ipv4Domain = /^(?:\d{1,3}\.){3}\d{1,3}(?::\d{1,5})?$/;

    return standardDomain.test(domain) || localhostDomain.test(domain) || ipv4Domain.test(domain);
  };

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

  useEffect(() => {
    if (wordpressWebhook) {
      form.reset({
        name: wordpressWebhook.name,
        allowed_domains: wordpressWebhook.allowed_domains ?? [],
      });
      setDomainInput("");
      setDomainError(null);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [wordpressWebhook?.id]);

  const handleBootstrapIntegration = () => {
    saveMutation.mutate({
      name: "WordPress Leads",
      event: "wordpress.form_submitted",
      is_active: true,
      allowed_domains: [],
    });
  };

  const logColumns = useMemo<CustomColumnDef<WebhookLogRes>[]>(() => [
    {
      accessorKey: "created_at",
      header: "Tijdstip",
      meta: { className: "whitespace-nowrap" },
      cell: ({ row }) => formatIsoToDate(row.original.created_at, "dd/MM/yyyy HH:mm"),
    },
    {
      accessorKey: "origin_domain",
      header: "Domein",
      cell: ({ row }) => row.original.origin_domain ?? "—",
    },
    {
      accessorKey: "status",
      header: "Status",
      cell: ({ row }) => (
        <Badge variant={row.original.status === "success" ? "default" : "destructive"}>{row.original.status}</Badge>
      ),
    },
    {
      accessorKey: "http_code",
      header: "HTTP",
      meta: { className: "whitespace-nowrap" },
      cell: ({ row }) => row.original.http_code ?? "—",
    },
    {
      accessorKey: "message",
      header: "Bericht",
      cell: ({ row }) => {
        const { error_message, response_body } = row.original;
        return (
          <span className="text-muted-foreground block truncate max-w-sm">
            {error_message || response_body || "—"}
          </span>
        );
      },
    },
  ], []);

  const logFilterOptions = useMemo(() => ({
    status: {
      label: "Status",
      type: FilterType.SELECT,
      options: [
        { value: "success", label: "Succes" },
        { value: "failed", label: "Mislukt" },
      ],
    },
  }), []);

  const handleLogParamsChange = useCallback(
    (changed: Partial<ParamGlobal>) =>
      setLogParams((prev) => ({
        ...prev,
        ...changed,
      })),
    []
  );

  const handleSave = (values: FormValues) => {
    if (!wordpressWebhook) return;
    updateMutation.mutate({
      id: wordpressWebhook.id,
      payload: {
        name: values.name,
        allowed_domains: values.allowed_domains,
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

  const handleAddDomain = () => {
    const rawValue = domainInput.trim();
    if (!rawValue) {
      setDomainError("Vul een domein in.");
      return;
    }
    const sanitized = sanitizeDomain(rawValue);
    if (!isValidDomain(sanitized)) {
      setDomainError("Gebruik een geldig domein (bijv. voorbeeld.nl).");
      return;
    }
    if (domains.includes(sanitized)) {
      setDomainError("Domein staat al in de lijst.");
      return;
    }
    setDomainError(null);
    form.setValue("allowed_domains", [...domains, sanitized], { shouldDirty: true });
    setDomainInput("");
  };

  const handleRemoveDomain = (domain: string) => {
    form.setValue(
      "allowed_domains",
      domains.filter((item) => item !== domain),
      { shouldDirty: true }
    );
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
        allowed_domains: wordpressWebhook.allowed_domains ?? [],
      });
      setDomainInput("");
      setDomainError(null);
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
          <div className="grid gap-4">
            <div>
              <label className="text-sm font-medium">Webhook naam</label>
              <Input {...form.register("name")} disabled={isWorking} />
            </div>
            <div>
              <label className="text-sm font-medium">Secret token</label>
              <div className="flex flex-col gap-2 md:flex-row">
                <Input type="password" value={wordpressWebhook.secret_token} readOnly outerClassName="w-full" className="font-mono" />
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

          <div className="space-y-3">
            <label className="text-sm font-medium">Allowed domains</label>
            <div className="space-y-2 rounded-lg border bg-muted/20 p-3">
              {domains.length > 0 && (
                <div className="space-y-2">
                  {domains.map((domain) => (
                    <div key={domain} className="flex items-center justify-between rounded-md border bg-background px-3 py-2 text-sm">
                      <span>{domain}</span>
                      <Button type="button" variant="ghost" size="sm" onClick={() => handleRemoveDomain(domain)} disabled={isWorking}>
                        <X className="h-4 w-4" />
                      </Button>
                    </div>
                  ))}
                </div>
              )}

              <div className="flex flex-col gap-2 md:flex-row">
                <Input
                  value={domainInput}
                  onChange={(e) => setDomainInput(e.target.value)}
                  placeholder="example.com"
                  disabled={isWorking}
                  className="flex-1"
                />
                <Button type="button" variant="outline" onClick={handleAddDomain} disabled={isWorking}>
                  <CirclePlus className="h-4 w-4" />
                  Voeg toe</Button>
              </div>
              {domainError && <p className="text-xs text-destructive">{domainError}</p>}
              <p className="text-xs text-muted-foreground">Voer alleen domeinnamen in (zonder https://). Laat leeg om alle domeinen toe te staan.</p>
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium">Inbound endpoint</label>
            <div className="flex flex-col gap-2 md:flex-row">
              <Input value={`POST ${endpoint}`} readOnly className="font-mono" outerClassName="w-full" />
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
          <TableTanstack
            columns={logColumns}
            data={logsQuery.data?.result.data ?? []}
            meta={logsQuery.data?.result.meta}
            isLoading={logsQuery.isLoading}
            params={logParams}
            onParamsChange={handleLogParamsChange}
            filterOptions={logFilterOptions}
          />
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
