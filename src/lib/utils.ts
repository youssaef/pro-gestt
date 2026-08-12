import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatCurrency(amount: number) {
  return new Intl.NumberFormat('ar-DZ', {
    style: 'currency',
    currency: 'DZD',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount).replace('د.ج.‏', 'دج');
}

export function formatDate(date: string | Date | number) {
  const d = new Date(date);
  return new Intl.DateTimeFormat('ar-DZ', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit'
  }).format(d);
}

export function generateInvoiceNumber(lastNumber: number): string {
  return `INV-${String(lastNumber + 1).padStart(6, '0')}`;
}
