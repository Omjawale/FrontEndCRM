"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";

export default function AuthCallback() {
    const router = useRouter();

    useEffect(() => {
        const handleCallback = async () => {
            try {
                // Get the session after email confirmation
                const { data: { session }, error: sessionError } = await supabase.auth.getSession();

                if (sessionError) throw sessionError;
                if (!session) {
                    router.push("/login");
                    return;
                }

                // Check if profile already exists
                const { data: existingProfile } = await supabase
                    .from('profiles')
                    .select('id')
                    .eq('id', session.user.id)
                    .single();

                // If profile doesn't exist, create it from user metadata
                if (!existingProfile) {
                    const metadata = session.user.user_metadata;

                    // Create profile
                    const { error: profileError } = await supabase.from('profiles').insert({
                        id: session.user.id,
                        first_name: metadata.first_name,
                        last_name: metadata.last_name,
                        email: session.user.email,
                        whatsapp_number: metadata.whatsapp_number
                    });

                    if (profileError) {
                        console.error("Error creating profile:", profileError);
                    }

                    // Create business if metadata exists
                    if (metadata.business_name) {
                        const { error: businessError } = await supabase.from('businesses').insert({
                            profile_id: session.user.id,
                            business_name: metadata.business_name,
                            industry: metadata.industry,
                            age_of_business: metadata.age_of_business,
                            team_size: metadata.team_size,
                            pincode: metadata.pincode
                        });

                        if (businessError) {
                            console.error("Error creating business:", businessError);
                        }
                    }
                }

                // Redirect to dashboard
                router.push("/");
            } catch (error) {
                console.error("Callback error:", error);
                router.push("/login");
            }
        };

        handleCallback();
    }, [router]);

    return (
        <div className="flex min-h-screen items-center justify-center">
            <div className="text-center">
                <h2 className="text-2xl font-semibold mb-2">Confirming your account...</h2>
                <p className="text-muted-foreground">Please wait while we set up your profile.</p>
            </div>
        </div>
    );
}
