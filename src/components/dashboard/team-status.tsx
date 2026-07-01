"use client";

import { useEffect, useMemo, useState } from "react";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Smartphone, Monitor } from "lucide-react";
import type { Employee } from "@/lib/types";
import { Skeleton } from "@/components/ui/skeleton";
import { getEmployees } from "@/lib/data";

interface TeamMember {
  id: string;
  name: string;
  avatar: string;
  status: "Online" | "Offline";
  device?: "mobile" | "desktop";
}

export function TeamStatus() {
    const [isLoading, setIsLoading] = useState(true);
    const [employees, setEmployees] = useState<Employee[]>([]);

    useEffect(() => {
      setIsLoading(true);
      getEmployees()
        .then(setEmployees)
        .catch((err) => console.error("Failed to fetch team data:", err))
        .finally(() => setIsLoading(false));
    }, []);

    const teamMembers: TeamMember[] = useMemo(() => {
        if (!employees) return [];
        
        // This is a placeholder for real presence logic.
        // We'll simulate status for now.
        return employees.map((emp, index) => {
            const isOnline = index % 2 === 0; // Simulate half online
            return {
                id: emp.id,
                name: emp.name,
                avatar: emp.name.split(' ').map(n => n[0]).join(''),
                status: isOnline ? "Online" : "Offline",
                device: isOnline ? (index % 4 === 0 ? "desktop" : "mobile") : undefined,
            }
        });
    }, [employees]);

  return (
    <Card className="h-full flex flex-col">
      <CardHeader>
        <CardTitle>Team Monitoring</CardTitle>
        <CardDescription>See who is online and on which device.</CardDescription>
      </CardHeader>
      <CardContent className="flex-grow">
        <ScrollArea className="h-full max-h-[360px]">
          <div className="space-y-4">
            {isLoading && Array.from({length: 4}).map((_, i) => (
                <div key={i} className="flex items-center gap-4">
                    <Skeleton className="h-10 w-10 rounded-full" />
                    <div className="flex-1 space-y-1">
                        <Skeleton className="h-4 w-24" />
                        <Skeleton className="h-3 w-16" />
                    </div>
                    <Skeleton className="h-6 w-12" />
                </div>
            ))}
            {!isLoading && teamMembers && teamMembers.map((member) => (
              <div key={member.id} className="flex items-center gap-4">
                <Avatar className="h-10 w-10">
                  <AvatarImage
                    src={`/avatars/${member.id}.png`}
                    alt={member.name}
                  />
                  <AvatarFallback>{member.avatar}</AvatarFallback>
                </Avatar>
                <div className="flex-1">
                  <p className="font-medium">{member.name}</p>
                  <p
                    className={`text-sm ${
                      member.status === "Online"
                        ? "text-green-500"
                        : "text-muted-foreground"
                    }`}
                  >
                    {member.status}
                  </p>
                </div>
                {member.status === "Online" && (
                  <Badge variant="outline" className="flex items-center gap-2">
                    {member.device === "mobile" ? (
                      <Smartphone className="h-4 w-4" />
                    ) : (
                      <Monitor className="h-4 w-4" />
                    )}
                    <span>{member.device}</span>
                  </Badge>
                )}
              </div>
            ))}
             {!isLoading && (!teamMembers || teamMembers.length === 0) && (
                <p className="text-center text-muted-foreground h-full flex items-center justify-center">No team members found.</p>
             )}
          </div>
        </ScrollArea>
      </CardContent>
    </Card>
  );
}

    