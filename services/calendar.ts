import { Task } from '../types';

export const getGoogleCalendarUrl = (task: Task): string => {
  // Helper to format date/time to YYYYMMDDTHHmmss format required by Google
  const formatDateTime = (date: string, time: string) => {
    return date.replace(/-/g, '') + 'T' + time.replace(/:/g, '') + '00';
  };

  const start = formatDateTime(task.date, task.startTime);
  const end = formatDateTime(task.date, task.endTime);
  
  const title = encodeURIComponent(task.title);
  
  // Construct a detailed description
  const details = encodeURIComponent(
    `[ChronoTrack] ${task.category} Task\n\nNotes: ${task.notes || 'None'}\nStatus: ${task.status}`
  );

  // Google Calendar Template URL
  return `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${title}&dates=${start}/${end}&details=${details}`;
};
