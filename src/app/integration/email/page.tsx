"use client";

import { useState } from "react";
import dynamic from 'next/dynamic';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { PlusCircle } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/skeleton";

const EmailCampaignForm = dynamic(() => import('@/components/forms/EmailCampaignForm').then(mod => mod.EmailCampaignForm), {
    loading: () => <div className="p-8"><Skeleton className="h-64 w-full" /></div>,
    ssr: false
});

export default function EmailCampaignsPage() {
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  return (
    <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
      <div className="flex-1 space-y-6 p-6 md:p-8 animate-fade-in">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">Email Campaigns</h1>
            <p className="text-muted-foreground">
              Manage and create your email campaigns.
            </p>
          </div>
          <DialogTrigger asChild>
            <Button>
              <PlusCircle className="mr-2 h-4 w-4" />
              Create New Campaign
            </Button>
          </DialogTrigger>
        </div>

        <Card>
          <CardHeader>
              <CardTitle>Your Campaigns</CardTitle>
              <CardDescription>A list of all your scheduled and sent email campaigns.</CardDescription>
          </CardHeader>
          <CardContent>
              <Table>
                  <TableHeader>
                      <TableRow>
                          <TableHead>Campaign Name</TableHead>
                          <TableHead>Status</TableHead>
                          <TableHead>Sent To</TableHead>
                          <TableHead>Sent On</TableHead>
                          <TableHead className="text-right">Actions</TableHead>
                      </TableRow>
                  </TableHeader>
                  <TableBody>
                      <TableRow>
                          <TableCell colSpan={5} className="h-48 text-center text-muted-foreground">
                              You haven't created any campaigns yet.
                          </TableCell>
                      </TableRow>
                  </TableBody>
              </Table>
          </CardContent>
        </Card>
      </div>
       <DialogContent className="sm:max-w-xl">
        <DialogHeader>
          <DialogTitle>Create a New Email Campaign</DialogTitle>
        </DialogHeader>
        <EmailCampaignForm onFinished={() => setIsDialogOpen(false)} />
      </DialogContent>
    </Dialog>
  );
}
