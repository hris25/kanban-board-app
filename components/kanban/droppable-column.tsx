"use client"

import type React from "react"
import { useState } from "react"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Plus } from "lucide-react"
import type { Column as ColumnType, Task } from "@/lib/types"
import { DraggableTaskCard } from "./draggable-task-card"
import { ColumnHeader } from "./column-header"

interface DroppableColumnProps {
  column: ColumnType
  onAddTask?: (columnId: string) => void
  onEditTask?: (task: Task) => void
  onTaskClick?: (task: Task) => void
  onMoveTask?: (taskId: string, newColumnId: string, newPosition: number, sourceColumnId: string) => void
  onEditColumn?: (columnId: string, title: string) => void
  onDeleteColumn?: (columnId: string) => void
  onMoveColumn?: (columnId: string, direction: "left" | "right") => void
  canMoveLeft?: boolean
  canMoveRight?: boolean
}

export function DroppableColumn({
  column,
  onAddTask,
  onEditTask,
  onTaskClick,
  onMoveTask,
  onEditColumn,
  onDeleteColumn,
  onMoveColumn,
  canMoveLeft = false,
  canMoveRight = false,
}: DroppableColumnProps) {
  const [isDragOver, setIsDragOver] = useState(false)
  const [dragOverPosition, setDragOverPosition] = useState<number | null>(null)

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault()
    e.dataTransfer.dropEffect = "move"
    setIsDragOver(true)
  }

  const handleDragLeave = (e: React.DragEvent) => {
    // Only set drag over to false if we're leaving the column entirely
    if (!e.currentTarget.contains(e.relatedTarget as Node)) {
      setIsDragOver(false)
      setDragOverPosition(null)
    }
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragOver(false)
    setDragOverPosition(null)

    try {
      const dragData = JSON.parse(e.dataTransfer.getData("text/plain"))
      const { taskId, sourceColumnId } = dragData

      // Calculate drop position (at the end of the column)
      const newPosition = column.tasks.length

      onMoveTask?.(taskId, column.id, newPosition, sourceColumnId)
    } catch (error) {
      console.error("Error handling column drop:", error)
    }
  }

  return (
    <div className="flex flex-col w-80 flex-shrink-0">
      <Card
        className={`h-full transition-all duration-200 ${isDragOver ? "border-primary border-2 bg-primary/5" : ""}`}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
      >
        <ColumnHeader
          column={column}
          onAddTask={onAddTask || (() => {})}
          onEditColumn={onEditColumn || (() => {})}
          onDeleteColumn={onDeleteColumn || (() => {})}
          onMoveColumn={onMoveColumn || (() => {})}
          canMoveLeft={canMoveLeft}
          canMoveRight={canMoveRight}
        />

        <CardContent className="flex-1 space-y-3 max-h-[calc(100vh-200px)] overflow-y-auto">
          {column.tasks.length === 0 && isDragOver && (
            <div className="border-2 border-dashed border-primary/50 rounded-lg p-8 text-center">
              <p className="text-sm text-muted-foreground">Drop task here</p>
            </div>
          )}

          {column.tasks
            .sort((a, b) => a.position - b.position)
            .map((task, index) => (
              <div key={task.id}>
                {dragOverPosition === index && (
                  <div className="h-2 bg-primary/20 rounded-full mb-3 transition-all duration-200" />
                )}
                <DraggableTaskCard task={task} onEdit={onEditTask} onClick={() => onTaskClick?.(task)} />
              </div>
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
