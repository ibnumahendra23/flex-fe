
import React, { useMemo, useState } from "react";
import { Layout } from "@/components/layout/Layout";
import { PipelineBoard } from "@/components/pipeline/PipelineBoard";
import {
  usePipelineBoard,
  useUpdatePipelineCard,
  useCreatePipelineCard,
  useDeletePipelineCard,
  useGetPipelineCategories,
} from "@/zustand/hooks/usePipeline";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Info, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PipelineCardFormDialog } from "@/components/pipeline/PipelineCardFormDialog";
import { PipelineCardReq, PipelineCardRes, PipelineCategoryValue } from "@/zustand/types/pipelineT";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";


const Pipeline = () => {
  const [selectedCategory, setSelectedCategory] = useState<PipelineCategoryValue | "all">("all");

  const categoriesQuery = useGetPipelineCategories();
  const categories = categoriesQuery.data?.result ?? [];

  const activeCategory = selectedCategory === "all" ? undefined : selectedCategory;

  const {
    items,
    handleItemMove,
    handleItemReorder,
    cards,
    isLoading,
    isError,
  } = usePipelineBoard(activeCategory);

  const updatePipelineCardZ = useUpdatePipelineCard();
  const createPipelineCardZ = useCreatePipelineCard();
  const deletePipelineCardZ = useDeletePipelineCard();

  const [selectedStage, setSelectedStage] = useState<PipelineCardRes | null>(null);
  const [modal, setModal] = useState({
    deleteStage: false,
  });

  const [cardDialogState, setCardDialogState] = useState<{ open: boolean; card: PipelineCardRes | null }>({
    open: false,
    card: null,
  });

  const activeCard = useMemo(() => {
    if (!cardDialogState.card) return null;
    return cards.find((card) => card.id === cardDialogState.card?.id) ?? cardDialogState.card;
  }, [cardDialogState.card, cards]);

  const handleDeleteStage = (card: PipelineCardRes) => {
    setModal((prev) => ({ ...prev, deleteStage: true }));
    setSelectedStage(card);
  };

  const handleDestroyStage = async () => {
    try {
      await deletePipelineCardZ.mutateAsync([selectedStage?.id ?? ""]);
      setModal((prev) => ({ ...prev, deleteStage: false }));
    } catch (error) {
      console.error("Pipeline card verwijderen mislukt", error);
    }
  }

  const handleUpdateStage = (stage: PipelineCardRes, updates: Partial<PipelineCardRes>) => {
    const card = cards.find((card) => card.id === stage.id);
    if (!card) return;
    updatePipelineCardZ.mutate({
      id: stage.id,
      payload: {
        color: updates.color ?? card.color,
        title: updates.title ?? card.title,
        description: updates.description ?? card.description ?? undefined,
        send_email_automatic:
          updates.send_email_automatic ?? card.send_email_automatic,
        mail_template: updates.mail_template ?? card.mail_template ?? undefined,
      },
    });
  };

  const handleEditStage = (stage: PipelineCardRes) => {
    const card = cards.find((card) => card.id === stage.id);
    if (!card) return;
    setCardDialogState((prev) => ({ ...prev, open: true, card }));
  };

  const handleSubmitStage = async (values: PipelineCardReq) => {
    try {
      if (activeCard) {
        await updatePipelineCardZ.mutateAsync({ id: activeCard.id, payload: values });
      } else {
        await createPipelineCardZ.mutateAsync(values);
      }
      setCardDialogState((prev) => ({ ...prev, open: false, card: null }));
    } catch (error) {
      console.error("Pipeline card bewaren mislukt", error);
    }
  }

  const handleCategoryChange = (value: string) => {
    if (value === "all") {
      setSelectedCategory("all");
      return;
    }
    setSelectedCategory(value as PipelineCategoryValue);
  };

  return (
    <>
      <Layout>
        <div className="flex flex-col gap-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <Button size="sm" onClick={() => setCardDialogState((prev) => ({ ...prev, open: true, card: null }))}>
              <Plus className="mr-2 h-4 w-4" />
              Nieuwe fase
            </Button>

            <Select value={selectedCategory} onValueChange={handleCategoryChange}>
              <SelectTrigger className="w-full sm:w-[220px]">
                <SelectValue placeholder="Alle categorieën" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Alle categorieën</SelectItem>
                {categories.map((category) => (
                  <SelectItem key={category.value} value={category.value}>
                    {category.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {isError && (
            <Alert variant="destructive" className="mb-4">
              <Info className="h-4 w-4" />
              <AlertTitle>Kon pijplijngegevens niet laden</AlertTitle>
              <AlertDescription>
                Probeer het later opnieuw of neem contact op met de beheerder.
              </AlertDescription>
            </Alert>
          )}

          <Alert className="mb-4">
            <Info className="h-4 w-4" />
            <AlertTitle>Pipeline overzicht</AlertTitle>
            <AlertDescription>
              Sleep items naar de gewenste fase of wijzig de volgorde binnen een fase. Klik op een item voor details en notities.
            </AlertDescription>
          </Alert>

          <PipelineBoard
            stages={cards}
            items={items}
            onItemMove={handleItemMove}
            onItemReorder={handleItemReorder}
            onStageUpdate={(stage, updates) => handleUpdateStage(stage, updates)}
            onStageEdit={handleEditStage}
            onStageDelete={handleDeleteStage}
          />
        </div>
        {isLoading && (
          <div className="flex justify-center py-8 text-sm text-muted-foreground">
            Gegevens laden...
          </div>
        )}
        <PipelineCardFormDialog
          open={cardDialogState.open}
          onOpenChange={(open) =>
            setCardDialogState((prev) => ({ ...prev, open, card: open ? cardDialogState.card : null }))
          }
          initial={activeCard ?? undefined}
          categories={categories}
          defaultCategory={activeCategory}
          onSubmit={handleSubmitStage}
          isSubmitting={createPipelineCardZ.isPending || updatePipelineCardZ.isPending}
        />

        <ConfirmDialog
          open={modal.deleteStage}
          onCancel={() => setModal((prev) => ({ ...prev, deleteStage: false }))}
          onConfirm={handleDestroyStage}
          title="Fase verwijderen"
          description="Weet je zeker dat je deze fase wilt verwijderen? Deze actie kan niet ongedaan worden gemaakt."
        // isLoading={deletePipelineCardZ.isPending}
        />
      </Layout>
    </>
  );
};

export default Pipeline;
