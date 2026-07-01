"use client";

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Mail, MessageSquare } from "lucide-react";
import Link from "next/link";

export default function IntegrationPage() {
  return (
    <div className="flex-1 space-y-6 p-6 md:p-8 animate-fade-in">
        <div className="flex items-center justify-between">
            <h1 className="text-3xl font-bold">Integrations Hub</h1>
        </div>
        <p className="text-muted-foreground">
            Connect your favorite tools and automate your workflows.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card className="flex flex-col">
                <CardHeader>
                    <div className="flex items-start justify-between">
                        <div>
                            <CardTitle className="text-xl">Email Integration</CardTitle>
                            <CardDescription className="mt-1">Build and automate email campaigns.</CardDescription>
                        </div>
                        <Mail className="h-8 w-8 text-muted-foreground" />
                    </div>
                </CardHeader>
                <CardContent className="flex-grow">
                    <p className="text-sm text-muted-foreground">
                        Create personalized email templates, trigger automated follow-ups, and track engagement.
                    </p>
                </CardContent>
                <div className="p-6 pt-0">
                    <Button className="w-full" asChild>
                        <Link href="/integration/email">Manage Email Workflows</Link>
                    </Button>
                </div>
            </Card>

            <Card className="flex flex-col">
                <CardHeader>
                     <div className="flex items-start justify-between">
                        <div>
                            <CardTitle className="text-xl">WhatsApp Integration</CardTitle>
                            <CardDescription className="mt-1">Automate WhatsApp messaging.</CardDescription>
                        </div>
                        <MessageSquare className="h-8 w-8 text-muted-foreground" />
                    </div>
                </CardHeader>
                <CardContent className="flex-grow">
                    <p className="text-sm text-muted-foreground">
                       Send template messages, receive replies, and build conversational bots.
                    </p>
                </CardContent>
                <div className="p-6 pt-0">
                     <Button className="w-full" variant="secondary" disabled>
                        Coming Soon
                    </Button>
                </div>
            </Card>
        </div>
    </div>
  );
}
