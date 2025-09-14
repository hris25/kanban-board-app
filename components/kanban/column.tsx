"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Plus, MoreHorizontal } from "lucide-react"
import type { Column as ColumnType, Task } from "@/lib/types"
import { TaskCard } from "./task-card"

interface ColumnProps {
  column: ColumnType
  onAddTask?: (columnId: string) => void
  onEditTask?: (task: Task) => void
  onTaskClick?: (task: Task) => void
}

export function Column({ column, onAddTask, onEditTask, onTaskClick }: ColumnProps) {
  return (
    <div className="flex flex-col w-80 flex-shrink-0">
      <Card className="h-full">
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full" style={{ backgroundColor: column.color || "#64748b" }} />
              <CardTitle className="text-sm font-medium">{column.title}</CardTitle>
              <span className="text-xs text-muted-foreground bg-muted px-2 py-0.5 rounded-full">
                {column.tasks.length}
              </span>
            </div>
            <Button variant="ghost" size="sm" className="h-6 w-6 p-0">
              <MoreHorizontal className="h-3 w-3" />
            </Button>
          </div>
        </CardHeader>
        <CardContent className="flex-1 space-y-3 max-h-[calc(100vh-200px)] overflow-y-auto">
          {column.tasks
            .sort((a, b) => a.position - b.position)
            .map((task) => (
              <TaskCard key={task.id} task={task} onEdit={onEditTask} onClick={() => onTaskClick?.(task)} />
            ))}

          <Button
            variant="ghost"
            className="w-full justify-start text-muted-foreground hover:text-foreground"
            onClick={() => onAddTask?.(column.id)}
          >
            <Plus className="h-4 w-4 mr-2" />
            Add a task
          </Button>
        </CardContent>
      </Card>
    </div>
  )
}
