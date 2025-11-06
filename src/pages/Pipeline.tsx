
import React, { useEffect, useMemo, useState } from "react";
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
import { Card } from "@/components/ui/card";
import { useIsMobile } from "@/hooks/use-mobile";

const Pipeline = () => {
  const [selectedCategory, setSelectedCategory] = useState<PipelineCategoryValue | undefined>(undefined);
  const [selectedStage, setSelectedStage] = useState<PipelineCardRes | null>(null);
  const [modal, setModal] = useState({ deleteStage: false });
  const [cardDialogState, setCardDialogState] = useState<{ open: boolean; card: PipelineCardRes | null }>({
    open: false,
    card: null,
  });

  const isMobile = useIsMobile();

  const categoriesQuery = useGetPipelineCategories();
  const categories = categoriesQuery.data?.result ?? [];
  const activeCategory = selectedCategory;

  useEffect(() => {
    if (!selectedCategory && categories.length > 0) {
      setSelectedCategory(categories[0]?.value);
    }
  }, [categories, selectedCategory]);

  const {
    items,
    itemsByStage,
    handleItemMove,
    handleItemReorder,
    cards,
    isLoading,
    isError,
  } = usePipelineBoard(activeCategory);

  const updatePipelineCardZ = useUpdatePipelineCard();
  const createPipelineCardZ = useCreatePipelineCard();
  const deletePipelineCardZ = useDeletePipelineCard();

  const activeCard = useMemo(() => {
    if (!cardDialogState.card) return null;
    return cards.find((card) => card.id === cardDialogState.card?.id) ?? cardDialogState.card;
  }, [cardDialogState.card, cards]);

  const handleDeleteStage = (card: PipelineCardRes) => {
    setModal((prev) => ({ ...prev, deleteStage: true }));
    setSelectedStage(card);
  };

  const handleDestroyStage = async () => {
    if (!selectedStage) {
      setModal((prev) => ({ ...prev, deleteStage: false }));
      return;
    }

    try {
      await deletePipelineCardZ.mutateAsync([selectedStage.id]);
      setModal((prev) => ({ ...prev, deleteStage: false }));
      setSelectedStage(null);
    } catch (error) {
      console.error("Pipeline card verwijderen mislukt", error);
    }
  };

  const handleUpdateStage = (stage: PipelineCardRes, updates: Partial<PipelineCardRes>) => {
    const card = cards.find((entry) => entry.id === stage.id);
    if (!card) return;

    updatePipelineCardZ.mutate({
      id: stage.id,
      payload: {
        color: updates.color ?? card.color,
        title: updates.title ?? card.title,
        description: updates.description ?? card.description ?? undefined,
        send_email_automatic: updates.send_email_automatic ?? card.send_email_automatic,
        mail_template: updates.mail_template ?? card.mail_template ?? undefined,
      },
    });
  };

  const handleEditStage = (stage: PipelineCardRes) => {
    const card = cards.find((entry) => entry.id === stage.id);
    if (!card) return;
    setCardDialogState({ open: true, card });
  };

  const handleSubmitStage = async (values: PipelineCardReq) => {
    try {
      if (activeCard) {
        await updatePipelineCardZ.mutateAsync({ id: activeCard.id, payload: values });
      } else {
        await createPipelineCardZ.mutateAsync(values);
      }
      setCardDialogState({ open: false, card: null });
    } catch (error) {
      console.error("Pipeline card bewaren mislukt", error);
    }
  };

  const handleCategoryChange = (value: string) => {
    setSelectedCategory(value as PipelineCategoryValue);
  };

  const isCardMutationPending = createPipelineCardZ.isPending || updatePipelineCardZ.isPending;

  return (
    <Layout>
      <div className="flex flex-col gap-3 md:gap-4">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3 md:gap-4">
          <div className="space-y-1">
            <h1 className="text-3xl font-bold tracking-tight">Pijplijn</h1>
            <p className="text-sm text-muted-foreground max-w-2xl">
              Beheer je werkprocessen met vaste pijplijnen en houd de voortgang van taken eenvoudig bij.
            </p>
          </div>
          <div className="flex flex-col sm:flex-row gap-2">
            <Select
              value={selectedCategory ?? categories[0]?.value}
              onValueChange={handleCategoryChange}
              disabled={categoriesQuery.isLoading || categories.length === 0}
            >
              <SelectTrigger className="w-full sm:w-[220px]">
                <SelectValue placeholder="Selecteer categorie" />
              </SelectTrigger>
              <SelectContent>
                {categories.map((category) => (
                  <SelectItem key={category.value} value={category.value}>
                    {category.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Button
              size="sm"
              onClick={() => setCardDialogState({ open: true, card: null })}
              disabled={isCardMutationPending}
            >
              <Plus className="mr-2 h-4 w-4" />
              Nieuwe fase
            </Button>
          </div>
        </div>

        <Card className="p-3 md:p-4">
          <div className="space-y-3 md:space-y-4">
            <Alert className={`${isMobile ? "p-3" : "p-4"}`}>
              <Info className="h-4 w-4" />
              <AlertTitle className={isMobile ? "text-sm" : undefined}>Vaste pijplijnen</AlertTitle>
              <AlertDescription className={isMobile ? "text-xs" : "text-sm"}>
                Dit systeem gebruikt vaste pijplijnen voor uiteenlopende werkprocessen. Sleep items naar een andere fase
                of wijzig hun volgorde binnen een fase om de voortgang actueel te houden.
              </AlertDescription>
            </Alert>

            {isError && (
              <Alert variant="destructive">
                <Info className="h-4 w-4" />
                <AlertTitle>Kon pijplijngegevens niet laden</AlertTitle>
                <AlertDescription>
                  Probeer het later opnieuw of neem contact op met de beheerder.
                </AlertDescription>
              </Alert>
            )}

            <div className="relative">
              <PipelineBoard
                stages={cards}
                items={items}
                itemsByStage={itemsByStage}
                onItemMove={handleItemMove}
                onItemReorder={handleItemReorder}
                onStageUpdate={handleUpdateStage}
                onStageEdit={handleEditStage}
                onStageDelete={handleDeleteStage}
              />

              {isLoading && (
                <div className="absolute inset-0 flex items-center justify-center bg-background/70 backdrop-blur-sm text-sm text-muted-foreground rounded-lg">
                  Gegevens laden...
                </div>
              )}
            </div>
          </div>
        </Card>
      </div>

      <PipelineCardFormDialog
        open={cardDialogState.open}
        onOpenChange={(open) =>
          setCardDialogState((prev) => ({ ...prev, open, card: open ? prev.card : null }))
        }
        initial={activeCard ?? undefined}
        categories={categories}
        defaultCategory={activeCategory}
        onSubmit={handleSubmitStage}
        isSubmitting={isCardMutationPending}
      />

      <ConfirmDialog
        open={modal.deleteStage}
        onCancel={() => {
          setModal((prev) => ({ ...prev, deleteStage: false }));
          setSelectedStage(null);
        }}
        onConfirm={handleDestroyStage}
        title="Fase verwijderen"
        description="Weet je zeker dat je deze fase wilt verwijderen? Deze actie kan niet ongedaan worden gemaakt."
      />
    </Layout>
  );
};

export default Pipeline;
