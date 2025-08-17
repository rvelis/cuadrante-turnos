export const calculateWorkerHours = (workerId, schedule, shifts, workers, month, year) => {
  if (!schedule || !schedule[workerId]) {
    return { total: 0, regular: 0, vacation: 0 };
  }

  const workerSchedule = schedule[workerId];
  let totalHours = 0;
  let regularHours = 0;
  let vacationHours = 0;

  // Get the number of days in the specified month
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  
  for (let day = 1; day <= daysInMonth; day++) {
    const dateKey = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    const shiftId = workerSchedule[dateKey];
    
    if (!shiftId) continue;
    
    if (shiftId === 'V') {
      // Get worker info to get vacation hours
      const worker = workers.find(w => w.id === workerId);
      const vacationHoursPerDay = Number(worker?.vacationHours || 8); // default to 8 if not specified
      vacationHours += vacationHoursPerDay;
      totalHours += vacationHoursPerDay;
    } else if (shiftId === 'L') {
      // Free day counts as 0 hours
      continue;
    } else {
      // Regular shift, find the shift and get its duration
      const shift = shifts.find(s => s.id === shiftId);
      if (shift) {
        regularHours += shift.duration;
        totalHours += shift.duration;
      }
    }
  }
  
  return {
    total: totalHours,
    regular: regularHours,
    vacation: vacationHours
  };
};

export const getShiftById = (shifts, shiftId, workers = [], workerId) => {
  if (shiftId === 'V') {
    // Find worker to get their vacation hours
    const worker = workers.find(w => w.id === workerId);
    const vacationHours = Number(worker?.vacationHours || 8); // default to 8 if not specified
    return { 
      id: 'V', 
      name: 'Vacaciones', 
      duration: vacationHours,
      backgroundColor: '#fde68a', 
      textColor: '#000000' 
    };
  } else if (shiftId === 'L') {
    return { 
      id: 'L', 
      name: 'Libre', 
      duration: 0,
      backgroundColor: '#bfdbfe', 
      textColor: '#000000' 
    };
  }
  
  return shifts.find(shift => shift.id === shiftId) || null;
};

export const getDefaultShifts = () => [
  {
    id: 'T1',
    name: 'Turno Mañana',
    startTime: '08:00',
    endTime: '16:00',
    duration: 8,
    backgroundColor: '#bbf7d0', // light green
    textColor: '#000000'
  },
  {
    id: 'T2',
    name: 'Turno Tarde',
    startTime: '16:00',
    endTime: '00:00',
    duration: 8,
    backgroundColor: '#c4b5fd', // light purple
    textColor: '#000000'
  },
  {
    id: 'T3',
    name: 'Turno Noche',
    startTime: '00:00',
    endTime: '08:00',
    duration: 8,
    backgroundColor: '#fecaca', // light red
    textColor: '#000000'
  }
];

export const getMonthName = (month) => {
  const months = [
    'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
    'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'
  ];
  return months[month];
};