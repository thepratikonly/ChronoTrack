import React, { useState, useEffect, useCallback } from 'react';
import { Task, ReportMetrics } from '../types';
import * as storage from '../services/storage';
import { generateAiInsight } from '../services/geminiService';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { Sparkles, Loader2, Download } from 'lucide-react';

const COLORS = ['#4F46E5', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6', '#EC4899', '#6B7280'];

const Reports: React.FC = () => {
  const [range, setRange] = useState<'Day' | 'Week' | 'Month'>('Week');
  const [metrics, setMetrics] = useState<ReportMetrics | null>(null);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [aiAnalysis, setAiAnalysis] = useState<string | null>(null);
  const [isLoadingAi, setIsLoadingAi] = useState(false);

  const calculateMetrics = useCallback((filteredTasks: Task[]): ReportMetrics => {
    const hoursByCategory: Record<string, number> = {};
    const statusDistribution: Record<string, number> = {};
    let totalHours = 0;

    filteredTasks.forEach(task => {
      // Calculate hours
      const duration = storage.calculateDurationHours(task.startTime, task.endTime);
      totalHours += duration;
      hoursByCategory[task.category] = (hoursByCategory[task.category] || 0) + duration;
      
      // Status count
      statusDistribution[task.status] = (statusDistribution[task.status] || 0) + 1;
    });

    const completed = filteredTasks.filter(t => t.status === 'Completed').length;

    return {
      totalTasks: filteredTasks.length,
      completedTasks: completed,
      completionRate: filteredTasks.length ? (completed / filteredTasks.length) * 100 : 0,
      totalHours,
      hoursByCategory,
      statusDistribution
    };
  }, []);

  const loadData = useCallback(() => {
    const allTasks = storage.getTasks();
    const now = new Date();
    let startDate = new Date();

    if (range === 'Day') startDate.setDate(now.getDate() - 0); // Today
    if (range === 'Week') startDate.setDate(now.getDate() - 7);
    if (range === 'Month') startDate.setDate(now.getDate() - 30);

    const dateStr = range === 'Day' 
      ? now.toISOString().split('T')[0] // Specific optimization for "Today"
      : startDate.toISOString().split('T')[0];

    const filtered = allTasks.filter(t => t.date >= dateStr);
    
    // If range is 'Day', we only want tasks on that specific day, otherwise "Last X days"
    const finalTasks = range === 'Day' 
       ? filtered.filter(t => t.date === dateStr)
       : filtered;

    setTasks(finalTasks);
    setMetrics(calculateMetrics(finalTasks));
    setAiAnalysis(null); // Reset AI analysis on filter change
  }, [range, calculateMetrics]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleGenerateAi = async () => {
    if (!metrics || tasks.length === 0) return;
    setIsLoadingAi(true);
    const analysis = await generateAiInsight(tasks, metrics);
    setAiAnalysis(analysis);
    setIsLoadingAi(false);
  };

  // Transform data for Recharts
  const barData = metrics ? Object.entries(metrics.hoursByCategory).map(([name, value]) => ({ name, hours: value })) : [];
  const pieData = metrics ? Object.entries(metrics.statusDistribution).map(([name, value]) => ({ name, value })) : [];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
           <h1 className="text-2xl font-bold text-gray-900">Performance Reports</h1>
           <p className="text-gray-500 mt-1">Analyze your productivity and time usage.</p>
        </div>
        <div className="bg-white p-1 rounded-lg border border-gray-200 flex text-sm shadow-sm">
          {(['Day', 'Week', 'Month'] as const).map((r) => (
            <button
              key={r}
              onClick={() => setRange(r)}
              className={`px-4 py-1.5 rounded-md transition-colors ${range === r ? 'bg-indigo-600 text-white font-medium' : 'text-gray-600 hover:bg-gray-50'}`}
            >
              {r === 'Day' ? 'Today' : `Last ${r}`}
            </button>
          ))}
        </div>
      </div>

      {metrics && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Main Metrics */}
          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200 md:col-span-2 grid grid-cols-2 md:grid-cols-4 gap-6">
             <div>
                <p className="text-sm text-gray-500">Total Hours</p>
                <p className="text-3xl font-bold text-indigo-600">{metrics.totalHours.toFixed(1)}h</p>
             </div>
             <div>
                <p className="text-sm text-gray-500">Tasks Completed</p>
                <p className="text-3xl font-bold text-green-600">{metrics.completedTasks} <span className="text-base text-gray-400 font-normal">/ {metrics.totalTasks}</span></p>
             </div>
             <div>
                <p className="text-sm text-gray-500">Completion Rate</p>
                <p className="text-3xl font-bold text-blue-600">{Math.round(metrics.completionRate)}%</p>
             </div>
             <div>
                <p className="text-sm text-gray-500">Avg Duration</p>
                <p className="text-3xl font-bold text-orange-600">{metrics.totalTasks ? (metrics.totalHours / metrics.totalTasks).toFixed(1) : 0}h</p>
             </div>
          </div>

          {/* Charts */}
          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200 h-[350px]">
            <h3 className="text-lg font-semibold text-gray-800 mb-4">Hours by Category</h3>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={barData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="name" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis fontSize={12} tickLine={false} axisLine={false} />
                <Tooltip cursor={{fill: '#f3f4f6'}} contentStyle={{borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)'}} />
                <Bar dataKey="hours" fill="#4F46E5" radius={[4, 4, 0, 0]} barSize={40} />
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200 h-[350px]">
            <h3 className="text-lg font-semibold text-gray-800 mb-4">Task Status Distribution</h3>
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={100}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {pieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip contentStyle={{borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)'}} />
                <Legend verticalAlign="bottom" height={36} iconType="circle" />
              </PieChart>
            </ResponsiveContainer>
          </div>

          {/* AI Insights Section */}
          <div className="bg-gradient-to-br from-indigo-50 to-purple-50 p-6 rounded-xl border border-indigo-100 md:col-span-2">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-bold text-indigo-900 flex items-center gap-2">
                <Sparkles size={20} className="text-indigo-600" /> 
                AI Smart Analysis
              </h3>
              {!aiAnalysis && (
                 <button 
                  onClick={handleGenerateAi}
                  disabled={isLoadingAi || tasks.length === 0}
                  className="bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-300 text-white px-4 py-2 rounded-lg text-sm font-medium flex items-center gap-2 transition-colors"
                 >
                   {isLoadingAi ? <Loader2 size={16} className="animate-spin" /> : <Sparkles size={16} />}
                   Generate Insights
                 </button>
              )}
            </div>
            
            {aiAnalysis ? (
              <div className="prose prose-indigo max-w-none text-gray-700 bg-white/60 p-4 rounded-lg">
                <pre className="whitespace-pre-wrap font-sans text-sm leading-relaxed">{aiAnalysis}</pre>
                <div className="mt-4 flex justify-end">
                  <button onClick={() => setAiAnalysis(null)} className="text-xs text-indigo-600 hover:text-indigo-800 underline">
                    Refresh Analysis
                  </button>
                </div>
              </div>
            ) : (
              <div className="text-center py-8 text-indigo-400">
                <p>Click "Generate Insights" to get a detailed breakdown of your productivity trends using Gemini AI.</p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default Reports;
