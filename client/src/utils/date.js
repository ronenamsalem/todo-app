export const formatDate = (isoString) => (isoString ? new Date(isoString).toLocaleString('he-IL') : '');

export const formatDueDate = (dateString) => (dateString ? new Date(dateString).toLocaleDateString('he-IL') : '');

export const todayDateString = () => new Date().toISOString().slice(0, 10);

export const isOverdue = (task) => {
  if (!task.dueDate || task.completed) return false;
  return task.dueDate < todayDateString();
};
