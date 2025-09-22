export interface PartnerReq {
  name: string;
  description?: string;
  status: "active" | "inactive";
  website?: string;
  phone?: string;
  benefits?: PartnerBenefit[];
}


export interface PartnerRes {
  id: string;
  name: string;
  description?: string;
  status: PartnerStatus;
  website?: string;
  phone?: string;
  benefits?: PartnerBenefit[];
  created_at: string;
  updated_at: string;

}

export interface PartnerBenefit {
  id: string;
  name: string;
}

export type PartnerStatus = "active" | "inactive";