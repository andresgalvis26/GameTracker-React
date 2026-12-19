import { describe, expect, it } from 'vitest';
import {
    DRIVE_TYPES,
    EMPTY_DRIVE_FORM,
    EMPTY_GAME_FORM,
    buildStorageImportPayload,
    createDefaultDrives,
    driveSupportsPlatform,
    driveToForm,
    getDriveOptionLabel,
    filterStorageGames,
    formatGB,
    gameToForm,
    getHeaviestGame,
    getSupportedPlatforms,
    normalizeStorageState,
    sortStorageGames,
    summarizeDrive,
    summarizeStorage,
    validateDriveForm,
    validateGameForm
} from './storageOptions';

const drive = (overrides = {}) => ({
    id: 'drive-1',
    name: 'SSD interno PS5',
    type: 'internal-ssd',
    capacityGB: 825,
    reservedGB: 125,
    ...overrides
});

const game = (overrides = {}) => ({
    id: 'game-1',
    driveId: 'drive-1',
    title: 'Astro Bot',
    platform: 'PS5',
    sizeGB: 50,
    status: 'Instalado',
    ...overrides
});

describe('storageOptions', () => {
    it('crea los tres discos por defecto con plataformas compatibles', () => {
        const drives = createDefaultDrives();
        expect(drives).toHaveLength(3);
        expect(drives.map((item) => item.type)).toEqual(['internal-ssd', 'external-nvme', 'external-hdd']);
        expect(getSupportedPlatforms(drives[0])).toEqual(['PS5', 'PS4']);
        expect(getSupportedPlatforms(drives[1])).toEqual(['PS5', 'PS4']);
        expect(getSupportedPlatforms(drives[2])).toEqual(['PS4']);
        expect(driveSupportsPlatform(drives[2], 'PS5')).toBe(false);
        expect(driveSupportsPlatform(drives[2], 'PS4')).toBe(true);
    });

    it('normaliza un estado inválido a los discos por defecto y respeta listas vacías', () => {
        expect(normalizeStorageState(null).drives).toHaveLength(3);
        expect(normalizeStorageState({ drives: 'nope', games: [] }).drives).toHaveLength(3);
        expect(normalizeStorageState({ drives: [], games: [] })).toEqual({ drives: [], games: [] });
    });

    it('sanea discos y descarta juegos huérfanos o con datos inválidos', () => {
        const normalized = normalizeStorageState({
            drives: [
                { id: 'd1', name: '  Mi SSD  ', type: 'tipo-raro', capacityGB: -5, reservedGB: -2 },
                { id: 'd2', name: '', type: 'external-hdd', capacityGB: '1000', reservedGB: 100 },
                { id: '' },
                null
            ],
            games: [
                { id: 'g1', driveId: 'd1', title: '  Juego  ', platform: 'PS5', sizeGB: 40.5, status: 'Instalado' },
                { id: 'g2', driveId: 'd2', title: '', platform: 'PS5', sizeGB: -1, status: 'Raro' },
                { id: 'g3', driveId: 'inexistente', title: 'Huérfano', platform: 'PS5', sizeGB: 10, status: 'Instalado' },
                { driveId: 'd1', title: 'Sin id válido' }
            ]
        });

        expect(normalized.drives).toHaveLength(2);
        expect(normalized.drives[0]).toMatchObject({ id: 'd1', name: 'Mi SSD', type: 'internal-ssd', capacityGB: null, reservedGB: 0 });
        expect(normalized.drives[1]).toMatchObject({ id: 'd2', name: DRIVE_TYPES['external-hdd'].label, capacityGB: 1000, reservedGB: 100 });
        expect(normalized.games).toHaveLength(2);
        expect(normalized.games[0]).toMatchObject({ id: 'g1', title: 'Juego', sizeGB: 40.5, status: 'Instalado' });
        expect(normalized.games[1]).toMatchObject({ id: 'g2', title: 'Juego sin título', platform: 'PS5', sizeGB: 0, status: 'Pendiente' });
    });

    it('calcula capacidad útil, ocupación, libre y estados de un disco', () => {
        const games = [
            game({ id: 'g1', sizeGB: 100, status: 'Instalado' }),
            game({ id: 'g2', sizeGB: 50.5, status: 'Instalado' }),
            game({ id: 'g3', sizeGB: 25, status: 'Descargando' }),
            game({ id: 'g4', sizeGB: 300, status: 'Pendiente' }),
            game({ id: 'g5', driveId: 'otro', sizeGB: 999, status: 'Instalado' })
        ];
        const summary = summarizeDrive(drive(), games);

        expect(summary.totalGames).toBe(4);
        expect(summary.installedGames).toBe(2);
        expect(summary.downloadingGames).toBe(1);
        expect(summary.pendingGames).toBe(1);
        expect(summary.usableGB).toBe(700);
        expect(summary.installedGB).toBe(150.5);
        expect(summary.downloadingGB).toBe(25);
        expect(summary.pendingGB).toBe(300);
        expect(summary.occupiedGB).toBe(175.5);
        expect(summary.freeGB).toBe(524.5);
        expect(summary.overflowGB).toBe(0);
        expect(summary.usedPercent).toBe(25);
        expect(summary.plannedTotalGB).toBe(475.5);
        expect(summary.plannedOverflowGB).toBe(0);
    });

    it('maneja discos sin capacidad configurada y discos con sobreocupación', () => {
        const unconfigured = summarizeDrive(drive({ capacityGB: null, reservedGB: 0 }), [game({ sizeGB: 80 })]);
        expect(unconfigured.usableGB).toBeNull();
        expect(unconfigured.freeGB).toBeNull();
        expect(unconfigured.overflowGB).toBe(0);
        expect(unconfigured.usedPercent).toBe(0);
        expect(unconfigured.occupiedGB).toBe(80);

        const overflow = summarizeDrive(drive({ capacityGB: 100, reservedGB: 0 }), [
            game({ id: 'g1', sizeGB: 70 }),
            game({ id: 'g2', sizeGB: 50 })
        ]);
        expect(overflow.freeGB).toBe(0);
        expect(overflow.overflowGB).toBe(20);
        expect(overflow.usedPercent).toBe(100);

        const pendingOverflow = summarizeDrive(drive({ capacityGB: 100, reservedGB: 0 }), [
            game({ id: 'g1', sizeGB: 60 }),
            game({ id: 'g2', sizeGB: 50, status: 'Pendiente' })
        ]);
        expect(pendingOverflow.plannedTotalGB).toBe(110);
        expect(pendingOverflow.plannedOverflowGB).toBe(10);
    });

    it('resume el almacenamiento completo sumando discos configurados y estados', () => {
        const drives = [
            drive({ id: 'd1', capacityGB: 825, reservedGB: 125 }),
            drive({ id: 'd2', capacityGB: 2000, reservedGB: 0, type: 'external-nvme' }),
            drive({ id: 'd3', capacityGB: null, reservedGB: 0, type: 'external-hdd' })
        ];
        const games = [
            game({ id: 'g1', driveId: 'd1', sizeGB: 100, status: 'Instalado' }),
            game({ id: 'g2', driveId: 'd1', sizeGB: 50, status: 'Descargando' }),
            game({ id: 'g3', driveId: 'd2', sizeGB: 200, status: 'Instalado' }),
            game({ id: 'g4', driveId: 'd3', sizeGB: 40, status: 'Pendiente' })
        ];
        const summary = summarizeStorage(drives, games);

        expect(summary.configuredDrives).toBe(2);
        expect(summary.totalGames).toBe(4);
        expect(summary.installedGames).toBe(2);
        expect(summary.downloadingGames).toBe(1);
        expect(summary.pendingGames).toBe(1);
        expect(summary.capacityGB).toBe(2825);
        expect(summary.reservedGB).toBe(125);
        expect(summary.usableGB).toBe(2700);
        expect(summary.occupiedGB).toBe(350);
        expect(summary.freeGB).toBe(2350);
        expect(summary.usedPercent).toBe(13);
    });

    it('valida el formulario de disco', () => {
        const drives = [drive({ id: 'd1', name: 'Mi SSD' })];
        expect(validateDriveForm(EMPTY_DRIVE_FORM, { drives, games: [] })).toMatchObject({
            name: expect.any(String),
            capacityGB: expect.any(String)
        });
        expect(validateDriveForm({ name: 'Mi SSD', type: 'internal-ssd', capacityGB: '100', reservedGB: '0' }, { drives, games: [] })).toMatchObject({ name: 'Ya existe un disco con ese nombre.' });
        expect(validateDriveForm({ name: 'Otro', type: 'internal-ssd', capacityGB: '100', reservedGB: '100' }, { drives, games: [] })).toMatchObject({ reservedGB: expect.any(String) });
        expect(validateDriveForm({ name: 'Mi SSD', type: 'external-hdd', capacityGB: '100', reservedGB: '0' }, { drives, games: [], editingId: 'd1' })).toEqual({});
        expect(validateDriveForm(
            { name: 'Mi SSD', type: 'external-hdd', capacityGB: '100', reservedGB: '0' },
            { drives, games: [game({ driveId: 'd1', platform: 'PS5' })], editingId: 'd1' }
        )).toMatchObject({ type: expect.stringContaining('PS5') });
    });

    it('valida el formulario de juego según el disco elegido', () => {
        const drives = [drive({ id: 'd1' }), drive({ id: 'd2', type: 'external-hdd' })];
        expect(validateGameForm(EMPTY_GAME_FORM, { drives })).toMatchObject({
            driveId: expect.any(String),
            title: expect.any(String),
            sizeGB: expect.any(String)
        });
        expect(validateGameForm({ driveId: 'd2', title: 'God of War', platform: 'PS5', sizeGB: '60', status: 'Instalado' }, { drives })).toMatchObject({ platform: expect.stringContaining('PS5') });
        expect(validateGameForm({ driveId: 'd2', title: 'God of War', platform: 'PS4', sizeGB: '60', status: 'Descargando' }, { drives })).toEqual({});
        expect(validateGameForm({ driveId: 'd1', title: 'Juego', platform: 'PS5', sizeGB: '0', status: 'Raro' }, { drives })).toMatchObject({ sizeGB: expect.any(String), status: expect.any(String) });
    });

    it('filtra por texto sin tildes y por estado, y ordena por estado y título', () => {
        const games = [
            game({ id: '1', title: 'Ratchet & Clank', status: 'Pendiente' }),
            game({ id: '2', title: 'Astro Bot', status: 'Instalado' }),
            game({ id: '3', title: 'Spider-Man 2', status: 'Descargando' }),
            game({ id: '4', title: 'Elden Ring', status: 'Instalado' })
        ];
        expect(filterStorageGames(games, { search: 'ratchet' }).map((item) => item.id)).toEqual(['1']);
        expect(filterStorageGames(games, { status: 'Instalado' }).map((item) => item.id)).toEqual(['2', '4']);
        expect(filterStorageGames(games, { search: 'spider', status: 'Pendiente' })).toEqual([]);
        expect(sortStorageGames(games).map((item) => item.id)).toEqual(['2', '4', '3', '1']);
    });

    it('ordena por peso en ambos sentidos con desempate por título y detecta el más pesado', () => {
        const games = [
            game({ id: 'ligero', title: 'Astro Bot', sizeGB: 10 }),
            game({ id: 'pesado', title: 'Gran Turismo 7', sizeGB: 110 }),
            game({ id: 'medio-b', title: 'Zelda-like', sizeGB: 50 }),
            game({ id: 'medio-a', title: 'Bloodborne', sizeGB: 50 })
        ];
        expect(sortStorageGames(games, { sortBy: 'size', sortOrder: 'desc' }).map((item) => item.id))
            .toEqual(['pesado', 'medio-a', 'medio-b', 'ligero']);
        expect(sortStorageGames(games, { sortBy: 'size', sortOrder: 'asc' }).map((item) => item.id))
            .toEqual(['ligero', 'medio-a', 'medio-b', 'pesado']);
        expect(getHeaviestGame(games)?.id).toBe('pesado');
        expect(getHeaviestGame([])).toBeNull();
    });

    it('convierte entre modelos y formularios y formatea GB', () => {
        expect(driveToForm(drive({ capacityGB: null, reservedGB: 0 }))).toEqual({
            name: 'SSD interno PS5', type: 'internal-ssd', capacityGB: '', reservedGB: '0'
        });
        expect(driveToForm(drive({ reservedGB: 25 })).reservedGB).toBe('25');
        expect(gameToForm(game({ sizeGB: 40.5 }))).toEqual({
            driveId: 'drive-1', title: 'Astro Bot', platform: 'PS5', sizeGB: '40.5', status: 'Instalado'
        });
        expect(gameToForm({ ...game(), driveId: 'd1', platform: 'Xbox', status: 'Raro', sizeGB: null })).toEqual({
            driveId: 'd1', title: 'Astro Bot', platform: 'PS5', sizeGB: '', status: 'Instalado'
        });
        expect(formatGB(null)).toBe('—');
        expect(formatGB(825)).toBe('825 GB');
        expect(formatGB(40.5)).toBe('40,5 GB');
        expect(getDriveOptionLabel(drive({ name: 'SSD interno PS5' }))).toBe('SSD interno PS5');
        expect(getDriveOptionLabel(drive({ name: 'Mi disco', type: 'external-hdd' }))).toBe('Mi disco · HDD externo');
    });

    it('construye el payload de importación con las llaves que espera la API', () => {
        const payload = buildStorageImportPayload({
            drives: [drive({ id: 'drive-1', capacityGB: 825, reservedGB: 125 })],
            games: [game({ id: 'game-1', driveId: 'drive-1', sizeGB: 50.5 })]
        });

        expect(payload).toEqual({
            drives: [{ localId: 'drive-1', name: 'SSD interno PS5', type: 'internal-ssd', capacityGB: 825, reservedGB: 125 }],
            games: [{ driveLocalId: 'drive-1', title: 'Astro Bot', platform: 'PS5', sizeGB: 50.5, status: 'Instalado' }]
        });
    });
});
