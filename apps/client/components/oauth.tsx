"use client";

import { Button } from "@repo/ui/components/button";
import { useState } from "react";
import { authClient } from "auth/client";
import { toast } from "@repo/ui/components/sonner";


export default function OAuth({ action, provider }: { action: string, provider: "string" }) {

    const [isPending, setIsPending] = useState(false);

    async function handleClick() {
        await authClient.signIn.social({
            provider,
            callbackURL: "/callback",
            fetchOptions: {
                onRequest: () => {
                    setIsPending(true);
                },
                onResponse: () => {
                    setIsPending(false);
                },
                onError: (err) => {
                    toast.error(err.error.message);
                }
            }
        })
    }

    return (
        <Button type="button" onClick={handleClick} disabled={isPending} className="h-10 w-full justify-between">{action} with {provider}</Button>
    )
}