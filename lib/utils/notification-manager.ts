"use client"

import { createClient } from "@/lib/supabase/client"

export interface NotificationData {
  userId: string
  title: string
  message: string
  type?: "info" | "success" | "warning" | "error"
  relatedTaskId?: string
  relatedBoardId?: string
}

export class NotificationManager {
  private supabase = createClient()

  async createNotification({ userId, title, message, type = "info", relatedTaskId, relatedBoardId }: NotificationData) {
    try {
      const { error } = await this.supabase.from("notifications").insert({
        user_id: userId,
        title,
        message,
        type,
        related_task_id: relatedTaskId,
        related_board_id: relatedBoardId,
      })

      if (error) {
        console.error("Error creating notification:", error)
      }
    } catch (error) {
      console.error("Error creating notification:", error)
    }
  }

  // Convenience methods for common notifications
  async notifyTaskAssigned(userId: string, taskTitle: string, assignedBy: string, taskId: string, boardId: string) {
    await this.createNotification({
      userId,
      title: "Task Assigned",
      message: `${assignedBy} assigned you to "${taskTitle}"`,
      type: "info",
      relatedTaskId: taskId,
      relatedBoardId: boardId,
    })
  }

  async notifyTaskDueSoon(userId: string, taskTitle: string, taskId: string, boardId: string) {
    await this.createNotification({
      userId,
      title: "Due Date Approaching",
      message: `"${taskTitle}" is due soon`,
      type: "warning",
      relatedTaskId: taskId,
      relatedBoardId: boardId,
    })
  }

  async notifyTaskOverdue(userId: string, taskTitle: string, taskId: string, boardId: string) {
    await this.createNotification({
      userId,
      title: "Task Overdue",
      message: `"${taskTitle}" is overdue`,
      type: "error",
      relatedTaskId: taskId,
      relatedBoardId: boardId,
    })
  }

  async notifyCommentAdded(userId: string, taskTitle: string, commenterName: string, taskId: string, boardId: string) {
    await this.createNotification({
      userId,
      title: "New Comment",
      message: `${commenterName} commented on "${taskTitle}"`,
      type: "info",
      relatedTaskId: taskId,
      relatedBoardId: boardId,
    })
  }

  async notifyBoardInvitation(userId: string, boardTitle: string, inviterName: string, boardId: string) {
    await this.createNotification({
      userId,
      title: "Board Invitation",
      message: `${inviterName} invited you to join "${boardTitle}"`,
      type: "info",
      relatedBoardId: boardId,
    })
  }

  async notifyTaskCompleted(userId: string, taskTitle: string, completedBy: string, taskId: string, boardId: string) {
    await this.createNotification({
      userId,
      title: "Task Completed",
      message: `${completedBy} completed "${taskTitle}"`,
      type: "success",
      relatedTaskId: taskId,
      relatedBoardId: boardId,
    })
  }
}

// Export a singleton instance
export const notificationManager = new NotificationManager()
