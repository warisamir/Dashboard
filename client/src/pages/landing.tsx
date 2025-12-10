import { MessageSquare, Users, Zap, Shield, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ThemeToggle } from "@/components/theme-toggle";

export default function Landing() {
    const features = [
        {
            icon: MessageSquare,
            title: "Real-Time Questions",
            description: "Submit and view questions instantly with live WebSocket updates",
        },
        {
            icon: Users,
            title: "Community Answers",
            description: "Anyone can contribute answers to help solve questions",
        },
        {
            icon: Zap,
            title: "Priority Escalation",
            description: "Important questions get escalated to the top for faster response",
        },
        {
            icon: Shield,
            title: "Admin Controls",
            description: "Administrators can mark questions as answered and manage the queue",
        },
    ];

    return (
        <div className="min-h-screen bg-background">
            <header className="sticky top-0 z-50 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
                <div className="container mx-auto px-4 h-16 flex items-center justify-between gap-4">
                    <div className="flex items-center gap-2">
                        <MessageSquare className="h-6 w-6 text-primary" />
                        <span className="font-semibold text-lg">Q&A Dashboard</span>
                    </div>
                    <div className="flex items-center gap-2">
                        <ThemeToggle />
                        <Button asChild data-testid="button-login">
                            <a href="/api/login">
                                Sign In
                                <ArrowRight className="h-4 w-4 ml-2" />
                            </a>
                        </Button>
                    </div>
                </div>
            </header>

            <main>
                <section className="py-20 md:py-32">
                    <div className="container mx-auto px-4 text-center">
                        <h1
                            className="text-4xl md:text-6xl font-bold tracking-tight mb-6"
                            data-testid="text-hero-title"
                        >
                            Real-Time Q&A
                            <br />
                            <span className="text-primary">Dashboard</span>
                        </h1>
                        <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto mb-8">
                            A live question and answer platform where guests can submit questions,
                            community members can provide answers, and admins can manage the queue in real-time.
                        </p>
                        <div className="flex flex-col sm:flex-row gap-4 justify-center">
                            <Button asChild size="lg" data-testid="button-view-dashboard">
                                <a href="/dashboard">
                                    <MessageSquare className="h-5 w-5 mr-2" />
                                    View Dashboard
                                </a>
                            </Button>
                            <Button asChild variant="outline" size="lg" data-testid="button-admin-login">
                                <a href="/api/login">
                                    <Shield className="h-5 w-5 mr-2" />
                                    Admin Login
                                </a>
                            </Button>
                        </div>
                    </div>
                </section>

                <section className="py-16 bg-muted/30">
                    <div className="container mx-auto px-4">
                        <h2 className="text-2xl md:text-3xl font-semibold text-center mb-12">
                            Powerful Features
                        </h2>
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                            {features.map((feature) => (
                                <Card key={feature.title} className="hover-elevate">
                                    <CardHeader>
                                        <div className="h-12 w-12 rounded-lg bg-primary/10 flex items-center justify-center mb-4">
                                            <feature.icon className="h-6 w-6 text-primary" />
                                        </div>
                                        <CardTitle className="text-lg">{feature.title}</CardTitle>
                                    </CardHeader>
                                    <CardContent>
                                        <CardDescription className="text-sm">
                                            {feature.description}
                                        </CardDescription>
                                    </CardContent>
                                </Card>
                            ))}
                        </div>
                    </div>
                </section>

                <section className="py-16">
                    <div className="container mx-auto px-4 text-center">
                        <Card className="max-w-2xl mx-auto">
                            <CardHeader>
                                <CardTitle className="text-2xl">Ready to get started?</CardTitle>
                                <CardDescription>
                                    Browse the dashboard as a guest or sign in as an admin to manage questions.
                                </CardDescription>
                            </CardHeader>
                            <CardContent>
                                <div className="flex flex-col sm:flex-row gap-4 justify-center">
                                    <Button asChild size="lg" data-testid="button-cta-dashboard">
                                        <a href="/dashboard">
                                            Open Dashboard
                                            <ArrowRight className="h-4 w-4 ml-2" />
                                        </a>
                                    </Button>
                                </div>
                            </CardContent>
                        </Card>
                    </div>
                </section>
            </main>

            <footer className="border-t py-8">
                <div className="container mx-auto px-4 text-center text-sm text-muted-foreground">
                    <p>Real-Time Q&A Dashboard - Built with WebSockets</p>
                </div>
            </footer>
        </div>
    );
}
