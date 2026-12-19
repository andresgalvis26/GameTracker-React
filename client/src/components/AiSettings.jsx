import { useState } from 'react';
import { useAiSettingsContext } from '../context/aiSettingsContext';
import { AI_PRESETS, getAiProviderLabel, normalizeBaseUrl } from '../constants/aiOptions';
import { listModels } from '../services/aiService';
import { countAiModels } from '../utils/aiModels';
import AiModelSelect from './AiModelSelect';
import Icon from './Icon';

const AiSettings = () => {
    const { settings, updateSettings: onChange } = useAiSettingsContext();
    const [showKey, setShowKey] = useState(false);
    const [isConnecting, setIsConnecting] = useState(false);
    const [status, setStatus] = useState(null);
    const isConnected = Boolean(settings.connectedBaseUrl)
        && normalizeBaseUrl(settings.connectedBaseUrl) === normalizeBaseUrl(settings.baseUrl);
    const connectedProvider = isConnected ? getAiProviderLabel(settings.connectedBaseUrl) : '';
    const modelCounts = countAiModels(isConnected ? settings.models : []);

    const invalidateConnection = () => {
        setStatus(null);
        return { connectedBaseUrl: '', connectedAt: '', models: [], model: '' };
    };

    const changeBaseUrl = (baseUrl) => {
        if (normalizeBaseUrl(baseUrl) === normalizeBaseUrl(settings.baseUrl)) {
            onChange({ baseUrl });
            return;
        }
        onChange({ baseUrl, ...invalidateConnection() });
    };

    const changeApiKey = (apiKey) => {
        if (apiKey === settings.apiKey) return;
        setStatus(null);
        if (settings.connectedBaseUrl) {
            onChange({ apiKey, ...invalidateConnection() });
        } else {
            onChange({ apiKey });
        }
    };

    const connect = async () => {
        if (!settings.baseUrl.trim() || !settings.apiKey.trim()) {
            setStatus({ type: 'error', message: 'Introduce la URL base y la API Key.' });
            return;
        }
        setIsConnecting(true);
        setStatus(null);
        try {
            const normalizedBaseUrl = normalizeBaseUrl(settings.baseUrl);
            const models = await listModels({ baseUrl: normalizedBaseUrl, apiKey: settings.apiKey });
            const model = models.some((entry) => entry.id === settings.model) ? settings.model : models[0]?.id || '';
            onChange({
                models,
                model,
                connectedBaseUrl: normalizedBaseUrl,
                connectedAt: new Date().toISOString()
            });
            const { free: freeCount, paid: paidCount } = countAiModels(models);
            setStatus({
                type: 'success',
                message: `Conectado a ${getAiProviderLabel(normalizedBaseUrl)}. ${models.length} modelos: ${freeCount} gratis y ${paidCount} de pago.`
            });
        } catch (error) {
            setStatus({ type: 'error', message: error.message || 'No se pudo conectar.' });
        } finally {
            setIsConnecting(false);
        }
    };

    return (
        <div className="space-y-6 p-5 sm:p-7">
            <section>
                <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                        <p className="form-kicker">Conexión</p>
                        <h3 className="form-section-title mt-1">Asistente de IA</h3>
                    </div>
                    <span
                        className={`ai-connection-pill ${isConnected ? 'is-connected' : ''}`}
                        title={isConnected && settings.connectedAt ? `Última conexión: ${new Date(settings.connectedAt).toLocaleString('es-ES')}` : 'Sin conexión verificada'}
                    >
                        <span className="ai-connection-dot" aria-hidden="true" />
                        {isConnected ? `Conectado a ${connectedProvider}` : 'Sin conectar'}
                    </span>
                </div>
                <p className="mt-2 max-w-2xl text-xs leading-6 text-[color:var(--text-2)]">Compatible con cualquier API tipo OpenAI (OpenAI, OpenRouter, Groq, LM Studio local...). La clave se guarda solo en este navegador.</p>
                <div className="mt-4 flex flex-wrap gap-2">
                    {AI_PRESETS.map((preset) => (
                        <button
                            key={preset.label}
                            type="button"
                            onClick={() => changeBaseUrl(preset.baseUrl)}
                            className={`chip ${normalizeBaseUrl(settings.baseUrl) === normalizeBaseUrl(preset.baseUrl) ? 'chip-active' : ''}`}
                        >
                            {preset.label}
                        </button>
                    ))}
                </div>
                <div className="mt-4 space-y-4">
                    <label htmlFor="ai-base-url" className="field-label">URL base
                        <input id="ai-base-url" type="url" value={settings.baseUrl} onChange={(event) => changeBaseUrl(event.target.value)} placeholder="https://api.openai.com/v1" className="field mt-1.5" />
                    </label>
                    <label htmlFor="ai-api-key" className="field-label">API Key
                        <span className="relative mt-1.5 block">
                            <input id="ai-api-key" type={showKey ? 'text' : 'password'} value={settings.apiKey} onChange={(event) => changeApiKey(event.target.value)} placeholder="sk-..." autoComplete="off" className="field pr-16" />
                            <button type="button" onClick={() => setShowKey((value) => !value)} className="absolute right-2 top-1/2 -translate-y-1/2 rounded-lg px-2 py-1 text-xs font-semibold text-[color:var(--text-3)] hover:text-[color:var(--text)]">{showKey ? 'Ocultar' : 'Ver'}</button>
                        </span>
                    </label>
                </div>
                <div className="mt-4 flex flex-wrap items-center gap-3">
                    <button type="button" onClick={connect} disabled={isConnecting} className="btn btn-primary btn-sm">
                        {isConnecting ? <><span className="inline-block h-3.5 w-3.5 animate-spin rounded-full border-2 border-white/40 border-t-white" aria-hidden="true" /> Conectando...</> : <><Icon name="sparkles" size={14} /> Conectar y listar modelos</>}
                    </button>
                    {status && <p role="status" className={`text-xs ${status.type === 'success' ? 'text-[color:var(--emerald-text)]' : 'text-[color:var(--rose-text)]'}`}>{status.message}</p>}
                </div>
            </section>
            <section className="border-t border-line pt-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                        <p className="form-kicker">Modelo</p>
                        <h3 className="form-section-title mt-1">Elige tu modelo de IA</h3>
                        <p className="ai-model-section-hint">Los gratuitos aparecen primero. Busca por nombre o proveedor y filtra según tu costo.</p>
                    </div>
                    {isConnected && settings.models.length > 0 && (
                        <div className="flex flex-wrap items-center gap-1.5" aria-label={`${modelCounts.free} modelos gratuitos y ${modelCounts.paid} de pago`}>
                            <span className="ai-model-badge is-free"><span className="ai-model-badge-dot" aria-hidden="true" /> {modelCounts.free} gratis</span>
                            <span className="ai-model-badge is-paid"><span className="ai-model-badge-dot" aria-hidden="true" /> {modelCounts.paid} de pago</span>
                        </div>
                    )}
                </div>
                <div className="mt-3">
                    <AiModelSelect
                        id="ai-model"
                        label="Modelo seleccionado"
                        value={isConnected ? settings.model : ''}
                        models={isConnected ? settings.models : []}
                        onChange={(model) => onChange({ model })}
                    />
                </div>
                {!isConnected && (
                    <p className="ai-model-section-hint mt-2">Cambia de proveedor o edita las credenciales y pulsa «Conectar y listar modelos» para actualizar la lista.</p>
                )}
                {!settings.apiKey && <p className="mt-3 rounded-xl border border-[color:var(--amber-border)] bg-[color:var(--amber-soft)] p-3 text-xs text-[color:var(--amber-text)]"><Icon name="info" size={14} className="inline mr-1.5" /> Sin API Key configurada, los botones de IA del formulario no estarán disponibles.</p>}
            </section>
        </div>
    );
};

export default AiSettings;
