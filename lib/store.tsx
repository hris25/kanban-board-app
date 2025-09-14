"use client"

import type React from "react"

import { createContext, useContext, useReducer, type ReactNode } from "react"
import type { Board, Column, Task, User } from "./types"
import { mockBoard, mockUsers } from "./mock-data"

interface AppState {
  currentUser: User | null
  currentBoard: Board | null
  boards: Board[]
  isLoading: boolean
}

type AppAction =
  | { type: "SET_CURRENT_USER"; payload: User }
  | { type: "SET_CURRENT_BOARD"; payload: Board }
  | { type: "UPDATE_TASK"; payload: { taskId: string; updates: Partial<Task> } }
  | { type: "MOVE_TASK"; payload: { taskId: string; newColumnId: string; newPosition: number } }
  | { type: "ADD_TASK"; payload: { columnId: string; task: Omit<Task, "id" | "createdAt" | "updatedAt"> } }
  | { type: "DELETE_TASK"; payload: string }
  | { type: "ADD_COLUMN"; payload: Omit<Column, "id" | "createdAt" | "updatedAt"> }
  | { type: "UPDATE_COLUMN"; payload: { columnId: string; updates: Partial<Column> } }
  | { type: "DELETE_COLUMN"; payload: string }
  | { type: "SET_LOADING"; payload: boolean }

const initialState: AppState = {
  currentUser: mockUsers[0], // Default to first user for demo
  currentBoard: mockBoard,
  boards: [mockBoard],
  isLoading: false,
}

function generateId(): string {
  return Math.random().toString(36).substr(2, 9)
}

function appReducer(state: AppState, action: AppAction): AppState {
  switch (action.type) {
    case "SET_CURRENT_USER":
      return { ...state, currentUser: action.payload }

    case "SET_CURRENT_BOARD":
      return { ...state, currentBoard: action.payload }

    case "UPDATE_TASK":
      if (!state.currentBoard) return state

      const updatedBoard = {
        ...state.currentBoard,
        columns: state.currentBoard.columns.map((column) => ({
          ...column,
          tasks: column.tasks.map((task) =>
            task.id === action.payload.taskId ? { ...task, ...action.payload.updates, updatedAt: new Date() } : task,
          ),
        })),
      }

      return {
        ...state,
        currentBoard: updatedBoard,
        boards: state.boards.map((board) => (board.id === updatedBoard.id ? updatedBoard : board)),
      }

    case "ADD_TASK":
      if (!state.currentBoard || !state.currentUser) return state

      const newTask: Task = {
        ...action.payload.task,
        id: generateId(),
        createdAt: new Date(),
        updatedAt: new Date(),
        createdBy: state.currentUser.id,
        position: 0, // Add to top of column
        status: action.payload.task.status || "todo",
        tags: action.payload.task.tags || [],
        comments: [],
        attachments: [],
        assignee: action.payload.task.assigneeId
          ? state.currentBoard.members.find((m) => m.id === action.payload.task.assigneeId)
          : undefined,
      }

      const boardWithNewTask = {
        ...state.currentBoard,
        columns: state.currentBoard.columns.map((column) =>
          column.id === action.payload.columnId
            ? {
                ...column,
                tasks: [newTask, ...column.tasks.map((t) => ({ ...t, position: t.position + 1 }))],
              }
            : column,
        ),
        updatedAt: new Date(),
      }

      return {
        ...state,
        currentBoard: boardWithNewTask,
        boards: state.boards.map((board) => (board.id === boardWithNewTask.id ? boardWithNewTask : board)),
      }

    case "DELETE_TASK":
      if (!state.currentBoard) return state

      const boardWithDeletedTask = {
        ...state.currentBoard,
        columns: state.currentBoard.columns.map((column) => ({
          ...column,
          tasks: column.tasks.filter((task) => task.id !== action.payload),
        })),
        updatedAt: new Date(),
      }

      return {
        ...state,
        currentBoard: boardWithDeletedTask,
        boards: state.boards.map((board) => (board.id === boardWithDeletedTask.id ? boardWithDeletedTask : board)),
      }

    case "MOVE_TASK":
      if (!state.currentBoard) return state

      const { taskId, newColumnId, newPosition } = action.payload
      let taskToMove: Task | null = null

      // Find and remove the task from its current column
      const columnsWithTaskRemoved = state.currentBoard.columns.map((column) => {
        const taskIndex = column.tasks.findIndex((task) => task.id === taskId)
        if (taskIndex !== -1) {
          taskToMove = column.tasks[taskIndex]
          // Reorder remaining tasks in source column
          return {
            ...column,
            tasks: column.tasks
              .filter((task) => task.id !== taskId)
              .map((task, index) => ({ ...task, position: index })),
          }
        }
        return column
      })

      if (!taskToMove) return state

      // Add the task to the new column at the specified position
      const columnsWithTaskAdded = columnsWithTaskRemoved.map((column) => {
        if (column.id === newColumnId) {
          const updatedTask = {
            ...taskToMove!,
            columnId: newColumnId,
            position: newPosition,
            updatedAt: new Date(),
          }

          // Insert task at the specified position and reorder
          const newTasks = [...column.tasks]
          newTasks.splice(newPosition, 0, updatedTask)

          // Reorder all tasks in the target column
          return {
            ...column,
            tasks: newTasks.map((task, index) => ({ ...task, position: index })),
          }
        }
        return column
      })

      const boardWithMovedTask = {
        ...state.currentBoard,
        columns: columnsWithTaskAdded,
        updatedAt: new Date(),
      }

      return {
        ...state,
        currentBoard: boardWithMovedTask,
        boards: state.boards.map((board) => (board.id === boardWithMovedTask.id ? boardWithMovedTask : board)),
      }

    case "SET_LOADING":
      return { ...state, isLoading: action.payload }

    default:
      return state
  }
}

const AppContext = createContext<{
  state: AppState
  dispatch: React.Dispatch<AppAction>
} | null>(null)

export function AppProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(appReducer, initialState)

  return <AppContext.Provider value={{ state, dispatch }}>{children}</AppContext.Provider>
}

export function useAppStore() {
  const context = useContext(AppContext)
  if (!context) {
    throw new Error("useAppStore must be used within an AppProvider")
  }
  return context
}
