"use client"

import type React from "react"

import { useState } from "react"
import { Card, CardContent, CardHeader } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { Calendar, MessageCircle, Paperclip, MoreHorizontal, GripVertical } from "lucide-react"
import type { Task } from "@/lib/types"
import { format } from "date-fns"

interface DraggableTaskCardProps {
  task: Task
  onEdit?: (task: Task) => void
  onClick?: () => void
  isDragging?: boolean
}

const priorityColors = {
  low: "bg-green-100 text-green-800 border-green-200",
  medium: "bg-blue-100 text-blue-800 border-blue-200",
  high: "bg-orange-100 text-orange-800 border-orange-200",
  urgent: "bg-red-100 text-red-800 border-red-200",
}

export function DraggableTaskCard({ task, onEdit, onClick, isDragging }: DraggableTaskCardProps) {
  const [isDragOver, setIsDragOver] = useState(false)
  const isOverdue = task.dueDate && task.dueDate < new Date() && task.status !== "done"

  const handleDragStart = (e: React.DragEvent) => {
    e.dataTransfer.setData(
      "text/plain",
      JSON.stringify({
        taskId: task.id,
        sourceColumnId: task.columnId,
        sourcePosition: task.position,
      }),
    )
    e.dataTransfer.effectAllowed = "move"
  }

  const handleDragEnd = () => {
    setIsDragOver(false)
  }

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault()
    e.dataTransfer.dropEffect = "move"
    setIsDragOver(true)
  }

  const handleDragLeave = () => {
    setIsDragOver(false)
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragOver(false)

    try {
      const dragData = JSON.parse(e.dataTransfer.getData("text/plain"))
      const { taskId, sourceColumnId } = dragData

      // Only handle drop if it's a different task
      if (taskId !== task.id) {
        // Dispatch move task action to position before this task
        const event = new CustomEvent("moveTask", {
          detail: {
            taskId,
            newColumnId: task.columnId,
            newPosition: task.position,
            sourceColumnId,
          },
        })
        window.dispatchEvent(event)
      }
    } catch (error) {
      console.error("Error handling drop:", error)
    }
  }

  return (
    <Card
      className={`cursor-pointer hover:shadow-md transition-all duration-200 group ${
        isDragging ? "opacity-50 rotate-2 scale-105" : ""
      } ${isDragOver ? "border-primary border-2 bg-primary/5" : ""}`}
      draggable
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      onClick={onClick}
    >
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between">
          <div className="flex items-start gap-2 flex-1">
            <GripVertical className="h-4 w-4 text-muted-foreground/50 mt-0.5 opacity-0 group-hover:opacity-100 transition-opacity cursor-grab active:cursor-grabbing" />
            <h3 className="font-medium text-sm leading-tight line-clamp-2 flex-1">{task.title}</h3>
          </div>
          <Button
            variant="ghost"
            size="sm"
            className="opacity-0 group-hover:opacity-100 transition-opacity h-6 w-6 p-0"
            onClick={(e) => {
              e.stopPropagation()
              onEdit?.(task)
            }}
          >
            <MoreHorizontal className="h-3 w-3" />
          </Button>
        </div>
        {task.description && <p className="text-xs text-muted-foreground line-clamp-2 mt-1 ml-6">{task.description}</p>}
      </CardHeader>
      <CardContent className="pt-0 space-y-3">
        {/* Tags */}
        {task.tags.length > 0 && (
          <div className="flex flex-wrap gap-1">
            {task.tags.slice(0, 2).map((tag) => (
              <Badge
                key={tag.id}
                variant="secondary"
                className="text-xs px-2 py-0.5"
                style={{ backgroundColor: `${tag.color}20`, color: tag.color, borderColor: `${tag.color}40` }}
              >
                {tag.name}
              </Badge>
            ))}
            {task.tags.length > 2 && (
              <Badge variant="secondary" className="text-xs px-2 py-0.5">
                +{task.tags.length - 2}
              </Badge>
            )}
          </div>
        )}

        {/* Priority Badge */}
        <div className="flex items-center justify-between">
          <Badge variant="outline" className={`text-xs px-2 py-0.5 ${priorityColors[task.priority]}`}>
            {task.priority.charAt(0).toUpperCase() + task.priority.slice(1)}
          </Badge>
        </div>

        {/* Due Date */}
        {task.dueDate && (
          <div className="flex items-center gap-1 text-xs">
            <Calendar className="h-3 w-3" />
            <span className={isOverdue ? "text-red-600 font-medium" : "text-muted-foreground"}>
              {format(task.dueDate, "MMM d")}
            </span>
          </div>
        )}

        {/* Footer */}
        <div className="flex items-center justify-between pt-2">
          <div className="flex items-center gap-2">
            {task.comments.length > 0 && (
              <div className="flex items-center gap-1 text-xs text-muted-foreground">
                <MessageCircle className="h-3 w-3" />
                <span>{task.comments.length}</span>
              </div>
            )}
            {task.attachments.length > 0 && (
              <div className="flex items-center gap-1 text-xs text-muted-foreground">
                <Paperclip className="h-3 w-3" />
                <span>{task.attachments.length}</span>
              </div>
            )}
          </div>

          {task.assignee && (
            <Avatar className="h-6 w-6">
              <AvatarImage src={task.assignee.avatar || "/placeholder.svg"} alt={task.assignee.name} />
              <AvatarFallback className="text-xs">
                {task.assignee.name
                  .split(" ")
                  .map((n) => n[0])
                  .join("")}
              </AvatarFallback>
            </Avatar>
          )}
        </div>
      </CardContent>
    </Card>
  )
}
