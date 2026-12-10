/** R1 240 style (South African spacing, no cents unless asked) */
export const rand = (n: number, cents = false) => {
  const neg = n < 0;
  const v = Math.abs(n);
  const [int, dec] = (cents ? v.toFixed(2) : Math.round(v).toString()).split('.');
  const grouped = int.replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
  return `${neg ? '−' : ''}R${grouped}${cents ? '.' + dec : ''}`;
};
export const hrs = (h: number) => `${Math.round(h * 100) / 100} h`;
export const uid = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);
export const num = (v: string) => { const n = parseFloat(v.replace(/[^0-9.\-]/g, '')); return isNaN(n) ? 0 : n; };
