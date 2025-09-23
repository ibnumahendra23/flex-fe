export interface PartnerReq {
  name: string;
  description?: string;
  status: "active" | "inactive";
  website?: string;
  phone?: string;
  benefits?: PartnerBenefit[];
}


// "id": "0199724c-1703-733d-8b25-b4caf0462d38",
//                 "name": "BInu",
//                 "description": "hehe",
//                 "url": "https:\/\/cdn.bmsservices.id\/flexavi\/admin\/partner\/logo\/1758559213_Dslm6slj.png",
//                 "path": "admin\/partner\/logo\/1758559213_Dslm6slj.png",
//                 "status": "active",
//                 "website": "http:\/\/lebsack.com\/modi-animi-est-quas.html",
//                 "phone": "+3112312321",
//                 "created_at": "2025-09-22T16:40:13.000000Z",
//                 "updated_at": "2025-09-22T16:40:13.000000Z"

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
  id: string;
  name: string;
}

export type PartnerStatus = "active" | "inactive";
