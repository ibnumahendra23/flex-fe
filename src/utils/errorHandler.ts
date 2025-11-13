import { AxiosError } from "axios";
import { ApiError } from "@/zustand/types/apiT";
import { toastShow } from "../components/ui/toast/toast-helper";
import { formatBytes } from "./format";

export default function errorHandler(error: AxiosError<ApiError>): string {
  const message = error?.response?.data?.message ?? "Er is een onverwachte fout opgetreden.";

  toastShow({
    type: "error",
    title: "Foutmelding",
    description: message,
    autoClose: 5000,
  });

  return message;
}

export const errorHandlerDropzone = (
  code: string,
  ctx: { file?: File; maxFiles?: number; maxSize: number; allowed?: string }
) => {
  const name = ctx.file?.name ?? "bestand";
  switch (code) {
    case "file-too-large":
      return `“${name}” is te groot. Maximale grootte is ${formatBytes(ctx.maxSize)} per bestand.`;
    case "file-too-small":
      return `“${name}” is te klein. Upload een bestand met een geldige grootte.`;
    case "file-invalid-type":
      return `“${name}” heeft een niet-ondersteund bestandstype. Toegestane types: ${ctx.allowed ?? "-"}.`;
    case "too-many-files":
      return `Je kunt maximaal ${ctx.maxFiles} bestanden uploaden.`;
    default:
      return `Er is een probleem met “${name}”. Controleer het bestand en probeer opnieuw.`;
  }
};