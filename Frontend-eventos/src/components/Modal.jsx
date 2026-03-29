import React, { useState } from 'react';

const Modal = ({ isOpen, onClose, title, children, onConfirm, confirmText }) => {
  if (!isOpen) return null;

  return (
    <div className="modal-overlay">
      <div className="modal-content transform transition-all">
        {/* Header */}
        <div className="modal-header">
          <h3 className="modal-title">{title}</h3>
          <button
            onClick={onClose}
            className="modal-close"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
        
        {/* Body */}
        <div className="modal-body">
          {children}
        </div>
        
        {/* Footer */}
        <div className="modal-footer">
          <button
            onClick={onClose}
            className="btn-secondary"
          >
            {onConfirm ? 'Cancelar' : 'Cerrar'}
          </button>
          {onConfirm && (
            <button
              onClick={onConfirm}
              className="btn-primary"
            >
              {confirmText || 'Confirmar'}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default Modal;
