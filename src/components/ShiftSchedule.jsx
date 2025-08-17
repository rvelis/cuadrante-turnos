import React, { useState, useEffect, useContext } from 'react';
import { AppContext } from '../context/AppContext';
import ShiftSelector from './ShiftSelector';
import { calculateWorkerHours, getMonthName } from '../utils/scheduleUtils';

const ShiftSchedule = () => {
  const { 
    workers, 
    shifts, 
    schedule, 
    currentMonth, 
    currentYear,
    updateScheduleItem,
    prevMonth,
    nextMonth,
    setMonthYear
  } = useContext(AppContext);
  
  const [daysInMonth, setDaysInMonth] = useState([]);
  const [workerHours, setWorkerHours] = useState({});

  // Generate days in the month
  useEffect(() => {
    const days = [];
    const daysCount = new Date(currentYear, currentMonth + 1, 0).getDate();
    
    for (let i = 1; i <= daysCount; i++) {
      days.push(i);
    }
    setDaysInMonth(days);
  }, [currentMonth, currentYear]);

  // Calculate hours for each worker
  useEffect(() => {
    if (workers.length && shifts.length && schedule) {
      const hours = {};
      workers.forEach(worker => {
        hours[worker.id] = calculateWorkerHours(worker.id, schedule, shifts, workers, currentMonth, currentYear);
      });
      setWorkerHours(hours);
    }
  }, [workers, shifts, schedule, currentMonth, currentYear]);

  // Format date as YYYY-MM-DD
  const formatDateKey = (day) => {
    return `${currentYear}-${String(currentMonth + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
  };

  const getDayOfWeek = (day) => {
    const date = new Date(currentYear, currentMonth, day);
    return ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'][date.getDay()];
  };

  const getShiftForCell = (workerId, day) => {
    const dateKey = formatDateKey(day);
    if (schedule[workerId] && schedule[workerId][dateKey]) {
      return schedule[workerId][dateKey];
    }
    return null;
  };

  if (workers.length === 0) {
    return (
      <div className="text-center py-10">
        <h2 className="text-xl font-semibold mb-4">No hay trabajadores registrados</h2>
        <p>Ve a la sección "Gestionar Trabajadores" para añadir trabajadores.</p>
      </div>
    );
  }

  const handleShiftChange = (workerId, day, shiftId) => {
    const dateKey = formatDateKey(day);
    updateScheduleItem(workerId, dateKey, shiftId);
  };


  return (
    <div className="bg-white shadow-md rounded-lg p-4">
      <div className="mb-6 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
        <h2 className="text-xl font-bold">
          Calendario de Turnos
        </h2>
        <div className="flex flex-wrap items-center gap-4">
          {/* Month Selector */}
          <div className="flex items-center gap-2">
            <label htmlFor="month-select" className="text-sm font-medium">Mes:</label>
            <select 
              id="month-select" 
              value={currentMonth}
              onChange={(e) => setMonthYear(parseInt(e.target.value), currentYear)}
              className="px-3 py-2 bg-white border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              {[
                "Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio", 
                "Julio", "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre"
              ].map((month, index) => (
                <option key={index} value={index}>{month}</option>
              ))}
            </select>
          </div>
          
          {/* Year Selector */}
          <div className="flex items-center gap-2">
            <label htmlFor="year-select" className="text-sm font-medium">Año:</label>
            <select 
              id="year-select" 
              value={currentYear}
              onChange={(e) => setMonthYear(currentMonth, parseInt(e.target.value))}
              className="px-3 py-2 bg-white border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              {Array.from({ length: 10 }, (_, i) => currentYear - 5 + i).map(year => (
                <option key={year} value={year}>{year}</option>
              ))}
            </select>
          </div>
        </div>
      </div>
      
      <div className="overflow-x-auto">
        <table className="min-w-full border-collapse">
          <thead>
            <tr className="bg-gray-50">
              <th className="py-2 px-3 border sticky left-0 bg-gray-50 z-10 min-w-[150px]">Trabajador</th>
              {daysInMonth.map(day => (
                <th key={day} className="py-2 px-3 border text-center min-w-[60px]">
                  <div>{day}</div>
                  <div className="text-xs text-gray-500">{getDayOfWeek(day)}</div>
                </th>
              ))}
              <th className="py-2 px-3 border text-center min-w-[100px] bg-gray-50">Total Horas</th>
              <th className="py-2 px-3 border text-center min-w-[100px] bg-gray-50">Estado</th>
            </tr>
          </thead>
          <tbody>
            {workers.map(worker => {
              const totalAssigned = worker.assignedHours || 0;
              const workedHours = workerHours[worker.id]?.total || 0;
              const extraHours = Math.max(0, workedHours - totalAssigned);
              const missingHours = Math.max(0, totalAssigned - workedHours);
              
              return (
                <tr key={worker.id}>
                  <td className="py-2 px-3 border font-medium sticky left-0 bg-white z-10">
                    <div>{worker.name}</div>
                    <div className="text-xs text-gray-500">{workerHours[worker.id]?.total || 0} / {worker.assignedHours || 0}h</div>
                  </td>
                  {daysInMonth.map(day => (
                    <td key={day} className="border text-center p-0">
                      <ShiftSelector
                        selectedShift={getShiftForCell(worker.id, day)}
                        shifts={shifts}
                        onSelect={(shiftId) => handleShiftChange(worker.id, day, shiftId)}
                      />
                    </td>
                  ))}
                  <td className="py-2 px-3 border text-center font-medium">
                    {workedHours} / {totalAssigned}h
                  </td>
                  <td className={`py-2 px-3 border text-center font-medium ${extraHours > 0 ? 'text-green-600' : missingHours > 0 ? 'text-red-600' : 'text-blue-600'}`}>
                    {extraHours > 0 ? `+${extraHours}h extra` : missingHours > 0 ? `Faltan ${missingHours}h` : 'Completo'}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default ShiftSchedule;