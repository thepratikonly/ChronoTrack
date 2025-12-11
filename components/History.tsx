import React, { useState, useEffect } from 'react';
import { Task, TaskCategory, TaskStatus, TaskFilter } from '../types';
import * as storage from '../services/storage';
import * as calendarService from '../services/calendar';
import TaskForm from './TaskForm';
import { Search, Filter, Edit2, Trash2, Calendar, Archive, CalendarPlus } from 'lucide-react';

const History: React.FC = () => {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [filter, setFilter] = useState<TaskFilter>({
    category: 'All',
    status: 'All',
    search: '',
  });
  const [editingTask, setEditingTask] = useState<Task | undefined>(undefined);
  const [showForm, setShowForm] = useState(false);

  useEffect(() => {
    loadTasks();
  }, [filter, showForm]);

  const loadTasks = () => {
    const allTasks = storage.getTasks();
    const filtered = storage.filterTasks(allTasks, filter);
    // Sort by date descending
    filtered.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime() || a.startTime.localeCompare(b.startTime));
    setTasks(filtered);
  };

  const handleDelete = (id: string) => {
    if (confirm('Are you sure you want to delete this task record?')) {
      storage.deleteTask(id);
      loadTasks();
    }
  };

  const handleEdit = (task: Task) => {
    setEditingTask(task);
    setShowForm(true);
  };

  const handleSave = (task: Task) => {
    storage.saveTask(task);
    setShowForm(false);
    setEditingTask(undefined);
    loadTasks();
  };

  const handleAddToCalendar = (task: Task) => {
    const url = calendarService.getGoogleCalendarUrl(task);
    window.open(url, '_blank');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Task History</h1>
          <p className="text-gray-500 mt-1">Review and manage your past activities.</p>
        </div>
      </div>

      {/* Filters Bar */}
      <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-200 grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
          <input 
            type="text"
            placeholder="Search tasks..."
            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none text-sm"
            value={filter.search}
            onChange={(e) => setFilter(prev => ({ ...prev, search: e.target.value }))}
          />
        </div>

        <div className="relative">
          <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
          <input 
            type="date"
            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none text-sm"
            value={filter.startDate || ''}
            onChange={(e) => setFilter(prev => ({ ...prev, startDate: e.target.value }))}
          />
        </div>

        <div className="relative">
           <Filter className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
           <select
             className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none text-sm bg-white"
             value={filter.category}
             onChange={(e) => setFilter(prev => ({ ...prev, category: e.target.value as any }))}
           >
             <option value="All">All Categories</option>
             {Object.values(TaskCategory).map(c => <option key={c} value={c}>{c}</option>)}
           </select>
        </div>

        <div className="relative">
           <div className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 rounded-full border-2 border-gray-400"></div>
           <select
             className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none text-sm bg-white"
             value={filter.status}
             onChange={(e) => setFilter(prev => ({ ...prev, status: e.target.value as any }))}
           >
             <option value="All">All Statuses</option>
             <option value="Completed">Completed</option>
             <option value="In Progress">In Progress</option>
             <option value="Pending">Pending</option>
             <option value="Overdue">Overdue</option>
           </select>
        </div>
      </div>

      {/* Task List Table */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead className="bg-gray-50 text-gray-600 text-xs uppercase font-semibold">
              <tr>
                <th className="px-6 py-4">Date</th>
                <th className="px-6 py-4">Time</th>
                <th className="px-6 py-4">Task</th>
                <th className="px-6 py-4">Category</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 text-sm">
              {tasks.length > 0 ? (
                tasks.map(task => (
                  <tr key={task.id} className="hover:bg-gray-50 transition-colors group">
                    <td className="px-6 py-4 font-medium text-gray-900 whitespace-nowrap">{task.date}</td>
                    <td className="px-6 py-4 text-gray-500 whitespace-nowrap">{task.startTime} - {task.endTime}</td>
                    <td className="px-6 py-4 text-gray-900">
                      <div className="font-medium">{task.title}</div>
                      {task.notes && <div className="text-gray-400 text-xs mt-0.5 truncate max-w-xs">{task.notes}</div>}
                    </td>
                    <td className="px-6 py-4">
                      <span className="bg-indigo-50 text-indigo-700 px-2 py-1 rounded text-xs font-medium border border-indigo-100">
                        {task.category}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`px-2 py-1 rounded-full text-xs font-medium border ${
                        task.status === 'Completed' ? 'bg-green-100 text-green-700 border-green-200' :
                        task.status === 'In Progress' ? 'bg-blue-100 text-blue-700 border-blue-200' :
                        task.status === 'Overdue' ? 'bg-red-100 text-red-700 border-red-200' :
                        'bg-gray-100 text-gray-600 border-gray-200'
                      }`}>
                        {task.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button 
                          onClick={() => handleAddToCalendar(task)}
                          className="p-1.5 hover:bg-indigo-50 rounded text-indigo-600 transition-colors"
                          title="Add to Google Calendar"
                          aria-label="Add to Google Calendar"
                        >
                          <CalendarPlus size={16} />
                        </button>
                        <button 
                          onClick={() => handleEdit(task)}
                          className="p-1.5 hover:bg-gray-200 rounded text-gray-600 transition-colors"
                        >
                          <Edit2 size={16} />
                        </button>
                        <button 
                          onClick={() => handleDelete(task.id)}
                          className="p-1.5 hover:bg-red-50 rounded text-red-500 transition-colors"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center text-gray-500">
                    <div className="flex flex-col items-center justify-center gap-3">
                      <div className="p-3 bg-gray-100 rounded-full"><Archive size={24} /></div>
                      <p>No tasks found matching your filters.</p>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {showForm && (
        <TaskForm 
          initialData={editingTask} 
          onSave={handleSave} 
          onCancel={() => { setShowForm(false); setEditingTask(undefined); }} 
        />
      )}
    </div>
  );
};

export default History;
