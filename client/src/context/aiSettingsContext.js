import { createContext, useContext } from 'react';

export const AiSettingsContext = createContext(null);

export const useAiSettingsContext = () => {
    const context = useContext(AiSettingsContext);
    if (!context) throw new Error('useAiSettingsContext debe usarse dentro de AiSettingsProvider.');
    return context;
};
