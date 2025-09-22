import { useMemo, useState } from "react";
import { Layout } from "@/components/layout/Layout";
import { formatCurrency } from "@/utils/calculatorUtils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Calculator as CalculatorIcon, Plus, Search, Edit, Trash, FileText } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { format } from "date-fns";

import { CalculatorCardView } from "@/components/calculator/CalculatorCardView";
import { CalculatorFilterBar, CalculatorFilterValues } from "@/components/calculator/CalculatorFilterBar";
import { CalculatorRes } from "@/zustand/types/calculatorT";
import { ParamGlobal } from "@/zustand/types/apiT";
import { useDeleteCalculator, useGetCalculators } from "@/zustand/hooks/useCalculator";

const CalculatorPage = () => {
  const navigate = useNavigate();

  const [filters, setFilters] = useState<CalculatorFilterValues>({
    search: "",
    roofType: "all",
    minArea: "",
    maxArea: "",
  });
  const [view, setView] = useState<"table" | "card">("table");

  const [params, setParams] = useState<ParamGlobal>({
    page: 1,
    per_page: 10,
    search: "",
    filters: {},
    sorts: {},
  });

  const getCalculatorsZ = useGetCalculators(params);
  const deleteCalculatorZ = useDeleteCalculator();

  const filteredCalculators = useMemo(() => {
    const calculators = getCalculatorsZ.data?.result?.data ?? [];
    return calculators.filter((calc) => {
      const matchesSearch =
        filters.search === "" ||
        calc.title.toLowerCase().includes(filters.search.toLowerCase()) ||
        (calc.description || "").toLowerCase().includes(filters.search.toLowerCase());

      const matchesType =
        filters.roofType === "all" ||
        (calc.type || "").toLowerCase() === filters.roofType.toLowerCase();

      const minArea = filters.minArea === "" ? 0 : parseFloat(filters.minArea);
      const maxArea = filters.maxArea === "" ? Infinity : parseFloat(filters.maxArea);
      const area = calc.area ?? 0;
      const matchesArea =
        (filters.minArea === "" || area >= minArea) &&
        (filters.maxArea === "" || area <= maxArea);

      return matchesSearch && matchesType && matchesArea;
    });
  }, [getCalculatorsZ.data, filters]);

  const handleCreateNew = () => {
    navigate("/calculator/create");
  };

  const handleDelete = async (items: CalculatorRes[]) => {
    if (!items.length) return;
    const ids = items.map((item) => item.id);
    try {
      await deleteCalculatorZ.mutateAsync({ ids, force: false });
    } catch (error) {
      console.error("Failed to delete calculator", error);
    }
  };

  const handleFilterChange = (key: keyof CalculatorFilterValues, value: string) => {
    setFilters((prev) => ({ ...prev, [key]: value }));

    setParams((prev) => {
      const nextFilters = { ...(prev.filters ?? {}) } as Record<string, string | number>;

      if (key === "search") {
        return { ...prev, search: value, page: 1 };
      }

      if (key === "roofType") {
        if (value === "all" || value === "") {
          delete nextFilters.type;
        } else {
          nextFilters.type = value;
        }
      }

      if (key === "minArea") {
        if (!value) {
          delete nextFilters.min_area;
        } else {
          nextFilters.min_area = value;
        }
      }

      if (key === "maxArea") {
        if (!value) {
          delete nextFilters.max_area;
        } else {
          nextFilters.max_area = value;
        }
      }

      return { ...prev, filters: nextFilters, page: 1 };
    });
  };

  const handleFilterReset = () => {
    setFilters({ search: "", roofType: "all", minArea: "", maxArea: "" });
    setParams((prev) => ({ ...prev, search: "", filters: {}, page: 1 }));
  };

  const handleSearch = () => {
    setParams((prev) => ({ ...prev, search: filters.search, page: 1 }));
  };

  const formatDate = (dateString: string) => {
    try {
      return format(new Date(dateString), "dd-MM-yyyy HH:mm");
    } catch {
      return dateString;
    }
  };

  return (
    <Layout>
      <div className="px-[24px] py-6 space-y-6">


        {/* <CalculatorFilterBar
          filters={filters}
          onChange={handleFilterChange}
          onReset={handleFilterReset}
          onSearch={handleSearch}
        /> */}

        <div className="flex gap-2 mb-3">
          <Button
            onClick={() => setView("table")}
            variant={view === "table" ? "default" : "outline"}
            size="sm"
          >
            <span className="mr-1">
              <FileText className="h-4 w-4" />
            </span>
            Table view
          </Button>
          <Button
            onClick={() => setView("card")}
            variant={view === "card" ? "default" : "outline"}
            size="sm"
          >
            <span className="mr-1">
              <Edit className="h-4 w-4" />
            </span>
            Card view
          </Button>
        </div>

        <div className="bg-white rounded-lg shadow overflow-hidden">
          <div className="overflow-x-auto">
            {view === "table" ? (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Naam</TableHead>
                    <TableHead className="hidden md:table-cell">Beschrijving</TableHead>
                    <TableHead className="hidden sm:table-cell">Datum</TableHead>
                    <TableHead className="hidden lg:table-cell">Oppervlakte</TableHead>
                    <TableHead className="text-right">Totaalbedrag</TableHead>
                    <TableHead className="text-right">Acties</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredCalculators.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={6} className="h-24 text-center">
                        Geen berekeningen gevonden.
                      </TableCell>
                    </TableRow>
                  ) : (
                    filteredCalculators.map((calc) => (
                      <TableRow key={calc.id}>
                        <TableCell className="font-medium">
                          <Link to={`/calculator/${calc.id}`} className="text-blue-600 hover:underline">
                            {calc.title}
                          </Link>
                        </TableCell>
                        <TableCell className="hidden md:table-cell max-w-xs truncate">
                          {calc.description}
                        </TableCell>
                        <TableCell className="hidden sm:table-cell">
                          {formatDate(calc.updated_at)}
                        </TableCell>
                        <TableCell className="hidden lg:table-cell">
                          {calc.area} m²
                        </TableCell>
                        <TableCell className="text-right">
                          {formatCurrency(calc.total_amount ?? 0)}
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="flex justify-end gap-2">
                            <Button variant="ghost" size="icon" asChild>
                              <Link to={`/calculator/${calc.id}`}>
                                <Edit className="h-4 w-4" />
                                <span className="sr-only">Bewerken</span>
                              </Link>
                            </Button>
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => handleDelete([calc])}
                            >
                              <Trash className="h-4 w-4" />
                              <span className="sr-only">Verwijderen</span>
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            ) : (
              <CalculatorCardView
                calculators={filteredCalculators}
                onDelete={(id) => handleDelete(filteredCalculators.filter((item) => item.id === id))}
              />
            )}
          </div>
        </div>

        <div className="flex justify-between items-center mt-4">
          <div className="text-sm text-muted-foreground">
            Totaal: {formatCurrency(filteredCalculators.reduce((total, calc) => total + (calc.total_amount ?? 0), 0))}
          </div>
          <div className="flex gap-2">
            <Input
              placeholder="Zoek op naam..."
              value={filters.search}
              onChange={(e) => handleFilterChange("search", e.target.value)}
              className="max-w-xs"
            />
            <Button onClick={handleSearch}>
              <Search className="mr-2 h-4 w-4" />
              Zoeken
            </Button>
            <Button variant="outline" onClick={handleFilterReset}>
              Reset
            </Button>
          </div>
        </div>

        <div className="mt-6">
          <Button onClick={handleCreateNew}>
            <Plus className="mr-2 h-4 w-4" />
            Nieuwe berekening
          </Button>
        </div>
      </div>
    </Layout>
  );
};

export default CalculatorPage;
