import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { useAppStore } from "@/lib/store"

const ROLE_LABELS = {
  admin: "Admin",
  member: "Membre",
  viewer: "Observateur",
}

export function TeamMembers() {
  const { state } = useAppStore()
  const { currentBoard } = state

  if (!currentBoard) return null

  const allTasks = currentBoard.columns.flatMap((column) => column.tasks)
  const membersWithTaskCount = currentBoard.members.map((member) => ({
    ...member,
    taskCount: allTasks.filter((task) => task.assigneeId === member.id).length,
    activeTasks: allTasks.filter((task) => task.assigneeId === member.id && task.status !== "done").length,
  }))

  return (
    <Card>
      <CardHeader>
        <CardTitle>Membres de l'équipe</CardTitle>
        <CardDescription>Contributeurs actifs à ce projet</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {membersWithTaskCount.map((member) => (
          <div key={member.id} className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <Avatar className="h-10 w-10">
                <AvatarImage src={member.avatar || "/placeholder.svg"} alt={member.name} />
                <AvatarFallback>
                  {member.name
                    .split(" ")
                    .map((n) => n[0])
                    .join("")}
                </AvatarFallback>
              </Avatar>
              <div>
                <p className="text-sm font-medium">{member.name}</p>
                <p className="text-xs text-muted-foreground">{member.email}</p>
              </div>
            </div>
            <div className="flex items-center space-x-2">
              <Badge variant="secondary" className="text-xs">
                {ROLE_LABELS[member.role as keyof typeof ROLE_LABELS]}
              </Badge>
              <Badge variant="outline" className="text-xs">
                {member.activeTasks} actives
              </Badge>
            </div>
          </div>
        ))}
      </CardContent>
    </Card>
  )
}
