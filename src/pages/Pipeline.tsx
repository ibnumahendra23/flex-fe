
import React, { useMemo, useState } from "react";
import { Layout } from "@/components/layout/Layout";
import { PipelineBoard } from "@/components/pipeline/PipelineBoard";
import {
  usePipelineBoard,
  useUpdatePipelineCard,
  useCreatePipelineCard,
  useDeletePipelineCard,
} from "@/zustand/hooks/usePipeline";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Info, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PipelineCardFormDialog } from "@/components/pipeline/PipelineCardFormDialog";
import { PipelineCardRes } from "@/zustand/types/pipelineT";


const Pipeline = () => {
  const {
    selectedPipeline,
    items,
    handleItemMove,
    handleItemReorder,
    cards,
    isLoading,
    isError,
  } = usePipelineBoard();

  const updatePipelineCard = useUpdatePipelineCard();
  const createPipelineCard = useCreatePipelineCard();
  const deletePipelineCard = useDeletePipelineCard();

  const [cardDialogState, setCardDialogState] = useState<{ open: boolean; card: PipelineCardRes | null }>({
    open: false,
    card: null,
  });

  const activeCard = useMemo(() => {
    if (!cardDialogState.card) return null;
    return cards.find((card) => card.id === cardDialogState.card?.id) ?? cardDialogState.card;
  }, [cardDialogState.card, cards]);

  return (
    <Layout>
      <div className="px-[24px] py-6 space-y-6">
        <div className="flex flex-col gap-4">

          <div className="flex justify-end">
            <Button size="sm" onClick={() => setCardDialogState({ open: true, card: null })}>
              <Plus className="mr-2 h-4 w-4" />
              Nieuwe fase
            </Button>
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
            pipeline={selectedPipeline}
            items={items}
            onItemMove={handleItemMove}
            onItemReorder={handleItemReorder}
            onStageUpdate={(stageId, updates) => {
              const card = cards.find((card) => card.id === stageId);
              if (!card) return;
              updatePipelineCard.mutate({
                id: stageId,
                payload: {
                  color: updates.color ?? card.color,
                  title: card.title,
                  description: card.description ?? undefined,
                  send_email_automatic: card.send_email_automatic,
                  mail_template: card.mail_template ?? undefined,
                },
              });
            }}
            onStageEdit={(stage) => {
              const card = cards.find((card) => card.id === stage.id);
              if (!card) return;
              setCardDialogState({ open: true, card });
            }}
            onStageDelete={(stageId) => {
              const card = cards.find((card) => card.id === stageId);
              if (!card) return;
              setCardDialogState({ open: true, card });
            }}
          />
        </div>
        {isLoading && (
          <div className="flex justify-center py-8 text-sm text-muted-foreground">
            Gegevens laden...
          </div>
        )}
      </div>
      <PipelineCardFormDialog
        open={cardDialogState.open}
        onOpenChange={(open) =>
          setCardDialogState({ open, card: open ? cardDialogState.card : null })
        }
        initial={activeCard ?? undefined}
        onSubmit={async (values) => {
          try {
            if (activeCard) {
              await updatePipelineCard.mutateAsync({ id: activeCard.id, payload: values });
            } else {
              await createPipelineCard.mutateAsync(values);
            }
            setCardDialogState({ open: false, card: null });
          } catch (error) {
            console.error("Pipeline card bewaren mislukt", error);
          }
        }}
        onDelete={activeCard
          ? async () => {
              try {
                await deletePipelineCard.mutateAsync([activeCard.id]);
                setCardDialogState({ open: false, card: null });
              } catch (error) {
                console.error("Pipeline card verwijderen mislukt", error);
              }
            }
          : undefined}
        isSubmitting={createPipelineCard.isPending || updatePipelineCard.isPending}
        isDeleting={deletePipelineCard.isPending}
      />
    </Layout>
  );
};

export default Pipeline;
