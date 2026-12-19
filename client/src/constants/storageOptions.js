import { normalizeText } from '../utils/search';

export const STORAGE_KEY = 'gameTracker.storage.v1';

export const STORAGE_PLATFORMS = ['PS5', 'PS4'];
export const STORAGE_STATUSES = ['Instalado', 'Descargando', 'Pendiente'];

export const DRIVE_TYPES = {
    'internal-ssd': {
        label: 'SSD interno PS5',
        shortLabel: 'SSD interno',
        platforms: ['PS5', 'PS4'],
        tone: 'blue',
        icon: 'drive',
        description: 'Almacenamiento interno de la consola. Admite juegos PS5 y PS4.'
    },
    'external-nvme': {
        label: 'SSD NVMe externo',
        shortLabel: 'NVMe externo',
        platforms: ['PS5', 'PS4'],
        tone: 'cyan',
        icon: 'drive',
        description: 'SSD externo por USB compatible. Puede ejecutar juegos PS5 y PS4.'
    },
    'external-hdd': {
        label: 'HDD externo',
        shortLabel: 'HDD externo',
        platforms: ['PS4'],
        tone: 'amber',
        icon: 'drive',
        description: 'Disco duro externo para juegos PS4. No ejecuta juegos PS5.'
    }
};

export const DRIVE_TYPE_OPTIONS = Object.entries(DRIVE_TYPES).map(([value, meta]) => ({ value, label: meta.label }));

export const STORAGE_STATUS_META = {
    Instalado: { label: 'Instalado', tone: 'emerald', icon: 'check', hint: 'Ocupa espacio en el disco' },
    Descargando: { label: 'Descargando', tone: 'cyan', icon: 'download', hint: 'Reservado mientras se descarga' },
    Pendiente: { label: 'Pendiente', tone: 'amber', icon: 'clock', hint: 'Aún no ocupa espacio' }
};

export const EMPTY_DRIVE_FORM = { name: '', type: 'internal-ssd', capacityGB: '', reservedGB: '0' };
export const EMPTY_GAME_FORM = { driveId: '', title: '', platform: 'PS5', sizeGB: '', status: 'Instalado' };

export const getDriveTypeMeta = (type) => DRIVE_TYPES[type] || DRIVE_TYPES['internal-ssd'];

export const getDriveOptionLabel = (drive) => {
    const meta = getDriveTypeMeta(drive?.type);
    const name = String(drive?.name || '').trim() || meta.label;
    return name.toLowerCase() === meta.label.toLowerCase() ? name : `${name} · ${meta.label}`;
};

export const getSupportedPlatforms = (drive) => getDriveTypeMeta(drive?.type).platforms;

export const driveSupportsPlatform = (drive, platform) => getSupportedPlatforms(drive).includes(platform);

export const getStatusMeta = (status) => STORAGE_STATUS_META[status] || STORAGE_STATUS_META.Pendiente;

const roundGB = (value) => Math.round((Number(value) || 0) * 100) / 100;

const toNumberOrNull = (value) => {
    if (value === null || value === undefined || value === '') return null;
    const number = Number(value);
    return Number.isFinite(number) ? number : null;
};

const toNonNegative = (value, fallback = 0) => {
    const number = toNumberOrNull(value);
    return number !== null && number >= 0 ? number : fallback;
};

export const formatGB = (value) => {
    if (value === null || value === undefined || !Number.isFinite(Number(value))) return '—';
    return `${new Intl.NumberFormat('es-ES', { maximumFractionDigits: 1 }).format(Number(value))} GB`;
};

export const createDefaultDrives = () => {
    const createdAt = new Date().toISOString();
    return [
        { id: 'drive-ps5-ssd-internal', name: 'SSD interno PS5', type: 'internal-ssd', capacityGB: null, reservedGB: 0, createdAt },
        { id: 'drive-ps5-nvme-external', name: 'SSD NVMe externo', type: 'external-nvme', capacityGB: null, reservedGB: 0, createdAt },
        { id: 'drive-ps4-hdd-external', name: 'HDD externo PS4', type: 'external-hdd', capacityGB: null, reservedGB: 0, createdAt }
    ];
};

