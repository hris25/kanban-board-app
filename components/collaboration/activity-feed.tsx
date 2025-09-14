"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { ScrollArea } from "@/components/ui/scroll-area"
import { useAppStore } from "@/lib/store"
import { formatDistanceToNow } from "date-fns"
import { MessageCircle, Plus, Edit, ArrowRight, UserPlus, Calendar, AlertTriangle } from "lucide-react"

interface ActivityItem {
  id: string
  type:
    | "task_created"
    | "task_updated"
    | "task_moved"
    | "comment_added"
    | "member_added"
    | "due_date_changed"
    | "priority_changed"
  user: {
    id: string
    name: string
    avatar?: string
  }
  description: string
  timestamp: Date
  taskTitle?: string
  metadata?: {
    from?: string
    to?: string
    priority?: string
    column?: string
  }
}

export function ActivityFeed() {
  const { state } = useAppStore()
  const { currentBoard, currentUser } = state

  if (!currentBoard || !currentUser) return null

  // Generate mock activity data based on current board state
  const activities: ActivityItem[] = [
    {
      id: "1",
      type: "task_created",
      user: { id: "1", name: "Alice Johnson", avatar: "/professional-woman-avatar.png" },
      description: "created task",
      taskTitle: "Design user authentication flow",
      timestamp: new Date(Date.now() - 1000 * 60 * 30), // 30 minutes ago
    },
    {
      id: "2",
      type: "comment_added",
      user: { id: "2", name: "Bob Smith", avatar: "/professional-man-avatar.png" },
      description: "commented on",
      taskTitle: "Implement REST API endpoints",
      timestamp: new Date(Date.now() - 1000 * 60 * 60 * 2), // 2 hours ago
    },
    {
      id: "3",
      type: "task_moved",
      user: { id: "3", name: "Carol Davis", avatar: "/professional-woman-avatar-2.png" },
      description: "moved task from To Do to In Progress",
      taskTitle: "Fix drag and drop bug",
      timestamp: new Date(Date.now() - 1000 * 60 * 60 * 4), // 4 hours ago
      metadata: { from: "To Do", to: "In Progress" },
    },
    {
      id: "4",
      type: "priority_changed",
      user: { id: "1", name: "Alice Johnson", avatar: "/professional-woman-avatar.png" },
      description: "changed priority to",
      taskTitle: "Add task filtering",
      timestamp: new Date(Date.now() - 1000 * 60 * 60 * 6), // 6 hours ago
      metadata: { priority: "High" },
    },
    {
      id: "5",
      type: "due_date_changed",
      user: { id: "2", name: "Bob Smith", avatar: "/professional-man-avatar.png" },
      description: "set due date for",
      taskTitle: "Deploy to production",
      timestamp: new Date(Date.now() - 1000 * 60 * 60 * 8), // 8 hours ago
    },
    {
      id: "6",
      type: "member_added",
      user: { id: "1", name: "Alice Johnson", avatar: "/professional-woman-avatar.png" },
      description: "invited Carol Davis to the project",
      timestamp: new Date(Date.now() - 1000 * 60 * 60 * 24), // 1 day ago
    },
  ]

  const getActivityIcon = (type: ActivityItem["type"]) => {
    switch (type) {
      case "task_created":
        return <Plus className="h-4 w-4 text-green-600" />
      case "task_updated":
        return <Edit className="h-4 w-4 text-blue-600" />
      case "task_moved":
        return <ArrowRight className="h-4 w-4 text-purple-600" />
      case "comment_added":
        return <MessageCircle className="h-4 w-4 text-orange-600" />
      case "member_added":
        return <UserPlus className="h-4 w-4 text-emerald-600" />
      case "due_date_changed":
        return <Calendar className="h-4 w-4 text-red-600" />
      case "priority_changed":
        return <AlertTriangle className="h-4 w-4 text-yellow-600" />
      default:
        return <Edit className="h-4 w-4 text-gray-600" />
    }
  }

  const getActivityColor = (type: ActivityItem["type"]) => {
    switch (type) {
      case "task_created":
        return "text-green-600"
      case "task_moved":
        return "text-purple-600"
      case "comment_added":
        return "text-orange-600"
      case "member_added":
        return "text-emerald-600"
      case "priority_changed":
        return "text-yellow-600"
      default:
        return "text-blue-600"
    }
  }

  return (
    <Card className="h-full">
      <CardHeader>
        <CardTitle className="text-lg">Activity Feed</CardTitle>
        <CardDescription>Recent updates from your team</CardDescription>
      </CardHeader>
      <CardContent>
        <ScrollArea className="h-96">
          <div className="space-y-4">
            {activities.map((activity) => (
              <div key={activity.id} className="flex gap-3 pb-4 border-b border-border/50 last:border-0">
                <Avatar className="h-8 w-8 mt-1">
                  <AvatarImage src={activity.user.avatar || "/placeholder.svg"} alt={activity.user.name} />
                  <AvatarFallback className="text-xs">
                    {activity.user.name
                      .split(" ")
                      .map((n) => n[0])
                      .join("")}
                  </AvatarFallback>
                </Avatar>

                <div className="flex-1 space-y-1">
                  <div className="flex items-center gap-2">
                    {getActivityIcon(activity.type)}
                    <p className="text-sm">
                      <span className="font-medium">{activity.user.name}</span>{" "}
                      <span className={getActivityColor(activity.type)}>{activity.description}</span>
                      {activity.taskTitle && (
                        <>
                          {" "}
                          <span className="font-medium">"{activity.taskTitle}"</span>
                        </>
                      )}
                      {activity.metadata?.from && activity.metadata?.to && (
                        <>
                          {" "}
                          <Badge variant="outline" className="text-xs mx-1">
                            {activity.metadata.from}
                          </Badge>
                          →
                          <Badge variant="outline" className="text-xs mx-1">
                            {activity.metadata.to}
                          </Badge>
                        </>
                      )}
                      {activity.metadata?.priority && (
                        <>
                          {" "}
                          <Badge variant="outline" className="text-xs">
                            {activity.metadata.priority}
                          </Badge>
                        </>
                      )}
                    </p>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    {formatDistanceToNow(activity.timestamp, { addSuffix: true })}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </ScrollArea>
      </CardContent>
    </Card>
  )
}
