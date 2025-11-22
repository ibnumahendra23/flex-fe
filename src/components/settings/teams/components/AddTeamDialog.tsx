import React, { useEffect } from "react";
import {
  Dialog, DialogContent, DialogDescription,
  DialogFooter, DialogHeader, DialogTitle
} from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormDescription } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useForm } from "react-hook-form";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

import { TeamReq, TeamRes, TeamTypeEnum } from "@/zustand/types/teamT";

// const teamSchema = z.object({
//   name: z.string().min(1, "Team naam is verplicht"),
//   description: z.string().optional(),
//   color: z.string().default("#3b82f6"),
//   type: z.nativeEnum(TeamTypeEnum).default(TeamTypeEnum.SALES),
// });

const defaultTeam: TeamReq = {
  name: "",
  description: "",
  color: "#3b82f6",
  type: TeamTypeEnum.SALES,
};

const teamTypeLabels: Record<TeamTypeEnum, string> = {
  [TeamTypeEnum.SALES]: "Verkoop",
  [TeamTypeEnum.EXECUTIVE]: "Directie",
};

interface AddTeamDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onStore: (values: TeamReq) => void;
  onUpdate: (id: string, values: TeamReq) => void;
  teamId?: string;
  team: TeamRes | null;
  readOnly?: boolean;
}

export const AddTeamDialog: React.FC<AddTeamDialogProps> = ({
  open,
  onOpenChange,
  onStore,
  onUpdate,
  teamId,
  team,
  readOnly = false
}) => {
  const form = useForm<TeamReq>({
    defaultValues: defaultTeam,
  });

  useEffect(() => {
    if (!open) return;

    if (teamId) {
      if (team) {
        form.reset({
          name: team.name,
          description: team.description || "",
          color: team.color || "#3b82f6",
          type: (Object.values(TeamTypeEnum) as string[]).includes(team.type as string)
            ? team.type as TeamTypeEnum
            : TeamTypeEnum.SALES,
        });
      } else {
        form.reset(defaultTeam);
      }
    } else {
      form.reset(defaultTeam);
    }
  }, [open, teamId, team, form]);

  const handleSubmit = async (data: TeamReq) => {
    if (readOnly) return;
    if (teamId) {
      onUpdate(teamId, data);
    } else {
      onStore(data);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>
            {teamId ? "Teamlid bewerken" : "Teamlid aanmaken"}
          </DialogTitle>
          <DialogDescription>
            {teamId
              ? "Bewerk de details van het teamlid"
              : "Maak een nieuw teamlid aan"}
          </DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-4">

            <Input
              label={"Naam"}
              placeholder={"Voer de naam van het teamlid in"}
              id="name"
              type="text"
              rules={{
                register: form.register,
                name: "name",
                options: {
                  required: "Naam is verplicht",
                },
                errors: form.formState.errors,
              }}
              disabled={readOnly}
            />

            <Textarea
              label={"Beschrijving"}
              placeholder={"Voer een korte beschrijving van het teamlid in"}
              id="description"
              maxLength={250}
              rules={{
                register: form.register,
                name: "description",
                options: { maxLength: 250 },
                errors: form.formState.errors,
              }}
              disabled={readOnly}
            />

            <FormField
              control={form.control}
              name="color"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{"Kleur"}</FormLabel>
                  <FormControl>
                    <div className="flex gap-2 items-center">
                      <Input type="color" {...field} className="w-12 h-10 p-1" disabled={readOnly} />
                      <span className="text-sm text-muted-foreground">
                        {field.value}
                      </span>
                    </div>
                  </FormControl>
                  <FormDescription>
                    {"Selecteer een kleur voor het teamlid"}
                  </FormDescription>
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="type"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{"Type"}</FormLabel>
                  <FormControl>
                    <Select
                      onValueChange={field.onChange}
                      value={field.value}
                      defaultValue={TeamTypeEnum.SALES}
                      disabled={readOnly}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder={"Selecteer een type voor het teamlid"} />
                      </SelectTrigger>
                      <SelectContent>
                        {Object.values(TeamTypeEnum).map((type) => (
                          <SelectItem key={type} value={type}>
                            {teamTypeLabels[type]}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </FormControl>
                </FormItem>
              )}
            />

            <DialogFooter>
              <Button type="submit">
                {"Verzenden"}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
};
