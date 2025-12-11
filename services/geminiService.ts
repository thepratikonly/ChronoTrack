import { GoogleGenAI } from "@google/genai";
import { Task, ReportMetrics } from '../types';

const getAiClient = () => {
  const apiKey = process.env.API_KEY;
  if (!apiKey) throw new Error("API Key not found");
  return new GoogleGenAI({ apiKey });
};

export const generateAiInsight = async (tasks: Task[], metrics: ReportMetrics): Promise<string> => {
  try {
    const ai = getAiClient();
    
    // Prepare a lightweight summary of tasks to avoid token limits
    const taskSummary = tasks.map(t => ({
      date: t.date,
      cat: t.category,
      dur: `${t.startTime}-${t.endTime}`,
      status: t.status,
      title: t.title
    }));

    const prompt = `
      Analyze the following productivity data and provide a concise, encouraging, and actionable report.
      
      Metrics:
      - Total Tasks: ${metrics.totalTasks}
      - Completion Rate: ${Math.round(metrics.completionRate)}%
      - Total Hours Logged: ${metrics.totalHours.toFixed(1)}
      - Hours by Category: ${JSON.stringify(metrics.hoursByCategory)}
      
      Recent Task List (JSON sample):
      ${JSON.stringify(taskSummary.slice(0, 30))}... (truncated if long)

      Please provide:
      1. A brief summary of productivity trends.
      2. Identification of the most time-consuming category.
      3. One specific actionable tip to improve workflow or balance based on this data.
      
      Format with clear headings in Markdown.
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });

    return response.text || "Unable to generate insights at this time.";
  } catch (error) {
    console.error("AI Generation Error:", error);
    return "Error generating AI insights. Please check your API key or internet connection.";
  }
};
