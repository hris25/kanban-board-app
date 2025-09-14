"use client"

import { useState, useEffect, useMemo } from "react"
import { BoardHeader } from "./board-header"
import { DroppableColumn } from "./droppable-column"
import { AddColumnDialog } from "./add-column-dialog"
import { TaskDialog } from "../tasks/task-dialog"
import { TaskDetailDialog } from "../tasks/task-detail-dialog"
import { useBoardData } from "@/lib/hooks/use-board-data"
import { createClient } from "@/lib/supabase/client"
import type { Task, User } from "@/lib/types"

export function KanbanBoard() {
  const { board, columns, tasks, members, loading, error, refetch } = useBoardData()
  const [currentUser, setCurrentUser] = useState<User | null>(null)

  // Search and filter state
  const [searchQuery, setSearchQuery] = useState("")
  const [filterType, setFilterType] = useState("all")

  // Dialog state
  const [taskDialogOpen, setTaskDialogOpen] = useState(false)
  const [taskDetailDialogOpen, setTaskDetailDialogOpen] = useState(false)
  const [editingTask, setEditingTask] = useState<Task | undefined>()
  const [selectedTask, setSelectedTask] = useState<Task | undefined>()
  const [selectedColumnId, setSelectedColumnId] = useState<string>("")

  const supabase = createClient()

  useEffect(() => {
    const getCurrentUser = async () => {
      const {
        data: { user },
      } = await supabase.auth.getUser()

      if (user) {
        const { data: profile } = await supabase.from("profiles").select("*").eq("id", user.id).single()

        if (profile) {
          setCurrentUser({
            id: profile.id,
            name: profile.full_name || profile.email,
            email: profile.email,
            avatar: profile.avatar_url,
            role: profile.role,
          })
        }
      }
    }

    getCurrentUser()
  }, [supabase])

  // Filter and search tasks
  const filteredTasks = useMemo(() => {
    let filtered = tasks

    // Apply search filter
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase()
      filtered = filtered.filter(
        (task) =>
          task.title.toLowerCase().includes(query) ||
          task.description?.toLowerCase().includes(query) ||
          task.tags.some((tag) => tag.name.toLowerCase().includes(query)),
      )
    }

    // Apply type filter
    switch (filterType) {
      case "my-tasks":
        filtered = filtered.filter((task) => task.assigneeId === currentUser?.id)
        break
      case "high-priority":
        filtered = filtered.filter((task) => task.priority === "high" || task.priority === "urgent")
        break
      case "due-today":
        const today = new Date().toDateString()
        filtered = filtered.filter((task) => task.dueDate && new Date(task.dueDate).toDateString() === today)
        break
      case "overdue":
        const now = new Date()
        filtered = filtered.filter((task) => task.dueDate && new Date(task.dueDate) < now && task.status !== "done")
        break
    }

    return filtered
  }, [tasks, searchQuery, filterType, currentUser?.id])

  // Create filtered columns with filtered tasks
  const filteredColumns = useMemo(() => {
    return columns.map((column) => ({
      ...column,
      tasks: filteredTasks.filter((task) => task.columnId === column.id),
    }))
  }, [columns, filteredTasks])

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="flex items-center justify-center h-64">
        <p className="text-red-500">{error}</p>
      </div>
    )
  }

  if (!board) {
    return (
      <div className="flex items-center justify-center h-64">
        <p className="text-muted-foreground">No board found</p>
      </div>
    )
  }

  const handleAddTask = (columnId?: string) => {
    setSelectedColumnId(columnId || filteredColumns[0]?.id || "")
    setEditingTask(undefined)
    setTaskDialogOpen(true)
  }

  const handleEditTask = (task: Task) => {
    setEditingTask(task)
    setSelectedColumnId("")
    setTaskDialogOpen(true)
  }

  const handleTaskClick = (task: Task) => {
    setSelectedTask(task)
    setTaskDetailDialogOpen(true)
  }

  const handleAddColumn = async (title: string) => {
    try {
      const maxPosition = Math.max(...columns.map((col) => col.position), -1)

      const { error } = await supabase.from("columns").insert({
        board_id: board.id,
        title,
        position: maxPosition + 1,
      })

      if (error) throw error
      refetch()
    } catch (error) {
      console.error("Error adding column:", error)
    }
  }

  const handleEditColumn = async (columnId: string, title: string) => {
    try {
      const { error } = await supabase.from("columns").update({ title }).eq("id", columnId)

      if (error) throw error
      refetch()
    } catch (error) {
      console.error("Error editing column:", error)
    }
  }

  const handleDeleteColumn = async (columnId: string) => {
    try {
      // First, delete all tasks in the column
      const { error: tasksError } = await supabase.from("tasks").delete().eq("column_id", columnId)

      if (tasksError) throw tasksError

      // Then delete the column
      const { error: columnError } = await supabase.from("columns").delete().eq("id", columnId)

      if (columnError) throw columnError
      refetch()
    } catch (error) {
      console.error("Error deleting column:", error)
    }
  }

  const handleMoveColumn = async (columnId: string, direction: "left" | "right") => {
    try {
      const sortedColumns = [...columns].sort((a, b) => a.position - b.position)
      const currentIndex = sortedColumns.findIndex((col) => col.id === columnId)

      if (currentIndex === -1) return

      const targetIndex = direction === "left" ? currentIndex - 1 : currentIndex + 1

      if (targetIndex < 0 || targetIndex >= sortedColumns.length) return

      // Swap positions
      const currentColumn = sortedColumns[currentIndex]
      const targetColumn = sortedColumns[targetIndex]

      const { error } = await supabase.from("columns").upsert([
        { id: currentColumn.id, position: targetColumn.position },
        { id: targetColumn.id, position: currentColumn.position },
      ])

      if (error) throw error
      refetch()
    } catch (error) {
      console.error("Error moving column:", error)
    }
  }

  const handleSaveTask = async (taskData: Partial<Task>) => {
    try {
      if (editingTask) {
        // Update existing task
        const { error } = await supabase
          .from("tasks")
          .update({
            title: taskData.title,
            description: taskData.description,
            priority: taskData.priority,
            assigned_to: taskData.assigneeId,
            due_date: taskData.dueDate,
          })
          .eq("id", editingTask.id)

        if (error) throw error
      } else {
        // Create new task
        const maxPosition = Math.max(
          ...(filteredColumns.find((col) => col.id === selectedColumnId)?.tasks.map((t) => t.position) || [0]),
        )

        const { error } = await supabase.from("tasks").insert({
          column_id: selectedColumnId,
          title: taskData.title!,
          description: taskData.description,
          priority: taskData.priority!,
          assigned_to: taskData.assigneeId,
          due_date: taskData.dueDate,
          position: maxPosition + 1,
          created_by: currentUser?.id,
        })

        if (error) throw error
      }

      refetch()
      setTaskDialogOpen(false)
    } catch (error) {
      console.error("Error saving task:", error)
    }
  }

  const handleDeleteTask = async (taskId: string) => {
    try {
      const { error } = await supabase.from("tasks").delete().eq("id", taskId)

      if (error) throw error

      refetch()
      setTaskDetailDialogOpen(false)
    } catch (error) {
      console.error("Error deleting task:", error)
    }
  }

  return (
    <div className="h-full">
      <BoardHeader
        board={board}
        tasks={filteredTasks}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        filterType={filterType}
        onFilterChange={setFilterType}
        onAddTask={() => handleAddTask()}
      />

      <div className="flex gap-6 overflow-x-auto pb-6">
        {filteredColumns
          .sort((a, b) => a.position - b.position)
          .map((column, index) => (
            <DroppableColumn
              key={column.id}
              column={column}
              onAddTask={handleAddTask}
              onEditTask={handleEditTask}
              onTaskClick={handleTaskClick}
              onMoveTask={() => {}} // TODO: Implement drag and drop with Supabase
              onEditColumn={handleEditColumn}
              onDeleteColumn={handleDeleteColumn}
              onMoveColumn={handleMoveColumn}
              canMoveLeft={index > 0}
              canMoveRight={index < filteredColumns.length - 1}
            />
          ))}

        <AddColumnDialog onAddColumn={handleAddColumn} />
      </div>

      {/* Task Dialog */}
      <TaskDialog
        open={taskDialogOpen}
        onOpenChange={setTaskDialogOpen}
        task={editingTask}
        columnId={selectedColumnId}
        onSave={handleSaveTask}
        members={members}
      />

      {/* Task Detail Dialog */}
      {selectedTask && (
        <TaskDetailDialog
          open={taskDetailDialogOpen}
          onOpenChange={setTaskDetailDialogOpen}
          task={selectedTask}
          onEdit={handleEditTask}
          onDelete={handleDeleteTask}
        />
      )}
    </div>
  )
}
