import { getTodayISO } from './dateUtils.js';

function escapeCSV(value) {
  const str = String(value ?? '');
  if (str.includes(',') || str.includes('"') || str.includes('\n')) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function exportFitnessDataCSV({
  activities = [],
  workouts = [],
  nutrition = [],
  water = [],
  sleep = [],
  health = [],
  goals = [],
}) {
  const rows = [
    ['Section', 'Date', 'Title / Category', 'Primary Metric', 'Secondary Metric', 'Notes'],
  ];

  activities.forEach((a) => {
    rows.push([
      'Activity',
      a.date,
      a.type || a.title,
      `${a.steps || 0} steps`,
      `${a.calories || 0} kcal / ${a.duration || 0} min / ${a.distance || 0} km`,
      a.notes || '',
    ]);
  });

  workouts.forEach((w) => {
    rows.push([
      'Workout',
      w.date,
      `${w.title} (${w.category})`,
      `${w.duration || 0} min`,
      `${w.calories || 0} est kcal`,
      `${(w.exercises || []).length} exercises`,
    ]);
  });

  nutrition.forEach((n) => {
    rows.push([
      'Nutrition',
      n.date,
      `${n.name} (${n.meal})`,
      `${n.calories || 0} est kcal`,
      `P:${n.protein || 0}g C:${n.carbs || 0}g F:${n.fat || 0}g`,
      n.serving || '',
    ]);
  });

  water.forEach((w) => {
    rows.push(['Water', w.date, 'Hydration', `${w.amount || 0} ml`, w.time || '', '']);
  });

  sleep.forEach((s) => {
    rows.push([
      'Sleep',
      s.date,
      `Quality: ${s.quality}`,
      `${s.duration || 0} hrs`,
      `${s.sleepTime} - ${s.wakeTime}`,
      s.notes || '',
    ]);
  });

  health.forEach((h) => {
    rows.push([
      'Health Metrics',
      h.date,
      'Body Measurement',
      `${h.weight || 0} kg`,
      `HR: ${h.heartRate || '-'} bpm | BP: ${h.bloodPressure || '-'} | BF: ${h.bodyFat || '-'}%`,
      '',
    ]);
  });

  goals.forEach((g) => {
    rows.push([
      'Goal',
      g.targetDate || '',
      g.title,
      `${g.current || 0} / ${g.target || 0} ${g.unit || ''}`,
      g.completed ? 'Completed' : 'In Progress',
      g.category || '',
    ]);
  });

  const csvString = rows.map((row) => row.map(escapeCSV).join(',')).join('\n');
  const blob = new Blob([csvString], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', `fittrack-pro-export-${getTodayISO()}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