export const normalizeStorageState = (value) => {
    if (!value || typeof value !== 'object' || !Array.isArray(value.drives) || !Array.isArray(value.games)) {
        return { drives: createDefaultDrives(), games: [] };
    }

    const drives = value.drives.map((drive) => {
        if (!drive || typeof drive !== 'object' || typeof drive.id !== 'string' || !drive.id) return null;
        const type = DRIVE_TYPES[drive.type] ? drive.type : 'internal-ssd';
        const capacity = toNumberOrNull(drive.capacityGB);
        return {
            id: drive.id,
            name: typeof drive.name === 'string' && drive.name.trim()
                ? drive.name.trim().slice(0, 60)
                : DRIVE_TYPES[type].label,
            type,
            capacityGB: capacity !== null && capacity > 0 ? capacity : null,
            reservedGB: toNonNegative(drive.reservedGB, 0),
            createdAt: typeof drive.createdAt === 'string' ? drive.createdAt : ''
        };
    }).filter(Boolean);

    const driveIds = new Set(drives.map((drive) => drive.id));
    const games = value.games.map((game) => {
        if (!game || typeof game !== 'object' || typeof game.id !== 'string' || !game.id || !driveIds.has(game.driveId)) return null;
        const size = Number(game.sizeGB);
        return {
            id: game.id,
            driveId: game.driveId,
            title: typeof game.title === 'string' && game.title.trim() ? game.title.trim().slice(0, 140) : 'Juego sin título',
            platform: STORAGE_PLATFORMS.includes(game.platform) ? game.platform : 'PS5',
            sizeGB: Number.isFinite(size) && size > 0 ? size : 0,
            status: STORAGE_STATUSES.includes(game.status) ? game.status : 'Pendiente',
            createdAt: typeof game.createdAt === 'string' ? game.createdAt : ''
        };
    }).filter(Boolean);

    return { drives, games };
};

export const usableCapacity = (drive) => {
    const capacity = toNumberOrNull(drive?.capacityGB);
    if (capacity === null || capacity <= 0) return null;
    return Math.max(0, roundGB(capacity - toNonNegative(drive?.reservedGB, 0)));
};

export const summarizeDrive = (drive, games = []) => {
    const rawCapacity = toNumberOrNull(drive?.capacityGB);
    const capacityGB = rawCapacity !== null && rawCapacity > 0 ? rawCapacity : null;
    const reservedGB = toNonNegative(drive?.reservedGB, 0);
    const usableGB = usableCapacity(drive);
    const driveGames = games.filter((game) => game.driveId === drive.id);

    const totals = driveGames.reduce((acc, game) => {
        const size = Number(game.sizeGB) || 0;
        acc.totalGames += 1;
        if (game.status === 'Instalado') {
            acc.installedGames += 1;
            acc.installedGB += size;
        } else if (game.status === 'Descargando') {
            acc.downloadingGames += 1;
            acc.downloadingGB += size;
        } else if (game.status === 'Pendiente') {
            acc.pendingGames += 1;
            acc.pendingGB += size;
        }
        return acc;
    }, {
        totalGames: 0, installedGames: 0, downloadingGames: 0, pendingGames: 0,
        installedGB: 0, downloadingGB: 0, pendingGB: 0
    });

    const installedGB = roundGB(totals.installedGB);
    const downloadingGB = roundGB(totals.downloadingGB);
    const pendingGB = roundGB(totals.pendingGB);
    const occupiedGB = roundGB(installedGB + downloadingGB);
    const freeGB = usableGB === null ? null : roundGB(Math.max(0, usableGB - occupiedGB));
    const overflowGB = usableGB === null ? 0 : roundGB(Math.max(0, occupiedGB - usableGB));
    const usedPercent = usableGB !== null && usableGB > 0 ? Math.min(100, Math.round((occupiedGB / usableGB) * 100)) : 0;
    const plannedTotalGB = roundGB(occupiedGB + pendingGB);
    const plannedOverflowGB = usableGB === null ? 0 : roundGB(Math.max(0, plannedTotalGB - usableGB));

    return {
        ...totals,
        capacityGB,
        reservedGB,
        usableGB,
        installedGB,
        downloadingGB,
        pendingGB,
        occupiedGB,
        freeGB,
        overflowGB,
        usedPercent,
        plannedTotalGB,
        plannedOverflowGB
    };
};

