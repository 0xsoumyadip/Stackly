"use client";

import { AuthContext } from "@/lib/auth-context";
import { useContext } from "react";

export function useAuth() {
    const context = useContext(AuthContext);

    if(!context) {
        throw Error(
            "useAuth must be used within an AuthProvider"
        )
    }

    return context;
}