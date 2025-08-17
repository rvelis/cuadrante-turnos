import { useState, useEffect } from 'react';

const useSchedule = (initialWorkers = [], initialShifts = []) => {
  // Initialize states with data from localStorage if available, otherwise use initial values
  const [workers, setWorkers] = useState(() => {
    try {
      const savedWorkers = localStorage.getItem('turnoFacil_workers');
      return savedWorkers ? JSON.parse(savedWorkers) : initialWorkers;
    } catch (error) {
      console.error('Error loading workers from localStorage:', error);
      return initialWorkers;
    }
  });
  
  const [shifts, setShifts] = useState(() => {
    try {
      const savedShifts = localStorage.getItem('turnoFacil_shifts');
      return savedShifts ? JSON.parse(savedShifts) : initialShifts;
    } catch (error) {
      console.error('Error loading shifts from localStorage:', error);
      return initialShifts;
    }
  });
  
  const [schedule, setSchedule] = useState(() => {
    try {
      const savedSchedule = localStorage.getItem('turnoFacil_schedule');
      return savedSchedule ? JSON.parse(savedSchedule) : {};
    } catch (error) {
      console.error('Error loading schedule from localStorage:', error);
      return {};
    }
  });
  
  // Default to current month and year or saved values
  const currentDate = new Date();
  const [currentMonth, setCurrentMonth] = useState(() => {
    try {
      const savedMonth = localStorage.getItem('turnoFacil_currentMonth');
      return savedMonth ? parseInt(savedMonth) : currentDate.getMonth();
    } catch (error) {
      return currentDate.getMonth(); // 0-11
    }
  });
  
  const [currentYear, setCurrentYear] = useState(() => {
    try {
      const savedYear = localStorage.getItem('turnoFacil_currentYear');
      return savedYear ? parseInt(savedYear) : currentDate.getFullYear();
    } catch (error) {
      return currentDate.getFullYear();
    }
  });

  // Save data to localStorage when it changes
  useEffect(() => {
    try {
      localStorage.setItem('turnoFacil_workers', JSON.stringify(workers));
      localStorage.setItem('turnoFacil_shifts', JSON.stringify(shifts));
      localStorage.setItem('turnoFacil_schedule', JSON.stringify(schedule));
      localStorage.setItem('turnoFacil_currentMonth', currentMonth.toString());
      localStorage.setItem('turnoFacil_currentYear', currentYear.toString());
    } catch (error) {
      console.error('Error saving data to localStorage:', error);
    }
  }, [workers, shifts, schedule, currentMonth, currentYear]);

  // Worker management
  const addWorker = (worker) => {
    setWorkers(prev => [...prev, worker]);
  };

  const updateWorker = (updatedWorker) => {
    setWorkers(prev => 
      prev.map(worker => 
        worker.id === updatedWorker.id ? updatedWorker : worker
      )
    );
  };

  const deleteWorker = (workerId) => {
    setWorkers(prev => prev.filter(worker => worker.id !== workerId));
    
    // Also remove worker's schedule
    setSchedule(prev => {
      const newSchedule = { ...prev };
      delete newSchedule[workerId];
      return newSchedule;
    });
  };

  // Shift management
  const addShift = (shift) => {
    setShifts(prev => [...prev, shift]);
  };

  const updateShift = (updatedShift) => {
    setShifts(prev => 
      prev.map(shift => 
        shift.id === updatedShift.id ? updatedShift : shift
      )
    );
  };

  const deleteShift = (shiftId) => {
    setShifts(prev => prev.filter(shift => shift.id !== shiftId));
    
    // Also remove this shift from all schedules
    setSchedule(prev => {
      const newSchedule = { ...prev };
      Object.keys(newSchedule).forEach(workerId => {
        Object.keys(newSchedule[workerId]).forEach(date => {
          if (newSchedule[workerId][date] === shiftId) {
            newSchedule[workerId][date] = null;
          }
        });
      });
      return newSchedule;
    });
  };

  // Schedule management
  const updateScheduleItem = (workerId, date, shiftId) => {
    setSchedule(prev => {
      const newSchedule = { ...prev };
      
      if (!newSchedule[workerId]) {
        newSchedule[workerId] = {};
      }
      
      if (shiftId === null) {
        // If null, remove the shift assignment
        if (newSchedule[workerId][date]) {
          delete newSchedule[workerId][date];
        }
      } else {
        newSchedule[workerId][date] = shiftId;
      }
      
      return newSchedule;
    });
  };

  // Month navigation
  const prevMonth = () => {
    setCurrentMonth(prev => {
      if (prev === 0) {
        setCurrentYear(year => year - 1);
        return 11;
      }
      return prev - 1;
    });
  };

  const nextMonth = () => {
    setCurrentMonth(prev => {
      if (prev === 11) {
        setCurrentYear(year => year + 1);
        return 0;
      }
      return prev + 1;
    });
  };
  
  // Set specific month and year
  const setMonthYear = (month, year) => {
    setCurrentMonth(month);
    setCurrentYear(year);
  };

  return {
    workers,
    shifts,
    schedule,
    currentMonth,
    currentYear,
    addWorker,
    updateWorker,
    deleteWorker,
    addShift,
    updateShift,
    deleteShift,
    updateScheduleItem,
    prevMonth,
    nextMonth,
    setMonthYear
  };
};

export default useSchedule;