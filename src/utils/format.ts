export function formatPln(amount: number): string {
  const isWhole = Number.isInteger(amount);
  const formatted = new Intl.NumberFormat('pl-PL', {
    minimumFractionDigits: isWhole ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(amount);
  return `${formatted} zł`;
}

export function generateOrderNumber(): string {
  const num = Math.floor(1000 + Math.random() * 9000);
  return `SYM-2026-${num}`;
}

export function formatOrderDate(date: Date): string {
  return new Intl.DateTimeFormat('pl-PL', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);
}
