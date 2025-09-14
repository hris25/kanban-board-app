"use client"

import { createClient } from "@/lib/supabase/client"

export interface ActivityLogData {
  boardId: string
  taskId?: string
  action: string
  details?: Record<string, any>
}

export class ActivityLogger {
  private supabase = createClient()

  async logActivity({ boardId, taskId, action, details }: ActivityLogData) {
    try {
      const {
        data: { user },
      } = await this.supabase.auth.getUser()

      if (!user) {
        console.warn("Cannot log activity: user not authenticated")
        return
      }

      const { error } = await this.supabase.from("activities").insert({
        board_id: boardId,
        task_id: taskId,
        user_id: user.id,
        action,
        details: details || {},
      })

      if (error) {
        console.error("Error logging activity:", error)
      }
    } catch (error) {
      console.error("Error logging activity:", error)
    }
  }

  // Convenience methods for common activities
  async logTaskCreated(boardId: string, taskId: string, taskTitle: string) {
    await this.logActivity({
      boardId,
      taskId,
      action: "task_created",
      details: { task_title: taskTitle },
    })
  }

  async logTaskUpdated(boardId: string, taskId: string, taskTitle: string, changes: Record<string, any>) {
    await this.logActivity({
      boardId,
      taskId,
      action: "task_updated",
      details: { task_title: taskTitle, changes },
    })
  }

  async logTaskDeleted(boardId: string, taskTitle: string) {
    await this.logActivity({
      boardId,
      action: "task_deleted",
      details: { task_title: taskTitle },
    })
  }

  async logTaskMoved(boardId: string, taskId: string, taskTitle: string, fromColumn: string, toColumn: string) {
    await this.logActivity({
      boardId,
      taskId,
      action: "task_moved",
      details: {
        task_title: taskTitle,
        from_column: fromColumn,
        to_column: toColumn,
      },
    })
  }

  async logColumnCreated(boardId: string, columnTitle: string) {
    await this.logActivity({
      boardId,
      action: "column_created",
      details: { column_title: columnTitle },
    })
  }

  async logColumnUpdated(boardId: string, columnTitle: string, oldTitle: string) {
    await this.logActivity({
      boardId,
      action: "column_updated",
      details: {
        column_title: columnTitle,
        old_title: oldTitle,
      },
    })
  }

  async logColumnDeleted(boardId: string, columnTitle: string) {
    await this.logActivity({
      boardId,
      action: "column_deleted",
      details: { column_title: columnTitle },
    })
  }

  async logMemberAdded(boardId: string, memberName: string, memberEmail: string) {
    await this.logActivity({
      boardId,
      action: "member_added",
      details: {
        member_name: memberName,
        member_email: memberEmail,
      },
    })
  }

  async logCommentAdded(boardId: string, taskId: string, taskTitle: string) {
    await this.logActivity({
      boardId,
      taskId,
      action: "comment_added",
      details: { task_title: taskTitle },
    })
  }
}

// Export a singleton instance
export const activityLogger = new ActivityLogger()
