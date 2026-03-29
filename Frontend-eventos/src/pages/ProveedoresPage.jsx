import React, { useState, useEffect } from 'react';
import { proveedorService } from '../services/api';
import Modal from '../components/Modal';

const ProveedoresPage = () => {
  const [proveedores, setProveedores] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [editingProveedor, setEditingProveedor] = useState(null);
  const [deletingProveedor, setDeletingProveedor] = useState(null);
  const [formData, setFormData] = useState({
    nombre: '',
    telefono: '',
    email: '',
    direccion: '',
    estado: 1  // Cambiar de true a 1
  });
  const [showInactive, setShowInactive] = useState(false);

  useEffect(() => {
    fetchProveedores();
  }, []);

  const fetchProveedores = async () => {
    try {
      setLoading(true);
      console.log('Obteniendo proveedores de la API...');
      const response = await proveedorService.getAll();
      console.log('Respuesta completa de la API:', response);
      
      const proveedoresData = response.data || [];
      console.log('Proveedores obtenidos de la BD:', proveedoresData);
      console.log('Cantidad de proveedores:', proveedoresData.length);
      
      // Forzar recarga completa del estado
      console.log('Forzando recarga completa del estado de proveedores...');
      setProveedores([]);
      
      // Pequeña pausa para asegurar que React procese el vaciado
      await new Promise(resolve => setTimeout(resolve, 50));
      
      // Establecer los datos nuevos
      setProveedores(proveedoresData);
      console.log('Estado de proveedores actualizado con:', proveedoresData.length, 'elementos');
      
      setError(null);
    } catch (err) {
      console.error('Error al cargar proveedores:', err);
      setError('Error al cargar los proveedores');
    } finally {
      setLoading(false);
    }
  };

  const handleView = (proveedor) => {
    setEditingProveedor({ ...proveedor, viewMode: true });
    setFormData({
      nombre: proveedor.nombre,
      telefono: proveedor.telefono || '',
      email: proveedor.email || '',
      direccion: proveedor.direccion || '',
      estado: proveedor.estado ? 1 : 0
    });
    setShowModal(true);
  };

  const handleEdit = (proveedor) => {
    console.log('handleEdit llamado con:', proveedor);
    console.log('proveedor.id:', proveedor.id);
    console.log('¿El proveedor tiene ID?', proveedor && proveedor.id);
    console.log('¿El proveedor es null?', proveedor === null);
    console.log('¿El proveedor es undefined?', proveedor === undefined);
    
    // Verificación de seguridad
    if (!proveedor || !proveedor.id) {
      console.error('❌ ERROR: El proveedor no tiene ID:', proveedor);
      alert('Error: El proveedor no tiene un ID válido. Por favor recarga la página.');
      return;
    }
    
    console.log('✅ Proveedor válido, procesando...');
    
    // Forzar que el objeto tenga el ID correcto
    const proveedorConID = {
      id: proveedor.id,
      nombre: proveedor.nombre,
      telefono: proveedor.telefono || '',
      email: proveedor.email || '',
      direccion: proveedor.direccion || '',
      estado: proveedor.estado ? 1 : 0
    };
    
    console.log('proveedorConID forzado:', proveedorConID);
    
    setEditingProveedor({ ...proveedorConID, viewMode: false });
    setFormData({
      nombre: proveedorConID.nombre,
      telefono: proveedorConID.telefono,
      email: proveedorConID.email,
      direccion: proveedorConID.direccion,
      estado: proveedorConID.estado
    });
    setShowModal(true);
    console.log('handleEdit completado. editingProveedor:', { ...proveedorConID, viewMode: false });
  };

  const handleDelete = async (proveedor) => {
    const accion = proveedor.estado ? 'deshabilitar' : 'habilitar';
    if (window.confirm(`¿Estás seguro de que deseas ${accion} el proveedor "${proveedor.nombre}"?`)) {
      try {
        // Cambiar estado: 1 (activo) -> 0 (inactivo) o 0 -> 1
        const nuevoEstado = proveedor.estado ? 0 : 1;
        
        const datosEnvio = {
          nombre: proveedor.nombre,
          telefono: proveedor.telefono,
          email: proveedor.email,
          direccion: proveedor.direccion,
          estado: nuevoEstado
        };
        
        await proveedorService.update(proveedor.id, datosEnvio);
        
        // Si se deshabilitó, mostrar automáticamente los inactivos
        if (proveedor.estado && !showInactive) {
          setShowInactive(true);
        }
        
        await fetchProveedores();
        setError(null);
      } catch (err) {
        setError(`Error al ${accion} el proveedor`);
      }
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    console.log('=== INICIO handleSubmit PROVEEDORES ===');
    console.log('editingProveedor:', editingProveedor);
    console.log('¿Está en modo vista?', editingProveedor?.viewMode);
    console.log('formData actual:', formData);
    
    // Si está en modo vista, no hacer nada
    if (editingProveedor?.viewMode) {
      console.log('Modo vista detectado - no se guardan cambios');
      return;
    }
    
    // Validación básica
    if (!formData.nombre.trim()) {
      setError('El nombre del proveedor es obligatorio');
      return;
    }
    
    // Validación de email
    if (formData.email.trim() && !isValidEmail(formData.email.trim())) {
      setError('El email debe tener un formato válido (ej: usuario@dominio.com)');
      return;
    }
    
    try {
      const data = {
        nombre: formData.nombre.trim(),
        telefono: formData.telefono.trim(),
        email: formData.email.trim(),
        direccion: formData.direccion.trim(),
        estado: formData.estado ? 1 : 0
      };
      
      console.log('Datos que se enviarán al backend:', data);
      
      if (editingProveedor && editingProveedor.id) {
        console.log('Actualizando proveedor ID:', editingProveedor.id);
        console.log('URL de la petición:', `/api/proveedores/${editingProveedor.id}`);
        
        const response = await proveedorService.update(editingProveedor.id, data);
        console.log('Respuesta del backend:', response);
        console.log('Datos actualizados correctamente');
      } else {
        console.log('Creando nuevo proveedor');
        await proveedorService.create(data);
        console.log('Proveedor creado correctamente');
      }

      await fetchProveedores();
      console.log('Segundo fetchProveedores completado');
      
      setShowModal(false);
      setEditingProveedor(null);
      setFormData({
        nombre: '',
        telefono: '',
        email: '',
        direccion: '',
        estado: 1
      });
      setError(null);
      console.log('=== handleSubmit COMPLETADO ===');
    } catch (err) {
      console.error('Error en handleSubmit:', err);
      console.error('Detalles del error:', err.response?.data || err.message);
      setError(`Error al ${editingProveedor ? 'actualizar' : 'crear'} el proveedor`);
    }
  };

  const isValidEmail = (email) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  };

  const openCreateModal = () => {
    setEditingProveedor(null);
    setFormData({
      nombre: '',
      telefono: '',
      email: '',
      direccion: '',
      estado: 1  // Corregir a 1 en lugar de true
    });
    setShowModal(true);
  };

  const getInitial = (nombre) => {
    return nombre ? nombre.charAt(0).toUpperCase() : 'P';
  };

  if (loading) {
    return (
      <div className="loading-spinner">
        <div className="spinner"></div>
      </div>
    );
  }

  const filteredProveedores = showInactive 
    ? proveedores 
    : proveedores.filter(p => p.estado === true || p.estado === 1);

  return (
    <div className="px-6 py-8">

      {/* HEADER */}
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold text-white">
          Proveedores
        </h1>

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
          
          <button onClick={openCreateModal} className="btn-primary">
            Nuevo Proveedor
          </button>
        </div>
      </div>

      {/* ERROR */}
      {error && (
        <div className="alert alert-error">
          {error}
        </div>
      )}

      {/* TABLA */}
      <div className="card">
        {filteredProveedores.length === 0 ? (
          <div className="empty-state">
            <h3>
              {showInactive 
                ? 'No hay proveedores registrados' 
                : 'No hay proveedores activos'
              }
            </h3>
            <p>
              {showInactive 
                ? 'Agrega uno nuevo' 
                : 'Mostrar inactivos para ver todos los registros'
              }
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full">
              <thead>
                <tr>
                  <th>Nombre</th>
                  <th>Teléfono</th>
                  <th>Email</th>
                  <th>Dirección</th>
                  <th>Estado</th>
                  <th>Acciones</th>
                </tr>
              </thead>

              <tbody>
                {filteredProveedores.map((proveedor, index) => {
                  console.log(`Proveedor en mapa [${index}]:`, proveedor);
                  console.log(`Proveedor ID en mapa [${index}]:`, proveedor.id);
                  return (
                  <tr key={proveedor.id}>
                    <td>
                      <div className="flex items-center">
                        <div className="brand-avatar">
                          <span>{getInitial(proveedor.nombre)}</span>
                        </div>
                        <span className="brand-name">
                          {proveedor.nombre}
                        </span>
                      </div>
                    </td>

                    <td className="text-gray-700">
                      {proveedor.telefono || '-'}
                    </td>

                    <td className="text-gray-700">
                      {proveedor.email || '-'}
                    </td>

                    <td className="text-gray-700">
                      {proveedor.direccion || '-'}
                    </td>

                    <td>
                      {proveedor.estado ? (
                        <span className="badge-success">Activo</span>
                      ) : (
                        <span className="badge-danger">Inactivo</span>
                      )}
                    </td>
                    <td>
                      <div className="flex items-center space-x-2">
                        <button
                          onClick={() => {
                            console.log('Click en Ver - Proveedor:', proveedor);
                            handleView(proveedor);
                          }}
                          className="text-blue-600 hover:text-blue-800 font-medium text-sm"
                        >
                          Ver
                        </button>
                        <span className="text-gray-300">|</span>
                        <button
                          onClick={() => {
                            console.log('Click en Editar - Proveedor:', proveedor);
                            handleEdit(proveedor);
                          }}
                          className="text-green-600 hover:text-green-800 font-medium text-sm"
                        >
                          Editar
                        </button>
                        <span className="text-gray-300">|</span>
                        <button
                          onClick={() => {
                            console.log('Click en Eliminar - Proveedor:', proveedor);
                            handleDelete(proveedor);
                          }}
                          className="text-orange-600 hover:text-orange-800 font-medium text-sm"
                        >
                          {proveedor.estado ? 'Deshabilitar' : 'Habilitar'}
                        </button>
                      </div>
                    </td>
                  </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* MODAL */}
      <Modal
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        title={editingProveedor?.viewMode ? 'Ver Proveedor' : (editingProveedor ? 'Editar Proveedor' : 'Nuevo Proveedor')}
        onConfirm={editingProveedor?.viewMode ? null : handleSubmit}
        confirmText={editingProveedor?.viewMode ? 'Cerrar' : (editingProveedor ? 'Actualizar' : 'Crear')}
      >
        <form onSubmit={!editingProveedor?.viewMode ? handleSubmit : (e) => e.preventDefault()} className="space-y-4">
          <input
            type="text"
            placeholder="Nombre"
            value={formData.nombre}
            onChange={(e) => setFormData({ ...formData, nombre: e.target.value })}
            disabled={editingProveedor?.viewMode}
            className={editingProveedor?.viewMode ? 'bg-gray-100 cursor-not-allowed' : ''}
          />

          <input
            type="text"
            placeholder="Teléfono"
            value={formData.telefono}
            onChange={(e) => setFormData({ ...formData, telefono: e.target.value })}
            disabled={editingProveedor?.viewMode}
            className={editingProveedor?.viewMode ? 'bg-gray-100 cursor-not-allowed' : ''}
          />

          <input
            type="email"
            placeholder="Email"
            value={formData.email}
            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
            disabled={editingProveedor?.viewMode}
            className={editingProveedor?.viewMode ? 'bg-gray-100 cursor-not-allowed' : ''}
          />

          <textarea
            placeholder="Dirección"
            value={formData.direccion}
            onChange={(e) => setFormData({ ...formData, direccion: e.target.value })}
            disabled={editingProveedor?.viewMode}
            className={editingProveedor?.viewMode ? 'bg-gray-100 cursor-not-allowed' : ''}
          />

          <div className="flex items-center">
            <input
              type="checkbox"
              id="estado"
              checked={formData.estado === 1}
              onChange={(e) => setFormData({ ...formData, estado: e.target.checked ? 1 : 0 })}
              disabled={editingProveedor?.viewMode}
              className="mr-2"
            />
            <label htmlFor="estado" className="text-sm font-medium text-gray-700">
              Proveedor Activo
            </label>
          </div>
        </form>
      </Modal>

    </div>
  );
};

export default ProveedoresPage;