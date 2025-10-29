import { Badge } from "@/components/ui/badge";

export default function SubscriptionBadgePackage({ name }: { name?: string }) {
  if (!name) return null;

  const handleVariantRandom = () => {
    switch (name.toLowerCase()) {
      case "basic":
        return "secondary";
      case "pro":
        return "info";
      case "enterprise":
        return "primary";
      default:
        return "default";
    }
  }

  return (
    <Badge variant={handleVariantRandom()} className="capitalize">
      {name}
    </Badge>
  );
}
