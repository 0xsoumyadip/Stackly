import { Sidebar } from "@/components/sideBar";
import { auth } from "auth";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import React from "react";

export const instant = false;

export default async function homeLayout({children}: {children: React.ReactNode}) {

    const session = await auth.api.getSession({
        headers: await headers()
    });

    if(!session) {
        redirect("/signin");
    }

    return (
        <div className="min-h-screen flex">
            <Sidebar />
            <main className="flex-1 min-w-0">
                {children}
            </main>
        </div>
    )
}