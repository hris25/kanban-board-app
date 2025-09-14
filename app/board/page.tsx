import { AuthGuard } from "@/components/auth/auth-guard"
import { Header } from "@/components/layout/header"
import { KanbanBoard } from "@/components/kanban/kanban-board"

export default function BoardPage() {
  return (
    <AuthGuard>
      <div className="min-h-screen bg-background">
        <Header />
        <main className="container mx-auto p-6">
          <KanbanBoard />
        </main>
      </div>
    </AuthGuard>
  )
}
