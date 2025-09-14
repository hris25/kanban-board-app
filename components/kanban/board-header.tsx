"use client"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { Search, Filter, Plus, Users, Settings, X } from "lucide-react"
import { InviteMemberDialog } from "../collaboration/invite-member-dialog"
import { useState } from "react"
import type { Task, User } from "@/lib/types"

interface BoardHeaderProps {
  board: {
    id: string
    title: string
    description?: string
    members: User[]
  }
  tasks: Task[]
  searchQuery: string
  onSearchChange: (query: string) => void
  filterType: string
  onFilterChange: (filter: string) => void
  onAddTask: () => void
}

export function BoardHeader({
  board,
  tasks,
  searchQuery,
  onSearchChange,
  filterType,
  onFilterChange,
  onAddTask,
}: BoardHeaderProps) {
  const [isSearchFocused, setIsSearchFocused] = useState(false)

  const getFilterLabel = (filter: string) => {
    switch (filter) {
      case "my-tasks":
        return "Mes tâches"
      case "high-priority":
        return "Haute priorité"
      case "due-today":
        return "Échéance aujourd'hui"
      case "overdue":
        return "En retard"
      default:
        return "Toutes les tâches"
    }
  }

  const clearSearch = () => {
    onSearchChange("")
  }

  return (
    <div className="flex items-center justify-between mb-6">
      <div className="flex items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold">{board.title}</h1>
          {board.description && <p className="text-muted-foreground text-sm">{board.description}</p>}
        </div>
        <Badge variant="secondary" className="text-xs">
          {tasks.length} tasks
        </Badge>
      </div>

      <div className="flex items-center gap-3">
        {/* Search */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Rechercher des tâches..."
            className="pl-9 pr-9 w-64"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            onFocus={() => setIsSearchFocused(true)}
            onBlur={() => setIsSearchFocused(false)}
          />
          {searchQuery && (
            <Button
              variant="ghost"
              size="sm"
              className="absolute right-1 top-1/2 transform -translate-y-1/2 h-6 w-6 p-0"
              onClick={clearSearch}
            >
              <X className="h-3 w-3" />
            </Button>
          )}
        </div>

        {/* Filter */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline" size="sm" className={filterType !== "all" ? "bg-primary/10" : ""}>
              <Filter className="h-4 w-4 mr-2" />
              {getFilterLabel(filterType)}
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem onClick={() => onFilterChange("all")}>Toutes les tâches</DropdownMenuItem>
            <DropdownMenuItem onClick={() => onFilterChange("my-tasks")}>Mes tâches</DropdownMenuItem>
            <DropdownMenuItem onClick={() => onFilterChange("high-priority")}>Haute priorité</DropdownMenuItem>
            <DropdownMenuItem onClick={() => onFilterChange("due-today")}>Échéance aujourd'hui</DropdownMenuItem>
            <DropdownMenuItem onClick={() => onFilterChange("overdue")}>En retard</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>

        {/* Team Members */}
        <div className="flex items-center gap-1">
          {board.members.slice(0, 3).map((member) => (
            <Avatar key={member.id} className="h-8 w-8 border-2 border-background">
              <AvatarImage src={member.avatar || "/placeholder.svg"} alt={member.name} />
              <AvatarFallback className="text-xs">
                {member.name
                  .split(" ")
                  .map((n) => n[0])
                  .join("")}
              </AvatarFallback>
            </Avatar>
          ))}
          {board.members.length > 3 && (
            <div className="h-8 w-8 rounded-full bg-muted border-2 border-background flex items-center justify-center">
              <span className="text-xs font-medium">+{board.members.length - 3}</span>
            </div>
          )}
          <InviteMemberDialog boardId={board.id}>
            <Button variant="outline" size="sm" className="ml-2 bg-transparent">
              <Users className="h-4 w-4 mr-2" />
              Inviter
            </Button>
          </InviteMemberDialog>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-2">
          <Button size="sm" onClick={onAddTask}>
            <Plus className="h-4 w-4 mr-2" />
            Ajouter une tâche
          </Button>
          <Button variant="outline" size="sm">
            <Settings className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </div>
  )
}
