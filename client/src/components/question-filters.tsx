import { Clock, AlertTriangle, CheckCircle2, Filter } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import type { QuestionStatus } from "@shared/schema";

interface QuestionFiltersProps {
    activeFilter: QuestionStatus | "all";
    onFilterChange: (filter: QuestionStatus | "all") => void;
    counts: {
        all: number;
        pending: number;
        escalated: number;
        answered: number;
    };
}

export function QuestionFilters({ activeFilter, onFilterChange, counts }: QuestionFiltersProps) {
    const filters: Array<{
        value: QuestionStatus | "all";
        label: string;
        icon: typeof Filter;
        count: number;
    }> = [
            { value: "all", label: "All", icon: Filter, count: counts.all },
            { value: "pending", label: "Pending", icon: Clock, count: counts.pending },
            { value: "escalated", label: "Escalated", icon: AlertTriangle, count: counts.escalated },
            { value: "answered", label: "Answered", icon: CheckCircle2, count: counts.answered },
        ];

    return (
        <div className="flex flex-wrap gap-2">
            {filters.map((filter) => {
                const isActive = activeFilter === filter.value;
                return (
                    <Button
                        key={filter.value}
                        variant={isActive ? "default" : "outline"}
                        size="sm"
                        onClick={() => onFilterChange(filter.value)}
                        className="gap-2"
                        data-testid={`button-filter-${filter.value}`}
                    >
                        <filter.icon className="h-4 w-4" />
                        {filter.label}
                        <Badge
                            variant={isActive ? "secondary" : "outline"}
                            className="ml-1 text-xs"
                        >
                            {filter.count}
                        </Badge>
                    </Button>
                );
            })}
        </div>
    );
}
