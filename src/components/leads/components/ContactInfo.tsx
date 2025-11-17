
import React from "react";
import { User, Mail, Phone, MapPin } from "lucide-react";
import { LeadRes } from "@/zustand/types/leadT";
import { formatAddressToString } from "@/utils/format";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface ContactInfoProps {
  lead?: LeadRes;
}

export const ContactInfo: React.FC<ContactInfoProps> = ({ lead }) => {
  return (
    <Card className="h-full">
      <CardHeader>
        <CardTitle className="text-lg flex items-center gap-2">
          <User className="h-5 w-5 text-primary" />
          Contact Informatie
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="flex flex-col gap-4">
          <div className="flex items-center gap-4">
            <div className="flex items-center justify-center min-w-10 w-10 h-10 rounded-full bg-primary/10">
              <User className="h-5 w-5 text-primary" />
            </div>
            <div>
              <p className="text-sm font-medium text-muted-foreground">Naam</p>
              <p className="font-medium">{lead?.name}</p>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <div className="flex items-center justify-center min-w-10 w-10 h-10 rounded-full bg-primary/10">
              <Mail className="h-5 w-5 text-primary" />
            </div>
            <div>
              <p className="text-sm font-medium text-muted-foreground">Email</p>
              <p className="font-medium">{lead?.email}</p>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <div className="flex items-center justify-center min-w-10 w-10 h-10 rounded-full bg-primary/10">
              <Phone className="h-5 w-5 text-primary" />
            </div>
            <div>
              <p className="text-sm font-medium text-muted-foreground">Telefoon</p>
              <p className="font-medium">{lead?.phone}</p>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <div className="flex items-center justify-center min-w-10 w-10 h-10 rounded-full bg-primary/10">
              <MapPin className="h-5 w-5 text-primary" />
            </div>
            <div>
              <p className="text-sm font-medium text-muted-foreground">Adres</p>
              <p className="font-medium">{formatAddressToString(lead?.address)}</p>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};
