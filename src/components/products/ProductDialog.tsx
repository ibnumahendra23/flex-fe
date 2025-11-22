
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { ProductReq } from "@/zustand/types/productT";
import { Option } from "../ui/react-select/select-search-async";
import { useFormContext } from "react-hook-form";
import { createProductCategoryService, getProductCategoriesService } from "@/zustand/services/productService";
import { InputCurrency } from "../ui/input-currency";
import { SelectSearchAsyncCreatable } from "../ui/react-select/select-search-async-creatable";
import { defaultParams } from "@/zustand/types/apiT";

interface ProductDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  productId?: string;
  onSave: (product: ProductReq) => void;
}
export function ProductDialog({
  open,
  onOpenChange,
  productId,
  onSave,
}: ProductDialogProps) {
  const [defaultOptions, setDefaultOptions] = useState<Option[]>([]);

  const {
    register,
    control,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useFormContext<ProductReq>();


  const [params, setParams] = useState(defaultParams);

  const loadOptions = async (inputValue: string) => {
    const response = await getProductCategoriesService({
      ...params,
      search: inputValue,
    });

    return response.result.data.map((item) => ({
      value: item.id,
      label: item.name
    }));
  };

  useEffect(() => {
    if (open) {
      loadOptions("").then(setDefaultOptions);
    }
  }, [open]);


  const handleCreateCategory = async (inputValue: string) => {
    const created = await createProductCategoryService({
      name: inputValue,
      description: "-",
    });

    const newOption: Option = {
      value: created.result.id,
      label: created.result.name,
    };

    setDefaultOptions((prev) => [newOption, ...prev]);
    setValue("category_id", newOption);
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px]">
        <form onSubmit={handleSubmit(onSave)}>
          <DialogHeader>
            <DialogTitle>
              {productId ? "Product Bewerken" : "Nieuw Product"}
            </DialogTitle>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <Input
              id="title"
              label="Titel"
              rules={{
                register,
                name: "title",
                options: { required: "Titel is verplicht" },
                errors,
              }}
            />
            <Textarea
              id="description"
              label="Omschrijving"
              rules={{
                register,
                name: "description",
                options: {},
                errors,
              }}
            />
            <SelectSearchAsyncCreatable
              id="category"
              label="Categorie"
              loadOptions={loadOptions}
              onCreateOption={handleCreateCategory}
              defaultOptions={defaultOptions}
              rules={{
                name: "category_id",
                control,
                options: { required: "Categorie is verplicht" },
                errors,
              }}
            />
            <div className="grid grid-cols-2 gap-4">
              <Input
                id="unit"
                label="Eenheid"
                placeholder="bijv. Stuks, Meter, etc."
                rules={{
                  register,
                  name: "unit",
                  options: { required: "Eenheid is verplicht" },
                  errors,
                }}
              />
              <InputCurrency
                id="price"
                label="Prijs per eenheid"
                rules={{
                  control,
                  name: "price",
                  options: { required: "Prijs is verplicht" },
                  errors,
                }}
              />
            </div>
            <InputCurrency
              id="vat"
              label="BTW percentage"
              isPercent
              rules={{
                control,
                name: "btw_percentage",
              options: {
                required: "BTW-percentage is verplicht",
                validate: {
                  range: value => {
                    const numValue = parseFloat(value as string);
                    return (numValue >= 0 && numValue <= 100) || "BTW-percentage moet tussen 0 en 100 liggen";
                  }
                }
              },
              errors,
            }}
            />
          </div>
          <DialogFooter>
            <Button type="submit">{productId ? "Opslaan" : "Toevoegen"}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
