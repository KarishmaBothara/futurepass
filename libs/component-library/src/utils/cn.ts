import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

/**
 * A handy utility function that makes optional tailwind classes more readable and effective.
 */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
