"use client";

import { Session, User, useSession } from "auth/client";
import React, { createContext } from "react";

interface AuthContextType {
    user: User | null;
    session: Session | null;
    isLoading: boolean;
    isAuthenticated: boolean;
    error: Error | null;
    refetch: () => Promise<void>
}

export const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({children}: {children: React.ReactNode}) {
    const { data: session, isPending, error, refetch } = useSession();

    const value: AuthContextType = {
        user: session?.user ?? null,
        session,
        isLoading: isPending,
        isAuthenticated: !!session,
        error: error,
        refetch: async () => {
            await refetch();
        }
    }

    return (
        <AuthContext.Provider value={value}>
            {children}
        </AuthContext.Provider>
    )
}