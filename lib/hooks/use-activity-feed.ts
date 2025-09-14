"use client"

import { useState, useEffect } from "react"
import { createClient } from "@/lib/supabase/client"

export interface Activity {
  id: string
  boardId: string
  taskId?: string
  userId: string
  action: string
  details: any
  createdAt: Date
  user: {
    id: string
    name: string
    email: string
    avatar?: string
  }
  task?: {
    id: string
    title: string
  }
}

export function useActivityFeed(boardId?: string) {
  const [activities, setActivities] = useState<Activity[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const supabase = createClient()

  useEffect(() => {
    if (boardId) {
      fetchActivities(boardId)
      setupRealtimeSubscription(boardId)
    }
  }, [boardId])

  const fetchActivities = async (boardId: string) => {
    try {
      setLoading(true)
      setError(null)

      const { data: activities, error } = await supabase
        .from("activities")
        .select(
          `
          *,
          profiles!activities_user_id_fkey(id, full_name, email, avatar_url),
          tasks(id, title)
        `,
        )
        .eq("board_id", boardId)
        .order("created_at", { ascending: false })
        .limit(100)

      if (error) throw error

      const transformedActivities: Activity[] = activities.map((activity) => ({
        id: activity.id,
        boardId: activity.board_id,
        taskId: activity.task_id,
        userId: activity.user_id,
        action: activity.action,
        details: activity.details,
        createdAt: new Date(activity.created_at),
        user: {
          id: activity.profiles.id,
          name: activity.profiles.full_name || activity.profiles.email,
          email: activity.profiles.email,
          avatar: activity.profiles.avatar_url,
        },
        task: activity.tasks
          ? {
              id: activity.tasks.id,
              title: activity.tasks.title,
            }
          : undefined,
      }))

      setActivities(transformedActivities)
    } catch (error) {
      console.error("Error fetching activities:", error)
      setError("Failed to fetch activities")
    } finally {
      setLoading(false)
    }
  }

  const setupRealtimeSubscription = (boardId: string) => {
    const channel = supabase
      .channel(`activities-${boardId}`)
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "activities",
          filter: `board_id=eq.${boardId}`,
        },
        (payload) => {
          console.log("New activity:", payload)
          fetchActivities(boardId)
        },
      )
      .subscribe()

    return () => {
      supabase.removeChannel(channel)
    }
  }

  return { activities, loading, error, refetch: () => boardId && fetchActivities(boardId) }
}
