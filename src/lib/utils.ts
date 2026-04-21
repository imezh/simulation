import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs));
}

export const fmt = {
  pct: (n: number, digits = 1) => `${(n * 100).toFixed(digits)}%`,
  pp: (n: number, digits = 1) => `${n >= 0 ? '+' : ''}${(n * 100).toFixed(digits)}pp`,
  money: (n: number) => `$${Math.round(n).toLocaleString('en-US')}`,
  int: (n: number) => n.toLocaleString('en-US'),
  num: (n: number, digits = 2) => n.toFixed(digits),
};
