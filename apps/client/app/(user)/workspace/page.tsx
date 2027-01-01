import { CodeEditor } from "@/components/code-editor";

export default function WorkSpace() {
    return (
        <div className="h-screen w-full">
            <CodeEditor language="typescript"/>
        </div>
    )
}