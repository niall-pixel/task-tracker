import { Droppable } from '@hello-pangea/dnd'
import TaskCard from './TaskCard'

const columnTitles = {
  open: 'Open',
  in_progress: 'In Progress',
  review: 'Review',
  done: 'Done',
}

export default function Column({ status, tasks, onEditTask }) {
  return (
    <div className="column">
      <div className="column-header">
        <h2>{columnTitles[status]}</h2>
        <span className="task-count">{tasks.length}</span>
      </div>
      <Droppable droppableId={status}>
        {(provided, snapshot) => (
          <div
            className={`column-content ${snapshot.isDraggingOver ? 'dragging-over' : ''}`}
            ref={provided.innerRef}
            {...provided.droppableProps}
          >
            {tasks.map((task, index) => (
              <TaskCard
                key={task.id}
                task={task}
                index={index}
                onEdit={onEditTask}
              />
            ))}
            {provided.placeholder}
          </div>
        )}
      </Droppable>
    </div>
  )
}
