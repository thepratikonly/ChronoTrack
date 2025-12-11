export type TaskStatus = 'Pending' | 'In Progress' | 'Completed' | 'Overdue';

export enum TaskCategory {
  WORK = 'Work',
  MEETING = 'Meeting',
  PERSONAL = 'Personal',
  LEARNING = 'Learning',
  HEALTH = 'Health',
  CHORES = 'Chores',
  OTHER = 'Other'
}

export interface Task {
  id: string;
  date: string; // YYYY-MM-DD
  startTime: string; // HH:mm
  endTime: string; // HH:mm
  category: TaskCategory;
  title: string;
  notes: string;
  status: TaskStatus;
  createdAt: number;
}

export interface RoutineTask {
  startTime: string;
  endTime: string;
  category: TaskCategory;
  title: string;
  notes: string;
}

export interface Routine {
  id: string;
  name: string;
  tasks: RoutineTask[];
}

export interface TaskFilter {
  startDate?: string;
  endDate?: string;
  search?: string;
  category?: TaskCategory | 'All';
  status?: TaskStatus | 'All';
}

export interface ReportMetrics {
  totalTasks: number;
  completedTasks: number;
  completionRate: number;
  totalHours: number;
  hoursByCategory: Record<string, number>;
  statusDistribution: Record<string, number>;
}
