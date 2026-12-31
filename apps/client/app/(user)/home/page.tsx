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
        <div className="flex justify-between items-center">
            <h1 className="text-4xl text-bold p-4">Welcome {session.user.username}</h1>
            <CreateProjectButton/>
        </div>
    )
}