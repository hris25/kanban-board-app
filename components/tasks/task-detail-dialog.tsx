"use client"

import type React from "react"

import { useState } from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Textarea } from "@/components/ui/textarea"
import { Separator } from "@/components/ui/separator"
import { Calendar, Paperclip, Edit, Trash2, Send, AtSign } from "lucide-react"
import { format } from "date-fns"
import type { Task } from "@/lib/types"
import { useAppStore } from "@/lib/store"

interface TaskDetailDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  task: Task
  onEdit: (task: Task) => void
  onDelete: (taskId: string) => void
}

const priorityColors = {
  low: "bg-green-100 text-green-800 border-green-200",
  medium: "bg-blue-100 text-blue-800 border-blue-200",
  high: "bg-orange-100 text-orange-800 border-orange-200",
  urgent: "bg-red-100 text-red-800 border-red-200",
}

export function TaskDetailDialog({ open, onOpenChange, task, onEdit, onDelete }: TaskDetailDialogProps) {
  const { state } = useAppStore()
  const { currentUser, currentBoard } = state
  const [newComment, setNewComment] = useState("")
  const [showMentions, setShowMentions] = useState(false)

  const isOverdue = task.dueDate && task.dueDate < new Date() && task.status !== "done"

  const handleAddComment = () => {
    if (!newComment.trim() || !currentUser) return

    // TODO: Implement add comment functionality with real-time updates
    console.log("Add comment:", newComment)

    // For demo purposes, show success message
    alert("Comment added successfully!")
    setNewComment("")
  }

  const handleDelete = () => {
    if (confirm("Are you sure you want to delete this task?")) {
      onDelete(task.id)
      onOpenChange(false)
    }
  }

  const handleMention = (user: any) => {
    const mention = `@${user.name} `
    setNewComment(newComment + mention)
    setShowMentions(false)
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "@") {
      setShowMentions(true)
    } else if (e.key === "Escape") {
      setShowMentions(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <DialogTitle className="text-xl mb-2">{task.title}</DialogTitle>
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <span>in</span>
                <Badge variant="outline">{task.columnId}</Badge>
                <div className="flex items-center gap-1 ml-4">
                  <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
                  <span className="text-xs">2 people viewing</span>
                </div>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Button variant="outline" size="sm" onClick={() => onEdit(task)}>
                <Edit className="h-4 w-4 mr-2" />
                Edit
              </Button>
              <Button variant="outline" size="sm" onClick={handleDelete}>
                <Trash2 className="h-4 w-4 mr-2" />
                Delete
              </Button>
            </div>
          </div>
        </DialogHeader>

        <div className="grid grid-cols-3 gap-6">
          {/* Main Content */}
          <div className="col-span-2 space-y-6">
            {/* Description */}
            {task.description && (
              <div>
                <h3 className="font-semibold mb-2">Description</h3>
                <p className="text-sm text-muted-foreground whitespace-pre-wrap">{task.description}</p>
              </div>
            )}

            {/* Comments */}
            <div>
              <h3 className="font-semibold mb-4">Comments ({task.comments.length})</h3>
              <div className="space-y-4">
                {task.comments.map((comment) => (
                  <div key={comment.id} className="flex gap-3">
                    <Avatar className="h-8 w-8">
                      <AvatarImage src={comment.author.avatar || "/placeholder.svg"} alt={comment.author.name} />
                      <AvatarFallback className="text-xs">
                        {comment.author.name
                          .split(" ")
                          .map((n) => n[0])
                          .join("")}
                      </AvatarFallback>
                    </Avatar>
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="font-medium text-sm">{comment.author.name}</span>
                        <span className="text-xs text-muted-foreground">
                          {format(comment.createdAt, "MMM d, yyyy 'at' h:mm a")}
                        </span>
                        {comment.author.id === "2" && (
                          <Badge variant="secondary" className="text-xs animate-pulse">
                            typing...
                          </Badge>
                        )}
                      </div>
                      <p className="text-sm">{comment.content}</p>
                    </div>
                  </div>
                ))}

                {/* Add Comment */}
                <div className="flex gap-3">
                  <Avatar className="h-8 w-8">
                    <AvatarImage src={currentUser?.avatar || "/placeholder.svg"} alt={currentUser?.name} />
                    <AvatarFallback className="text-xs">
                      {currentUser?.name
                        .split(" ")
                        .map((n) => n[0])
                        .join("")}
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex-1 space-y-2 relative">
                    <Textarea
                      placeholder="Write a comment... (use @ to mention someone)"
                      value={newComment}
                      onChange={(e) => setNewComment(e.target.value)}
                      onKeyDown={handleKeyDown}
                      rows={3}
                    />

                    {showMentions && currentBoard && (
                      <div className="absolute top-full left-0 right-0 bg-popover border rounded-md shadow-md z-10 max-h-32 overflow-y-auto">
                        {currentBoard.members.map((member) => (
                          <div
                            key={member.id}
                            className="flex items-center gap-2 p-2 hover:bg-muted cursor-pointer"
                            onClick={() => handleMention(member)}
                          >
                            <Avatar className="h-6 w-6">
                              <AvatarImage src={member.avatar || "/placeholder.svg"} alt={member.name} />
                              <AvatarFallback className="text-xs">
                                {member.name
                                  .split(" ")
                                  .map((n) => n[0])
                                  .join("")}
                              </AvatarFallback>
                            </Avatar>
                            <span className="text-sm">{member.name}</span>
                          </div>
                        ))}
                      </div>
                    )}

                    <div className="flex items-center gap-2">
                      <Button size="sm" onClick={handleAddComment} disabled={!newComment.trim()}>
                        <Send className="h-4 w-4 mr-2" />
                        Comment
                      </Button>
                      <Button variant="ghost" size="sm" onClick={() => setShowMentions(!showMentions)}>
                        <AtSign className="h-4 w-4 mr-2" />
                        Mention
                      </Button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Assignee */}
            <div>
              <h4 className="font-medium mb-2">Assignee</h4>
              {task.assignee ? (
                <div className="flex items-center gap-2">
                  <Avatar className="h-8 w-8">
                    <AvatarImage src={task.assignee.avatar || "/placeholder.svg"} alt={task.assignee.name} />
                    <AvatarFallback className="text-xs">
                      {task.assignee.name
                        .split(" ")
                        .map((n) => n[0])
                        .join("")}
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <p className="text-sm font-medium">{task.assignee.name}</p>
                    <p className="text-xs text-muted-foreground">{task.assignee.email}</p>
                    <div className="flex items-center gap-1 mt-1">
                      <div className="w-2 h-2 bg-green-500 rounded-full" />
                      <span className="text-xs text-muted-foreground">Online</span>
                    </div>
                  </div>
                </div>
              ) : (
                <p className="text-sm text-muted-foreground">Unassigned</p>
              )}
            </div>

            <Separator />

            {/* Priority */}
            <div>
              <h4 className="font-medium mb-2">Priority</h4>
              <Badge variant="outline" className={priorityColors[task.priority]}>
                {task.priority.charAt(0).toUpperCase() + task.priority.slice(1)}
              </Badge>
            </div>

            <Separator />

            {/* Due Date */}
            <div>
              <h4 className="font-medium mb-2">Due Date</h4>
              {task.dueDate ? (
                <div className="flex items-center gap-2">
                  <Calendar className="h-4 w-4" />
                  <span className={`text-sm ${isOverdue ? "text-red-600 font-medium" : ""}`}>
                    {format(task.dueDate, "PPP")}
                  </span>
                  {isOverdue && (
                    <Badge variant="destructive" className="text-xs">
                      Overdue
                    </Badge>
                  )}
                </div>
              ) : (
                <p className="text-sm text-muted-foreground">No due date</p>
              )}
            </div>

            <Separator />

            {/* Tags */}
            {task.tags.length > 0 && (
              <div>
                <h4 className="font-medium mb-2">Tags</h4>
                <div className="flex flex-wrap gap-1">
                  {task.tags.map((tag) => (
                    <Badge
                      key={tag.id}
                      variant="secondary"
                      className="text-xs"
                      style={{ backgroundColor: `${tag.color}20`, color: tag.color, borderColor: `${tag.color}40` }}
                    >
                      {tag.name}
                    </Badge>
                  ))}
                </div>
              </div>
            )}

            <Separator />

            {/* Watchers */}
            <div>
              <h4 className="font-medium mb-2">Watchers</h4>
              <div className="flex items-center gap-2">
                {currentBoard?.members.slice(0, 3).map((member) => (
                  <Avatar key={member.id} className="h-6 w-6">
                    <AvatarImage src={member.avatar || "/placeholder.svg"} alt={member.name} />
                    <AvatarFallback className="text-xs">
                      {member.name
                        .split(" ")
                        .map((n) => n[0])
                        .join("")}
                    </AvatarFallback>
                  </Avatar>
                ))}
                <Button variant="ghost" size="sm" className="h-6 w-6 p-0">
                  <span className="text-xs">+</span>
                </Button>
              </div>
            </div>

            <Separator />

            {/* Attachments */}
            <div>
              <h4 className="font-medium mb-2">Attachments</h4>
              {task.attachments.length > 0 ? (
                <div className="space-y-2">
                  {task.attachments.map((attachment) => (
                    <div key={attachment.id} className="flex items-center gap-2 p-2 border rounded">
                      <Paperclip className="h-4 w-4" />
                      <span className="text-sm">{attachment.name}</span>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-muted-foreground">No attachments</p>
              )}
            </div>

            <Separator />

            {/* Timestamps */}
            <div className="text-xs text-muted-foreground space-y-1">
              <p>Created: {format(task.createdAt, "MMM d, yyyy")}</p>
              <p>Updated: {format(task.updatedAt, "MMM d, yyyy")}</p>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
