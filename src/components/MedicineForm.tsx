import React, { useState } from 'react';
import { Plus, AlertCircle } from 'lucide-react';

interface MedicineFormProps {
  onAdd: (description: string, datetime: string, howManyTimes: number) => void;
}

export const MedicineForm: React.FC<MedicineFormProps> = ({ onAdd }) => {
  const [description, setDescription] = useState('');
  const [datetime, setDatetime] = useState('');
  const [howManyTimes, setHowManyTimes] = useState<number>(1);
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!description.trim()) {
      setError('O nome/descrição é obrigatório.');
      return;
    }

    if (!datetime) {
      setError('A data e hora de início é obrigatória.');
      return;
    }

    if (howManyTimes <= 0 || howManyTimes > 24) {
      setError('A frequência deve ser de 1 a 24 vezes por dia.');
      return;
    }

    onAdd(description.trim(), datetime, howManyTimes);
    
    // Reset form
    setDescription('');
    setDatetime('');
    setHowManyTimes(1);
  };

  // Helper to set default to current local time formatted for datetime-local input
  const handleSetCurrentTime = () => {
    const now = new Date();
    // Offset correction for local time ISO format YYYY-MM-DDTHH:mm
    const tzOffset = now.getTimezoneOffset() * 60000;
    const localISOTime = new Date(now.getTime() - tzOffset).toISOString().slice(0, 16);
    setDatetime(localISOTime);
  };

  return (
    <form onSubmit={handleSubmit} className="card">
      <h2>
        <Plus size={20} className="text-success" />
        Adicionar Cronograma
      </h2>

      {error && (
        <div className="empty-state" style={{ padding: '0.75rem', backgroundColor: 'rgba(239, 68, 68, 0.1)', color: 'var(--accent-danger)', display: 'flex', flexDirection: 'row', gap: '0.5rem', marginBottom: '1rem', borderRadius: '8px', textAlign: 'left', minHeight: 'auto' }}>
          <AlertCircle size={18} style={{ flexShrink: 0 }} />
          <span className="text-sm">{error}</span>
        </div>
      )}

      <div className="form-group">
        <label htmlFor="description">Medicamento / Descrição</label>
        <input
          id="description"
          type="text"
          placeholder="ex: Ibuprofeno 400mg"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          required
        />
      </div>

      <div className="form-group">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <label htmlFor="datetime">Data & Hora de Início</label>
          <button 
            type="button" 
            className="text-xs" 
            onClick={handleSetCurrentTime}
            style={{ background: 'none', border: 'none', color: 'var(--accent-primary)', cursor: 'pointer', textDecoration: 'underline' }}
          >
            Usar Hora Atual
          </button>
        </div>
        <input
          id="datetime"
          type="datetime-local"
          lang="pt-BR"
          value={datetime}
          onChange={(e) => setDatetime(e.target.value)}
          required
        />
      </div>

      <div className="form-group">
        <label htmlFor="howManyTimes">Frequência diária</label>
        <select
          id="howManyTimes"
          value={howManyTimes}
          onChange={(e) => setHowManyTimes(parseInt(e.target.value))}
          required
        >
          {Array.from({ length: 24 }, (_, i) => i + 1).map((num) => (
            <option key={num} value={num}>
              {num} vez{num > 1 ? 'es' : ''} por dia {num > 1 ? `(a cada ${Math.round((24 / num) * 10) / 10}h)` : ''}
            </option>
          ))}
        </select>
      </div>

      <button type="submit" className="btn btn-success" style={{ marginTop: '0.5rem' }}>
        <Plus size={18} />
        Adicionar Medicamento
      </button>
    </form>
  );
};
