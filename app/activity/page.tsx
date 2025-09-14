"use client"

import { AuthGuard } from "@/components/auth/auth-guard"
import { Header } from "@/components/layout/header"
import { ActivityFeed } from "@/components/activity/activity-feed"
import { useBoardData } from "@/lib/hooks/use-board-data"

export default function ActivityPage() {
  const { board, loading } = useBoardData()

  return (
    <AuthGuard>
      <div className="min-h-screen bg-background">
        <Header />
        <main className="container mx-auto p-6">
          <div className="mb-8">
            <h1 className="text-3xl font-bold mb-2">Activity Feed</h1>
            <p className="text-muted-foreground">
              Stay up to date with all the latest changes and updates from your team.
            </p>
          </div>
          <div className="max-w-2xl">
            {loading ? (
              <div className="flex items-center justify-center h-32">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
              </div>
            ) : board ? (
              <ActivityFeed boardId={board.id} />
            ) : (
              <div className="text-center text-muted-foreground py-8">
                <p>No board found</p>
              </div>
            )}
          </div>
        </main>
      </div>
    </AuthGuard>
  )
}
