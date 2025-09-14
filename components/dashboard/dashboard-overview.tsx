"use client"

import { StatsCard } from "./stats-card"
import { RecentActivity } from "./recent-activity"
import { TaskPriorityChart } from "./task-priority-chart"
import { TeamMembers } from "./team-members"
import { useAppStore } from "@/lib/store"
import { CheckCircle, Clock, Users, AlertTriangle } from "lucide-react"

export function DashboardOverview() {
  const { state } = useAppStore()
  const { currentBoard } = state

  if (!currentBoard) return null

  const allTasks = currentBoard.columns.flatMap((column) => column.tasks)
  const completedTasks = allTasks.filter((task) => task.status === "done")
  const inProgressTasks = allTasks.filter((task) => task.status === "in-progress")
  const urgentTasks = allTasks.filter((task) => task.priority === "urgent")
  const overdueTasks = allTasks.filter((task) => task.dueDate && task.dueDate < new Date() && task.status !== "done")

  return (
    <div className="space-y-6">
      {/* Stats Grid */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <StatsCard
          title="Total des tâches"
          value={allTasks.length}
          description="Toutes les tâches de ce tableau"
          icon={CheckCircle}
          trend={{ value: 12, isPositive: true }}
        />
        <StatsCard
          title="En cours"
          value={inProgressTasks.length}
          description="Tâches actuellement actives"
          icon={Clock}
          trend={{ value: 8, isPositive: true }}
        />
        <StatsCard
          title="Membres de l'équipe"
          value={currentBoard.members.length}
          description="Contributeurs actifs"
          icon={Users}
        />
        <StatsCard
          title="Tâches urgentes"
          value={urgentTasks.length}
          description="Éléments haute priorité"
          icon={AlertTriangle}
          trend={{ value: -5, isPositive: false }}
        />
      </div>

      {/* Charts and Activity Grid */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <TaskPriorityChart />
        </div>
        <RecentActivity />
      </div>

      {/* Team Members */}
      <div className="grid gap-6 md:grid-cols-2">
        <TeamMembers />
        <div className="space-y-4">
          <h3 className="text-lg font-semibold">Actions rapides</h3>
          <div className="grid gap-3">
            <div className="p-4 border rounded-lg hover:bg-muted/50 cursor-pointer transition-colors">
              <h4 className="font-medium">Créer une nouvelle tâche</h4>
              <p className="text-sm text-muted-foreground">Ajouter une nouvelle tâche à votre tableau</p>
            </div>
            <div className="p-4 border rounded-lg hover:bg-muted/50 cursor-pointer transition-colors">
              <h4 className="font-medium">Inviter un membre</h4>
              <p className="text-sm text-muted-foreground">Ajouter quelqu'un à votre projet</p>
            </div>
            <div className="p-4 border rounded-lg hover:bg-muted/50 cursor-pointer transition-colors">
              <h4 className="font-medium">Voir les rapports</h4>
              <p className="text-sm text-muted-foreground">Analyser les progrès du projet</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
