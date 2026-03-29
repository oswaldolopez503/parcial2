import React, { useState, useEffect } from 'react';
import { marcaService } from '../services/api';
import Modal from '../components/Modal';

const MarcasPage = () => {
  const [marcas, setMarcas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [editingMarca, setEditingMarca] = useState(null);
  const [deletingMarca, setDeletingMarca] = useState(null);
  const [formData, setFormData] = useState({
    nombre: '',
    estado: 1  // Cambiar de true a 1 para que las marcas nuevas se creen activas
  });
  const [showInactive, setShowInactive] = useState(false);

  useEffect(() => {
    fetchMarcas();
  }, []);

  const fetchMarcas = async () => {
    try {
      setLoading(true);
      console.log('Obteniendo marcas de la API...');
      const response = await marcaService.getAll();
      console.log('Respuesta completa de la API:', response);
      
      const marcasData = response.data || [];
      console.log('Marcas obtenidas de la BD:', marcasData);
      console.log('Cantidad de marcas:', marcasData.length);
      
      setMarcas(marcasData);
      setError(null);
    } catch (err) {
      console.error('Error al cargar marcas:', err);
      setError('Error al cargar las marcas');
    } finally {
      setLoading(false);
    }
  };

  const handleView = (marca) => {
    setEditingMarca({ ...marca, viewMode: true });
    setFormData({
      nombre: marca.nombre,
      estado: marca.estado ? 1 : 0
    });
    setShowModal(true);
  };

  const handleEdit = (marca) => {
    setEditingMarca(marca);
    setFormData({
      nombre: marca.nombre,
      estado: marca.estado ? 1 : 0
    });
    setShowModal(true);
  };

  const handleDelete = async (marca) => {
    const accion = marca.estado ? 'deshabilitar' : 'habilitar';
    if (window.confirm(`¿Estás seguro de que deseas ${accion} la marca "${marca.nombre}"?`)) {
      try {
        // Cambiar estado: 1 (activo) -> 0 (inactivo) o 0 -> 1
        const nuevoEstado = marca.estado ? 0 : 1;
        
        await marcaService.update(marca.id, {
          nombre: marca.nombre,
          estado: nuevoEstado
        });
        
        // Si se deshabilitó, mostrar automáticamente los inactivos
        if (marca.estado && !showInactive) {
          setShowInactive(true);
        }
        
        await fetchMarcas();
        setError(null);
      } catch (err) {
        setError(`Error al ${accion} la marca`);
        console.error('Error:', err);
      }
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Validación básica
    if (!formData.nombre.trim()) {
      setError('El nombre de la marca es obligatorio');
      return;
    }
    
    try {
      const data = {
        nombre: formData.nombre.trim(),
        estado: formData.estado ? 1 : 0
      };
      
      console.log('Enviando datos de marca:', data);
      
      if (editingMarca) {
        console.log('Actualizando marca ID:', editingMarca.id);
        await marcaService.update(editingMarca.id, data);
      } else {
        console.log('Creando nueva marca');
        await marcaService.create(data);
      }
      
      await fetchMarcas();
      setShowModal(false);
      setEditingMarca(null);
      setFormData({ nombre: '', estado: 1 });  // Cambiar de true a 1
      setError(null);
    } catch (err) {
      console.error('Error completo:', err);
      console.error('Respuesta del servidor:', err.response?.data);
      setError(editingMarca ? 'Error al actualizar la marca' : 'Error al crear la marca');
    }
  };

  const openCreateModal = () => {
    setEditingMarca(null);
    setFormData({ nombre: '', estado: 1 });  // Cambiar de true a 1
    setShowModal(true);
  };

  const getInitial = (nombre) => {
    return nombre ? nombre.charAt(0).toUpperCase() : 'M';
  };

  if (loading) {
    return (
      <div className="loading-spinner">
        <div className="spinner"></div>
      </div>
    );
  }

  const filteredMarcas = showInactive 
    ? marcas 
    : marcas.filter(m => m.estado === true || m.estado === 1);

  console.log('Estado showInactive:', showInactive);
  console.log('Total marcas:', marcas.length);
  console.log('Marcas filtradas:', filteredMarcas.length);
  console.log('Marcas filtradas:', filteredMarcas);

  return (
    <div className="px-6 py-8">
      {/* Header */}
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold">Marcas</h1>
        <div className="flex items-center space-x-3">
          <button 
            onClick={() => setShowInactive(!showInactive)}
            className={`px-4 py-2 rounded-lg font-medium text-sm transition-colors ${
              showInactive 
                ? 'bg-orange-100 text-orange-700 hover:bg-orange-200' 
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            {showInactive ? 'Ocultar Inactivos' : 'Mostrar Inactivos'}
          </button>
          <button
            onClick={openCreateModal}
            className="btn-primary"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            Nueva Marca
          </button>
        </div>
      </div>

      {/* Error Alert */}
      {error && (
        <div className="alert alert-error">
          <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
          </svg>
          {error}
        </div>
      )}

      {/* Table */}
      <div className="card">
        {filteredMarcas.length === 0 ? (
          <div className="empty-state">
            <svg className="empty-state-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
            </svg>
            <h3 className="empty-state-title">
              {showInactive 
                ? 'No hay marcas registradas' 
                : 'No hay marcas activas'
              }
            </h3>
            <p className="empty-state-text">
              {showInactive 
                ? 'Usa el botón "Nueva Marca" en la parte superior para comenzar.'
                : 'Mostrar inactivos para ver todos los registros.'
              }
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full">
              <thead>
                <tr>
                  <th className="text-left">Nombre</th>
                  <th className="text-left">Estado</th>
                  <th className="text-left">Fecha de Creación</th>
                  <th className="text-left">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {filteredMarcas.map((marca) => (
                  <tr key={marca.id}>
                    <td>
                      <div className="flex items-center">
                        <div className="brand-avatar">
                          <span>{getInitial(marca.nombre)}</span>
                        </div>
                        <span className="brand-name">{marca.nombre}</span>
                      </div>
                    </td>
                    <td>
                      {marca.estado ? (
                        <span className="badge-success">Activo</span>
                      ) : (
                        <span className="badge-danger">Inactivo</span>
                      )}
                    </td>
                    <td className="text-gray-600">
                      {new Date(marca.created_at).toLocaleDateString('es-ES', {
                        year: 'numeric',
                        month: 'short',
                        day: 'numeric'
                      })}
                    </td>
                    <td>
                      <div className="flex items-center space-x-2">
                        <button
                          onClick={() => handleView(marca)}
                          className="text-blue-600 hover:text-blue-800 font-medium text-sm"
                        >
                          Ver
                        </button>
                        <span className="text-gray-300">|</span>
                        <button
                          onClick={() => handleEdit(marca)}
                          className="text-green-600 hover:text-green-800 font-medium text-sm"
                        >
                          Editar
                        </button>
                        <span className="text-gray-300">|</span>
                        <button
                          onClick={() => handleDelete(marca)}
                          className="text-orange-600 hover:text-orange-800 font-medium text-sm"
                        >
                          {marca.estado ? 'Deshabilitar' : 'Habilitar'}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Create/Edit Modal */}
      <Modal
        isOpen={showModal}
        onClose={() => {
          setShowModal(false);
          setEditingMarca(null);
          setFormData({ nombre: '', estado: 1 });
        }}
        title={editingMarca?.viewMode ? 'Ver Marca' : (editingMarca ? 'Editar Marca' : 'Nueva Marca')}
        onConfirm={editingMarca?.viewMode ? null : handleSubmit}
        confirmText={editingMarca?.viewMode ? 'Cerrar' : (editingMarca ? 'Actualizar' : 'Crear')}
      >
        <form onSubmit={!editingMarca?.viewMode ? handleSubmit : (e) => e.preventDefault()} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Nombre
            </label>
            <input
              type="text"
              placeholder="Nombre"
              value={formData.nombre}
              onChange={(e) => setFormData({ ...formData, nombre: e.target.value })}
              disabled={editingMarca?.viewMode}
              className={editingMarca?.viewMode ? 'bg-gray-100 cursor-not-allowed' : ''}
            />
          </div>

          <div className="flex items-center">
            <input
              type="checkbox"
              id="estado"
              checked={formData.estado === 1}
              onChange={(e) => setFormData({ ...formData, estado: e.target.checked ? 1 : 0 })}
              disabled={editingMarca?.viewMode}
              className="mr-2"
            />
            <label htmlFor="estado" className="text-sm font-medium text-gray-700">
              Marca Activa
            </label>
          </div>

        </form>
      </Modal>
    </div>
  );
};

export default MarcasPage;
