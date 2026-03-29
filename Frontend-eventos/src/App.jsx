import React from 'react';
import { BrowserRouter as Router, Routes, Route, Link } from 'react-router-dom';
import MarcasPage from './pages/MarcasPage';
import ProveedoresPage from './pages/ProveedoresPage';
import ProductosPage from './pages/ProductosPage';
import './App.css';

function App() {
  return (
    <Router>
      <div className="min-h-screen bg-gradient-to-br">
        {/* Header */}
        <header className="header-gradient">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex justify-between items-center py-6">
              <div className="flex items-center space-x-4">
                <Link to="/" className="flex items-center space-x-3">
                  <div className="logo-container w-12 h-12 rounded-xl flex items-center justify-center">
                    <svg className="w-7 h-7 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
                    </svg>
                  </div>
                  <h1 className="text-3xl font-bold">
                    Sistema de Catálogos
                  </h1>
                </Link>
              </div>
              <nav className="hidden md:flex space-x-1">
                <Link
                  to="/marcas"
                  className="nav-link"
                >
                  Marcas
                </Link>
                <Link
                  to="/proveedores"
                  className="nav-link"
                >
                  Proveedores
                </Link>
                <Link
                  to="/productos"
                  className="nav-link"
                >
                  Productos
                </Link>
              </nav>
              {/* Mobile menu button */}
              <div className="md:hidden">
                <button className="p-2 rounded-lg text-white hover:bg-white hover:bg-opacity-10 transition-colors duration-200">
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                  </svg>
                </button>
              </div>
            </div>
          </div>
        </header>

        {/* Main Content */}
        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <Routes>
            <Route path="/" element={<MarcasPage />} />
            <Route path="/marcas" element={<MarcasPage />} />
            <Route path="/proveedores" element={<ProveedoresPage />} />
            <Route path="/productos" element={<ProductosPage />} />
          </Routes>
        </main>

        {/* Footer */}
        <footer className="footer-gradient mt-auto">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
            <div className="flex flex-col md:flex-row justify-between items-center space-y-4 md:space-y-0">
              <p className="text-center text-sm text-white opacity-80">
                © 2024 Sistema de Catálogos. Todos los derechos reservados.
              </p>
              <div className="flex items-center space-x-6">
                <a href="#" className="text-white opacity-60 hover:opacity-100 transition-opacity duration-200">
                  <span className="text-sm">Ayuda</span>
                </a>
                <a href="#" className="text-white opacity-60 hover:opacity-100 transition-opacity duration-200">
                  <span className="text-sm">Documentación</span>
                </a>
              </div>
            </div>
          </div>
        </footer>
      </div>
    </Router>
  );
}

export default App;
