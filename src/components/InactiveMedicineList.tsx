import React from 'react';
import { Trash2, Power, Calendar, Clock, AlertTriangle, ToggleLeft } from 'lucide-react';
import type { Medicine } from '../types';
import { formatDate } from '../utils';

interface InactiveMedicineListProps {
  medicines: Medicine[];
  onActivate: (id: string) => void;
  onDelete: (id: string) => void;
}

export const InactiveMedicineList: React.FC<InactiveMedicineListProps> = ({
  medicines,
  onActivate,
  onDelete,
}) => {
  return (
    <div className="card">
      <h2>
        <ToggleLeft size={20} className="text-secondary" />
        Cronogramas Desativados
      </h2>

      {medicines.length === 0 ? (
        <div className="empty-state border-none" style={{ opacity: 0.7 }}>
          <AlertTriangle size={36} />
          <p>Nenhum cronograma de medicamento desativado.</p>
        </div>
      ) : (
        <div className="medicine-list" style={{ opacity: 0.75 }}>
          {medicines.map((med) => (
            <div key={med.id} className="medicine-item border-none">
              <div className="medicine-info">
                <span className="medicine-title" style={{ textDecoration: 'line-through' }}>
                  {med.description}
                </span>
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
              </div>

              <div className="medicine-actions">
                <button
                  onClick={() => onActivate(med.id)}
                  className="btn btn-primary btn-icon"
                  title="Ativar Cronograma"
                  aria-label="Ativar cronograma"
                >
                  <Power size={16} />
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
          ))}
        </div>
      )}
    </div>
  );
};
