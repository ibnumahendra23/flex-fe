
import { useParams } from "react-router-dom";
import { Layout } from "@/components/layout/Layout";

import { useNavigate } from "react-router-dom";
import { FormProvider, useForm } from "react-hook-form";
import { ExpenseReq, ExpenseStatusEnum } from "@/zustand/types/expenseT";
import { useCreateExpense, useGetExpense, useUpdateExpense } from "@/zustand/hooks/useExpense";

import { ExpenseForm } from "@/components/expenses/ExpenseForm";
import type { Option } from "@/components/ui/react-select/select-search-async";
import { ExpenseHeader } from "@/components/expenses/ExpenseHeader";
import { useEffect } from "react";
import { formatDateToPayload, formatNormalizeCurrency } from "@/utils/format";
import { appendIfExists } from "@/utils/dataTransform";

const defaultExpenseData: ExpenseReq = {
  company: "",
  project_id: null,
  due_date: 
    new Date().toISOString().split('T')[0],
  description: "",
  type: "material",
  amount: 0,
  percentage: 0,
  vat_amount: 0,
  total_amount: 0,
  notes: "",
  voucher: "",
  status: "concept",
  tags: [],
};

const appendExpenses = (data: ExpenseReq, isUpdate: boolean) => {
  const formData = new FormData();

  if (isUpdate) {
    appendIfExists(formData, '_method', "patch");
  }

  appendIfExists(formData, 'company', data.company);
  appendIfExists(formData, 'project_id', data.project_id);
  appendIfExists(formData, 'due_date', formatDateToPayload(data.due_date));
  appendIfExists(formData, 'description', data.description);
  appendIfExists(formData, 'amount', String(formatNormalizeCurrency(data.amount)));
  appendIfExists(formData, 'percentage', String(formatNormalizeCurrency(data.percentage)));
  appendIfExists(formData, 'vat_amount', String(formatNormalizeCurrency(data.vat_amount)));
  appendIfExists(formData, 'total_amount', String(formatNormalizeCurrency(data.total_amount)));
  appendIfExists(formData, 'notes', data.notes || '');
  appendIfExists(formData, 'type', data.type);
  appendIfExists(formData, 'status', ExpenseStatusEnum.Concept);
  // appendIfExists(formData,'voucher', data.voucher || 'no_voucher');

  data.tags?.forEach((tag) => {
    if (typeof tag === 'string') {
      appendIfExists(formData, 'tags[]', tag);
    } else if (typeof tag === 'object' && tag.text) {
      appendIfExists(formData, 'tags[]', tag.text);
    }
  });

  // data.attachments?.forEach((file) => {
  //   appendIfExists(formData,'attachments[]', file);
  // });

  return formData;
};

const ExpenseEdit = () => {
  const { id } = useParams<{ id: string }>();

  const methods = useForm<ExpenseReq>({
    defaultValues: defaultExpenseData,
  });

  const createExpenseZ = useCreateExpense();
  const updateExpenseZ = useUpdateExpense();
  const getExpenseZ = useGetExpense(id || "");

  const currentProjectOption: Option | null = getExpenseZ.data?.result?.project
    ? {
        value: getExpenseZ.data.result.project.id,
        label: getExpenseZ.data.result.project.name,
      }
    : null;


  const handleStore = async (data: ExpenseReq) => {
    const formData = appendExpenses(data, false);
    await createExpenseZ.mutateAsync(formData);
  };

  const handleUpdate = async (data: ExpenseReq) => {
    const formData = appendExpenses(data, true);
    await updateExpenseZ.mutateAsync({ id: id || "", formData });
  };

  useEffect(() => {
    if (getExpenseZ.isSuccess && getExpenseZ.data.result) {
      const data = getExpenseZ.data.result;
      methods.reset({
        ...data,
        project_id: data.project_id ?? null,
        amount: Number(data.amount),
        percentage: Number(data.percentage),
        vat_amount: Number(data.vat_amount),
        total_amount: Number(data.total_amount),
        status: data.status || "",
        notes: data.note || "",
        type: data.type || "material",
        tags: data.tags?.length > 0 ? data.tags.map((tag) => {
          return typeof tag === 'string' ? {
            id: tag,
            className: "",
            text: tag
          } : tag;
        }) : [],
      });
    }
  }, [getExpenseZ.isSuccess, getExpenseZ.data, methods]);

  return (
    <FormProvider {...methods}>
      <form onSubmit={methods.handleSubmit(id ? handleUpdate : handleStore)}>
        <Layout>
          <ExpenseHeader
            isEditing={false} isReadOnly={false}
          />
          <ExpenseForm initialProject={currentProjectOption} />
        </Layout>
      </form>
    </FormProvider>
  );
};

export default ExpenseEdit;
