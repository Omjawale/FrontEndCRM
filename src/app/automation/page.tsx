"use client";

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Zap, Clock, GitBranch, BellRing } from "lucide-react";

export default function AutomationPage() {
  return (
    <div className="flex-1 space-y-6 p-6 md:p-8 animate-fade-in">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold">Automation</h1>
      </div>
      <p className="text-muted-foreground">
        Automate repetitive tasks and streamline your workflows.
      </p>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <Card className="flex flex-col">
          <CardHeader>
            <div className="flex items-start justify-between">
              <div>
                <CardTitle className="text-xl">Lead Assignment</CardTitle>
                <CardDescription className="mt-1">
                  Auto-assign leads based on rules.
                </CardDescription>
              </div>
              <GitBranch className="h-8 w-8 text-muted-foreground" />
            </div>
          </CardHeader>
          <CardContent className="flex-grow">
            <p className="text-sm text-muted-foreground">
              Automatically distribute new leads to team members based on source, region, or round-robin logic.
            </p>
          </CardContent>
          <div className="p-6 pt-0">
            <Button className="w-full" variant="secondary" disabled>
              Coming Soon
            </Button>
          </div>
        </Card>

        <Card className="flex flex-col">
          <CardHeader>
            <div className="flex items-start justify-between">
              <div>
                <CardTitle className="text-xl">Follow-up Reminders</CardTitle>
                <CardDescription className="mt-1">
                  Never miss a follow-up.
                </CardDescription>
              </div>
              <Clock className="h-8 w-8 text-muted-foreground" />
            </div>
          </CardHeader>
          <CardContent className="flex-grow">
            <p className="text-sm text-muted-foreground">
              Set up automatic reminders for follow-ups, task deadlines, and payment due dates.
            </p>
          </CardContent>
          <div className="p-6 pt-0">
            <Button className="w-full" variant="secondary" disabled>
              Coming Soon
            </Button>
          </div>
        </Card>

        <Card className="flex flex-col">
          <CardHeader>
            <div className="flex items-start justify-between">
              <div>
                <CardTitle className="text-xl">Workflow Triggers</CardTitle>
                <CardDescription className="mt-1">
                  Event-driven automation.
                </CardDescription>
              </div>
              <Zap className="h-8 w-8 text-muted-foreground" />
            </div>
          </CardHeader>
          <CardContent className="flex-grow">
            <p className="text-sm text-muted-foreground">
              Trigger actions when leads change status, tasks are completed, or invoices are overdue.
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