export const summarizeStorage = (drives = [], games = []) => {
    const driveSummaries = drives.map((drive) => summarizeDrive(drive, games));
    const totals = driveSummaries.reduce((acc, summary) => {
        acc.totalGames += summary.totalGames;
        acc.installedGames += summary.installedGames;
        acc.downloadingGames += summary.downloadingGames;
        acc.pendingGames += summary.pendingGames;
        acc.installedGB += summary.installedGB;
        acc.downloadingGB += summary.downloadingGB;
        acc.pendingGB += summary.pendingGB;
        acc.occupiedGB += summary.occupiedGB;
        acc.reservedGB += summary.reservedGB;
        acc.overflowGB += summary.overflowGB;
        if (summary.usableGB !== null) {
            acc.configuredDrives += 1;
            acc.capacityGB += summary.capacityGB ?? 0;
            acc.usableGB += summary.usableGB;
            acc.freeGB += summary.freeGB ?? 0;
            acc.configuredOccupiedGB += summary.occupiedGB;
        }
        return acc;
    }, {
        configuredDrives: 0, totalGames: 0, installedGames: 0, downloadingGames: 0, pendingGames: 0,
        capacityGB: 0, reservedGB: 0, usableGB: 0, installedGB: 0, downloadingGB: 0, pendingGB: 0,
        occupiedGB: 0, freeGB: 0, overflowGB: 0, configuredOccupiedGB: 0
    });

    totals.capacityGB = roundGB(totals.capacityGB);
    totals.reservedGB = roundGB(totals.reservedGB);
    totals.usableGB = roundGB(totals.usableGB);
    totals.installedGB = roundGB(totals.installedGB);
    totals.downloadingGB = roundGB(totals.downloadingGB);
    totals.pendingGB = roundGB(totals.pendingGB);
    totals.occupiedGB = roundGB(totals.occupiedGB);
    totals.freeGB = roundGB(totals.freeGB);
    totals.overflowGB = roundGB(totals.overflowGB);
    totals.usedPercent = totals.usableGB > 0
        ? Math.min(100, Math.round((totals.configuredOccupiedGB / totals.usableGB) * 100))
        : 0;

    return totals;
};

export const driveToForm = (drive) => ({
    name: drive?.name || '',
    type: drive?.type && DRIVE_TYPES[drive.type] ? drive.type : 'internal-ssd',
    capacityGB: drive?.capacityGB === null || drive?.capacityGB === undefined ? '' : String(drive.capacityGB),
    reservedGB: drive?.reservedGB === null || drive?.reservedGB === undefined || Number(drive.reservedGB) === 0 ? '0' : String(drive.reservedGB)
});

export const gameToForm = (game) => ({
    driveId: game?.driveId === null || game?.driveId === undefined ? '' : String(game.driveId),
    title: game?.title || '',
    platform: STORAGE_PLATFORMS.includes(game?.platform) ? game.platform : 'PS5',
    sizeGB: game?.sizeGB === null || game?.sizeGB === undefined ? '' : String(game.sizeGB),
    status: STORAGE_STATUSES.includes(game?.status) ? game.status : 'Instalado'
});

