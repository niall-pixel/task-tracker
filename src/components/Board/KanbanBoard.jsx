import { useState, useEffect } from 'react'
import { DragDropContext } from '@hello-pangea/dnd'
import { supabase } from '../../lib/supabase'
import { useAuth } from '../../context/AuthContext'
import Column from './Column'
import TaskForm from '../Tasks/TaskForm'

const STATUSES = ['open', 'in_progress', 'review', 'done']

export default function KanbanBoard() {
  const [tasks, setTasks] = useState([])
  const [loading, setLoading] = useState(true)
  const [showTaskForm, setShowTaskForm] = useState(false)
  const [editingTask, setEditingTask] = useState(null)
  const { user } = useAuth()

  useEffect(() => {
    fetchTasks()
  }, [])

  const fetchTasks = async () => {
    const { data, error } = await supabase
      .from('tasks')
      .select('*')
      .order('position', { ascending: true })

    if (error) {
      console.error('Error fetching tasks:', error)
    } else {
      setTasks(data || [])
    }
    setLoading(false)
  }

  const onDragEnd = async (result) => {
    const { destination, source, draggableId } = result

    if (!destination) return

    if (
      destination.droppableId === source.droppableId &&
      destination.index === source.index
    ) {
      return
    }

    const newStatus = destination.droppableId
    const taskId = draggableId

    // Optimistic update
    setTasks((prevTasks) => {
      const updatedTasks = prevTasks.map((task) =>
        task.id === taskId ? { ...task, status: newStatus } : task
      )

      // Reorder within the column
      const columnTasks = updatedTasks.filter((t) => t.status === newStatus)
      const movedTask = columnTasks.find((t) => t.id === taskId)
      const otherTasks = columnTasks.filter((t) => t.id !== taskId)
      otherTasks.splice(destination.index, 0, movedTask)

      // Update positions
      return updatedTasks.map((task) => {
        if (task.status === newStatus) {
          const newPosition = otherTasks.findIndex((t) => t.id === task.id)
          return { ...task, position: newPosition >= 0 ? newPosition : task.position }
        }
        return task
      })
    })

    // Sync with Supabase
    const { error } = await supabase
      .from('tasks')
      .update({ status: newStatus, position: destination.index })
      .eq('id', taskId)

    if (error) {
      console.error('Error updating task:', error)
      fetchTasks() // Revert on error
    }
  }

  const handleAddTask = () => {
    setEditingTask(null)
    setShowTaskForm(true)
  }

  const handleEditTask = (task) => {
    setEditingTask(task)
    setShowTaskForm(true)
  }

  const handleCloseForm = () => {
    setShowTaskForm(false)
    setEditingTask(null)
  }

  const handleSaveTask = async (taskData) => {
    if (editingTask) {
      // Update existing task
      const { error } = await supabase
        .from('tasks')
        .update(taskData)
        .eq('id', editingTask.id)

      if (error) {
        console.error('Error updating task:', error)
        return
      }
    } else {
      // Create new task
      const { error } = await supabase.from('tasks').insert({
        ...taskData,
        user_id: user.id,
        position: tasks.filter((t) => t.status === taskData.status).length,
      })

      if (error) {
        console.error('Error creating task:', error)
        return
      }
    }

    handleCloseForm()
    fetchTasks()
  }

  const handleDeleteTask = async (taskId) => {
    const { error } = await supabase.from('tasks').delete().eq('id', taskId)

    if (error) {
      console.error('Error deleting task:', error)
      return
    }

    handleCloseForm()
    fetchTasks()
  }

  const getTasksByStatus = (status) => {
    return tasks
      .filter((task) => task.status === status)
      .sort((a, b) => a.position - b.position)
  }

  if (loading) {
    return (
      <div className="loading-container">
        <div className="loading-spinner"></div>
      </div>
    )
  }

  return (
    <div className="board-container">
      <div className="board-header">
        <h2>My Tasks</h2>
        <button onClick={handleAddTask} className="btn btn-primary">
          + Add Task
        </button>
      </div>
      <DragDropContext onDragEnd={onDragEnd}>
        <div className="board">
          {STATUSES.map((status) => (
            <Column
              key={status}
              status={status}
              tasks={getTasksByStatus(status)}
              onEditTask={handleEditTask}
            />
          ))}
        </div>
      </DragDropContext>
      {showTaskForm && (
        <TaskForm
          task={editingTask}
          onClose={handleCloseForm}
          onSave={handleSaveTask}
          onDelete={editingTask ? () => handleDeleteTask(editingTask.id) : null}
        />
      )}
    </div>
  )
}
