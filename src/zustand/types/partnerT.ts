export interface PartnerReq {
  name: string;
  description?: string;
  status: PartnerStatus;
  website?: string;
  phone?: string;
  benefits?: PartnerBenefit[];
  logo?: File[];
}

export interface PartnerRes {
  id: string;
  name: string;
  description?: string;
  status: PartnerStatus;
  website?: string;
  phone?: string;
  benefits?: PartnerBenefit[];
  url?: string;
  path?: string;
  created_at: string;
  updated_at: string;

}

export interface PartnerBenefit {
  name: string;
}

export type PartnerStatus = "active" | "inactive";
