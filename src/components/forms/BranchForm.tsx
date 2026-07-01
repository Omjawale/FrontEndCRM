"use client";

import React, { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { useToast } from "@/hooks/use-toast";
import type { Branch } from "@/lib/types";

const branchSchema = z.object({
  name: z.string().min(1, "Name is required"),
  address: z.string().min(1, "Address is required"),
  city: z.string().min(1, "City is required"),
  state: z.string().min(1, "State is required"),
  pincode: z.string().length(6, "Pincode must be 6 digits"),
});

type BranchFormValues = z.infer<typeof branchSchema>;

export function BranchForm({ onFinished, branchToEdit }: { onFinished: () => void, branchToEdit?: Branch | null }) {
  const { toast } = useToast();
  const [isFetchingPincode, setIsFetchingPincode] = useState(false);

  const form = useForm<BranchFormValues>({
    resolver: zodResolver(branchSchema),
    defaultValues: branchToEdit || {
      name: "",
      address: "",
      city: "",
      state: "",
      pincode: ""
    }
  });

  const handlePincodeChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const pincode = e.target.value;
    form.setValue('pincode', pincode);

    if (pincode.length === 6) {
        setIsFetchingPincode(true);
        try {
            const response = await fetch(`https://api.postalpincode.in/pincode/${pincode}`);
            const data = await response.json();

            if (data && data[0].Status === "Success") {
                const postOffice = data[0].PostOffice[0];
                form.setValue('city', postOffice.District, { shouldValidate: true });
                form.setValue('state', postOffice.State, { shouldValidate: true });
                toast({ title: "Location Found", description: "City and state have been auto-filled." });
            } else {
                form.setValue('city', '');
                form.setValue('state', '');
                toast({ variant: "destructive", title: "Invalid Pincode", description: "Could not find location for the entered pincode." });
            }
        } catch (error) {
            toast({ variant: "destructive", title: "Error", description: "Failed to fetch pincode details." });
        } finally {
            setIsFetchingPincode(false);
        }
    }
  }
  
  useEffect(() => {
    if (branchToEdit) {
      form.reset(branchToEdit);
    } else {
      form.reset({ name: "", address: "", city: "", state: "", pincode: "" });
    }
  }, [branchToEdit, form]);

  const onSubmit = (values: BranchFormValues) => {
    if(branchToEdit) {
        console.log("Updating branch (simulated)", values);
        toast({ title: "Branch Updated", description: `${values.name} has been updated.` });
    } else {
        console.log("Adding branch (simulated)", values);
        toast({ title: "Branch Added", description: `${values.name} has been added.` });
    }
    onFinished();
  };

  return (
    <>
      <DialogHeader>
        <DialogTitle>{branchToEdit ? "Edit Branch" : "Add Branch"}</DialogTitle>
      </DialogHeader>
      <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <FormField control={form.control} name="name" render={({ field }) => ( <FormItem><FormLabel>Name</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem> )} />
              <FormField control={form.control} name="address" render={({ field }) => ( <FormItem><FormLabel>Address</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem> )} />
              <FormField
                  control={form.control}
                  name="pincode"
                  render={({ field }) => (
                      <FormItem>
                          <FormLabel>Pincode</FormLabel>
                          <FormControl>
                              <Input
                                  {...field}
                                  onChange={handlePincodeChange}
                                  disabled={isFetchingPincode}
                                  placeholder="Enter 6-digit pincode"
                              />
                          </FormControl>
                          <FormMessage />
                      </FormItem>
                  )}
              />
              <FormField control={form.control} name="city" render={({ field }) => ( <FormItem><FormLabel>City</FormLabel><FormControl><Input {...field} readOnly={isFetchingPincode} /></FormControl><FormMessage /></FormItem> )} />
              <FormField control={form.control} name="state" render={({ field }) => ( <FormItem><FormLabel>State</FormLabel><FormControl><Input {...field} readOnly={isFetchingPincode} /></FormControl><FormMessage /></FormItem> )} />
              <DialogFooter>
                  <Button type="submit" disabled={isFetchingPincode}>
                      {isFetchingPincode ? "Fetching..." : (branchToEdit ? "Save Changes" : "Add Branch")}
                  </Button>
              </DialogFooter>
          </form>
      </Form>
    </>
  )
}
