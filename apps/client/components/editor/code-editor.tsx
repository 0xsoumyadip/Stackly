"use client";

import { projectService } from "@/services/projcet.service";
import { Editor } from "@monaco-editor/react";
import { useQuery } from "@tanstack/react-query";
import { useParams } from "next/navigation";

export function CodeEditor() {

    const { projectId } = useParams<{ projectId: string }>();

    const { data: project, isPending, error } = useQuery({
        queryKey: ["project", projectId],
        queryFn: async () => {
            const res = await projectService.getProject(projectId!);

            return res.project;
        },
        enabled: !!projectId
    });

    if (!projectId) {
        return <div>Invalid project id.</div>;
    }

    if (isPending) {
        return <div>Loading project...</div>;
    }

    if (error || !project) {
        return <div>Project not found.</div>;
    }


    return (
        <>
            <Editor
                height="100%"
                width="100%"
                language={project.language}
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