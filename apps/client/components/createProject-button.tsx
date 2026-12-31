"use client";

import { Button } from "@repo/ui/components/button";
import { Plus } from "lucide-react";
import { useState } from "react";
import CreateProjectDialog from "./projectDialog";

export function CreateProjectButton() {

    const [open, setOpen] = useState(false);

    return (
        <div>
            <Button onClick={() => setOpen(!open)} className="p-4 ml-5 rounded-2xl bg-gray-400">
                <Plus/>
            </Button>

            <CreateProjectDialog open={open} onOpenChange={setOpen} />
        </div>
    )
}