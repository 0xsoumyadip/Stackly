"use client";

import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@repo/ui/components/dialog";
import { Label } from "@repo/ui/components/label";
import { Input } from "@repo/ui/components/input";
import { Button } from "@repo/ui/components/button";
import { useState, type FormEvent } from "react";

interface CreateProjectDialogProps {
    open: boolean,
    onOpenChange: (open: boolean) => void
}

export default function CreateProjectDialog({open, onOpenChange}: CreateProjectDialogProps) {

    const [name, setName] = useState("");
    const [language, setLanguage] = useState("");

    async function handleSubmit(e: FormEvent<HTMLFormElement>) {
        e.preventDefault();
        onOpenChange(false);
    }

    return ( 
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Create a new project</DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="name">Project Name</Label>
            <Input
              id="name"
              placeholder="Enter project name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </div>

           <div className="space-y-2">
            <Label htmlFor="language">Language Name</Label>
            <Input
              id="language"
              placeholder="Enter language name"
              value={language}
              onChange={(e) => setLanguage(e.target.value)}
              required
            />
          </div>

          <Button type="submit" className="w-full">
            Create
          </Button>
        </form>
      </DialogContent>
    </Dialog>
    )
}