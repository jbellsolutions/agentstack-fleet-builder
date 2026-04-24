import { NextResponse } from "next/server"
import { promises as fs } from "fs"
import path from "path"

const TASKS_FILE = path.join(process.cwd(), "data", "tasks.json")

interface Task {
  id: string
  phase: string
  title: string
  status: string
  dueDate: string
}

async function readTasks(): Promise<Task[]> {
  const data = await fs.readFile(TASKS_FILE, "utf-8")
  return JSON.parse(data)
}

async function writeTasks(tasks: Task[]) {
  await fs.writeFile(TASKS_FILE, JSON.stringify(tasks, null, 2))
}

export async function GET() {
  try {
    const tasks = await readTasks()
    return NextResponse.json(tasks)
  } catch {
    return NextResponse.json([], { status: 200 })
  }
}

export async function PUT(request: Request) {
  try {
    const { id, status } = await request.json()
    const tasks = await readTasks()
    const idx = tasks.findIndex((t) => t.id === id)
    if (idx === -1) return NextResponse.json({ error: "Task not found" }, { status: 404 })
    tasks[idx].status = status
    await writeTasks(tasks)
    return NextResponse.json(tasks[idx])
  } catch {
    return NextResponse.json({ error: "Failed to update" }, { status: 500 })
  }
}

export async function POST(request: Request) {
  try {
    const { phase, title, dueDate } = await request.json()
    const tasks = await readTasks()
    const newTask: Task = {
      id: `t${Date.now()}`,
      phase,
      title,
      status: "todo",
      dueDate: dueDate || "",
    }
    tasks.push(newTask)
    await writeTasks(tasks)
    return NextResponse.json(newTask, { status: 201 })
  } catch {
    return NextResponse.json({ error: "Failed to create" }, { status: 500 })
  }
}
