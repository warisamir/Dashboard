import { Clock, AlertTriangle, CheckCircle2, MessageSquare } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface StatsCardsProps {
    totalQuestions: number;
    pendingCount: number;
    escalatedCount: number;
    answeredCount: number;
}

export function StatsCards({
    totalQuestions,
    pendingCount,
    escalatedCount,
    answeredCount,
}: StatsCardsProps) {
    const stats = [
        {
            title: "Total Questions",
            value: totalQuestions,
            icon: MessageSquare,
            className: "text-primary",
        },
        {
            title: "Pending",
            value: pendingCount,
            icon: Clock,
            className: "text-muted-foreground",
        },
        {
            title: "Escalated",
            value: escalatedCount,
            icon: AlertTriangle,
            className: "text-amber-500",
        },
        {
            title: "Answered",
            value: answeredCount,
            icon: CheckCircle2,
            className: "text-green-500",
        },
    ];

    return (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {stats.map((stat) => (
                <Card key={stat.title} data-testid={`card-stat-${stat.title.toLowerCase().replace(" ", "-")}`}>
                    <CardHeader className="flex flex-row items-center justify-between gap-2 pb-2">
                        <CardTitle className="text-sm font-medium text-muted-foreground">
                            {stat.title}
                        </CardTitle>
                        <stat.icon className={`h-4 w-4 ${stat.className}`} />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold" data-testid={`text-stat-value-${stat.title.toLowerCase().replace(" ", "-")}`}>
                            {stat.value}
                        </div>
                    </CardContent>
                </Card>
            ))}
        </div>
    );
}
