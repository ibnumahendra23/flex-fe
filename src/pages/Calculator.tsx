import { useCallback, useMemo, useState } from "react";
import { Layout } from "@/components/layout/Layout";
import { Button } from "@/components/ui/button";
import { FilterType, ParamGlobal } from "@/zustand/types/apiT";
import { Edit, FileText, Trash } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { CalculatorCardView } from "@/components/calculator/CalculatorCardView";
import TableTanstack, { CustomColumnDef } from "@/components/ui/table-tanstack";
import { CalculatorRes, calculatorTypes } from "@/zustand/types/calculatorT";
import { useDeleteCalculator, useGetCalculators } from "@/zustand/hooks/useCalculator";
import { CalculatorHeader } from "@/components/calculator/CalculatorHeader";
import { cn, formatEuro, formatIsoToDate, formatMeter } from "@/utils/format";

const CalculatorPage = () => {
  const navigate = useNavigate();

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

  const calculators = useMemo(
    () => getCalculatorsZ.data?.result.data ?? [],
    [getCalculatorsZ.data]
  );
  const meta = getCalculatorsZ.data?.result.meta;

  const handleCreateNew = () => {
    navigate("/calculator/create");
  };

  const columns = useMemo<CustomColumnDef<CalculatorRes>[]>(() => [
    {
      accessorKey: "title",
      header: "Naam",
      cell: ({ row }) => (
        <Link to={`/calculator/${row.original.id}`} className="text-blue-600 hover:underline">
          {row.original.title}
        </Link>
      ),
    },
    {
      accessorKey: "description",
      header: "Beschrijving",
      cell: ({ row }) => row.original.description || "-",
      meta: { className: "max-w-xs" },
    },
    {
      accessorKey: "created_at",
      header: "Aangemaakt op",
      cell: ({ row }) => formatIsoToDate(row.original.created_at),
    },
    {
      accessorKey: "area",
      header: "Oppervlakte",
      cell: ({ row }) => `${formatMeter(row.original.area) ?? 0} m²`,
    },
    {
      accessorKey: "total_amount",
      header: "Totaalbedrag",
      cell: ({ row }) => formatEuro(row.original.total_amount ?? 0),
      meta: { className: "text-right" },
    },
  ], []);

  const handleParamsChange = useCallback(
    (changed: Partial<ParamGlobal>) => setParams((prev) => ({ ...prev, ...changed })),
    []
  );

  const statusFilterOptions = useMemo(
    () =>
      calculatorTypes
        .filter(({ value }) => value !== "all")
        .map(({ value, label }) => ({ value, label })),
    []
  );

  const handleShow = useCallback(
    (row: CalculatorRes) => navigate(`/calculator/${row.id}`),
    [navigate]
  );

  const handleEdit = useCallback(
    (row: CalculatorRes) => navigate(`/calculator/edit/${row.id}`),
    [navigate]
  );

  const handleDelete = useCallback(
    async (items: CalculatorRes[]) => {
      if (!items.length) return;
      const ids = items.map((item) => item.id);
      try {
        await deleteCalculatorZ.mutateAsync({ ids, force: false });
      } catch (error) {
        console.error("Failed to delete calculator", error);
      }
    },
    [deleteCalculatorZ]
  );

  const handleDeleteSingle = useCallback(
    (id: string) => {
      const calculator = calculators.find((item) => item.id === id);
      if (calculator) {
        void handleDelete([calculator]);
      }
    },
    [calculators, handleDelete]
  );

  return (
    <Layout>
      <CalculatorHeader onCreate={handleCreateNew} />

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

      <div className={
        cn(
          "rounded-lg shadow overflow-hidden",
          view === "table" ? "bg-white" : ""
        )}>
        <div className="overflow-x-auto">
          {view === "table" ? (
            <TableTanstack
              columns={columns}
              data={calculators}
              meta={meta}
              isLoading={getCalculatorsZ.isLoading}
              isLoadingAction={deleteCalculatorZ.isPending}
              params={params}
              onParamsChange={handleParamsChange}
              onShow={handleShow}
              onEdit={handleEdit}
              onDelete={handleDelete}
              onDropdown={[
                {
                  label: "Verwijderen",
                  icon: Trash,
                  onClick: (row) => void handleDelete([row]),
                },
              ]}
              filterOptions={{
                type: {
                  label: "Type",
                  type: FilterType.SELECT,
                  options: statusFilterOptions,
                },
              }}
            />
          ) : (
            <CalculatorCardView
              calculators={calculators}
              onDelete={handleDeleteSingle}
            />
          )}
        </div>
      </div>
    </Layout>
  );
};

export default CalculatorPage;
