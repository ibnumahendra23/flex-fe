export type PortalMetric = {
  total: number;
  accepted: number;
  rejected: number;
  total_amount: number;
  paid?: number;
  paid_amount?: number;
  revised?: number;
  signed?: number;
};

export type CustomerPortalAnalyticsRes = {
  invoices: PortalMetric;
  work_agreements: PortalMetric;
  quotations: PortalMetric;
};
