import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { useAppStore } from "@/lib/store"
import { formatDistanceToNow } from "date-fns"
import { fr } from "date-fns/locale"

export function RecentActivity() {
  const { state } = useAppStore()
  const { currentBoard } = state

  if (!currentBoard) return null

  // Generate mock recent activities based on tasks
  const recentActivities = currentBoard.columns
    .flatMap((column) => column.tasks)
    .sort((a, b) => b.updatedAt.getTime() - a.updatedAt.getTime())
    .slice(0, 5)
    .map((task) => ({
      id: task.id,
      user: task.assignee,
      action: `a mis à jour la tâche "${task.title}"`,
      time: task.updatedAt,
    }))

  return (
    <Card>
      <CardHeader>
        <CardTitle>Activité récente</CardTitle>
        <CardDescription>Dernières mises à jour de votre équipe</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {recentActivities.map((activity) => (
          <div key={activity.id} className="flex items-center space-x-4">
            <Avatar className="h-8 w-8">
              <AvatarImage src={activity.user?.avatar || "/placeholder.svg"} alt={activity.user?.name} />
              <AvatarFallback>
                {activity.user?.name
                  .split(" ")
                  .map((n) => n[0])
                  .join("")}
              </AvatarFallback>
            </Avatar>
            <div className="flex-1 space-y-1">
              <p className="text-sm">
                <span className="font-medium">{activity.user?.name}</span> {activity.action}
              </p>
              <p className="text-xs text-muted-foreground">
                {formatDistanceToNow(activity.time, { addSuffix: true, locale: fr })}
              </p>
            </div>
          </div>
        ))}
      </CardContent>
    </Card>
  )
}
