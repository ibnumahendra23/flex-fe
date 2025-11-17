
import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { MapPin } from "lucide-react";
import { AddressRes } from "@/zustand/types/addressT";
import MapsEmbed from "@/components/ui/maps-embed";

interface LeadLocationMapProps {
  address?: AddressRes;
}

export const LeadLocationMap: React.FC<LeadLocationMapProps> = ({ address }) => {
  return (
    <Card className="h-full">
      <CardHeader>
        <CardTitle className="text-lg flex items-center gap-2">
          <MapPin className="h-5 w-5 text-primary" />
          Locatie
        </CardTitle>
      </CardHeader>
      <CardContent>
      <div className="aspect-video bg-muted rounded-md overflow-hidden">
        {address && <MapsEmbed address={address} />}
      </div>
      </CardContent>
    </Card>
  );
};
