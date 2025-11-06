// src/components/Notifications.jsx - MEJORADO CON ANIMACIONES
import React from 'react';
import { Bell, AlertCircle, Info, CheckCircle, XCircle } from 'lucide-react';

const Notifications = ({ notificaciones, onClose }) => {
  const getIcon = (tipo) => {
    switch (tipo) {
      case 'urgente':
        return <AlertCircle className="text-red-600 drop-shadow-md" size={24} />;
      case 'alerta':
        return <Bell className="text-yellow-600 drop-shadow-md" size={24} />;
      case 'success':
        return <CheckCircle className="text-green-600 drop-shadow-md" size={24} />;
      case 'error':
        return <XCircle className="text-red-600 drop-shadow-md" size={24} />;
      default:
        return <Info className="text-blue-600 drop-shadow-md" size={24} />;
    }
  };

  const getBackgroundColor = (tipo) => {
    switch (tipo) {
      case 'urgente':
        return 'bg-red-50/90 border-red-200/50 backdrop-blur-sm';
      case 'alerta':
        return 'bg-yellow-50/90 border-yellow-200/50 backdrop-blur-sm';
      case 'success':
        return 'bg-green-50/90 border-green-200/50 backdrop-blur-sm';
      case 'error':
        return 'bg-red-50/90 border-red-200/50 backdrop-blur-sm';
      default:
        return 'bg-blue-50/90 border-blue-200/50 backdrop-blur-sm';
    }
  };

  if (!notificaciones || notificaciones.length === 0) {
    return null;
  }

  return (
    <div className="fixed top-6 right-6 z-50 space-y-3 max-w-sm animate-slide-in">
      {notificaciones.map((notif, index) => (
        <div
          key={index}
          className={`${getBackgroundColor(notif.tipo)} border-2 rounded-2xl shadow-xl p-5 transition-all duration-300 hover:shadow-2xl animate-fade-in`}
          style={{ animationDelay: `${index * 100}ms` }}
        >
          <div className="flex items-start gap-4">
            {getIcon(notif.tipo)}
            <div className="flex-1">
              <h4 className="font-bold text-gray-900 text-base">
                {notif.titulo}
              </h4>
              <p className="text-gray-700 text-base mt-1">
                {notif.descripcion}
              </p>
            </div>
            {onClose && (
              <button
                onClick={() => onClose(index)}
                className="text-gray-400 hover:text-gray-600 transition-colors duration-300 p-1 rounded-full hover:bg-white/50"
              >
                <XCircle size={20} />
              </button>
            )}
          </div>
        </div>
      ))}
    </div>
  );
};

export default Notifications;