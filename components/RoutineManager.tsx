import React, { useState, useEffect } from 'react';
import { Routine, RoutineTask, TaskCategory } from '../types';
import * as storage from '../services/storage';
import { X, Plus, Trash2, Save, Play, Edit2, ArrowLeft, Layers } from 'lucide-react';

interface RoutineManagerProps {
  onClose: () => void;
  onApply: (routine: Routine) => void;
}

const RoutineManager: React.FC<RoutineManagerProps> = ({ onClose, onApply }) => {
  const [routines, setRoutines] = useState<Routine[]>([]);
  const [view, setView] = useState<'list' | 'edit'>('list');
  const [editingRoutine, setEditingRoutine] = useState<Routine | null>(null);

  // Form State
  const [formName, setFormName] = useState('');
  const [formTasks, setFormTasks] = useState<RoutineTask[]>([]);

  useEffect(() => {
    loadRoutines();
  }, []);

  const loadRoutines = () => {
    setRoutines(storage.getRoutines());
  };

  const startCreate = () => {
    setFormName('');
    setFormTasks([{ startTime: '09:00', endTime: '10:00', category: TaskCategory.WORK, title: '', notes: '' }]);
    setEditingRoutine(null);
    setView('edit');
  };

  const startEdit = (routine: Routine) => {
    setFormName(routine.name);
    setFormTasks([...routine.tasks]);
    setEditingRoutine(routine);
    setView('edit');
  };

  const handleDelete = (id: string) => {
    if (confirm('Delete this routine template?')) {
      storage.deleteRoutine(id);
      loadRoutines();
    }
  };

  const handleSave = () => {
    if (!formName.trim()) {
      alert('Please give your routine a name.');
      return;
    }
    if (formTasks.length === 0) {
      alert('Please add at least one task.');
      return;
    }

    const newRoutine: Routine = {
      id: editingRoutine ? editingRoutine.id : crypto.randomUUID(),
      name: formName,
      tasks: formTasks
    };

    storage.saveRoutine(newRoutine);
    loadRoutines();
    setView('list');
  };

  const updateTask = (index: number, field: keyof RoutineTask, value: any) => {
    const updated = [...formTasks];
    updated[index] = { ...updated[index], [field]: value };
    setFormTasks(updated);
  };

  const addTaskRow = () => {
    setFormTasks([...formTasks, { startTime: '10:00', endTime: '11:00', category: TaskCategory.WORK, title: '', notes: '' }]);
  };

  const removeTaskRow = (index: number) => {
    setFormTasks(formTasks.filter((_, i) => i !== index));
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-2xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="px-6 py-4 border-b border-gray-100 flex justify-between items-center bg-indigo-600 text-white">
          <div className="flex items-center gap-3">
             <Layers size={20} />
             <h2 className="text-xl font-semibold">
               {view === 'list' ? 'Daily Routines' : (editingRoutine ? 'Edit Routine' : 'New Routine')}
             </h2>
          </div>
          <button onClick={onClose} className="hover:bg-indigo-700 p-1 rounded-full transition-colors">
            <X size={20} />
          </button>
        </div>

        {view === 'list' ? (
          <div className="p-6 overflow-y-auto flex-1 bg-gray-50">
            {routines.length === 0 ? (
              <div className="text-center py-10">
                <p className="text-gray-500 mb-4">No routines found. Create a template for your typical days.</p>
                <button 
                  onClick={startCreate}
                  className="bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700 transition-colors inline-flex items-center gap-2"
                >
                  <Plus size={18} /> Create First Routine
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                 <button 
                  onClick={startCreate}
                  className="w-full bg-white border-2 border-dashed border-gray-300 text-gray-500 p-3 rounded-xl hover:border-indigo-500 hover:text-indigo-600 transition-colors flex items-center justify-center gap-2 font-medium"
                >
                  <Plus size={18} /> Create New Routine
                </button>
                {routines.map(routine => (
                  <div key={routine.id} className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm flex items-center justify-between group hover:border-indigo-200 transition-colors">
                    <div>
                      <h3 className="font-bold text-gray-900">{routine.name}</h3>
                      <p className="text-sm text-gray-500">{routine.tasks.length} tasks defined</p>
                    </div>
                    <div className="flex items-center gap-2">
                       <button 
                         onClick={() => onApply(routine)}
                         className="bg-green-50 text-green-700 hover:bg-green-100 px-3 py-1.5 rounded-lg text-sm font-medium flex items-center gap-1.5 transition-colors border border-green-200"
                         title="Apply this routine to today"
                       >
                         <Play size={16} /> Apply
                       </button>
                       <div className="h-6 w-px bg-gray-200 mx-1"></div>
                       <button 
                         onClick={() => startEdit(routine)}
                         className="p-2 text-gray-500 hover:bg-indigo-50 hover:text-indigo-600 rounded-lg transition-colors"
                       >
                         <Edit2 size={18} />
                       </button>
                       <button 
                         onClick={() => handleDelete(routine.id)}
                         className="p-2 text-gray-500 hover:bg-red-50 hover:text-red-600 rounded-lg transition-colors"
                       >
                         <Trash2 size={18} />
                       </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        ) : (
          <div className="flex-1 flex flex-col overflow-hidden">
             <div className="p-4 border-b border-gray-100 flex items-center gap-4 bg-gray-50">
               <button onClick={() => setView('list')} className="text-gray-500 hover:text-gray-900">
                 <ArrowLeft size={20} />
               </button>
               <input 
                 type="text"
                 value={formName}
                 onChange={(e) => setFormName(e.target.value)}
                 placeholder="Routine Name (e.g., Weekday Work)"
                 className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none font-medium"
               />
               <button onClick={handleSave} className="bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700 transition-colors flex items-center gap-2">
                 <Save size={18} /> Save
               </button>
             </div>
             
             <div className="flex-1 overflow-y-auto p-4 space-y-2">
                {formTasks.map((task, idx) => (
                  <div key={idx} className="flex gap-2 items-start bg-gray-50 p-2 rounded-lg border border-gray-100">
                    <div className="w-8 h-8 flex items-center justify-center text-xs font-bold text-gray-400 mt-2 rounded-full bg-white border border-gray-200">
                      {idx + 1}
                    </div>
                    <div className="flex-1 grid grid-cols-12 gap-2">
                      <div className="col-span-3 sm:col-span-2">
                        <input type="time" value={task.startTime} onChange={(e) => updateTask(idx, 'startTime', e.target.value)} className="w-full p-2 border border-gray-300 rounded text-sm" />
                      </div>
                      <div className="col-span-3 sm:col-span-2">
                         <input type="time" value={task.endTime} onChange={(e) => updateTask(idx, 'endTime', e.target.value)} className="w-full p-2 border border-gray-300 rounded text-sm" />
                      </div>
                      <div className="col-span-6 sm:col-span-3">
                         <select value={task.category} onChange={(e) => updateTask(idx, 'category', e.target.value)} className="w-full p-2 border border-gray-300 rounded text-sm">
                            {Object.values(TaskCategory).map(c => <option key={c} value={c}>{c}</option>)}
                         </select>
                      </div>
                      <div className="col-span-12 sm:col-span-5">
                         <input type="text" value={task.title} onChange={(e) => updateTask(idx, 'title', e.target.value)} placeholder="Task Title" className="w-full p-2 border border-gray-300 rounded text-sm" />
                      </div>
                    </div>
                    <button onClick={() => removeTaskRow(idx)} className="p-2 text-gray-400 hover:text-red-500 mt-0.5"><Trash2 size={16} /></button>
                  </div>
                ))}
                
                <button onClick={addTaskRow} className="w-full py-3 border-2 border-dashed border-gray-300 text-gray-500 rounded-lg hover:border-indigo-400 hover:text-indigo-600 transition-colors flex items-center justify-center gap-2 text-sm font-medium">
                  <Plus size={16} /> Add Another Task
                </button>
             </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default RoutineManager;
