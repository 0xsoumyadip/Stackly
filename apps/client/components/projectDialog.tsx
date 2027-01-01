"use client";

import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@repo/ui/components/dialog";
import { Label } from "@repo/ui/components/label";
import { Input } from "@repo/ui/components/input";
import { Button } from "@repo/ui/components/button";
import { useState, type FormEvent } from "react";
import { toast } from "@repo/ui/components/sonner";
import { projectService } from "@/services/projcet.service";
import { sandboxService } from "@/services/sandbox.service";
import { useRouter } from "next/navigation";

interface CreateProjectDialogProps {
  open: boolean,
  onOpenChange: (open: boolean) => void
}

export default function CreateProjectDialog({ open, onOpenChange }: CreateProjectDialogProps) {

  const [name, setName] = useState("");
  const [language, setLanguage] = useState("");
  const router = useRouter();

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    try {
      const project = await projectService.createProject({name, language});
      if(!project.success) {
        toast.error("Project creation failed");
        return;
      }
     
      toast.success("Project created successfully");
      const sandbox = await sandboxService.startSandbox(project.id);
      if(!sandbox.success) {
        toast.error("Sandbox creation failed");
        return;
      }

      toast.success("Sandbox is running");
      router.push(`/workspace/${project.id}`);
    } catch (error) {
      console.error(error);
      toast.error("Create project error");
    }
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