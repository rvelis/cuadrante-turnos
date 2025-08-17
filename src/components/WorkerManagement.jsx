import React, { useState, useContext } from 'react';
import { AppContext } from '../context/AppContext';
import { calculateWorkerHours } from '../utils/scheduleUtils';

const WorkerManagement = () => {
  const { workers, addWorker, updateWorker, deleteWorker, schedule, shifts, currentMonth, currentYear } = useContext(AppContext);
  const [newWorker, setNewWorker] = useState({ id: '', name: '', assignedHours: 80, vacationHours: 8 });
  const [validationError, setValidationError] = useState('');
  const [editingId, setEditingId] = useState(null);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setNewWorker(prev => ({
      ...prev,
      [name]: name === 'assignedHours' ? Number(value) : value
    }));
    setValidationError('');
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    // Validation
    if (!newWorker.name) {
      setValidationError('El nombre del trabajador es obligatorio');
      return;
    }

    if (newWorker.assignedHours < 0) {
      setValidationError('Las horas asignadas no pueden ser negativas');
      return;
    }

    if (editingId) {
      updateWorker({
        ...newWorker,
        id: editingId
      });
      setEditingId(null);
    } else {
      // Generate a unique ID
      const id = `worker_${Date.now()}`;
      addWorker({
        ...newWorker,
        id
      });
    }

    setNewWorker({ id: '', name: '', assignedHours: 80, vacationHours: 8 });
  };

  const handleEdit = (worker) => {
    setNewWorker({
      ...worker
    });
    setEditingId(worker.id);
    setValidationError('');
  };

  const handleCancel = () => {
    setNewWorker({ id: '', name: '', assignedHours: 80, vacationHours: 8 });
    setEditingId(null);
    setValidationError('');
  };

  const getWorkerStats = (workerId) => {
    return calculateWorkerHours(workerId, schedule, shifts, workers, currentMonth, currentYear);
  };

  return (
    <div className="bg-white shadow-md rounded-lg p-6">
      <h2 className="text-xl font-bold mb-6">Gestión de Trabajadores</h2>

      <form onSubmit={handleSubmit} className="mb-8 p-4 border rounded-lg">
        <h3 className="font-semibold text-lg mb-4">
          {editingId ? 'Editar Trabajador' : 'Añadir Nuevo Trabajador'}
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
          <div>
            <label className="block text-gray-700 mb-1">Nombre del Trabajador</label>
            <input
              type="text"
              name="name"
              value={newWorker.name}
              onChange={handleInputChange}
              className="w-full px-3 py-2 border rounded-md"
              placeholder="Ej: Juan Pérez"
            />
          </div>

          <div>
            <label className="block text-gray-700 mb-1">Horas Mensuales Asignadas</label>
            <input
              type="number"
              name="assignedHours"
              value={newWorker.assignedHours}
              onChange={handleInputChange}
              className="w-full px-3 py-2 border rounded-md"
              min="0"
              step="1"
            />
          </div>
          <div>
            <label className="block text-gray-700 mb-1">Horas por Día de Vacaciones</label>
            <input
              type="number"
              name="vacationHours"
              value={newWorker.vacationHours}
              onChange={handleInputChange}
              className="w-full px-3 py-2 border rounded-md"
              min="0"
              step="1"
            />
          </div>
        </div>

        <div className="flex items-center">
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
              {editingId ? 'Actualizar Trabajador' : 'Añadir Trabajador'}
            </button>
          </div>
        </div>

        {validationError && (
          <p className="text-red-600 mt-2">{validationError}</p>
        )}
      </form>

      <div>
        <h3 className="font-semibold text-lg mb-4">Trabajadores Registrados</h3>

        {workers.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="min-w-full border-collapse">
              <thead>
                <tr className="bg-gray-50">
                  <th className="py-2 px-4 border text-left">Nombre</th>
                  <th className="py-2 px-4 border text-center">Horas Asignadas</th>
                  <th className="py-2 px-4 border text-center">Horas Trabajadas</th>
                  <th className="py-2 px-4 border text-center">Estado</th>
                  <th className="py-2 px-4 border text-center">Acciones</th>
                </tr>
              </thead>
              <tbody>
                {workers.map(worker => {
                  const stats = getWorkerStats(worker.id);
                  const totalHours = stats.total || 0;
                  const extraHours = Math.max(0, totalHours - worker.assignedHours);
                  const missingHours = Math.max(0, worker.assignedHours - totalHours);

                  return (
                    <tr key={worker.id}>
                      <td className="py-2 px-4 border">{worker.name}</td>
                      <td className="py-2 px-4 border text-center">{worker.assignedHours}</td>
                      <td className="py-2 px-4 border text-center">{totalHours}</td>
                      <td className={`py-2 px-4 border text-center font-medium ${extraHours > 0 ? 'text-green-600' : missingHours > 0 ? 'text-red-600' : 'text-blue-600'}`}>
                        {extraHours > 0 ? `+${extraHours}h extra` : missingHours > 0 ? `Faltan ${missingHours}h` : 'Completo'}
                      </td>
                      <td className="py-2 px-4 border text-center">
                        <div className="flex justify-center gap-2">
                          <button
                            onClick={() => handleEdit(worker)}
                            className="px-3 py-1 bg-blue-100 text-blue-800 rounded-md hover:bg-blue-200"
                          >
                            Editar
                          </button>
                          <button
                            onClick={() => deleteWorker(worker.id)}
                            className="px-3 py-1 bg-red-100 text-red-800 rounded-md hover:bg-red-200"
                          >
                            Eliminar
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="text-gray-500">No hay trabajadores registrados. Añade un trabajador usando el formulario de arriba.</p>
        )}
      </div>
    </div>
  );
};

export default WorkerManagement;