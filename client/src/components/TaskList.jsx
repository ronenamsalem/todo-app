import TaskCard from './TaskCard';
import { styles } from '../styles';

function TaskList({ tasks, onToggle, onSave, onDelete }) {
  if (tasks.length === 0) {
    return <p style={styles.emptyState}>לא נמצאו משימות מתאימות 🎈</p>;
  }

  return (
    <div style={styles.taskList}>
      {tasks.map((task) => (
        <TaskCard key={task.id} task={task} onToggle={onToggle} onSave={onSave} onDelete={onDelete} />
      ))}
    </div>
  );
}

export default TaskList;
