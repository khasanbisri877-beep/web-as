export function formatRupiah(amount: number): string {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
  }).format(amount);
}

export function formatDate(date: string): string {
  return new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(new Date(date));
}

export function formatDateInput(date: string): string {
  return new Date(date).toISOString().split('T')[0];
}

export function parseRupiahInput(value: string): number {
  return parseInt(value.replace(/[^0-9]/g, '')) || 0;
}
