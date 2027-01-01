import { CreateProjectButton } from "@/components/createProject-button";
import { auth } from "auth"
import { headers } from "next/headers"
import { redirect } from "next/navigation";


export const instant = false;

export default async function Home() {

    const session = await auth.api.getSession({
        headers: await headers()
    });

    if(!session) {
        redirect("/signin");
    }

    return (
        <div className="mx-auto flex flex-col justify-between p-8 gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="space-y-1">
                <p className="text-sm font-medium text-muted-foreground">Wolcome Back</p>
            <h1 className=" font-sans text-3xl font-semibold tracking-tight text-foreground">{session.user.username}</h1>
            </div>
            <CreateProjectButton/>
        </div>
    )
}