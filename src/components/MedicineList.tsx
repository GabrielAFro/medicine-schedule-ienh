import React from 'react';
import { Trash2, PowerOff, Calendar, Clock, Activity, AlertCircle } from 'lucide-react';
import type { Medicine } from '../types';
import { calculateIntakeTimes, formatDate } from '../utils';

interface MedicineListProps {
  medicines: Medicine[];
  onDeactivate: (id: string) => void;
  onDelete: (id: string) => void;
}

export const MedicineList: React.FC<MedicineListProps> = ({
  medicines,
  onDeactivate,
  onDelete,
}) => {
  return (
    <div className="card">
      <h2>
        <Activity size={20} className="text-success" />
        Cronogramas Ativos
      </h2>

      {medicines.length === 0 ? (
        <div className="empty-state border-none">
          <AlertCircle size={36} />
          <p>Nenhum cronograma de medicamento ativo.</p>
          <p className="text-sm">Use o formulário acima para adicionar um novo cronograma.</p>
        </div>
      ) : (
        <div className="medicine-list">
          {medicines.map((med) => {
            const intakeTimes = calculateIntakeTimes(med.datetime, med.howManyTimes);
            
            return (
              <div key={med.id} className="medicine-item border-none">
                <div className="medicine-info">
                  <span className="medicine-title">{med.description}</span>
                  <div className="medicine-meta">
                    <span className="meta-badge">
                      <Calendar size={12} />
                      Início: {formatDate(med.datetime)}
                    </span>
                    <span className="meta-badge">
                      <Clock size={12} />
                      {med.howManyTimes}x por dia
                    </span>
                  </div>
                  <div className="dosage-time-badges">
                    {intakeTimes.map((time, idx) => (
                      <span key={idx} className="dose-time-badge">
                        {time}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="medicine-actions">
                  <button
                    onClick={() => onDeactivate(med.id)}
                    className="btn btn-warning btn-icon"
                    title="Desativar Cronograma"
                    aria-label="Desativar cronograma"
                  >
                    <PowerOff size={16} />
                  </button>
                  <button
                    onClick={() => onDelete(med.id)}
                    className="btn btn-danger btn-icon"
                    title="Excluir Cronograma"
                    aria-label="Excluir cronograma"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
