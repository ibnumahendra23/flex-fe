
import React from "react";
import { Card } from "@/components/ui/card";
import { MapPin } from "lucide-react";
import { AddressRes } from "@/zustand/types/addressT";
import MapsEmbed from "@/components/ui/maps-embed";

interface LeadLocationMapProps {
  address?: AddressRes;
}

export const LeadLocationMap: React.FC<LeadLocationMapProps> = ({ address }) => {
  return (
    <Card className="p-4">
      <h3 className="text-md font-medium flex items-center gap-2 mb-2">
        <MapPin className="h-5 w-5 text-primary" />
        Locatie
      </h3>
      <div className="aspect-video bg-muted rounded-md overflow-hidden">
        {address && <MapsEmbed address={address} />}
      </div>
    </Card>
  );
};
