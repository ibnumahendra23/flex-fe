export type WebhookRes = {
  id: string;
  company_id: string;
  name: string;
  event: string;
  is_active: boolean;
  allowed_domains: string[];
  secret_token: string;
  last_triggered_at?: string | null;
  created_at: string;
  updated_at: string;
};

export type WebhookLogRes = {
  id: string;
  webhook_id: string | null;
  company_id: string;
  event: string;
  origin_domain: string | null;
  status: "success" | "failed";
  http_code: number | null;
  request_payload: Record<string, unknown> | null;
  response_body?: string | null;
  error_message?: string | null;
  created_at: string;
};

export type WebhookPayload = {
  name: string;
  event: string;
  is_active?: boolean;
  allowed_domains?: string[];
  secret_token?: string;
};
