export const STATUS_META = {
    Backlog: { label: 'Backlog', className: 'status-backlog', icon: 'clock', tone: 'amber', hint: 'Pendiente de jugar' },
    Jugando: { label: 'Jugando', className: 'status-jugando', icon: 'play', tone: 'emerald', hint: 'Actualmente en progreso' },
    Completado: { label: 'Completado', className: 'status-completado', icon: 'check', tone: 'cyan', hint: 'Ya terminado' },
    'En pausa': { label: 'En pausa', className: 'status-pausa', icon: 'clockHistory', tone: 'blue', hint: 'Pausado temporalmente' },
    Abandonado: { label: 'Abandonado', className: 'status-abandonado', icon: 'flag', tone: 'rose', hint: 'Decidiste dejarlo' },
    Rejugando: { label: 'Rejugando', className: 'status-jugando', icon: 'play', tone: 'emerald', hint: 'Volviendo a jugarlo' }
};

export const getStatusMeta = (status) => STATUS_META[status] || { label: status || 'Sin estado', className: 'status-default', icon: 'info', tone: 'blue', hint: 'Estado personalizado' };

export const formatDate = (value) => {
    if (!value) return 'Sin fecha';
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return 'Sin fecha';
    return date.toLocaleDateString('es-ES', { day: '2-digit', month: 'short', year: 'numeric' });
};

export const formatHours = (value) => {
    const number = Number(value);
    if (!Number.isFinite(number) || number <= 0) return 'Sin registrar';
    return `${number.toLocaleString('es-ES', { maximumFractionDigits: 1 })} h`;
};
