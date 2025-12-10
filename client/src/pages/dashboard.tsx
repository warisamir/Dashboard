import { useState, useCallback, useMemo, useEffect } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Menu, LogOut, Bell, RefreshCw, User, Shield } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/useAuth";
import { useWebSocket, type ConnectionStatus } from "@/hooks/useWebSocket";
import { ThemeToggle } from "@/components/theme-toggle";
import { ConnectionStatusBadge } from "@/components/connection-status";
import { QuestionForm } from "@/components/question-form";
import { QuestionCard } from "@/components/question-card";
import { StatsCards } from "@/components/stats-cards";
import { QuestionFilters } from "@/components/question-filters";
import { EmptyState } from "@/components/empty-state";
import { QuestionListSkeleton } from "@/components/question-skeleton";
import { apiRequest, queryClient } from "@/lib/queryClient";
import type { QuestionWithAnswers, QuestionStatus, WSMessage } from "@shared/schema";

export default function Dashboard() {
    const { toast } = useToast();
    const { user, isAuthenticated, isAdmin } = useAuth();
    const [activeFilter, setActiveFilter] = useState<QuestionStatus | "all">("all");
    const [newQuestionCount, setNewQuestionCount] = useState(0);

    // WebSocket handler for real-time updates
    const handleWSMessage = useCallback(
        (message: WSMessage) => {
            switch (message.type) {
                case "question_created":
                case "question_updated":
                case "question_answered":
                case "question_escalated":
                case "answer_added":
                    queryClient.invalidateQueries({ queryKey: ["/api/questions"] });
                    if (message.type === "question_created" && isAdmin) {
                        setNewQuestionCount((prev) => prev + 1);
                        toast({
                            title: "New Question",
                            description: "A new question has been submitted.",
                        });
                    }
                    break;
                case "connection_established":
                    toast({
                        title: "Connected",
                        description: "Real-time updates enabled.",
                    });
                    break;
            }
        },
        [isAdmin, toast]
    );

    const { status: wsStatus, reconnect } = useWebSocket({
        onMessage: handleWSMessage,
    });

    // Fetch questions
    const {
        data: questions = [],
        isLoading,
        isError,
        refetch,
    } = useQuery<QuestionWithAnswers[]>({
        queryKey: ["/api/questions"],
    });

    // Submit question mutation
    const submitQuestionMutation = useMutation({
        mutationFn: async ({
            message,
            guestName,
        }: {
            message: string;
            guestName?: string;
        }) => {
            return apiRequest("POST", "/api/questions", { message, guestName });
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["/api/questions"] });
            toast({
                title: "Question Submitted",
                description: "Your question has been posted successfully.",
            });
        },
        onError: (error: Error) => {
            toast({
                title: "Error",
                description: error.message || "Failed to submit question.",
                variant: "destructive",
            });
        },
    });

    // Mark answered mutation
    const markAnsweredMutation = useMutation({
        mutationFn: async (questionId: number) => {
            return apiRequest("PATCH", `/api/questions/${questionId}/status`, {
                status: "answered",
            });
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["/api/questions"] });
            toast({
                title: "Question Answered",
                description: "The question has been marked as answered.",
            });
        },
        onError: (error: Error) => {
            toast({
                title: "Error",
                description: error.message || "Failed to mark question as answered.",
                variant: "destructive",
            });
        },
    });

    // Escalate mutation
    const escalateMutation = useMutation({
        mutationFn: async (questionId: number) => {
            return apiRequest("PATCH", `/api/questions/${questionId}/status`, {
                status: "escalated",
            });
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["/api/questions"] });
            toast({
                title: "Question Escalated",
                description: "The question has been escalated for priority review.",
            });
        },
        onError: (error: Error) => {
            toast({
                title: "Error",
                description: error.message || "Failed to escalate question.",
                variant: "destructive",
            });
        },
    });

    // Submit answer mutation
    const submitAnswerMutation = useMutation({
        mutationFn: async ({
            questionId,
            message,
            guestName,
        }: {
            questionId: number;
            message: string;
            guestName?: string;
        }) => {
            return apiRequest("POST", `/api/questions/${questionId}/answers`, {
                message,
                guestName,
            });
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["/api/questions"] });
            toast({
                title: "Answer Submitted",
                description: "Your answer has been posted successfully.",
            });
        },
        onError: (error: Error) => {
            toast({
                title: "Error",
                description: error.message || "Failed to submit answer.",
                variant: "destructive",
            });
        },
    });

    // Filter and sort questions
    const filteredQuestions = useMemo(() => {
        let filtered =
            activeFilter === "all"
                ? questions
                : questions.filter((q) => q.status === activeFilter);

        // Sort: escalated first, then by timestamp (newest first)
        return [...filtered].sort((a, b) => {
            // Escalated questions always come first
            if (a.status === "escalated" && b.status !== "escalated") return -1;
            if (b.status === "escalated" && a.status !== "escalated") return 1;
            // Then sort by creation date (newest first)
            return (
                new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
            );
        });
    }, [questions, activeFilter]);

    // Calculate counts for filters
    const counts = useMemo(
        () => ({
            all: questions.length,
            pending: questions.filter((q) => q.status === "pending").length,
            escalated: questions.filter((q) => q.status === "escalated").length,
            answered: questions.filter((q) => q.status === "answered").length,
        }),
        [questions]
    );

    const handleQuestionSubmit = (message: string, guestName?: string) => {
        submitQuestionMutation.mutate({ message, guestName });
    };

    const handleMarkAnswered = (questionId: number) => {
        markAnsweredMutation.mutate(questionId);
    };

    const handleEscalate = (questionId: number) => {
        escalateMutation.mutate(questionId);
    };

    const handleAnswerSubmit = (
        questionId: number,
        message: string,
        guestName?: string
    ) => {
        submitAnswerMutation.mutate({ questionId, message, guestName });
    };

    // Clear notification count when viewing
    useEffect(() => {
        setNewQuestionCount(0);
    }, [questions.length]);

    return (
        <div className= "min-h-screen bg-background" >
        <header className="sticky top-0 z-50 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60" >
            <div className="container mx-auto px-4 h-16 flex items-center justify-between gap-4" >
                <div className="flex items-center gap-3" >
                    <a href="/" className = "flex items-center gap-2" data - testid="link-home" >
                        <Menu className="h-5 w-5 text-primary" />
                            <span className="font-semibold text-lg hidden sm:inline" > Q & A Dashboard </span>
                                </a>
                                </div>

                                < div className = "flex items-center gap-3" >
                                    <ConnectionStatusBadge status={ wsStatus } />

                                        < Button
    variant = "ghost"
    size = "icon"
    onClick = {() => refetch()
}
title = "Refresh questions"
data - testid="button-refresh"
    >
    <RefreshCw className="h-4 w-4" />
        </>

{
    isAdmin && newQuestionCount > 0 && (
        <Button
                variant="ghost"
    size = "icon"
    className = "relative"
    data - testid="button-notifications"
        >
        <Bell className="h-5 w-5" />
            <span className="absolute -top-1 -right-1 h-5 w-5 rounded-full bg-destructive text-destructive-foreground text-xs flex items-center justify-center" >
                { newQuestionCount }
                </span>
                </Button>
            )
}

<ThemeToggle />

{
    isAuthenticated ? (
        <DropdownMenu>
        <DropdownMenuTrigger asChild >
        <Button
                    variant= "ghost"
                    className = "relative h-9 w-9 rounded-full"
    data - testid="button-user-menu"
        >
        <Avatar className="h-9 w-9" >
        {
            user?.profileImageUrl?(
                        <AvatarImage src = { user.profileImageUrl } alt = { user.firstName || "User" } className = "object-cover" />
                      ): null
        }
            < AvatarFallback >
            <Shield className="h-4 w-4" />
                </AvatarFallback>
                </Avatar>
                </Button>
                </DropdownMenuTrigger>
                < DropdownMenuContent className = "w-56" align = "end" forceMount >
                    <DropdownMenuLabel className="font-normal" >
                        <div className="flex flex-col space-y-1" >
                            <p className="text-sm font-medium leading-none" >
                                { user?.firstName || user?.email || "Admin"
}
</p>
    < p className = "text-xs leading-none text-muted-foreground" >
        { user?.email }
        </p>
{
    isAdmin && (
        <p className="text-xs text-primary flex items-center gap-1 mt-1" >
            <Shield className="h-3 w-3" />
                Administrator
                </p>
                      )
}
</div>
    </DropdownMenuLabel>
    < DropdownMenuSeparator />
    <DropdownMenuItem asChild >
    <a href="/api/logout" data - testid="button-logout" >
        <LogOut className="mr-2 h-4 w-4" />
            <span>Log out </span>
                </a>
                </DropdownMenuItem>
                </DropdownMenuContent>
                </DropdownMenu>
            ) : (
    <Button asChild size = "sm" data - testid="button-login-header" >
        <a href="/api/login" >
            <User className="h-4 w-4 mr-2" />
                Admin Login
                    </a>
                    </Button>
            )}
</div>
    </div>
    </header>

    < main className = "container mx-auto px-4 py-8" >
        <div className="max-w-4xl mx-auto space-y-8" >
            <QuestionForm
            onSubmit={ handleQuestionSubmit }
isPending = { submitQuestionMutation.isPending }
isSuccess = { submitQuestionMutation.isSuccess }
    />

    <StatsCards
            totalQuestions={ counts.all }
pendingCount = { counts.pending }
escalatedCount = { counts.escalated }
answeredCount = { counts.answered }
    />

    <div className="space-y-4" >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4" >
            <h2 className="text-xl font-semibold" > Questions </h2>
                < QuestionFilters
activeFilter = { activeFilter }
onFilterChange = { setActiveFilter }
counts = { counts }
    />
    </div>

{
    isLoading ? (
        <QuestionListSkeleton count= { 3} />
            ) : isError ? (
        <EmptyState type= "loading-error" />
            ) : filteredQuestions.length === 0 ? (
        <EmptyState
                type= { activeFilter === "all" ? "no-questions" : "no-results"}
filterActive = { activeFilter !== "all"}
              />
            ) : (
    <div className= "space-y-4" >
    {
        filteredQuestions.map((question) => (
            <QuestionCard
                    key= { question.id }
                    question = { question }
                    isAdmin = { isAdmin }
                    onMarkAnswered = { handleMarkAnswered }
                    onEscalate = { handleEscalate }
                    onAnswerSubmit = { handleAnswerSubmit }
                    isMarkingAnswered = { markAnsweredMutation.isPending }
                    isEscalating = { escalateMutation.isPending }
            />
                ))
    }
    </div>
            )}
</div>
    </div>
    </main>
    </div>
  );
}
