"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from "recharts"
import { useAppStore } from "@/lib/store"

const COLORS = {
  urgent: "#ef4444",
  high: "#f59e0b",
  medium: "#3b82f6",
  low: "#10b981",
}

const PRIORITY_LABELS = {
  urgent: "Urgente",
  high: "Élevée",
  medium: "Moyenne",
  low: "Faible",
}

export function TaskPriorityChart() {
  const { state } = useAppStore()
  const { currentBoard } = state

  if (!currentBoard) return null

  const allTasks = currentBoard.columns.flatMap((column) => column.tasks)
  const priorityData = Object.entries(
    allTasks.reduce(
      (acc, task) => {
        acc[task.priority] = (acc[task.priority] || 0) + 1
        return acc
      },
      {} as Record<string, number>,
    ),
  ).map(([priority, count]) => ({
    name: PRIORITY_LABELS[priority as keyof typeof PRIORITY_LABELS],
    value: count,
    color: COLORS[priority as keyof typeof COLORS],
  }))

  return (
    <Card>
      <CardHeader>
        <CardTitle>Répartition des priorités des tâches</CardTitle>
        <CardDescription>Répartition des tâches par niveau de priorité</CardDescription>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={300}>
          <PieChart>
            <Pie
              data={priorityData}
              cx="50%"
              cy="50%"
              labelLine={false}
              outerRadius={80}
              fill="#8884d8"
              dataKey="value"
              label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
            >
              {priorityData.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.color} />
              ))}
            </Pie>
            <Tooltip />
            <Legend />
          </PieChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  )
}
