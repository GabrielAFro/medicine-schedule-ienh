import { useState, useEffect } from 'react';
import type { Medicine, NotificationLog } from './types';
import { MedicineForm } from './components/MedicineForm';
import { MedicineList } from './components/MedicineList';
import { InactiveMedicineList } from './components/InactiveMedicineList';
import { NotificationManager } from './components/NotificationManager';

const SERVER_URL = 'http://localhost:3001';

export default function App() {
  // Medicines & Logs State
  const [medicines, setMedicines] = useState<Medicine[]>(() => {
    const saved = localStorage.getItem('medicines');
    return saved ? JSON.parse(saved) : [];
  });
  const [logs, setLogs] = useState<NotificationLog[]>([]);

  // Persist state changes and sync to push server
  useEffect(() => {
    localStorage.setItem('medicines', JSON.stringify(medicines));
    
    fetch(`${SERVER_URL}/api/schedules/sync`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(medicines)
    }).catch(err => {
      console.warn('Falha ao sincronizar com o servidor local. Modo offline ativo.', err);
    });
  }, [medicines]);

  // Load and poll logs from the server
  const fetchLogs = async () => {
    try {
      const res = await fetch(`${SERVER_URL}/api/logs`);
      if (res.ok) {
        const data = await res.json();
        setLogs(data);
      }
    } catch (err) {
      console.warn('Falha ao obter logs do servidor local.', err);
    }
  };

  useEffect(() => {
    fetchLogs();
    // Poll logs every 5 seconds to capture notifications triggered in the background
    const interval = setInterval(fetchLogs, 5000);
    return () => clearInterval(interval);
  }, []);

  // Medicine Actions
  const handleAddMedicine = (description: string, datetime: string, howManyTimes: number) => {
    const newMed: Medicine = {
      id: Math.random().toString(36).substring(2, 9),
      description,
      datetime,
      howManyTimes,
      status: 'active',
    };
    setMedicines((prev) => [newMed, ...prev]);
  };

  const handleDeactivate = (id: string) => {
    setMedicines((prev) =>
      prev.map((med) => (med.id === id ? { ...med, status: 'inactive' } : med))
    );
  };

  const handleActivate = (id: string) => {
    setMedicines((prev) =>
      prev.map((med) => (med.id === id ? { ...med, status: 'active' } : med))
    );
  };

  const handleDelete = (id: string) => {
    setMedicines((prev) => prev.filter((med) => med.id !== id));
  };

  // Notification Actions
  const handleTestOS = async () => {
    try {
      const res = await fetch(`${SERVER_URL}/api/notify-test`, {
        method: 'POST',
      });

      if (!res.ok) throw new Error('Falha no teste do servidor OS.');
      
      // Update logs list immediately
      fetchLogs();
    } catch (err) {
      console.error('Erro de teste de notificação:', err);
      alert('Não foi possível conectar ao servidor de alertas local. Verifique se o servidor está rodando.');
    }
  };

  const handleClearLogs = async () => {
    try {
      const res = await fetch(`${SERVER_URL}/api/logs`, {
        method: 'DELETE',
      });
      if (res.ok) {
        setLogs([]);
      }
    } catch (err) {
      console.error('Falha ao limpar logs:', err);
    }
  };

  const activeMedicines = medicines.filter((m) => m.status === 'active');
  const inactiveMedicines = medicines.filter((m) => m.status === 'inactive');

  return (
    <div className="app-container" style={{ paddingTop: '1rem' }}>
      {/* Grid Content */}
      <main className="grid-layout">
        {/* Left column: Add form & notification panel */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          <MedicineForm onAdd={handleAddMedicine} />
          
          <NotificationManager
            logs={logs}
            onClearLogs={handleClearLogs}
            onTestOS={handleTestOS}
          />
        </div>

        {/* Right column: Schedules lists */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          <MedicineList
            medicines={activeMedicines}
            onDeactivate={handleDeactivate}
            onDelete={handleDelete}
          />

          <InactiveMedicineList
            medicines={inactiveMedicines}
            onActivate={handleActivate}
            onDelete={handleDelete}
          />
        </div>
      </main>
    </div>
  );
}
