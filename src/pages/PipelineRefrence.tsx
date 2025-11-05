
import React, { useState } from "react";
import { Layout } from "@/components/layout/Layout";
import { PipelineBoard } from "@/components/pipeline/PipelineBoard";
import { PipelineHeader } from "@/components/pipeline/PipelineHeader";
import { PipelineDialogs } from "@/components/pipeline/PipelineDialogs";
import { usePipeline } from "@/hooks/usePipeline";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Info } from "lucide-react";
import { toast } from "sonner";
import { Card } from "@/components/ui/card";
import { useIsMobile } from "@/hooks/use-mobile";

const Pipeline = () => {
    const {
        pipelines,
        selectedPipeline,
        selectedPipelineId,
        items,
        setSelectedPipelineId,
        handlePipelineUpdate,
        handlePipelineCreate,
        handlePipelineDelete,
        handleItemMove,
        handleAddItem,
        handleItemReorder,
    } = usePipeline();

    const [managePipelineOpen, setManagePipelineOpen] = useState(false);
    const [createPipelineOpen, setCreatePipelineOpen] = useState(false);
    const [addItemDialogOpen, setAddItemDialogOpen] = useState(false);
    const isMobile = useIsMobile();

    return (
        <Layout>
            <div className="container py-3 md:py-6 space-y-4 md:space-y-6 px-2 md:px-6 pipeline-page">
                <div className="flex flex-col gap-3 md:gap-4">
                    <PipelineHeader
                        pipelines={pipelines}
                        selectedPipelineId={selectedPipelineId}
                        onSelectPipeline={setSelectedPipelineId}
                        onCreatePipeline={() => toast.info("Aanmaken van nieuwe pijplijnen niet mogelijk")}
                        onManagePipelines={() => toast.info("Aanpassen van vaste pijplijnen niet mogelijk")}
                    />

                    <Card className="p-3 md:p-4 pipeline-container overflow-hidden">
                        <Alert className={`${isMobile ? 'p-3' : 'p-4'} mb-3 md:mb-4`}>
                            <Info className="h-4 w-4" />
                            <AlertTitle className={`${isMobile ? 'text-sm' : ''}`}>Vaste pijplijnen</AlertTitle>
                            <AlertDescription className={`${isMobile ? 'text-xs' : 'text-sm'}`}>
                                Dit systeem gebruikt 5 vaste pijplijnen voor verschillende werkprocessen. Sleep items naar
                                de gewenste fase om ze te verplaatsen. Of versleep ze binnen één fase om hun volgorde te veranderen.
                            </AlertDescription>
                        </Alert>

                        <PipelineBoard
                            pipeline={selectedPipeline}
                            items={items}
                            onItemMove={handleItemMove}
                            onAddItem={handleAddItem}
                            onItemReorder={handleItemReorder}
                        />
                    </Card>
                </div>
            </div>

            <PipelineDialogs
                pipelines={pipelines}
                selectedPipelineId={selectedPipelineId}
                managePipelineOpen={managePipelineOpen}
                createPipelineOpen={createPipelineOpen}
                addItemDialogOpen={addItemDialogOpen}
                onManagePipelineOpenChange={setManagePipelineOpen}
                onCreatePipelineOpenChange={setCreatePipelineOpen}
                onAddItemDialogOpenChange={setAddItemDialogOpen}
                onPipelineUpdate={handlePipelineUpdate}
                onPipelineCreate={handlePipelineCreate}
                onPipelineDelete={handlePipelineDelete}
            />
        </Layout>
    );
};

export default Pipeline;
