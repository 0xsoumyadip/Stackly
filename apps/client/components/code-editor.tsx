"use client";

import { projectService } from "@/services/projcet.service";
import { Editor } from "@monaco-editor/react";
import { toast } from "@repo/ui/components/sonner";
import { useQuery } from "@tanstack/react-query";
import { useParams } from "next/navigation";

export function CodeEditor() {

    const id = useParams<{projcetId: string}>();

    const { data, isPending, error } = useQuery({
        queryKey: ["project", id],
        queryFn: async () =>{
            const res = await projectService.getProject(id.projcetId);

            return res.data.project;
        },
        enabled: !!id
    });

    if(error){
        toast.error(error.message);
    }

    return (
        <>
            <Editor
                height="100%"
                width="100%"
                language={data.language}
                theme="vs-light"
                defaultValue={`function hello() {
  console.log("Hello World!");
}`}
                options={{
                    fontSize: 14,
                    minimap: {
                        enabled: false,
                    },
                    automaticLayout: true,
                    scrollBeyondLastLine: false,
                    padding: {
                        top: 16,
                    },
                }}
            />
        </>
    )
}