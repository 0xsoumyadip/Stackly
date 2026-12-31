import OAuth from "@/components/oauth.tsx";

export default function SignUp () {
    return (
        <div className="h-screen flex justify-center items-center">
            <div>
                <div className="border-2 px-30 py-3 cursor-pointer rounded-2xl border-blue-500 bg-blue-500 text-white mb-4">
                <OAuth action="SignUp" provider={"Google" as unknown as "string"} />
            </div>
            <div className="border-2 px-30 py-3 cursor-pointer rounded-2xl border-blue-500 bg-blue-500 text-white">
                <OAuth action="SignUp" provider={"Google" as unknown as "string"} />
            </div>
            </div>
        </div>
    )
}