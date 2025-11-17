import { useCallback, useEffect, useMemo, useState } from "react";
import { FAQGrid } from "@/components/faq/FAQGrid";
import { FAQDetailDialog } from "@/components/faq/FAQDetailDialog";
import { useGetFaqCategories, useGetFaqs } from "@/zustand/hooks/useFaq";
import { defaultParams, Meta, ParamGlobal } from "@/zustand/types/apiT";
import { useDebounce } from "use-debounce";
import { FaqRes } from "@/zustand/types/faqT";
import { Layout } from "@/components/layout/Layout";
import { FaqHeader } from "@/components/faq/FaqHeader";
import { Button } from "@/components/ui/button";

export default function FAQ() {
  const [faqParams, setFaqParams] = useState<ParamGlobal>(() => ({
    ...defaultParams,
    per_page: 6,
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
  const [faqEntries, setFaqEntries] = useState<FaqRes[]>([]);
  const [faqMeta, setFaqMeta] = useState<Meta | null>(null);

  const [debouncedSearch] = useDebounce(searchQuery, 400);

  const getFaqZ = useGetFaqs(faqParams);
  const getFaqCategoriesZ = useGetFaqCategories(categoryParams);

  const categories = getFaqCategoriesZ.data?.result.data ?? [];
  const currentPage = faqParams.page ?? 1;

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

  useEffect(() => {
    const result = getFaqZ.data?.result;
    if (!result) {
      if (!getFaqZ.isFetching && currentPage === 1) {
        setFaqEntries([]);
        setFaqMeta(null);
      }
      return;
    }

    setFaqMeta(result.meta);
    setFaqEntries(prevEntries => {
      if (currentPage === 1) {
        return result.data;
      }

      const existingIds = new Set(prevEntries.map(entry => entry.id));
      const newEntries = result.data.filter(entry => !existingIds.has(entry.id));
      return [...prevEntries, ...newEntries];
    });
  }, [getFaqZ.data, getFaqZ.isFetching, currentPage]);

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

  const handleShowOlder = useCallback(() => {
    setFaqParams(prev => {
      const nextPage = (prev.page ?? 1) + 1;
      if (faqMeta && (prev.page ?? 1) >= faqMeta.last_page) {
        return prev;
      }
      return { ...prev, page: nextPage };
    });
  }, [faqMeta]);

  const faqErrorMessage = getFaqZ.isError
    ? "Er ging iets mis bij het laden van de veelgestelde vragen. Probeer het later opnieuw."
    : null;

  const categoryErrorMessage = getFaqCategoriesZ.isError
    ? "Categorieën konden niet worden geladen. Probeer het later opnieuw."
    : null;

  const isFaqLoading = getFaqZ.isLoading && !getFaqZ.data && currentPage === 1;
  const hasMoreFaqs = faqMeta ? faqMeta.current_page < faqMeta.last_page : false;
  const isLoadingMore = getFaqZ.isFetching && currentPage > (faqMeta?.current_page ?? 1);

  return (
    <Layout>
      <FaqHeader 
        categories={categories}
        activeCategory={activeCategory}
        onSelectCategory={handleCategorySelect}
        searchQuery={searchQuery}
        onSearchChange={handleSearchChange}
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
          entries={faqEntries}
          onSelectEntry={handleEntrySelect}
        />
      )}

      {!isFaqLoading && hasMoreFaqs && faqEntries.length > 0 && (
        <div className="flex justify-center mt-10">
          <Button
            variant="outline"
            onClick={handleShowOlder}
            disabled={isLoadingMore}
          >
            {isLoadingMore ? "Loading..." : "Show older"}
          </Button>
        </div>
      )}

      <FAQDetailDialog
        entry={selectedEntry}
        open={detailDialogOpen}
        onOpenChange={handleDialogOpenChange}
      />
    </Layout>
  );
}
