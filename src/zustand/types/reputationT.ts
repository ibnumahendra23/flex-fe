export type ReputationReq = {
  auto_sent_review: boolean;
  delay: number;
  min_display_rating: number;
  mail_template: string;
  subject: string;
};

export type ReputationRes = {
  id: string;
  auto_sent_review: boolean;
  delay: number;
  min_display_rating: number;
  mail_template: string;
  subject: string;
  created_at: string;
  updated_at: string;
};
