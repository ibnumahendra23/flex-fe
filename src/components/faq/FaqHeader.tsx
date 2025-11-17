import { FaqCategory } from "@/zustand/types/faqT";
import { Input } from "../ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../ui/select";

export function FaqHeader({
  searchQuery,
  onSearchChange,
  categories,
  activeCategory,
  onSelectCategory,
}: {
  searchQuery: string;
  onSearchChange: (value: string) => void;
  categories: FaqCategory[];
  activeCategory: string;
  onSelectCategory: (categoryId: string) => void;
  
}) {
  return (
    <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">FAQ</h1>
        <p className="text-muted-foreground">
          Zoek in veelgestelde vragen
        </p>
      </div>

      <div className="flex flex-col sm:flex-row gap-2">
        <Input
          placeholder="Zoek in veelgestelde vragen..."
          className="min-w-[250px] max-w-sm"
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
          />
          <Select value={activeCategory} onValueChange={onSelectCategory}>
            <SelectTrigger className="w-full max-w-xs md:w-[220px]">
              <SelectValue placeholder="Selecteer categorie" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Alle vragen</SelectItem>
              {categories.map((category) => (
                <SelectItem key={category.id} value={category.id}>
                  {category.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
    </div>
  );
}
