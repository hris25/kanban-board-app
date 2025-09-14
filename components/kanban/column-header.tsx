"use client"

import type React from "react"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Badge } from "@/components/ui/badge"
import { MoreHorizontal, Edit2, Trash2, Plus, ArrowLeft, ArrowRight } from "lucide-react"
import type { Column } from "@/lib/types"

interface ColumnHeaderProps {
  column: Column
  onAddTask: (columnId: string) => void
  onEditColumn: (columnId: string, title: string) => void
  onDeleteColumn: (columnId: string) => void
  onMoveColumn: (columnId: string, direction: "left" | "right") => void
  canMoveLeft: boolean
  canMoveRight: boolean
}

export function ColumnHeader({
  column,
  onAddTask,
  onEditColumn,
  onDeleteColumn,
  onMoveColumn,
  canMoveLeft,
  canMoveRight,
}: ColumnHeaderProps) {
  const [isEditing, setIsEditing] = useState(false)
  const [editTitle, setEditTitle] = useState(column.title)

  const handleSaveEdit = () => {
    if (editTitle.trim() && editTitle !== column.title) {
      onEditColumn(column.id, editTitle.trim())
    }
    setIsEditing(false)
    setEditTitle(column.title)
  }

  const handleCancelEdit = () => {
    setIsEditing(false)
    setEditTitle(column.title)
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      handleSaveEdit()
    } else if (e.key === "Escape") {
      handleCancelEdit()
    }
  }

  return (
    <div className="flex items-center justify-between p-4 border-b">
      <div className="flex items-center gap-2 flex-1">
        {isEditing ? (
          <Input
            value={editTitle}
            onChange={(e) => setEditTitle(e.target.value)}
            onBlur={handleSaveEdit}
            onKeyDown={handleKeyDown}
            className="text-sm font-semibold h-8"
            autoFocus
          />
        ) : (
          <h3 className="text-sm font-semibold text-foreground">{column.title}</h3>
        )}
        <Badge variant="secondary" className="text-xs">
          {column.tasks.length}
        </Badge>
      </div>

      <div className="flex items-center gap-1">
        <Button variant="ghost" size="sm" onClick={() => onAddTask(column.id)} className="h-8 w-8 p-0">
          <Plus className="h-4 w-4" />
        </Button>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
              <MoreHorizontal className="h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem onClick={() => onAddTask(column.id)}>
              <Plus className="mr-2 h-4 w-4" />
              Add task
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={() => setIsEditing(true)}>
              <Edit2 className="mr-2 h-4 w-4" />
              Edit column
            </DropdownMenuItem>
            {canMoveLeft && (
              <DropdownMenuItem onClick={() => onMoveColumn(column.id, "left")}>
                <ArrowLeft className="mr-2 h-4 w-4" />
                Move left
              </DropdownMenuItem>
            )}
            {canMoveRight && (
              <DropdownMenuItem onClick={() => onMoveColumn(column.id, "right")}>
                <ArrowRight className="mr-2 h-4 w-4" />
                Move right
              </DropdownMenuItem>
            )}
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={() => onDeleteColumn(column.id)} className="text-red-600 focus:text-red-600">
              <Trash2 className="mr-2 h-4 w-4" />
              Delete column
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </div>
  )
}
