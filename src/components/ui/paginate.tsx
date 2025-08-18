import { ChevronLeftIcon, ChevronRightIcon } from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./select";
import { Meta } from "@/zustand/types/apiT";

interface PaginateProps extends Meta {
    onParamsChange: (params: { page?: number; per_page?: number }) => void;
    pageSize?: number[];
}

export default function Paginate({
    current_page,
    last_page,
    total,
    from,
    to,
    per_page,
    onParamsChange,
    pageSize = [10, 20, 50, 100],
}: PaginateProps) {

    const generatePages = () => {
        const pages: (number | "ellipsis")[] = [];
        for (let i = 1; i <= last_page; i++) {
            if (
                i === 1 ||
                i === last_page ||
                (i >= current_page - 2 && i <= current_page + 2)
            ) {
                pages.push(i);
            } else if (
                i === current_page - 3 ||
                i === current_page + 3
            ) {
                pages.push("ellipsis");
            }
        }
        return pages;
    };

    return (
        <div className="flex flex-col md:flex-row justify-between items-center mt-4 text-sm space-y-2 md:space-y-0">
            <div className="flex items-center gap-2">
                <button
                    onClick={() => onParamsChange({ page: current_page - 1 })}
                    disabled={current_page === 1}
                    className="px-2 py-1 border rounded disabled:opacity-50"
                >
                    <ChevronLeftIcon className="h-4 w-4" />
                </button>

                <div className="flex items-center gap-1">
                    {generatePages().map((item, idx) =>
                        item === "ellipsis" ? (
                            <span key={`e-${idx}`} className="px-2 text-muted-foreground">…</span>
                        ) : (
                            <button
                                key={item}
                                onClick={() => onParamsChange({ page: item as number })}
                                className={`
                    px-3 py-1 rounded border text-sm transition
                    ${item === current_page
                                        ? "bg-primary text-white font-semibold border-primary"
                                        : "bg-white hover:bg-gray-100 border-gray-300"
                                    }
                  `}
                            >
                                {item}
                            </button>
                        )
                    )}
                </div>

                <button
                    onClick={() => onParamsChange({ page: current_page + 1 })}
                    disabled={current_page === last_page}
                    className="px-2 py-1 border rounded disabled:opacity-50"
                >
                    <ChevronRightIcon className="h-4 w-4" />
                </button>
            </div>

            <div className="flex items-center justify-end w-full gap-4">
                <div className="text-muted-foreground w-fit">
                    {from ?? 0} - {to ?? 0} of {total} items
                </div>
                <div>
                    <Select
                        value={(per_page ?? 10).toString()}
                        onValueChange={(value) => {
                            const size = Number(value);
                            onParamsChange({ per_page: size, page: 1 });
                        }}
                    >
                        <SelectTrigger>
                            <SelectValue placeholder="Items per page" />
                        </SelectTrigger>
                        <SelectContent>
                            {pageSize.map((size) => (
                                <SelectItem key={size} value={size.toString()}>
                                    {size} items
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                </div>
            </div>
        </div>
    )
}