// Time utilities for WMS layers and date handling

export function buildDatesLastNDays(n: number): string[] {
  const dates: string[] = [];
  const now = new Date();
  
  for (let i = 0; i < n; i++) {
    const date = new Date(now);
    date.setDate(date.getDate() - i);
    dates.push(date.toISOString().split('T')[0]); // YYYY-MM-DD format
  }
  
  return dates.reverse(); // Oldest first
}

export function formatWMSTime(date: string | Date): string {
  const d = typeof date === 'string' ? new Date(date) : date;
  return d.toISOString(); // Full ISO format for WMS TIME parameter
}

export function formatWMSTimeRange(startDate: string, endDate: string): string {
  return `${formatWMSTime(startDate)}/${formatWMSTime(endDate)}`;
}

export function getWMSTimeParam(date: string, layerType: 'daily' | 'forecast' | 'climatology' = 'daily'): string {
  switch (layerType) {
    case 'daily':
      return formatWMSTime(date);
    case 'forecast':
      // For forecast models, use current time
      return formatWMSTime(new Date());
    case 'climatology':
      // For climatology, extract month-day only
      const d = new Date(date);
      return `--${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    default:
      return formatWMSTime(date);
  }
}

export function getMaskedOptionKey(baseKey: string, masked: boolean): string {
  return masked ? `${baseKey}_masked` : baseKey;
}
}

export function formatTimeForWMS(date: string): string {
  return `${date}T00:00:00.000Z`;
}