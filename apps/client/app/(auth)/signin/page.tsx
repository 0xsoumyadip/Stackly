import OAuth from "../../../components/oauth";

export default function SignIn() {
    return (
        <div className="h-screen flex justify-center items-center">
            <div>
                <div className="border-2 px-30 py-3 cursor-pointer rounded-2xl border-blue-500 bg-blue-500 text-white mb-4">
                    <OAuth action="SignUP" provider={"Google" as unknown as "string"} />
                </div>
                <div className="border-2 px-30 py-3 cursor-pointer rounded-2xl border-blue-500 bg-blue-500 text-white">
                    Sign In With Github
                </div>
            </div>
        </div>
    )
}