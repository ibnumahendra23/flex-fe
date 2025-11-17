import React from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useForm } from "react-hook-form";
import { Dropzone } from "@/components/ui/drop-zone/Dropzone";
import { AlertCircle } from "lucide-react";
import { ReceiptData } from "./types/quickActions";

interface ReceiptUploadDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /**
   * Called right after a file is selected. Implementations can call the AI upload endpoint here.
   */
  onResult?: (data: ReceiptData) => Promise<void> | void;
}

type ReceiptFormValues = {
  receipt: File | null;
};

export const ReceiptUploadDialog: React.FC<ReceiptUploadDialogProps> = ({
  open,
  onOpenChange,
  onResult,
}) => {
  const form = useForm<ReceiptFormValues>({
    defaultValues: { receipt: null },
  });
  const {
    control,
    formState: { errors },
    reset,
    setValue,
  } = form;

  const [uploading, setUploading] = React.useState(false);
  const [errorMessage, setErrorMessage] = React.useState<string | null>(null);

  const closeDialog = () => {
    if (uploading) return;
    reset();
    setErrorMessage(null);
    onOpenChange(false);
  };

  const handleDialogChange = (nextOpen: boolean) => {
    if (!nextOpen) {
      closeDialog();
    } else {
      onOpenChange(true);
    }
  };

  const handleUpload = async (file: File) => {
    if (!onResult) {
      closeDialog();
      return;
    }
    setUploading(true);
    setErrorMessage(null);
    try {
      await onResult({
        file,
        fileName: file.name,
        uploadedAt: new Date().toISOString(),
      });
      reset();
      onOpenChange(false);
    } catch (error) {
      console.error("Automatisch uploaden mislukt", error);
      setErrorMessage("Upload mislukt. Probeer het opnieuw.");
    } finally {
      setUploading(false);
    }
  };

  const handleFileSelected = async (files: File[] | File) => {
    const file = Array.isArray(files) ? files[0] : files;
    if (!file) return;
    setValue("receipt", file, { shouldValidate: true });
    await handleUpload(file);
  };

  return (
    <Dialog open={open} onOpenChange={handleDialogChange}>
      <DialogContent className="sm:max-w-[440px] max-h-[70vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Bon uploaden met AI</DialogTitle>
        </DialogHeader>

        <div className="space-y-4 py-2">
          <Dropzone
            label="Sleep je bon hierheen of klik om te uploaden"
            accept={{ "image/*": [], "application/pdf": [] }}
            maxFiles={1}
            multiple={false}
            disabled={uploading}
            rules={{
              name: "receipt",
              control,
              options: {
                required: "Een bon uploaden is verplicht",
                validate: (file: File | null) => {
                  if (!file) return "Bestand ontbreekt";
                  const isValid =
                    file.type.startsWith("image/") || file.type === "application/pdf";
                  return isValid || "Alleen afbeeldingen of PDF toegestaan";
                },
              },
              errors,
            }}
            onDrop={handleFileSelected}
          />

          {uploading && (
            <div className="flex flex-col items-center justify-center gap-2 rounded-md border px-3 py-4 text-sm text-muted-foreground">
              <div className="h-6 w-6 animate-spin rounded-full border-b-2 border-primary" />
              <p>Bon wordt automatisch verwerkt...</p>
            </div>
          )}

          {errorMessage && (
            <div className="flex items-center gap-2 rounded-md border border-destructive/60 bg-destructive/10 px-3 py-2 text-xs text-destructive">
              <AlertCircle className="h-4 w-4" />
              <span>{errorMessage}</span>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
};
