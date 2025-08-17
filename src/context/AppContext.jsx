import React, { createContext, useState, useEffect } from 'react';
import useSchedule from '../hooks/useSchedule';
import { getDefaultShifts } from '../utils/scheduleUtils';

export const AppContext = createContext();

export const AppProvider = ({ children }) => {
  // Initialize with default values only if not already in localStorage
  const defaultShifts = getDefaultShifts();
  
  const {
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
  } = useSchedule([], defaultShifts);

  return (
    <AppContext.Provider value={{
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
      }}>
      {children}
    </AppContext.Provider>
  );
};