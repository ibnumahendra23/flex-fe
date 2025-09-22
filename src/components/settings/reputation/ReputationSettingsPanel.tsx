
import { useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Star, Mail } from "lucide-react";
import { Controller, FormProvider, useForm } from "react-hook-form";
import { ReputationReq } from "@/zustand/types/reputationT";
import { useGetReputation, useUpdateReputation } from "@/zustand/hooks/useReputation";
import { appendIfExists } from "@/utils/dataTransform";


export const ReputationSettingsPanel = () => {
  const getReputationZ = useGetReputation();
  const updateReputationZ = useUpdateReputation();

  const methods = useForm<ReputationReq>({
    defaultValues: {
      auto_sent_review: false,
      delay: 3,
      min_display_rating: 3,
      mail_template:
        "Beste [Naam],\n\nHartelijk dank voor uw feedback. We waarderen uw mening en nemen uw opmerkingen ter harte.\n\nMet vriendelijke groet,\n[Bedrijfsnaam]",
      subject: "Bedankt voor uw review",
    },
  });

  const {
    handleSubmit,
    reset,
    control,
    register,
    formState: { errors },
    watch,
  } = methods;

  useEffect(() => {
    if (getReputationZ.isSuccess) {
      const result = getReputationZ.data.result;
      reset({
        auto_sent_review: result.auto_sent_review,
        delay: result.delay,
        min_display_rating: Number(result.min_display_rating),
        mail_template: result.mail_template ?? "",
        subject: result.subject ?? "",
      });
    }
  }, [getReputationZ.isSuccess, getReputationZ.data, reset]);

  const onSubmit = async (values: ReputationReq) => {
    const formData = new FormData();

    appendIfExists(formData, "_method", "patch");
    appendIfExists(formData, "auto_sent_review", values.auto_sent_review ? "1" : "0");
    appendIfExists(formData, "delay", String(values.delay));
    appendIfExists(formData, "min_display_rating", String(values.min_display_rating));
    appendIfExists(formData, "mail_template", values.mail_template);
    appendIfExists(formData, "subject", values.subject);

    await updateReputationZ.mutateAsync(formData);
  };

  const autoRequestEnabled = watch("auto_sent_review");

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-2">
          <Star className="h-5 w-5 text-muted-foreground" />
          <div>
            <CardTitle>Reputatiebeheer</CardTitle>
            <CardDescription>Beheer hoe reviews worden verzameld en getoond</CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-6">
        <FormProvider {...methods}>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            <div className="flex items-center justify-between border-b pb-4">
              <div className="space-y-0.5">
                <Label className="text-base" htmlFor="auto-request">
                  Automatische review verzoeken
                </Label>
                <p className="text-sm text-muted-foreground">
                  Stuur automatisch een review verzoek na het voltooien van een project
                </p>
              </div>
              <Controller
                control={control}
                name="auto_sent_review"
                render={({ field }) => (
                  <Switch
                    id="auto-request"
                    checked={field.value}
                    onCheckedChange={field.onChange}
                  />
                )}
              />
            </div>

            {autoRequestEnabled ? (
              <div className="space-y-3">
                <Input
                  id="request-delay"
                  label="Vertraging na factuur (dagen)"
                  type="number"
                  min="1"
                  rules={{
                    register,
                    name: "delay",
                    options: {
                      valueAsNumber: true,
                      min: { value: 1, message: "Minimaal 1 dag" },
                    },
                    errors,
                  }}
                />
                <p className="text-sm text-muted-foreground">
                  Aantal dagen na het versturen van een factuur voordat een review verzoek wordt verstuurd
                </p>
              </div>
            ) : null}

            <div className="space-y-3">
              <div className="flex items-center space-x-2">
                <Input
                  label="Minimale rating voor weergave"
                  id="min-rating"
                  type="number"
                  min="1"
                  max="5"
                  className="w-20"
                  rules={{
                    register,
                    name: "min_display_rating",
                    options: {
                      valueAsNumber: true,
                      min: { value: 1, message: "Minimaal 1" },
                      max: { value: 5, message: "Maximaal 5" },
                    },
                    errors,
                  }}
                />
              </div>
              <p className="text-sm text-muted-foreground">
                Alleen reviews met deze beoordeling of hoger worden op uw website getoond
              </p>
            </div>

            <Input
              id="subject"
              label="Onderwerp e-mail verzoek"
              placeholder="Bijvoorbeeld: Bedankt voor uw review"
              rules={{
                register,
                name: "subject",
                options: {
                  required: "Onderwerp is verplicht",
                },
                errors,
              }}
            />

            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <Mail className="h-4 w-4 text-muted-foreground" />
                <Label htmlFor="reply-template">Standaard antwoord template</Label>
              </div>
              <Textarea
                id="reply-template"
                rows={6}
                placeholder="Schrijf hier het standaardbericht voor review verzoeken"
                rules={{
                  register,
                  name: "mail_template",
                  options: {
                    required: "Template is verplicht",
                  },
                  errors,
                }}
              />
              {errors.mail_template && (
                <p className="text-sm text-destructive">{errors.mail_template.message}</p>
              )}
              <p className="text-sm text-muted-foreground">
                Dit template wordt gebruikt als basis bij het beantwoorden van reviews
              </p>
            </div>

            <div className="pt-2">
              <Button type="submit" disabled={updateReputationZ.isPending || getReputationZ.isLoading}>
                {updateReputationZ.isPending ? "Opslaan..." : "Instellingen opslaan"}
              </Button>
            </div>
          </form>
        </FormProvider>
      </CardContent>
    </Card>
  );
};
