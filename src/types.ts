export interface Medicine {
  id: string;
  description: string;
  datetime: string; // ISO datetime string or YYYY-MM-DDTHH:mm
  howManyTimes: number; // times per day
  status: 'active' | 'inactive';
}

export interface NotificationLog {
  id: string;
  medicineId: string;
  medicineName: string;
  timestamp: string;
  type: 'local' | 'push';
}