export const validateDriveForm = (form, { drives = [], games = [], editingId = null } = {}) => {
    const errors = {};
    const name = String(form?.name || '').trim();
    const type = form?.type;
    const typeMeta = DRIVE_TYPES[type];

    if (!name) errors.name = 'Escribe un nombre para el disco.';
    else if (name.length > 60) errors.name = 'El nombre no puede superar los 60 caracteres.';
    else if (drives.some((drive) => String(drive.id) !== String(editingId) && drive.name.trim().toLowerCase() === name.toLowerCase())) {
        errors.name = 'Ya existe un disco con ese nombre.';
    }

    if (!typeMeta) errors.type = 'Elige un tipo de disco válido.';

    const capacityRaw = form?.capacityGB;
    const capacity = Number(capacityRaw);
    const capacityMissing = capacityRaw === '' || capacityRaw === null || capacityRaw === undefined;
    if (capacityMissing || !Number.isFinite(capacity) || capacity <= 0) {
        errors.capacityGB = 'Indica una capacidad total mayor que 0 GB.';
    }

    const reservedRaw = form?.reservedGB;
    const reserved = reservedRaw === '' || reservedRaw === null || reservedRaw === undefined ? 0 : Number(reservedRaw);
    if (!Number.isFinite(reserved) || reserved < 0) {
        errors.reservedGB = 'El espacio reservado debe ser 0 o mayor.';
    } else if (!errors.capacityGB && reserved >= capacity) {
        errors.reservedGB = 'El espacio reservado debe ser menor que la capacidad total.';
    }

    if (editingId && typeMeta) {
        const unsupported = games.filter((game) => String(game.driveId) === String(editingId) && !typeMeta.platforms.includes(game.platform));
        if (unsupported.length) {
            const platforms = [...new Set(unsupported.map((game) => game.platform))].join(' y ');
            errors.type = `Este tipo de disco no admite juegos ${platforms}. Cambia el tipo o elimina esos juegos primero.`;
        }
    }

    return errors;
};

export const validateGameForm = (form, { drives = [] } = {}) => {
    const errors = {};
    const drive = drives.find((item) => String(item.id) === String(form?.driveId));
    const title = String(form?.title || '').trim();
    const sizeRaw = form?.sizeGB;
    const size = Number(sizeRaw);
    const sizeMissing = sizeRaw === '' || sizeRaw === null || sizeRaw === undefined;

    if (!drive) errors.driveId = 'Elige un disco.';
    if (!title) errors.title = 'Escribe el nombre del juego.';
    else if (title.length > 140) errors.title = 'El título no puede superar los 140 caracteres.';
    if (!STORAGE_PLATFORMS.includes(form?.platform)) errors.platform = 'Elige una plataforma válida.';
    else if (drive && !driveSupportsPlatform(drive, form.platform)) {
        errors.platform = `${getDriveTypeMeta(drive.type).label} no admite juegos ${form.platform}.`;
    }
    if (sizeMissing || !Number.isFinite(size) || size <= 0) errors.sizeGB = 'Indica un tamaño mayor que 0 GB.';
    if (!STORAGE_STATUSES.includes(form?.status)) errors.status = 'Elige un estado válido.';

    return errors;
};

export const buildStorageImportPayload = (state) => ({
    drives: (Array.isArray(state?.drives) ? state.drives : []).map((drive) => ({
        localId: String(drive.id),
        name: drive.name,
        type: drive.type,
        capacityGB: drive.capacityGB ?? null,
        reservedGB: Number(drive.reservedGB) || 0
    })),
    games: (Array.isArray(state?.games) ? state.games : []).map((game) => ({
        driveLocalId: String(game.driveId),
        title: game.title,
        platform: game.platform,
        sizeGB: Number(game.sizeGB) || 0,
        status: game.status
    }))
});

export const filterStorageGames = (games = [], { search = '', status = '' } = {}) => {
    const query = normalizeText(search);
    return games.filter((game) => {
        if (status && game.status !== status) return false;
        if (!query) return true;
        return normalizeText(game.title).includes(query);
    });
};

const STATUS_ORDER = { Instalado: 0, Descargando: 1, Pendiente: 2 };

export const sortStorageGames = (games = [], { sortBy = 'default', sortOrder = 'desc' } = {}) => [...games].sort((a, b) => {
    if (sortBy === 'size') {
        const sizeDiff = (Number(a.sizeGB) || 0) - (Number(b.sizeGB) || 0);
        if (sizeDiff !== 0) return sortOrder === 'asc' ? sizeDiff : -sizeDiff;
        return a.title.localeCompare(b.title, 'es', { sensitivity: 'base' });
    }
    const statusDiff = (STATUS_ORDER[a.status] ?? 9) - (STATUS_ORDER[b.status] ?? 9);
    if (statusDiff !== 0) return statusDiff;
    return a.title.localeCompare(b.title, 'es', { sensitivity: 'base' });
});

export const getHeaviestGame = (games = []) => games.reduce((heaviest, game) => {
    if (!game) return heaviest;
    if (!heaviest) return game;
    return (Number(game.sizeGB) || 0) > (Number(heaviest.sizeGB) || 0) ? game : heaviest;
}, null);
