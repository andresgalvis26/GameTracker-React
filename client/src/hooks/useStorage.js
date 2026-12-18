import { useCallback, useEffect, useState } from 'react';
import { STORAGE_KEY, buildStorageImportPayload, normalizeStorageState } from '../constants/storageOptions';
import { storageApi } from '../services/api';
import { apiErrorText } from '../utils/apiErrors';

const readLegacyStorage = () => {
    try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (!raw) return null;
        const parsed = JSON.parse(raw);
        if (!parsed || typeof parsed !== 'object' || !Array.isArray(parsed.drives) || !Array.isArray(parsed.games)) return null;
        const normalized = normalizeStorageState(parsed);
        return normalized.drives.length || normalized.games.length ? normalized : null;
    } catch {
        return null;
    }
};

const clearLegacyStorage = () => {
    try { localStorage.removeItem(STORAGE_KEY); } catch { /* Sin acceso a localStorage. */ }
};

export const useStorage = () => {
    const [drives, setDrives] = useState([]);
    const [games, setGames] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isSaving, setIsSaving] = useState(false);
    const [error, setError] = useState('');

    const applyOverview = useCallback((data) => {
        setDrives(Array.isArray(data?.drives) ? data.drives : []);
        setGames(Array.isArray(data?.games) ? data.games : []);
    }, []);

    const fetchOverview = useCallback(async () => {
        const legacy = readLegacyStorage();
        if (legacy) {
            try {
                const overview = (await storageApi.importLocal(buildStorageImportPayload(legacy))).data;
                clearLegacyStorage();
                return overview;
            } catch (importError) {
                if (importError?.response?.status === 409) {
                    // La cuenta ya tenía datos: se descarta la copia local y se carga lo que hay en la API.
                    clearLegacyStorage();
                } else {
                    throw importError;
                }
            }
        }
        return (await storageApi.overview()).data;
    }, []);

    const reload = useCallback(async () => {
        setIsLoading(true);
        setError('');
        try {
            applyOverview(await fetchOverview());
        } catch (requestError) {
            setError(apiErrorText(requestError, 'No se pudo cargar el almacenamiento.'));
        } finally {
            setIsLoading(false);
        }
    }, [applyOverview, fetchOverview]);

    useEffect(() => {
        let cancelled = false;
        setIsLoading(true);
        setError('');
        fetchOverview()
            .then((overview) => { if (!cancelled) applyOverview(overview); })
            .catch((requestError) => {
                if (!cancelled) setError(apiErrorText(requestError, 'No se pudo cargar el almacenamiento.'));
            })
            .finally(() => { if (!cancelled) setIsLoading(false); });
        return () => { cancelled = true; };
    }, [applyOverview, fetchOverview]);

    const save = async (request) => {
        setIsSaving(true);
        try { return (await request()).data; } finally { setIsSaving(false); }
    };

    const addDrive = async (drive) => {
        const created = await save(() => storageApi.createDrive(drive));
        setDrives((current) => [...current, created]);
        return created;
    };

    const updateDrive = async (id, changes) => {
        const updated = await save(() => storageApi.updateDrive(id, changes));
        setDrives((current) => current.map((drive) => (drive.id === id ? updated : drive)));
        return updated;
    };

    const deleteDrive = async (id) => {
        await save(() => storageApi.removeDrive(id));
        setDrives((current) => current.filter((drive) => drive.id !== id));
        setGames((current) => current.filter((game) => game.driveId !== id));
    };

    const seedDefaultDrives = async () => {
        const overview = await save(() => storageApi.createDefaultDrives());
        applyOverview(overview);
    };

    const addGame = async (game) => {
        const created = await save(() => storageApi.createGame(game));
        setGames((current) => [...current, created]);
        return created;
    };

    const updateGame = async (id, changes) => {
        const updated = await save(() => storageApi.updateGame(id, changes));
        setGames((current) => current.map((game) => (game.id === id ? updated : game)));
        return updated;
    };

    const deleteGame = async (id) => {
        await save(() => storageApi.removeGame(id));
        setGames((current) => current.filter((game) => game.id !== id));
    };

    return {
        drives,
        games,
        isLoading,
        isSaving,
        error,
        reload,
        addDrive,
        updateDrive,
        deleteDrive,
        seedDefaultDrives,
        addGame,
        updateGame,
        deleteGame
    };
};
