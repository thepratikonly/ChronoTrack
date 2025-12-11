import { Task, TaskFilter, Routine } from '../types';

const STORAGE_KEY = 'chronotrack_data_v1';
const ROUTINE_KEY = 'chronotrack_routines_v1';

export const getTasks = (): Task[] => {
  try {
    const data = localStorage.getItem(STORAGE_KEY);
    return data ? JSON.parse(data) : [];
  } catch (error) {
    console.error('Error reading from localStorage', error);
    return [];
  }
};

export const saveTask = (task: Task): void => {
  const tasks = getTasks();
  const existingIndex = tasks.findIndex((t) => t.id === task.id);
  
  if (existingIndex >= 0) {
    tasks[existingIndex] = task;
  } else {
    tasks.push(task);
  }
  
  localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
};

export const saveTasks = (newTasks: Task[]): void => {
  const tasks = getTasks();
  tasks.push(...newTasks);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
};

export const deleteTask = (taskId: string): void => {
  const tasks = getTasks().filter((t) => t.id !== taskId);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
};

// Routine Storage
export const getRoutines = (): Routine[] => {
  try {
    const data = localStorage.getItem(ROUTINE_KEY);
    return data ? JSON.parse(data) : [];
  } catch (error) {
    console.error('Error reading routines', error);
    return [];
  }
};

export const saveRoutine = (routine: Routine): void => {
  const routines = getRoutines();
  const index = routines.findIndex(r => r.id === routine.id);
  if (index >= 0) {
    routines[index] = routine;
  } else {
    routines.push(routine);
  }
  localStorage.setItem(ROUTINE_KEY, JSON.stringify(routines));
};

export const deleteRoutine = (routineId: string): void => {
  const routines = getRoutines().filter(r => r.id !== routineId);
  localStorage.setItem(ROUTINE_KEY, JSON.stringify(routines));
};

export const filterTasks = (tasks: Task[], filter: TaskFilter): Task[] => {
  return tasks.filter((task) => {
    const matchesSearch = !filter.search || 
      task.title.toLowerCase().includes(filter.search.toLowerCase()) || 
      task.notes.toLowerCase().includes(filter.search.toLowerCase());
    
    const matchesCategory = !filter.category || filter.category === 'All' || task.category === filter.category;
    
    const matchesStatus = !filter.status || filter.status === 'All' || task.status === filter.status;
    
    const matchesStartDate = !filter.startDate || task.date >= filter.startDate;
    const matchesEndDate = !filter.endDate || task.date <= filter.endDate;

    return matchesSearch && matchesCategory && matchesStatus && matchesStartDate && matchesEndDate;
  });
};

export const calculateDurationHours = (start: string, end: string): number => {
  const [startH, startM] = start.split(':').map(Number);
  const [endH, endM] = end.split(':').map(Number);
  const startDate = new Date(0, 0, 0, startH, startM);
  const endDate = new Date(0, 0, 0, endH, endM);
  let diff = (endDate.getTime() - startDate.getTime()) / 1000 / 60 / 60; // hours
  if (diff < 0) diff += 24; // Handle midnight crossover simply
  return Math.max(0, diff);
};
