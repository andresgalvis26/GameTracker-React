const fieldLabels = {
    title: 'Nombre del videojuego',
    progress: 'Progreso',
    rating: 'Puntuación',
    hoursPlayed: 'Horas jugadas',
    targetYear: 'Año objetivo',
    imageUrl: 'URL de la portada',
    imageKey: 'Portada',
    description: 'Descripción',
    platform: 'Plataforma',
    status: 'Estado',
    email: 'Correo electrónico',
    password: 'Contraseña'
};

const fieldName = (path) => String(path).replace(/^\$\./, '').replace(/^dto\./i, '').split(/[.[\]]/)[0];

const explain = (message, field) => {
    const value = String(message);
    if (/could not be converted to System\.Int32/i.test(value)) {
        return field === 'progress' ? 'Debe ser un número entero entre 0 y 100.' : 'Debe ser un número entero válido.';
    }
    if (/could not be converted to System\.(Double|Decimal|Single)/i.test(value)) return 'Debe ser un número válido.';
    if (/\b(is required|field is required)\b/i.test(value)) return 'Este campo es obligatorio.';
    return value;
};

export const parseApiError = (error, fallback = 'No se pudo completar la operación.') => {
    const data = error?.response?.data;
    const entries = Array.isArray(data?.errores)
        ? data.errores.map(({ campo, errores }) => [campo, errores])
        : Object.entries(data?.errors && typeof data.errors === 'object' ? data.errors : {});
    const hasSpecificError = entries.some(([path]) => fieldName(path).toLowerCase() !== 'dto');
    const details = entries.flatMap(([path, messages]) => {
        const field = fieldName(path);
        const normalizedField = field.toLowerCase();
        if (field.toLowerCase() === 'dto' && hasSpecificError) return [];
        return (Array.isArray(messages) ? messages : [messages])
            .filter(Boolean)
            .map((message) => `${Object.entries(fieldLabels).find(([key]) => key.toLowerCase() === normalizedField)?.[1] || (normalizedField === 'dto' ? 'Datos del formulario' : field)}: ${explain(message, normalizedField)}`);
    });
    const generic = data?.mensaje || data?.message || data?.title;
    const message = details.length
        ? 'Revisa los siguientes datos:'
        : typeof generic === 'string' && generic.trim() ? generic
            : !error?.response ? 'No se pudo conectar con la API. Comprueba tu conexión e inténtalo de nuevo.' : fallback;
    return { message, details };
};

export const apiErrorText = (error, fallback) => {
    const { message, details } = parseApiError(error, fallback);
    return [message, ...details].join('\n');
};
