import { Draggable } from '@hello-pangea/dnd'

const priorityColors = {
  low: '#22c55e',
  medium: '#eab308',
  high: '#f97316',
  urgent: '#ef4444',
}

export default function TaskCard({ task, index, onEdit }) {
  const formatDate = (dateString) => {
    if (!dateString) return null
    const date = new Date(dateString)
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
  }

  const isOverdue = () => {
    if (!task.due_date) return false
    const today = new Date()
    today.setHours(0, 0, 0, 0)
    const dueDate = new Date(task.due_date)
    return dueDate < today && task.status !== 'done'
  }

  return (
    <Draggable draggableId={task.id} index={index}>
      {(provided, snapshot) => (
        <div
          className={`task-card ${snapshot.isDragging ? 'dragging' : ''} ${isOverdue() ? 'overdue' : ''}`}
          ref={provided.innerRef}
          {...provided.draggableProps}
          {...provided.dragHandleProps}
          onClick={() => onEdit(task)}
        >
          <div className="task-card-header">
            <span
              className="priority-badge"
              style={{ backgroundColor: priorityColors[task.priority] }}
            >
              {task.priority}
            </span>
            {task.due_date && (
              <span className={`due-date ${isOverdue() ? 'overdue' : ''}`}>
                {formatDate(task.due_date)}
              </span>
            )}
          </div>
          <h3 className="task-title">{task.title}</h3>
          {task.description && (
            <p className="task-description">{task.description}</p>
          )}
          {task.category && (
            <span className="category-tag">{task.category}</span>
          )}
        </div>
      )}
    </Draggable>
  )
}
