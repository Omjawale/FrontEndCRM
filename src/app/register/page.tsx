"use client";

import { useState, useEffect, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useForm, FormProvider } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import type { UserProfile } from "@/lib/types";
import { supabase } from "@/lib/supabase";

const accountSchema = z.object({
  firstName: z.string().min(1, "First name is required"),
  lastName: z.string().min(1, "Last name is required"),
  whatsappNumber: z.string().min(10, "Invalid WhatsApp number"),
  email: z.string().email("Invalid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

const businessSchema = z.object({
  businessName: z.string().min(1, "Business name is required"),
  industry: z.string().min(1, "Industry is required"),
  ageOfBusiness: z.string().min(1, "Age of business is required"),
  teamSize: z.string().min(1, "Team size is required"),
  pincode: z.string().min(6, "A valid 6-digit pincode is required"),
});

type AccountFormValues = z.infer<typeof accountSchema>;
type BusinessFormValues = z.infer<typeof businessSchema>;

function RegisterStep1({ onAccountSubmit, loading }: { onAccountSubmit: (data: AccountFormValues) => void, loading: boolean }) {
  const accountForm = useForm<AccountFormValues>({
    resolver: zodResolver(accountSchema),
    defaultValues: {
      firstName: "",
      lastName: "",
      whatsappNumber: "",
      email: "",
      password: "",
    },
  });

  return (
    <div>
      <h2 className="text-xl font-semibold text-center mb-4">Register New Account</h2>
      <FormProvider {...accountForm}>
        <Form {...accountForm}>
          <form onSubmit={accountForm.handleSubmit(onAccountSubmit)} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={accountForm.control}
                name="firstName"
                render={({ field }) => (
                  <FormItem>
                    <FormControl>
                      <Input placeholder="First Name" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={accountForm.control}
                name="lastName"
                render={({ field }) => (
                  <FormItem>
                    <FormControl>
                      <Input placeholder="Last Name" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            <FormField
              control={accountForm.control}
              name="whatsappNumber"
              render={({ field }) => (
                <FormItem>
                  <FormControl>
                    <Input placeholder="Enter WhatsApp Number" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={accountForm.control}
              name="email"
              render={({ field }) => (
                <FormItem>
                  <FormControl>
                    <Input type="email" placeholder="Enter Official Email" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={accountForm.control}
              name="password"
              render={({ field }) => (
                <FormItem>
                  <FormControl>
                    <Input type="password" placeholder="Create a Password" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <Button type="submit" className="w-full" disabled={loading}>
              {loading ? "Creating Account..." : "Create Account & Proceed"}
            </Button>
          </form>
        </Form>
      </FormProvider>
    </div>
  );
}

function RegisterStep2({ onBusinessSubmit, loading }: { onBusinessSubmit: (data: BusinessFormValues) => void, loading: boolean }) {
  const businessForm = useForm<BusinessFormValues>({
    resolver: zodResolver(businessSchema),
    defaultValues: {
      businessName: "",
      industry: "",
      ageOfBusiness: "",
      teamSize: "",
      pincode: "",
    }
  });

  return (
    <div>
      <h2 className="text-xl font-semibold text-center mb-4">Business Information</h2>
      <FormProvider {...businessForm}>
        <Form {...businessForm}>
          <form onSubmit={businessForm.handleSubmit(onBusinessSubmit)} className="space-y-4">
            <FormField
              control={businessForm.control}
              name="businessName"
              render={({ field }) => (
                <FormItem>
                  <FormControl>
                    <Input placeholder="Business Name" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={businessForm.control}
              name="industry"
              render={({ field }) => (
                <FormItem>
                  <FormControl>
                    <Input placeholder="Industry" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={businessForm.control}
              name="ageOfBusiness"
              render={({ field }) => (
                <FormItem>
                  <FormControl>
                    <Input placeholder="Age of Business" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={businessForm.control}
              name="teamSize"
              render={({ field }) => (
                <FormItem>
                  <FormControl>
                    <Input placeholder="Team Size" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={businessForm.control}
              name="pincode"
              render={({ field }) => (
                <FormItem>
                  <FormControl>
                    <Input placeholder="Pincode" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <Button type="submit" className="w-full" disabled={loading}>
              {loading ? "Submitting..." : "Submit"}
            </Button>
          </form>
        </Form>
      </FormProvider>
      <p className="mt-4 text-center text-xs text-muted-foreground">
        By Clicking on Submit Button You Agrees to Terms and Conditions of Techisaana Pvt. Ltd.
      </p>
    </div>
  );
}

function RegisterComponent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [step, setStep] = useState(1);
  const [userProfile, setUserProfile] = useState<Partial<UserProfile>>({});

  useEffect(() => {
    const stepParam = searchParams.get('step');
    if (stepParam === '2') {
      setStep(2);
    }
  }, [searchParams]);

  const onAccountSubmit = async (data: AccountFormValues) => {
    setLoading(true);
    setUserProfile({
      firstName: data.firstName,
      lastName: data.lastName,
      email: data.email,
      whatsappNumber: data.whatsappNumber,
      password: data.password // Store password temporarily for the next step
    } as any)

    // Just move to next step, no API call yet
    router.push('/register?step=2');
    setLoading(false);
  };

  const onBusinessSubmit = async (data: BusinessFormValues) => {
    setLoading(true);
    const finalProfile = { ...userProfile, ...data };

    try {
      // 1. Sign Up User with all data in metadata
      const { data: authData, error: authError } = await supabase.auth.signUp({
        email: finalProfile.email!,
        password: (finalProfile as any).password,
        options: {
          emailRedirectTo: `${window.location.origin}/auth/callback`,
          data: {
            first_name: finalProfile.firstName,
            last_name: finalProfile.lastName,
            whatsapp_number: finalProfile.whatsappNumber,
            business_name: finalProfile.businessName,
            industry: finalProfile.industry,
            age_of_business: finalProfile.ageOfBusiness,
            team_size: finalProfile.teamSize,
            pincode: finalProfile.pincode,
          }
        }
      });

      if (authError) throw authError;
      if (!authData.user) throw new Error("No user returned from signup");

      // Check if email confirmation is required
      if (authData.session === null) {
        // Email confirmation required - show success message
        toast({
          title: "Registration Successful!",
          description: "Please check your email to confirm your account. After confirmation, you can log in.",
        });
        setLoading(false);
        router.push("/login");
        return;
      }

      // If auto-confirmed (no email confirmation required), create profile and business now
      const { error: profileError } = await supabase.from('profiles').insert({
        id: authData.user.id,
        first_name: finalProfile.firstName,
        last_name: finalProfile.lastName,
        email: finalProfile.email,
        whatsapp_number: finalProfile.whatsappNumber
      });

      if (profileError) {
        console.error("Profile creation error:", profileError);
      }

      const { error: businessError } = await supabase.from('businesses').insert({
        profile_id: authData.user.id,
        business_name: finalProfile.businessName,
        industry: finalProfile.industry,
        age_of_business: finalProfile.ageOfBusiness,
        team_size: finalProfile.teamSize,
        pincode: finalProfile.pincode
      });

      if (businessError) {
        console.error("Business creation error:", businessError);
      }

      toast({
        title: "Registration Successful!",
        description: "Welcome to GrahakkCRM!",
      });

      router.push("/");

    } catch (error: any) {
      console.error(error);

      // Better error messages
      let errorMessage = error.message;
      if (error.message?.includes("rate limit")) {
        errorMessage = "Too many signup attempts. Please wait a few minutes and try again.";
      } else if (error.message?.includes("already registered") || error.message?.includes("User already registered")) {
        errorMessage = "This email is already registered. Please try logging in instead.";
      }

      toast({
        variant: "destructive",
        title: "Registration Failed",
        description: errorMessage,
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-muted/40">
      <Card className="w-full max-w-lg">
        <CardHeader className="text-center">
          <CardTitle className="text-2xl font-bold tracking-tight">GrahakkCRM</CardTitle>
        </CardHeader>
        <CardContent>
          {step === 1 && <RegisterStep1 onAccountSubmit={onAccountSubmit} loading={loading} />}
          {step === 2 && <RegisterStep2 onBusinessSubmit={onBusinessSubmit} loading={loading} />}
        </CardContent>
      </Card>
    </div>
  );
}


export default function RegisterPage() {
  return (
    <Suspense fallback={<div className="flex min-h-screen items-center justify-center">Loading...</div>}>
      <RegisterComponent />
    </Suspense>
  )
}
