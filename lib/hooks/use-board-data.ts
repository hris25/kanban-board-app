"use client"

import { useState, useEffect } from "react"
import { createClient } from "@/lib/supabase/client"
import type { Board, Column, Task, User } from "@/lib/types"

export interface BoardData {
  board: Board | null
  columns: Column[]
  tasks: Task[]
  members: User[]
  loading: boolean
  error: string | null
}

export function useBoardData(boardId?: string) {
  const [data, setData] = useState<BoardData>({
    board: null,
    columns: [],
    tasks: [],
    members: [],
    loading: true,
    error: null,
  })

  const supabase = createClient()

  useEffect(() => {
    if (!boardId) {
      // Get the first board for the user
      fetchUserBoards()
    } else {
      fetchBoardData(boardId)
    }
  }, [boardId])

  useEffect(() => {
    if (!data.board?.id) return

    const boardId = data.board.id

    // Subscribe to board changes
    const boardChannel = supabase
      .channel(`board-${boardId}`)
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "boards",
          filter: `id=eq.${boardId}`,
        },
        (payload) => {
          console.log("Board change:", payload)
          fetchBoardData(boardId)
        },
      )
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "columns",
          filter: `board_id=eq.${boardId}`,
        },
        (payload) => {
          console.log("Column change:", payload)
          fetchBoardData(boardId)
        },
      )
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "tasks",
        },
        (payload) => {
          console.log("Task change:", payload)
          // Check if this task belongs to our board
          if (payload.new && data.columns.some((col) => col.id === payload.new.column_id)) {
            fetchBoardData(boardId)
          } else if (payload.old && data.columns.some((col) => col.id === payload.old.column_id)) {
            fetchBoardData(boardId)
          }
        },
      )
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "board_members",
          filter: `board_id=eq.${boardId}`,
        },
        (payload) => {
          console.log("Board member change:", payload)
          fetchBoardData(boardId)
        },
      )
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "task_tags",
        },
        (payload) => {
          console.log("Task tag change:", payload)
          // Refresh to get updated tags
          fetchBoardData(boardId)
        },
      )
      .subscribe()

    return () => {
      supabase.removeChannel(boardChannel)
    }
  }, [data.board?.id, data.columns])

  const fetchUserBoards = async () => {
    try {
      const {
        data: { user },
      } = await supabase.auth.getUser()

      if (!user) {
        setData((prev) => ({ ...prev, loading: false, error: "Not authenticated" }))
        return
      }

      // Get boards where user is a member
      const { data: boardMembers, error: membersError } = await supabase
        .from("board_members")
        .select("board_id")
        .eq("user_id", user.id)

      if (membersError) throw membersError

      if (boardMembers && boardMembers.length > 0) {
        // Get the first board
        await fetchBoardData(boardMembers[0].board_id)
      } else {
        // Create a default board for the user
        await createDefaultBoard(user.id)
      }
    } catch (error) {
      console.error("Error fetching user boards:", error)
      setData((prev) => ({ ...prev, loading: false, error: "Failed to fetch boards" }))
    }
  }

  const createDefaultBoard = async (userId: string) => {
    try {
      // Create board
      const { data: board, error: boardError } = await supabase
        .from("boards")
        .insert({
          title: "My First Board",
          description: "Welcome to your first Kanban board!",
          created_by: userId,
        })
        .select()
        .single()

      if (boardError) throw boardError

      // Create default columns
      const defaultColumns = [
        { title: "To Do", position: 0 },
        { title: "In Progress", position: 1 },
        { title: "Review", position: 2 },
        { title: "Done", position: 3 },
      ]

      const { data: columns, error: columnsError } = await supabase
        .from("columns")
        .insert(
          defaultColumns.map((col) => ({
            board_id: board.id,
            title: col.title,
            position: col.position,
          })),
        )
        .select()

      if (columnsError) throw columnsError

      await fetchBoardData(board.id)
    } catch (error) {
      console.error("Error creating default board:", error)
      setData((prev) => ({ ...prev, loading: false, error: "Failed to create board" }))
    }
  }

  const fetchBoardData = async (boardId: string) => {
    try {
      setData((prev) => ({ ...prev, loading: true, error: null }))

      // Fetch board details
      const { data: board, error: boardError } = await supabase.from("boards").select("*").eq("id", boardId).single()

      if (boardError) throw boardError

      // Fetch columns
      const { data: columns, error: columnsError } = await supabase
        .from("columns")
        .select("*")
        .eq("board_id", boardId)
        .order("position")

      if (columnsError) throw columnsError

      // Fetch tasks
      const { data: tasks, error: tasksError } = await supabase
        .from("tasks")
        .select(
          `
          *,
          assigned_to_profile:profiles!tasks_assigned_to_fkey(id, full_name, email, avatar_url),
          created_by_profile:profiles!tasks_created_by_fkey(id, full_name, email, avatar_url),
          task_tags(*)
        `,
        )
        .in(
          "column_id",
          columns.map((col) => col.id),
        )
        .order("position")

      if (tasksError) throw tasksError

      // Fetch board members
      const { data: members, error: membersError } = await supabase
        .from("board_members")
        .select(
          `
          *,
          profiles(id, full_name, email, avatar_url, role)
        `,
        )
        .eq("board_id", boardId)

      if (membersError) throw membersError

      // Transform data to match our types
      const transformedTasks: Task[] = tasks.map((task) => ({
        id: task.id,
        columnId: task.column_id,
        title: task.title,
        description: task.description,
        priority: task.priority,
        status: task.status,
        dueDate: task.due_date,
        position: task.position,
        createdBy: task.created_by,
        assigneeId: task.assigned_to,
        assignee: task.assigned_to_profile
          ? {
              id: task.assigned_to_profile.id,
              name: task.assigned_to_profile.full_name || task.assigned_to_profile.email,
              email: task.assigned_to_profile.email,
              avatar: task.assigned_to_profile.avatar_url,
              role: "member",
            }
          : undefined,
        tags:
          task.task_tags?.map((tag: any) => ({
            id: tag.id,
            name: tag.name,
            color: tag.color,
          })) || [],
        createdAt: task.created_at,
        updatedAt: task.updated_at,
      }))

      const transformedColumns: Column[] = columns.map((col) => ({
        id: col.id,
        title: col.title,
        position: col.position,
        tasks: transformedTasks.filter((task) => task.columnId === col.id),
      }))

      const transformedMembers: User[] = members.map((member) => ({
        id: member.profiles.id,
        name: member.profiles.full_name || member.profiles.email,
        email: member.profiles.email,
        avatar: member.profiles.avatar_url,
        role: member.role,
      }))

      const transformedBoard: Board = {
        id: board.id,
        title: board.title,
        description: board.description,
        columns: transformedColumns,
        members: transformedMembers,
        createdBy: board.created_by,
        createdAt: board.created_at,
        updatedAt: board.updated_at,
      }

      setData({
        board: transformedBoard,
        columns: transformedColumns,
        tasks: transformedTasks,
        members: transformedMembers,
        loading: false,
        error: null,
      })
    } catch (error) {
      console.error("Error fetching board data:", error)
      setData((prev) => ({ ...prev, loading: false, error: "Failed to fetch board data" }))
    }
  }

  return { ...data, refetch: () => fetchBoardData(data.board?.id || "") }
}
