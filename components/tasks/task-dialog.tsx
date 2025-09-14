"use client"

import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { TaskForm } from "./task-form"
import type { Task } from "@/lib/types"

interface TaskDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  task?: Task
  columnId?: string
  onSave: (taskData: Partial<Task>) => void
}

export function TaskDialog({ open, onOpenChange, task, columnId, onSave }: TaskDialogProps) {
  const handleSave = (taskData: Partial<Task>) => {
    onSave(taskData)
    onOpenChange(false)
  }

  const handleCancel = () => {
    onOpenChange(false)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{task ? "Edit Task" : "Create New Task"}</DialogTitle>
        </DialogHeader>
        <TaskForm task={task} columnId={columnId} onSave={handleSave} onCancel={handleCancel} />
      </DialogContent>
    </Dialog>
  )
}
