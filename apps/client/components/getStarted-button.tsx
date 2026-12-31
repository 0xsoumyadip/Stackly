"use client";

import { useAuth } from "@/hooks/use-auth";
import Link from "next/link";

export function GetStartedButton() {

    const { session } = useAuth();

    const destination = session ? "/home" : "signin";

    return (
        <Link href={destination} className="bg-gray-500 px-3 py-2 rounded-2xl text-white">
            { session ? "Open Workspace" : "Get Started"}
        </Link>
    )
}