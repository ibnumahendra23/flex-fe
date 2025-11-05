import { useCallback, useEffect, useMemo, useState } from "react";
import { FAQLayout } from "@/components/faq/FAQLayout";
import { FAQSearch } from "@/components/faq/FAQSearch";
import { FAQCategories } from "@/components/faq/FAQCategories";
import { FAQGrid } from "@/components/faq/FAQGrid";
import { FAQDetailDialog } from "@/components/faq/FAQDetailDialog";
import { useGetFaqCategories, useGetFaqs } from "@/zustand/hooks/useFaq";
import { defaultParams, ParamGlobal } from "@/zustand/types/apiT";
import { useDebounce } from "use-debounce";
import { FaqCategory, FaqRes, mapFaqStatus } from "@/zustand/types/faqT";
import { Layout } from "@/components/layout/Layout";
import { FaqHeader } from "@/components/faq/FaqHeader";

export default function FAQ() {
  const [faqParams, setFaqParams] = useState<ParamGlobal>(() => ({
    ...defaultParams,
    per_page: 60,
    filters: {
      status: "published",
    },
  }));
  const categoryParams = useMemo<ParamGlobal>(() => ({
    ...defaultParams,
    per_page: 100,
  }), []);

  const [activeCategory, setActiveCategory] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedEntry, setSelectedEntry] = useState<FaqRes | null>(null);
  const [detailDialogOpen, setDetailDialogOpen] = useState(false);

  const [debouncedSearch] = useDebounce(searchQuery, 400);

  const getFaqZ = useGetFaqs(faqParams);
  const getFaqCategoriesZ = useGetFaqCategories(categoryParams);

  const entries = getFaqZ.data?.result.data ?? [];
  const categories = getFaqCategoriesZ.data?.result.data ?? [];

  useEffect(() => {
    setFaqParams(prev => {
      if ((prev.search ?? "") === debouncedSearch) return prev;
      return { ...prev, search: debouncedSearch, page: 1 };
    });
  }, [debouncedSearch]);

  useEffect(() => {
    setFaqParams(prev => {
      const currentCategory = prev.filters?.["category_id"] as string | undefined;
      if (activeCategory === "all") {
        if (!currentCategory) return prev;
        const { category_id: _removed, ...restFilters } = prev.filters ?? {};
        return { ...prev, filters: restFilters, page: 1 };
      }

      if (currentCategory === activeCategory) return prev;

      return {
        ...prev,
        filters: {
          ...(prev.filters ?? {}),
          category_id: activeCategory,
        },
        page: 1,
      };
    });
  }, [activeCategory]);

  // const categories = useMemo<FaqCategory[]>(() => {
  //   const data = getFaqCategoriesZ.data?.result.data ?? [];
  //   return data.map((category) => ({
  //     id: category.id,
  //     name: category.name,
  //     description: category.description ?? undefined,
  //   }));
  // }, [getFaqCategoriesZ.data]);

  // const faqEntries = useMemo<FaqRes[]>(() => {
  //   const data = getFaqZ.data?.result.data ?? [];
  //   return data.map((faq) => ({
  //     id: faq.id,
  //     question: faq.question,
  //     answer: faq.answer,
  //     type: faq.type,
  //     mediaUrl: faq.attachment_url ?? undefined,
  //     categoryId: faq.category?.id,
  //     createdAt: faq.created_at,
  //     updatedAt: faq.updated_at,
  //     published: faq.status === "published",
  //   }));
  // }, [getFaqZ.data]);

  // const publishedEntries = useMemo(
  //   () => entries.filter((entry) => entry.status === mapFaqStatus.published.value),
  //   [entries]
  // );

  // const filteredEntries = useMemo(() => {
  //   const normalizedQuery = searchQuery.trim().toLowerCase();
  //   return publishedEntries.filter((entry) => {
  //     const matchesCategory = activeCategory === "all" || entry.categoryId === activeCategory;
  //     const matchesSearch =
  //       normalizedQuery.length === 0 ||
  //       entry.question.toLowerCase().includes(normalizedQuery) ||
  //       entry.answer.toLowerCase().includes(normalizedQuery);

  //     return matchesCategory && matchesSearch;
  //   });
  // }, [publishedEntries, activeCategory, searchQuery]);

  // useEffect(() => {
  //   if (!selectedEntry) return;
  //   const isVisible = filteredEntries.some((entry) => entry.id === selectedEntry.id);
  //   if (!isVisible) {
  //     setDetailDialogOpen(false);
  //     setSelectedEntry(null);
  //   }
  // }, [filteredEntries, selectedEntry]);

  const handleCategorySelect = useCallback((categoryId: string) => {
    setActiveCategory(categoryId);
  }, []);

  const handleEntrySelect = useCallback((entry: FaqRes) => {
    setSelectedEntry(entry);
    setDetailDialogOpen(true);
  }, []);

  const handleDialogOpenChange = useCallback((open: boolean) => {
    setDetailDialogOpen(open);
    if (!open) {
      setSelectedEntry(null);
    }
  }, []);

  const handleSearchChange = useCallback((query: string) => {
    setSearchQuery(query);
  }, []);

  const faqErrorMessage = getFaqZ.isError
    ? "Er ging iets mis bij het laden van de veelgestelde vragen. Probeer het later opnieuw."
    : null;

  const categoryErrorMessage = getFaqCategoriesZ.isError
    ? "Categorieën konden niet worden geladen. Probeer het later opnieuw."
    : null;

  const isFaqLoading = getFaqZ.isLoading && !getFaqZ.data;

  return (
    <Layout>
      <FaqHeader/>
      <FAQSearch
        searchQuery={searchQuery}
        onSearchChange={handleSearchChange}
      />

      <FAQCategories
        categories={categories}
        activeCategory={activeCategory}
        onSelectCategory={handleCategorySelect}
      />

      {categoryErrorMessage && (
        <div className="text-center text-sm text-red-500 mb-6">
          {categoryErrorMessage}
        </div>
      )}

      {faqErrorMessage ? (
        <div className="text-center py-12 text-red-500">
          {faqErrorMessage}
        </div>
      ) : isFaqLoading ? (
        <div className="text-center py-12 text-muted-foreground">
          Veelgestelde vragen laden...
        </div>
      ) : (
        <FAQGrid
          entries={entries}
          onSelectEntry={handleEntrySelect}
        />
      )}

      <FAQDetailDialog
        entry={selectedEntry}
        open={detailDialogOpen}
        onOpenChange={handleDialogOpenChange}
      />
    </Layout>
  );
}
