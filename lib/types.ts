export interface User {
  id: string
  name: string
  email: string
  avatar?: string
  role: "admin" | "member" | "viewer"
  createdAt: Date
}

export interface Board {
  id: string
  title: string
  description?: string
  ownerId: string
  members: User[]
  columns: Column[]
  createdAt: Date
  updatedAt: Date
}

export interface Column {
  id: string
  title: string
  boardId: string
  position: number
  tasks: Task[]
  color?: string
  createdAt: Date
  updatedAt: Date
}

export interface Task {
  id: string
  title: string
  description?: string
  columnId: string
  position: number
  priority: "low" | "medium" | "high" | "urgent"
  status: "todo" | "in-progress" | "review" | "done"
  assigneeId?: string
  assignee?: User
  dueDate?: Date
  tags: Tag[]
  comments: Comment[]
  attachments: Attachment[]
  createdAt: Date
  updatedAt: Date
  createdBy: string
}

export interface Tag {
  id: string
  name: string
  color: string
  boardId: string
}

export interface Comment {
  id: string
  content: string
  taskId: string
  authorId: string
  author: User
  createdAt: Date
  updatedAt: Date
}

export interface Attachment {
  id: string
  name: string
  url: string
  type: string
  size: number
  taskId: string
  uploadedBy: string
  createdAt: Date
}

export interface Activity {
  id: string
  type: "task_created" | "task_updated" | "task_moved" | "comment_added" | "member_added"
  description: string
  userId: string
  user: User
  boardId: string
  taskId?: string
  createdAt: Date
}
