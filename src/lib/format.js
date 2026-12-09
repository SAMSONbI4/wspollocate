export const escapeHTML = (value = '') => String(value).replace(/[&<>"']/g, (char) => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
})[char]);
export const money = (value) => new Intl.NumberFormat('pl-PL').format(Number(value));
export const dateLong = (value) => new Intl.DateTimeFormat('pl-PL', { day: 'numeric', month: 'long' }).format(new Date(`${value}T12:00:00`));
export const dateShort = (value) => new Intl.DateTimeFormat('pl-PL').format(new Date(`${value}T12:00:00`));
// "27 Lis" / "14:28"
export function chatStamp(iso) {
    const date = new Date(iso);
    const month = new Intl.DateTimeFormat('pl-PL', { month: 'short' }).format(date).replace('.', '');
    return {
        date: `${date.getDate()} ${month.charAt(0).toLocaleUpperCase('pl')}${month.slice(1)}`,
        time: new Intl.DateTimeFormat('pl-PL', { hour: '2-digit', minute: '2-digit' }).format(date),
    };
}
export const dayKey = (iso) => iso.slice(0, 10);
export const messageTime = (iso) => new Intl.DateTimeFormat('pl-PL', { hour: '2-digit', minute: '2-digit' }).format(new Date(iso));
export function dayLabel(iso) {
    const date = new Date(iso);
    const options = { day: 'numeric', month: 'long' };
    if (date.getFullYear() !== new Date().getFullYear()) options.year = 'numeric';
    return new Intl.DateTimeFormat('pl-PL', options).format(date);
}