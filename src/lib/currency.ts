/**
 * Indian Rupee (INR) formatting utility
 * Formats numbers according to Indian numbering system (Lakhs/Crores where applicable)
 * with the standard ₹ symbol.
 */

export const formatINR = (amount: number): string => {
  if (isNaN(amount)) return '₹0';
  const rounded = Math.round(amount);
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
    minimumFractionDigits: 0
  }).format(rounded);
};

export const DOMAIN_NAME = 'kuku.village.order';
export const APP_NAME = 'KuKu Village Order';
