import express from 'express';
import cors from 'cors';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import notifier from 'node-notifier';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.use(cors());
app.use(express.json());

const PORT = 3001;
const SCHEDULES_PATH = path.join(__dirname, 'schedules.json');
const LOGS_PATH = path.join(__dirname, 'logs.json');

// Load schedules
let schedules = [];
if (fs.existsSync(SCHEDULES_PATH)) {
  try {
    schedules = JSON.parse(fs.readFileSync(SCHEDULES_PATH, 'utf-8'));
  } catch (err) {
    schedules = [];
  }
}

function saveSchedules(data) {
  fs.writeFileSync(SCHEDULES_PATH, JSON.stringify(data, null, 2));
}

// Load logs
let logs = [];
if (fs.existsSync(LOGS_PATH)) {
  try {
    logs = JSON.parse(fs.readFileSync(LOGS_PATH, 'utf-8'));
  } catch (err) {
    logs = [];
  }
}

function saveLogs() {
  fs.writeFileSync(LOGS_PATH, JSON.stringify(logs, null, 2));
}

function addLogEntry(medicineId, medicineName) {
  const newLog = {
    id: Math.random().toString(36).substring(2, 9),
    medicineId,
    medicineName,
    timestamp: new Date().toISOString(),
    type: 'push' // OS notification
  };
  logs.unshift(newLog); // newest first
  if (logs.length > 50) logs.pop(); // keep last 50
  saveLogs();
}

// Helper to calculate dosage times in server
function calculateIntakeTimes(startDatetime, howManyTimes) {
  if (!startDatetime || howManyTimes <= 0) return [];
  
  const startDate = new Date(startDatetime);
  const startHour = startDate.getHours();
  const startMinute = startDate.getMinutes();
  
  const times = [];
  const intervalHours = 24 / howManyTimes;
  
  for (let i = 0; i < howManyTimes; i++) {
    const totalMinutes = Math.round((startHour * 60 + startMinute + i * intervalHours * 60) % 1440);
    const hour = Math.floor(totalMinutes / 60);
    const minute = totalMinutes % 60;
    
    const formattedHour = String(hour).padStart(2, '0');
    const formattedMinute = String(minute).padStart(2, '0');
    times.push(`${formattedHour}:${formattedMinute}`);
  }
  
  return times.sort((a, b) => a.localeCompare(b));
}

// Dispatch native local OS notification
function dispatchOSNotification(title, message) {
  console.log(`[OS Notifier] Triggered: "${title}" - "${message}"`);
  notifier.notify({
    title: title,
    message: message,
    icon: path.join(__dirname, 'public', 'favicon.svg'), // optional
    sound: true, // play sound
    wait: true // Wait with callback, until user dismisses
  });
}

// REST Endpoints
app.post('/api/schedules/sync', (req, res) => {
  const syncedSchedules = req.body;
  if (!Array.isArray(syncedSchedules)) {
    return res.status(400).json({ error: 'Body must be an array of schedules.' });
  }
  
  const schedulesMap = new Map(schedules.map(s => [s.id, s.lastNotified]));
  
  schedules = syncedSchedules.map(s => ({
    ...s,
    lastNotified: schedulesMap.get(s.id) || null
  }));

  saveSchedules(schedules);
  console.log(`[OS Notifier Server] Synced ${schedules.length} active schedules.`);
  res.json({ success: true, count: schedules.length });
});

// Endpoint to trigger a manual test OS notification from frontend
app.post('/api/notify-test', (req, res) => {
  dispatchOSNotification('MedSched Test Alert', 'Esta é uma notificação local de teste do MedSched!');
  addLogEntry('test', 'Alerta de Teste de Sistema');
  res.json({ success: true });
});

// Logs Endpoints
app.get('/api/logs', (req, res) => {
  res.json(logs);
});

app.delete('/api/logs', (req, res) => {
  logs = [];
  saveLogs();
  console.log('[OS Notifier Server] Logs cleared.');
  res.json({ success: true });
});

// Background schedule checker (every 30 seconds)
setInterval(async () => {
  const now = new Date();
  const tzOffset = now.getTimezoneOffset() * 60000;
  const localDateStr = new Date(now.getTime() - tzOffset).toISOString().slice(0, 10);
  const currentHHMM = now.toTimeString().slice(0, 5);
  const currentMinuteKey = `${localDateStr} ${currentHHMM}`;
  
  let changed = false;

  for (const med of schedules) {
    if (med.status !== 'active') continue;

    const intakeTimes = calculateIntakeTimes(med.datetime, med.howManyTimes);
    if (intakeTimes.includes(currentHHMM)) {
      if (med.lastNotified !== currentMinuteKey) {
        med.lastNotified = currentMinuteKey;
        changed = true;
        
        dispatchOSNotification(
          'Lembrete de Medicamento',
          `Hora de tomar: ${med.description} (agendado para ${currentHHMM})`
        );
        addLogEntry(med.id, med.description);
      }
    }
  }

  if (changed) {
    saveSchedules(schedules);
  }
}, 30000);

app.listen(PORT, () => {
  console.log(`Local OS Notification Companion Server running on http://localhost:${PORT}`);
});
