import { useEffect, useState } from 'react';
import { EMPTY_AI_SETTINGS, normalizeBaseUrl } from '../constants/aiOptions';

const STORAGE_KEY = 'aiSettings';

const normalizeModels = (models) => {
    if (!Array.isArray(models)) return [];
    return models.map((model) => (typeof model === 'string' ? { id: model, free: model.endsWith(':free') } : model));
};

const readStoredSettings = () => {
    try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (!raw) return EMPTY_AI_SETTINGS;
        const parsed = JSON.parse(raw);
        const connectedBaseUrl = typeof parsed.connectedBaseUrl === 'string' ? parsed.connectedBaseUrl : '';
        const sameBaseUrl = Boolean(connectedBaseUrl)
            && normalizeBaseUrl(connectedBaseUrl) === normalizeBaseUrl(parsed.baseUrl);
        const models = sameBaseUrl ? normalizeModels(parsed.models) : [];
        return {
            ...EMPTY_AI_SETTINGS,
            ...parsed,
            models,
            model: models.some((model) => model.id === parsed.model) ? parsed.model : '',
            connectedBaseUrl: sameBaseUrl ? connectedBaseUrl : '',
            connectedAt: sameBaseUrl ? (typeof parsed.connectedAt === 'string' ? parsed.connectedAt : '') : ''
        };
    } catch {
        return EMPTY_AI_SETTINGS;
    }
};

export const useAiSettings = () => {
    const [settings, setSettings] = useState(readStoredSettings);

    useEffect(() => {
        // Evita escribir en localStorage en cada tecla (la lista de modelos puede ser grande).
        const timer = setTimeout(() => {
            try { localStorage.setItem(STORAGE_KEY, JSON.stringify(settings)); } catch { /* La preferencia seguirá activa durante esta sesión. */ }
        }, 300);
        return () => clearTimeout(timer);
    }, [settings]);

    const updateSettings = (changes) => {
        setSettings((current) => ({ ...current, ...changes }));
    };

    return { settings, updateSettings };
};
