export function calculateIntakeTimes(startDatetime: string, howManyTimes: number): string[] {
  if (!startDatetime || howManyTimes <= 0) return [];
  
  const startDate = new Date(startDatetime);
  const startHour = startDate.getHours();
  const startMinute = startDate.getMinutes();
  
  const times: string[] = [];
  const intervalHours = 24 / howManyTimes;
  
  for (let i = 0; i < howManyTimes; i++) {
    const totalMinutes = Math.round((startHour * 60 + startMinute + i * intervalHours * 60) % 1440);
    const hour = Math.floor(totalMinutes / 60);
    const minute = totalMinutes % 60;
    
    const formattedHour = String(hour).padStart(2, '0');
    const formattedMinute = String(minute).padStart(2, '0');
    times.push(`${formattedHour}:${formattedMinute}`);
  }
  
  // Sort times chronologically for display
  return times.sort((a, b) => a.localeCompare(b));
}

export function formatDate(isoString: string): string {
  if (!isoString) return '';
  const date = new Date(isoString);
  const day = String(date.getDate()).padStart(2, '0');
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const year = date.getFullYear();
  const hour = String(date.getHours()).padStart(2, '0');
  const minute = String(date.getMinutes()).padStart(2, '0');
  return `${day}/${month}/${year} ${hour}:${minute}`;
}

export function urlBase64ToUint8Array(base64String: string): Uint8Array {
  const padding = '='.repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding)
    .replace(/\-/g, '+')
    .replace(/_/g, '/');

  const rawData = window.atob(base64);
  const outputArray = new Uint8Array(rawData.length);

  for (let i = 0; i < rawData.length; ++i) {
    outputArray[i] = rawData.charCodeAt(i);
  }
  return outputArray;
}

