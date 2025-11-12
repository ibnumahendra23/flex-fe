import { useMemo, useState } from "react";
import { RevenueChart } from "../dashboard/RevenueChart";
import { Card, CardContent, CardHeader, CardTitle } from "../ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../ui/select";
import { AdminStats } from "./AdminStats";
import { useGetAdminOverviewProfit } from "@/zustand/hooks/useAdminOverview";
import { Layout } from "../layout/Layout";

const profitFilterMap: Record<string, string> = {
    week: "weekly",
    month: "monthly",
    quarter: "quarterly",
    year: "year",
};
export default function AdminOverview() {
    const [timeRange, setTimeRange] = useState("year");
    const profitFilter = profitFilterMap[timeRange] ?? "year";
    const overviewProfit = useGetAdminOverviewProfit(profitFilter);

    const profitDataset = useMemo(() => {
        const result = overviewProfit.data?.result?.data;
        if (!result) return [];
        return result.map((item) => ({
            date: item.label.toString(),
            value: parseFloat(item.total.replace(/[^0-9.-]+/g, "")) || 0,
        }));
    }, [overviewProfit.data]);


    return (
        <Layout>
            <div className="flex-1">
                <h1 className="text-3xl font-bold tracking-tight flex items-center gap-2">
                    Admin Overzicht
                </h1>
                <p className="text-muted-foreground">
                    Beheer en monitor alle partners en hun activiteiten
                </p>
            </div>

            <AdminStats />

            <Card className="">
                <CardHeader className="flex flex-row items-center justify-between">
                    <CardTitle>Omzet Overzicht</CardTitle>
                    <Select
                        value={timeRange}
                        onValueChange={(value) => setTimeRange(value)}
                    >
                        <SelectTrigger className="w-[180px]">
                            <SelectValue placeholder="Selecteer periode" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="day">Vandaag</SelectItem>
                            <SelectItem value="week">Deze week</SelectItem>
                            <SelectItem value="month">Deze maand</SelectItem>
                            <SelectItem value="quarter">Dit kwartaal</SelectItem>
                            <SelectItem value="year">Dit jaar</SelectItem>
                        </SelectContent>
                    </Select>
                </CardHeader>
                <CardContent>
                    <RevenueChart
                        timeRange={timeRange}
                        dataset={profitDataset}
                        isLoading={overviewProfit.isLoading}
                    />
                </CardContent>
            </Card>
        </Layout>
    )
}
