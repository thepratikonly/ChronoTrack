import React, { useState, useEffect } from 'react';
import { Task, TaskStatus, Routine } from '../types';
import * as storage from '../services/storage';
import * as calendarService from '../services/calendar';
import { Plus, CheckCircle, Clock, AlertCircle, Calendar, CalendarPlus, Layers } from 'lucide-react';
import TaskForm from './TaskForm';
import RoutineManager from './RoutineManager';

const Dashboard: React.FC = () => {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [showRoutines, setShowRoutines] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | undefined>(undefined);
  const [today] = useState(new Date().toISOString().split('T')[0]);

  useEffect(() => {
    loadTodayTasks();
  }, [today, showForm]); // Reload when form closes or date changes

  const loadTodayTasks = () => {
    const allTasks = storage.getTasks();
    const todaysTasks = allTasks.filter(t => t.date === today).sort((a, b) => a.startTime.localeCompare(b.startTime));
    setTasks(todaysTasks);
  };

  const handleSave = (task: Task) => {
    storage.saveTask(task);
    setShowForm(false);
    setEditingTask(undefined);
    loadTodayTasks();
  };

  const handleEdit = (task: Task) => {
    setEditingTask(task);
    setShowForm(true);
  };

  const handleQuickStatusUpdate = (task: Task, newStatus: TaskStatus) => {
    const updatedTask = { ...task, status: newStatus };
    storage.saveTask(updatedTask);
    loadTodayTasks();
  };

  const handleAddToCalendar = (e: React.MouseEvent, task: Task) => {
    e.stopPropagation();
    const url = calendarService.getGoogleCalendarUrl(task);
    window.open(url, '_blank');
  };
  
  const handleApplyRoutine = (routine: Routine) => {
    const newTasks: Task[] = routine.tasks.map(rt => ({
      id: crypto.randomUUID(),
      date: today,
      startTime: rt.startTime,
      endTime: rt.endTime,
      category: rt.category,
      title: rt.title,
      notes: rt.notes || '',
      status: 'Pending',
      createdAt: Date.now()
    }));
    
    storage.saveTasks(newTasks);
    setShowRoutines(false);
    loadTodayTasks();
  };

  const getStatusColor = (status: TaskStatus) => {
    switch(status) {
      case 'Completed': return 'bg-green-100 text-green-800 border-green-200';
      case 'In Progress': return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'Overdue': return 'bg-red-100 text-red-800 border-red-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Today's Dashboard</h1>
          <p className="text-gray-500 flex items-center gap-2 mt-1">
            <Calendar size={16} /> {new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
          </p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => setShowRoutines(true)}
            className="bg-white border border-indigo-200 text-indigo-700 hover:bg-indigo-50 px-4 py-2 rounded-lg flex items-center gap-2 transition-all shadow-sm active:scale-95 font-medium"
          >
            <Layers size={18} /> Routines
          </button>
          <button
            onClick={() => { setEditingTask(undefined); setShowForm(true); }}
            className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg flex items-center gap-2 transition-all shadow-md active:scale-95 font-medium"
          >
            <Plus size={18} /> Add Task
          </button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatCard 
          label="Total Tasks" 
          value={tasks.length.toString()} 
          icon={<Calendar size={20} className="text-indigo-600" />} 
          bgColor="bg-indigo-50"
        />
        <StatCard 
          label="Completed" 
          value={tasks.filter(t => t.status === 'Completed').length.toString()} 
          icon={<CheckCircle size={20} className="text-green-600" />} 
          bgColor="bg-green-50"
        />
        <StatCard 
          label="In Progress" 
          value={tasks.filter(t => t.status === 'In Progress').length.toString()} 
          icon={<Clock size={20} className="text-blue-600" />} 
          bgColor="bg-blue-50"
        />
        <StatCard 
          label="Overdue/Pending" 
          value={tasks.filter(t => ['Overdue', 'Pending'].includes(t.status)).length.toString()} 
          icon={<AlertCircle size={20} className="text-orange-600" />} 
          bgColor="bg-orange-50"
        />
      </div>

      {/* Timeline / List */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-200 bg-gray-50">
          <h2 className="font-semibold text-gray-700">Schedule</h2>
        </div>
        {tasks.length === 0 ? (
          <div className="p-12 text-center text-gray-500">
            <p className="mb-4">No tasks scheduled for today.</p>
            <div className="flex justify-center gap-4">
              <button onClick={() => setShowRoutines(true)} className="text-indigo-600 font-medium hover:underline">Load a Routine</button>
              <span className="text-gray-300">|</span>
              <button onClick={() => { setEditingTask(undefined); setShowForm(true); }} className="text-indigo-600 font-medium hover:underline">Add Manually</button>
            </div>
          </div>
        ) : (
          <div className="divide-y divide-gray-100">
            {tasks.map(task => (
              <div key={task.id} className="p-4 hover:bg-gray-50 transition-colors flex flex-col sm:flex-row gap-4 items-start sm:items-center group">
                {/* Time Block */}
                <div className="min-w-[120px] flex flex-row sm:flex-col gap-2 sm:gap-0 items-center sm:items-start">
                  <span className="font-mono text-gray-900 font-medium">{task.startTime}</span>
                  <span className="text-gray-400 text-xs hidden sm:inline">to</span>
                  <span className="font-mono text-gray-500 text-sm">{task.endTime}</span>
                </div>
                
                {/* Task Details */}
                <div className="flex-1 cursor-pointer" onClick={() => handleEdit(task)}>
                  <div className="flex items-center gap-2">
                    <h3 className="font-semibold text-gray-900">{task.title}</h3>
                    <span className={`px-2 py-0.5 rounded-full text-xs font-medium border ${getStatusColor(task.status)}`}>
                      {task.status}
                    </span>
                  </div>
                  <div className="text-sm text-gray-500 mt-1 flex items-center gap-2">
                     <span className="bg-gray-100 px-2 rounded text-xs text-gray-600">{task.category}</span>
                     {task.notes && <span className="truncate max-w-[200px] text-gray-400">- {task.notes}</span>}
                  </div>
                </div>

                {/* Actions - Always Visible */}
                <div className="flex items-center gap-2">
                   <button 
                     onClick={(e) => handleAddToCalendar(e, task)}
                     className="p-2 text-indigo-600 hover:bg-indigo-50 rounded-full transition-colors"
                     title="Add to Google Calendar"
                     aria-label="Add to Google Calendar"
                   >
                     <CalendarPlus size={18} />
                   </button>
                   {task.status !== 'Completed' && (
                     <button 
                       onClick={() => handleQuickStatusUpdate(task, 'Completed')}
                       className="p-2 text-green-600 hover:bg-green-50 rounded-full transition-colors"
                       title="Mark Completed"
                     >
                       <CheckCircle size={18} />
                     </button>
                   )}
                   {task.status !== 'In Progress' && task.status !== 'Completed' && (
                     <button 
                        onClick={() => handleQuickStatusUpdate(task, 'In Progress')}
                        className="p-2 text-blue-600 hover:bg-blue-50 rounded-full transition-colors"
                        title="Mark In Progress"
                      >
                       <Clock size={18} />
                     </button>
                   )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {showForm && (
        <TaskForm 
          initialData={editingTask} 
          onSave={handleSave} 
          onCancel={() => { setShowForm(false); setEditingTask(undefined); }} 
        />
      )}

      {showRoutines && (
        <RoutineManager 
          onClose={() => setShowRoutines(false)}
          onApply={handleApplyRoutine}
        />
      )}
    </div>
  );
};

const StatCard: React.FC<{ label: string; value: string; icon: React.ReactNode; bgColor: string }> = ({ label, value, icon, bgColor }) => (
  <div className={`p-4 rounded-xl border border-gray-100 shadow-sm flex items-center gap-4 bg-white`}>
    <div className={`p-3 rounded-full ${bgColor}`}>
      {icon}
    </div>
    <div>
      <p className="text-sm text-gray-500">{label}</p>
      <p className="text-2xl font-bold text-gray-900">{value}</p>
    </div>
  </div>
);

export default Dashboard;
