import React, { useState, useEffect } from 'react';
import { productoService, marcaService, proveedorService } from '../services/api';
import Modal from '../components/Modal';

const ProductosPage = () => {
  const [productos, setProductos] = useState([]);
  const [marcas, setMarcas] = useState([]);
  const [proveedores, setProveedores] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [editingProducto, setEditingProducto] = useState(null);
  const [deletingProducto, setDeletingProducto] = useState(null);
  const [formData, setFormData] = useState({
    nombre: '',
    descripcion: '',
    precio: '',
    stock: '',
    codigo: '',
    marca_id: '',
    proveedor_id: '',
    estado: 1  // Cambiar de true a 1
  });
  const [showInactive, setShowInactive] = useState(false);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      console.log('Obteniendo productos de la API...');
      
      const [productosRes, marcasRes, proveedoresRes] = await Promise.all([
        productoService.getAll(),
        marcaService.getAll(),
        proveedorService.getAll()
      ]);

      const productosData = productosRes.data || [];
      const marcasData = marcasRes.data || [];
      const proveedoresData = proveedoresRes.data || [];

      console.log('Productos obtenidos de la BD:', productosData);
      console.log('Cantidad de productos:', productosData.length);

      setProductos(productosData);
      setMarcas(marcasData);
      setProveedores(proveedoresData);
      setError(null);
    } catch (err) {
      console.error('Error al cargar datos:', err);
      setError('Error al cargar los datos');
    } finally {
      setLoading(false);
    }
  };

  const handleView = (producto) => {
    setEditingProducto({ ...producto, viewMode: true });
    setFormData({
      nombre: producto.nombre,
      descripcion: producto.descripcion || '',
      precio: producto.precio,
      stock: producto.stock,
      codigo: producto.codigo || '',
      marca_id: producto.marca_id,
      proveedor_id: producto.proveedor_id,
      estado: producto.estado ? 1 : 0
    });
    setShowModal(true);
  };

  const handleEdit = (producto) => {
    setEditingProducto(producto);
    setFormData({
      nombre: producto.nombre,
      descripcion: producto.descripcion || '',
      precio: producto.precio || '',
      stock: producto.stock || '',
      codigo: producto.codigo || '',
      marca_id: producto.marca_id || '',
      proveedor_id: producto.proveedor_id || '',
      estado: producto.estado ? 1 : 0
    });
    setShowModal(true);
  };

  const handleDelete = async (producto) => {
    const accion = producto.estado ? 'deshabilitar' : 'habilitar';
    if (window.confirm(`¿Estás seguro de que deseas ${accion} el producto "${producto.nombre}"?`)) {
      try {
        // Cambiar estado: 1 (activo) -> 0 (inactivo) o 0 -> 1
        const nuevoEstado = producto.estado ? 0 : 1;
        
        const datosEnvio = {
          nombre: producto.nombre,
          descripcion: producto.descripcion || '',
          precio: producto.precio,
          stock: producto.stock,
          codigo: producto.codigo || '',
          marca_id: producto.marca_id,
          proveedor_id: producto.proveedor_id,
          estado: nuevoEstado
        };
        
        await productoService.update(producto.id, datosEnvio);
        
        // Si se deshabilitó, mostrar automáticamente los inactivos
        if (producto.estado && !showInactive) {
          setShowInactive(true);
        }
        
        await fetchData();
        setError(null);
      } catch (err) {
        setError(`Error al ${accion} el producto`);
        console.error('Error:', err);
      }
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Si está en modo vista, no hacer nada
    if (editingProducto?.viewMode) {
      return;
    }
    
    // Validación básica
    if (!formData.nombre.trim()) {
      setError('El nombre del producto es obligatorio');
      return;
    }
    
    try {
      const data = {
        nombre: formData.nombre.trim(),
        descripcion: formData.descripcion.trim(),
        precio: parseFloat(formData.precio) || 0,
        stock: parseInt(formData.stock) || 0,
        codigo: formData.codigo.trim(),
        marca_id: parseInt(formData.marca_id) || null,
        proveedor_id: parseInt(formData.proveedor_id) || null,
        estado: formData.estado ? 1 : 0
      };
      
      if (editingProducto) {
        await productoService.update(editingProducto.id, data);
      } else {
        await productoService.create(data);
      }

      await fetchData();
      setShowModal(false);
      setEditingProducto(null);
      setFormData({
        nombre: '',
        descripcion: '',
        precio: '',
        stock: '',
        codigo: '',
        marca_id: '',
        proveedor_id: '',
        estado: 1
      });
      setError(null);
    } catch (err) {
      setError(`Error al ${editingProducto ? 'actualizar' : 'crear'} el producto`);
    }
  };

  const openCreateModal = () => {
    setEditingProducto(null);
    setFormData({
      nombre: '',
      descripcion: '',
      precio: '',
      stock: '',
      codigo: '',
      marca_id: '',
      proveedor_id: '',
      estado: 1  // Corregir a 1 en lugar de true
    });
    setShowModal(true);
  };

  const getInitial = (nombre) => {
    return nombre ? nombre.charAt(0).toUpperCase() : 'P';
  };

  const getMarcaName = (marcaId) => {
    const marca = marcas.find(m => m.id === marcaId);
    return marca ? marca.nombre : 'Desconocida';
  };

  const getProveedorName = (proveedorId) => {
    const proveedor = proveedores.find(p => p.id === proveedorId);
    return proveedor ? proveedor.nombre : 'Desconocido';
  };

  if (loading) {
    return (
      <div className="loading-spinner">
        <div className="spinner"></div>
      </div>
    );
  }

  const filteredProductos = showInactive 
    ? productos 
    : productos.filter(p => p.estado === true || p.estado === 1);

  return (
    <div className="px-6 py-8">
      {/* Header */}
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold">Productos</h1>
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
            Nuevo Producto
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
        {filteredProductos.length === 0 ? (
          <div className="empty-state">
            <svg className="empty-state-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
            </svg>
            <h3 className="empty-state-title">
              {showInactive 
                ? 'No hay productos registrados' 
                : 'No hay productos activos'
              }
            </h3>
            <p className="empty-state-text">
              {showInactive 
                ? 'Usa el botón "Nuevo Producto" en la parte superior para comenzar.'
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
                  <th className="text-left">Código</th>
                  <th className="text-left">Marca</th>
                  <th className="text-left">Proveedor</th>
                  <th className="text-left">Stock</th>
                  <th className="text-left">Precio</th>
                  <th className="text-left">Estado</th>
                  <th className="text-left">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {filteredProductos.map((producto) => (
                  <tr key={producto.id}>
                    <td>
                      <div className="flex items-center">
                        <div className="brand-avatar">
                          <span>{producto.nombre ? producto.nombre.charAt(0).toUpperCase() : ''}</span>
                        </div>
                        <span className="brand-name">{producto.nombre}</span>
                      </div>
                    </td>
                    <td className="text-gray-600">{producto.codigo || '-'}</td>
                    <td className="text-gray-600">{getMarcaName(producto.marca_id)}</td>
                    <td className="text-gray-600">{getProveedorName(producto.proveedor_id)}</td>
                    <td className="text-gray-600">{producto.stock}</td>
                    <td className="text-gray-600">
                      ${producto.precio ? parseFloat(producto.precio).toFixed(2) : '0.00'}
                    </td>
                    <td>
                      {producto.estado ? (
                        <span className="badge-success">Activo</span>
                      ) : (
                        <span className="badge-danger">Inactivo</span>
                      )}
                    </td>
                    <td>
                      <div className="flex items-center space-x-2">
                        <button
                          onClick={() => handleView(producto)}
                          className="text-blue-600 hover:text-blue-800 font-medium text-sm"
                        >
                          Ver
                        </button>
                        <span className="text-gray-300">|</span>
                        <button
                          onClick={() => handleEdit(producto)}
                          className="text-green-600 hover:text-green-800 font-medium text-sm"
                        >
                          Editar
                        </button>
                        <span className="text-gray-300">|</span>
                        <button
                          onClick={() => handleDelete(producto)}
                          className="text-orange-600 hover:text-orange-800 font-medium text-sm"
                        >
                          {producto.estado ? 'Deshabilitar' : 'Habilitar'}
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
          setEditingProducto(null);
          setFormData({
            nombre: '',
            descripcion: '',
            precio: '',
            stock: '',
            codigo: '',
            marca_id: '',
            proveedor_id: '',
            estado: true
          });
        }}
        title={editingProducto ? 'Editar Producto' : 'Nuevo Producto'}
        onConfirm={handleSubmit}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Nombre del Producto *
            </label>
            <input
              type="text"
              value={formData.nombre}
              onChange={(e) => setFormData({ ...formData, nombre: e.target.value })}
              className="input-field"
              placeholder="Ej: Laptop Pro 15 pulgadas"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Descripción
            </label>
            <textarea
              value={formData.descripcion}
              onChange={(e) => setFormData({ ...formData, descripcion: e.target.value })}
              className="input-field"
              placeholder="Ej: Laptop de alto rendimiento con procesador Intel i7..."
              rows="3"
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Precio *
              </label>
              <input
                type="number"
                step="0.01"
                value={formData.precio}
                onChange={(e) => setFormData({ ...formData, precio: e.target.value })}
                className="input-field"
                placeholder="0.00"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Stock *
              </label>
              <input
                type="number"
                value={formData.stock}
                onChange={(e) => setFormData({ ...formData, stock: e.target.value })}
                disabled={editingProducto?.viewMode}
                className={editingProducto?.viewMode ? 'bg-gray-100 cursor-not-allowed' : 'input-field'}
                placeholder="0"
                required
              />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Código
            </label>
            <input
                type="text"
                value={formData.codigo}
                onChange={(e) => setFormData({ ...formData, codigo: e.target.value })}
                disabled={editingProducto?.viewMode}
                className={editingProducto?.viewMode ? 'bg-gray-100 cursor-not-allowed' : 'input-field'}
                placeholder="Ej: SKU-001"
              />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Marca *
              </label>
              <select
                value={formData.marca_id}
                onChange={(e) => setFormData({ ...formData, marca_id: e.target.value })}
                disabled={editingProducto?.viewMode}
                className={editingProducto?.viewMode ? 'bg-gray-100 cursor-not-allowed' : 'input-field'}
                required
              >
                <option value="">Seleccionar marca</option>
                {marcas.map((marca) => (
                  <option key={marca.id} value={marca.id}>
                    {marca.nombre}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Proveedor *
              </label>
              <select
                value={formData.proveedor_id}
                onChange={(e) => setFormData({ ...formData, proveedor_id: e.target.value })}
                disabled={editingProducto?.viewMode}
                className={editingProducto?.viewMode ? 'bg-gray-100 cursor-not-allowed' : 'input-field'}
                required
              >
                <option value="">Seleccionar proveedor</option>
                {proveedores.map((proveedor) => (
                  <option key={proveedor.id} value={proveedor.id}>
                    {proveedor.nombre}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div className="flex items-center">
            <input
              type="checkbox"
              id="estado"
              checked={formData.estado === 1}
              onChange={(e) => setFormData({ ...formData, estado: e.target.checked ? 1 : 0 })}
              disabled={editingProducto?.viewMode}
              className="mr-2"
            />
            <label htmlFor="estado" className="text-sm font-medium text-gray-700">
              Producto Activo
            </label>
          </div>
        </form>
      </Modal>

      {/* Delete Confirmation Modal */}
      <Modal
        isOpen={showDeleteModal}
        onClose={() => {
          setShowDeleteModal(false);
          setDeletingProducto(null);
        }}
        title="Confirmar Eliminación"
        onConfirm={handleDelete}
      >
        <div className="space-y-4">
          <p className="text-gray-700">
            ¿Estás seguro de que deseas eliminar el producto "<strong>{deletingProducto?.nombre}</strong>"?
          </p>
          <p className="text-sm text-gray-500">
            Esta acción no se puede deshacer.
          </p>
        </div>
      </Modal>
    </div>
  );
};

export default ProductosPage;
