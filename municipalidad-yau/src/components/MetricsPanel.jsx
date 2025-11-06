// src/components/MetricsPanel.jsx
import React from 'react';
import { TrendingUp, TrendingDown, Activity, Target } from 'lucide-react';

const MetricsPanel = ({ metricas }) => {
  const MetricCard = ({ title, value, change, icon: Icon, positive }) => (
    <div className="bg-white rounded-lg shadow p-4">
      <div className="flex items-center justify-between mb-2">
        <span className="text-sm font-medium text-gray-600">{title}</span>
        <Icon className="text-blue-600" size={20} />
      </div>
      <div className="flex items-end justify-between">
        <div className="text-2xl font-bold text-gray-900">{value}</div>
        {change && (
          <div className={`flex items-center text-sm ${positive ? 'text-green-600' : 'text-red-600'}`}>
            {positive ? <TrendingUp size={16} /> : <TrendingDown size={16} />}
            <span className="ml-1">{change}%</span>
          </div>
        )}
      </div>
    </div>
  );

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
      <MetricCard
        title="Eficiencia del Sistema"
        value={`${metricas?.eficiencia || 85}%`}
        change={5}
        icon={Activity}
        positive={true}
      />
      <MetricCard
        title="Tiempo Promedio"
        value={`${metricas?.tiempoPromedio || 12} días`}
        change={-8}
        icon={Target}
        positive={true}
      />
      <MetricCard
        title="Satisfacción"
        value={`${metricas?.satisfaccion || 78}%`}
        change={3}
        icon={TrendingUp}
        positive={true}
      />
    </div>
  );
};

export default MetricsPanel;