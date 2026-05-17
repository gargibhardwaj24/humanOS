import React, { createContext, useContext, useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Check, X } from 'lucide-react';

const ExclamationIcon = ({ size = 20, color = "currentColor" }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
    <line x1="12" y1="7" x2="12" y2="14"></line>
    <line x1="12" y1="18" x2="12.01" y2="18"></line>
  </svg>
);
import './ToastContext.css';

const ToastContext = createContext(null);

export const useToast = () => {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error('useToast must be used within a ToastProvider');
  }
  return context;
};

export const ToastProvider = ({ children }) => {
  const [toasts, setToasts] = useState([]);

  const addToast = useCallback((message, type = 'success', duration = 5000) => {
    const id = Date.now().toString() + Math.random().toString();
    setToasts((prev) => [...prev, { id, message, type, duration }]);

    if (duration > 0) {
      setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, duration);
    }
  }, []);

  const removeToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const success = useCallback((message, duration) => addToast(message, 'success', duration), [addToast]);
  const error = useCallback((message, duration) => addToast(message, 'error', duration), [addToast]);

  return (
    <ToastContext.Provider value={{ success, error }}>
      {children}
      <div className="toast-container">
        <AnimatePresence>
          {toasts.map((toast) => (
            <motion.div
              key={toast.id}
              layout
              initial={{ opacity: 0, y: -20, scale: 0.9 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -20, scale: 0.9 }}
              transition={{ type: 'spring', stiffness: 400, damping: 25 }}
              className={`toast ${toast.type}`}
            >
              <div className="toast-content">
                <div className={`toast-icon-container ${toast.type}`}>
                  {toast.type === 'success' ? (
                    <Check size={18} />
                  ) : (
                    <ExclamationIcon size={18} />
                  )}
                </div>
                <div className="toast-text">
                  <div className={`toast-title ${toast.type}`}>
                    {toast.type === 'success' ? 'Success' : 'Error Occurred'}
                  </div>
                  <div className="toast-message">{toast.message}</div>
                </div>
              </div>
              <button onClick={() => removeToast(toast.id)} className="toast-close" aria-label="Close">
                <X size={18} />
              </button>
              {toast.duration > 0 && (
                <div
                  className="toast-progress"
                  style={{ animationDuration: `${toast.duration}ms` }}
                />
              )}
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </ToastContext.Provider>
  );
};
