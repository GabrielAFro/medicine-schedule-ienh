import React from 'react';
import { Bell, Send, Terminal, Trash2 } from 'lucide-react';
import type { NotificationLog } from '../types';

interface NotificationManagerProps {
  logs: NotificationLog[];
  onClearLogs: () => void;
  onTestOS: () => void;
}

export const NotificationManager: React.FC<NotificationManagerProps> = ({
  logs,
  onClearLogs,
  onTestOS,
}) => {
  return (
    <div className="card">
      <h2>
        <Bell size={20} className="text-primary" />
        Painel de Notificações
      </h2>

      <div className="notification-settings">
        {/* Status Indicator */}
        <div className="medicine-item border-none" style={{ padding: '1rem', backgroundColor: 'var(--bg-card)', flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <div className="status-dot active"></div>
            <div>
              <div className="text-sm" style={{ fontWeight: 600 }}>Servidor Local de Alertas</div>
              <div className="text-xs" style={{ color: 'var(--text-secondary)' }}>
                Executando em localhost:3001
              </div>
            </div>
          </div>
        </div>

        {/* Test Control */}
        <button
          onClick={onTestOS}
          className="btn btn-primary text-sm"
          style={{ width: '100%', padding: '0.65rem 0.75rem', marginTop: '0.25rem' }}
        >
          <Send size={14} />
          Testar Notificação no Sistema (OS)
        </button>

        {/* Notification Logs */}
        <div style={{ marginTop: '1rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
            <h3 style={{ fontSize: '0.9rem', textTransform: 'uppercase', letterSpacing: '0.05em', color: 'var(--text-secondary)' }}>
              Histórico de Alertas
            </h3>
            {logs.length > 0 && (
              <button 
                onClick={onClearLogs}
                style={{ background: 'none', border: 'none', color: 'var(--accent-danger)', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.25rem' }}
                className="text-xs"
              >
                <Trash2 size={12} /> Limpar
              </button>
            )}
          </div>
          
          {logs.length === 0 ? (
            <div className="empty-state border-none" style={{ padding: '1.5rem', backgroundColor: 'var(--bg-input)', fontSize: '0.8rem' }}>
              <Terminal size={24} style={{ opacity: 0.5 }} />
              <p>Nenhum alerta disparado ainda.</p>
            </div>
          ) : (
            <div className="logs-list">
              {logs.map((log) => (
                <div key={log.id} className="log-item">
                  <div>
                    <span style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{log.medicineName}</span>
                    <span style={{ color: 'var(--text-secondary)', marginLeft: '0.5rem' }}>
                      (Alerta OS)
                    </span>
                  </div>
                  <span style={{ color: 'var(--text-secondary)', fontSize: '0.7rem' }}>
                    {new Date(log.timestamp).toLocaleTimeString()}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
