"use client";

import { Button } from "@repo/ui/components/button";
import { useState } from "react";
import { authClient } from "auth/client";
import { toast } from "@repo/ui/components/sonner";

type OAuthProvider = "google" | "github";

export default function OAuth({ action, provider, signUp }: { action: string, provider: OAuthProvider, signUp: boolean }) {

    const [isPending, setIsPending] = useState(false);
    const errorDestination = signUp ? "/home" : "/signin"

    async function handleClick() {
        const {error } = await authClient.signIn.social({
            provider,
            callbackURL: "/",
            errorCallbackURL: errorDestination,
            fetchOptions: {
                onRequest: () => {
                    setIsPending(true);
                },
                onResponse: () => {
                    setIsPending(false);
                }
            }
        });

        if(error) {
            toast.error(error.message ?? "Failed to sign in");
        }
    }

    return (
        <Button type="button" onClick={handleClick} disabled={isPending} className="h-10 w-full justify-between">{action} with {provider}</Button>
    )
}