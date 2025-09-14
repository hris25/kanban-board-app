"use client"

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Badge } from "@/components/ui/badge"
import { formatDistanceToNow } from "date-fns"
import { useActivityFeed, type Activity } from "@/lib/hooks/use-activity-feed"
import {
  Plus,
  Edit,
  Trash2,
  Move,
  MessageCircle,
  UserPlus,
  UserMinus,
  CheckCircle,
  Clock,
  AlertCircle,
} from "lucide-react"

interface ActivityFeedProps {
  boardId: string
}

export function ActivityFeed({ boardId }: ActivityFeedProps) {
  const { activities, loading, error } = useActivityFeed(boardId)

  const getActivityIcon = (action: string) => {
    switch (action) {
      case "task_created":
        return <Plus className="h-4 w-4 text-green-600" />
      case "task_updated":
        return <Edit className="h-4 w-4 text-blue-600" />
      case "task_deleted":
        return <Trash2 className="h-4 w-4 text-red-600" />
      case "task_moved":
        return <Move className="h-4 w-4 text-purple-600" />
      case "task_completed":
        return <CheckCircle className="h-4 w-4 text-green-600" />
      case "comment_added":
        return <MessageCircle className="h-4 w-4 text-orange-600" />
      case "member_added":
        return <UserPlus className="h-4 w-4 text-green-600" />
      case "member_removed":
        return <UserMinus className="h-4 w-4 text-red-600" />
      case "board_created":
        return <Plus className="h-4 w-4 text-blue-600" />
      case "column_created":
        return <Plus className="h-4 w-4 text-indigo-600" />
      case "column_updated":
        return <Edit className="h-4 w-4 text-indigo-600" />
      case "column_deleted":
        return <Trash2 className="h-4 w-4 text-red-600" />
      case "due_date_approaching":
        return <Clock className="h-4 w-4 text-yellow-600" />
      case "task_overdue":
        return <AlertCircle className="h-4 w-4 text-red-600" />
      default:
        return <div className="h-4 w-4 rounded-full bg-gray-400" />
    }
  }

  const getActivityMessage = (activity: Activity) => {
    const { action, details, task, user } = activity

    switch (action) {
      case "task_created":
        return `created task "${task?.title || "Unknown Task"}"`
      case "task_updated":
        return `updated task "${task?.title || "Unknown Task"}"`
      case "task_deleted":
        return `deleted task "${details?.task_title || "Unknown Task"}"`
      case "task_moved":
        return `moved task "${task?.title || "Unknown Task"}" to ${details?.new_column || "another column"}`
      case "task_completed":
        return `completed task "${task?.title || "Unknown Task"}"`
      case "comment_added":
        return `commented on "${task?.title || "Unknown Task"}"`
      case "member_added":
        return `added ${details?.member_name || "a member"} to the board`
      case "member_removed":
        return `removed ${details?.member_name || "a member"} from the board`
      case "board_created":
        return `created the board "${details?.board_title || "this board"}"`
      case "column_created":
        return `created column "${details?.column_title || "Unknown Column"}"`
      case "column_updated":
        return `updated column "${details?.column_title || "Unknown Column"}"`
      case "column_deleted":
        return `deleted column "${details?.column_title || "Unknown Column"}"`
      case "due_date_approaching":
        return `task "${task?.title || "Unknown Task"}" is due soon`
      case "task_overdue":
        return `task "${task?.title || "Unknown Task"}" is overdue`
      default:
        return `performed action: ${action}`
    }
  }

  const getActivityColor = (action: string) => {
    switch (action) {
      case "task_created":
      case "member_added":
      case "board_created":
      case "column_created":
        return "bg-green-50 border-green-200"
      case "task_updated":
      case "column_updated":
        return "bg-blue-50 border-blue-200"
      case "task_deleted":
      case "member_removed":
      case "column_deleted":
      case "task_overdue":
        return "bg-red-50 border-red-200"
      case "task_moved":
        return "bg-purple-50 border-purple-200"
      case "comment_added":
        return "bg-orange-50 border-orange-200"
      case "task_completed":
        return "bg-green-50 border-green-200"
      case "due_date_approaching":
        return "bg-yellow-50 border-yellow-200"
      default:
        return "bg-gray-50 border-gray-200"
    }
  }

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Activity Feed</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-center h-32">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
          </div>
        </CardContent>
      </Card>
    )
  }

  if (error) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Activity Feed</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center text-red-500 py-8">{error}</div>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          Activity Feed
          <Badge variant="secondary">{activities.length}</Badge>
        </CardTitle>
      </CardHeader>
      <CardContent className="p-0">
        <ScrollArea className="h-96">
          {activities.length === 0 ? (
            <div className="p-6 text-center text-muted-foreground">
              <div className="h-12 w-12 rounded-full bg-muted mx-auto mb-4 flex items-center justify-center">
                <Clock className="h-6 w-6" />
              </div>
              <p>No activity yet</p>
              <p className="text-sm">Activity will appear here as team members work on tasks</p>
            </div>
          ) : (
            <div className="divide-y">
              {activities.map((activity) => (
                <div key={activity.id} className={`p-4 ${getActivityColor(activity.action)} border-l-4`}>
                  <div className="flex gap-3">
                    <Avatar className="h-8 w-8">
                      <AvatarImage src={activity.user.avatar || "/placeholder.svg"} alt={activity.user.name} />
                      <AvatarFallback className="text-xs">
                        {activity.user.name
                          .split(" ")
                          .map((n) => n[0])
                          .join("")}
                      </AvatarFallback>
                    </Avatar>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        {getActivityIcon(activity.action)}
                        <p className="text-sm">
                          <span className="font-medium">{activity.user.name}</span> {getActivityMessage(activity)}
                        </p>
                      </div>
                      <p className="text-xs text-muted-foreground mt-1">
                        {formatDistanceToNow(activity.createdAt, { addSuffix: true })}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </ScrollArea>
      </CardContent>
    </Card>
  )
}
