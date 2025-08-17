import React, { useState, useContext } from 'react';
import { AppContext } from '../context/AppContext';

const ShiftDefinition = () => {
  const { shifts, addShift, updateShift, deleteShift } = useContext(AppContext);
  const [newShift, setNewShift] = useState({ 
    id: '',
    name: '', 
    startTime: '09:00', 
    endTime: '17:00',
    backgroundColor: '#e5e7eb', // default light gray
    textColor: '#000000'
  });
  const [validationError, setValidationError] = useState('');
  const [editingId, setEditingId] = useState(null);

  const calculateDuration = (start, end) => {
    if (!start || !end) return 0;
    
    const [startHour, startMinute] = start.split(':').map(Number);
    const [endHour, endMinute] = end.split(':').map(Number);
    
    let hours = endHour - startHour;
    let minutes = endMinute - startMinute;
    
    if (minutes < 0) {
      hours -= 1;
      minutes += 60;
    }
    
    // Handle overnight shifts
    if (hours < 0) {
      hours += 24;
    }
    
    return hours + (minutes / 60);
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setNewShift(prev => ({
      ...prev,
      [name]: value
    }));
    setValidationError('');
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    
    // Validation
    if (!newShift.name || !newShift.startTime || !newShift.endTime) {
      setValidationError('Todos los campos son obligatorios');
      return;
    }

    const duration = calculateDuration(newShift.startTime, newShift.endTime);
    
    if (editingId) {
      updateShift({
        ...newShift,
        duration
      });
      setEditingId(null);
    } else {
      // Check if ID exists
      if (!newShift.id) {
        setValidationError('El identificador del turno es obligatorio');
        return;
      }
      
      // Check if ID is unique
      if (shifts.some(shift => shift.id === newShift.id)) {
        setValidationError('Este identificador de turno ya existe');
        return;
      }

      addShift({
        ...newShift,
        duration
      });
    }
    
    setNewShift({ 
      id: '',
      name: '', 
      startTime: '09:00', 
      endTime: '17:00',
      backgroundColor: '#e5e7eb',
      textColor: '#000000'
    });
  };

  const handleEdit = (shift) => {
    setNewShift(shift);
    setEditingId(shift.id);
    setValidationError('');
  };

  const handleCancel = () => {
    setNewShift({ 
      id: '',
      name: '', 
      startTime: '09:00', 
      endTime: '17:00',
      backgroundColor: '#e5e7eb',
      textColor: '#000000'
    });
    setEditingId(null);
    setValidationError('');
  };

  const specialOptions = [
    { id: 'V', name: 'Vacaciones (V)', startTime: '00:00', endTime: '00:00', isSpecial: true, backgroundColor: '#fde68a', textColor: '#000000' },
    { id: 'L', name: 'Libre (L)', startTime: '00:00', endTime: '00:00', isSpecial: true, duration: 0, backgroundColor: '#bfdbfe', textColor: '#000000' }
  ];

  return (
    <div className="bg-white shadow-md rounded-lg p-6">
      <h2 className="text-xl font-bold mb-6">Definición de Turnos</h2>
      
      <div className="mb-8">
        <h3 className="font-semibold text-lg mb-3">Opciones Especiales</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {specialOptions.map(option => (
            <div 
              key={option.id} 
              className="border rounded-lg p-4 flex justify-between items-center"
              style={{ 
                backgroundColor: option.backgroundColor,
                color: option.textColor
              }}
            >
              <div>
                <div className="font-bold">{option.name}</div>
                <div className="text-sm mt-1">
                  {option.id === 'V' ? 'Cuenta como horas trabajadas según configuración' : 'Cuenta como 0 horas trabajadas'}
                </div>
              </div>
              <div className="text-lg font-bold">{option.id}</div>
            </div>
          ))}
        </div>
      </div>

      <form onSubmit={handleSubmit} className="mb-8 p-4 border rounded-lg">
        <h3 className="font-semibold text-lg mb-4">
          {editingId ? 'Editar Turno' : 'Añadir Nuevo Turno'}
        </h3>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
          <div>
            <label className="block text-gray-700 mb-1">Identificador (T1, T2...)</label>
            <input
              type="text"
              name="id"
              value={newShift.id}
              onChange={handleInputChange}
              className="w-full px-3 py-2 border rounded-md"
              disabled={editingId !== null}
              maxLength={5}
              placeholder="Ej: T1"
            />
          </div>
          
          <div>
            <label className="block text-gray-700 mb-1">Nombre del Turno</label>
            <input
              type="text"
              name="name"
              value={newShift.name}
              onChange={handleInputChange}
              className="w-full px-3 py-2 border rounded-md"
              placeholder="Ej: Turno Mañana"
            />
          </div>
          
          <div>
            <label className="block text-gray-700 mb-1">Hora de Inicio</label>
            <input
              type="time"
              name="startTime"
              value={newShift.startTime}
              onChange={handleInputChange}
              className="w-full px-3 py-2 border rounded-md"
            />
          </div>
          
          <div>
            <label className="block text-gray-700 mb-1">Hora de Fin</label>
            <input
              type="time"
              name="endTime"
              value={newShift.endTime}
              onChange={handleInputChange}
              className="w-full px-3 py-2 border rounded-md"
            />
          </div>
          
          <div>
            <label className="block text-gray-700 mb-1">Color de Fondo</label>
            <input
              type="color"
              name="backgroundColor"
              value={newShift.backgroundColor}
              onChange={handleInputChange}
              className="w-full h-10 px-1 py-1 border rounded-md"
            />
          </div>
          
          <div>
            <label className="block text-gray-700 mb-1">Color de Texto</label>
            <input
              type="color"
              name="textColor"
              value={newShift.textColor}
              onChange={handleInputChange}
              className="w-full h-10 px-1 py-1 border rounded-md"
            />
          </div>
        </div>
        
        <div className="flex items-center">
          <div className="mr-4">
            <span className="block text-gray-700 mb-1">Duración Calculada:</span>
            <span className="font-bold text-lg">
              {calculateDuration(newShift.startTime, newShift.endTime)} horas
            </span>
          </div>
          
          <div className="ml-auto flex gap-2">
            {editingId && (
              <button
                type="button"
                onClick={handleCancel}
                className="px-4 py-2 border border-gray-300 rounded-md bg-white text-gray-700 hover:bg-gray-50"
              >
                Cancelar
              </button>
            )}
            <button
              type="submit"
              className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
            >
              {editingId ? 'Actualizar Turno' : 'Añadir Turno'}
            </button>
          </div>
        </div>
        
        {validationError && (
          <p className="text-red-600 mt-2">{validationError}</p>
        )}
      </form>
      
      <div>
        <h3 className="font-semibold text-lg mb-4">Turnos Definidos</h3>
        
        {shifts.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {shifts.map(shift => (
              <div 
                key={shift.id} 
                className="border rounded-lg p-4 flex justify-between items-center"
                style={{ 
                  backgroundColor: shift.backgroundColor,
                  color: shift.textColor
                }}
              >
                <div>
                  <div className="font-bold">{shift.name} ({shift.id})</div>
                  <div className="text-sm mt-1">
                    {shift.startTime} - {shift.endTime} ({shift.duration} horas)
                  </div>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => handleEdit(shift)}
                    className="p-2 bg-blue-100 text-blue-800 rounded-md hover:bg-blue-200"
                  >
                    Editar
                  </button>
                  <button
                    onClick={() => deleteShift(shift.id)}
                    className="p-2 bg-red-100 text-red-800 rounded-md hover:bg-red-200"
                  >
                    Eliminar
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-gray-500">No hay turnos definidos. Añade un turno usando el formulario de arriba.</p>
        )}
      </div>
    </div>
  );
};

export default ShiftDefinition;