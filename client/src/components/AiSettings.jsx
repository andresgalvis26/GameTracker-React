import { useState } from 'react';
import PropTypes from 'prop-types';
import { AI_PRESETS } from '../constants/aiOptions';
import { listModels } from '../services/aiService';
import Icon from './Icon';

const AiSettings = ({ settings, onChange }) => {
    const [showKey, setShowKey] = useState(false);
    const [isConnecting, setIsConnecting] = useState(false);
    const [status, setStatus] = useState(null);

    const connect = async () => {
        if (!settings.baseUrl.trim() || !settings.apiKey.trim()) {
            setStatus({ type: 'error', message: 'Introduce la URL base y la API Key.' });
            return;
        }
        setIsConnecting(true);
        setStatus(null);
        try {
            const models = await listModels({ baseUrl: settings.baseUrl, apiKey: settings.apiKey });
            const model = models.some((entry) => entry.id === settings.model) ? settings.model : models[0]?.id || '';
            onChange({ models, model });
            const freeCount = models.filter((entry) => entry.free).length;
            const paidCount = models.length - freeCount;
            setStatus({ type: 'success', message: `Conectado. ${models.length} modelos: ${freeCount} gratis y ${paidCount} de pago.` });
        } catch (error) {
            setStatus({ type: 'error', message: error.message || 'No se pudo conectar.' });
        } finally {
            setIsConnecting(false);
        }
    };

    return (
        <div className="space-y-6 p-5 sm:p-7">
            <section>
                <p className="form-kicker">Conexión</p>
                <h3 className="form-section-title mt-1">Asistente de IA</h3>
                <p className="mt-2 max-w-2xl text-xs leading-6 text-[color:var(--text-2)]">Compatible con cualquier API tipo OpenAI (OpenAI, OpenRouter, Groq, LM Studio local...). La clave se guarda solo en este navegador.</p>
                <div className="mt-4 flex flex-wrap gap-2">
                    {AI_PRESETS.map((preset) => (
                        <button key={preset.label} type="button" onClick={() => onChange({ baseUrl: preset.baseUrl })} className={`chip ${settings.baseUrl === preset.baseUrl ? 'chip-active' : ''}`}>{preset.label}</button>
                    ))}
                </div>
                <div className="mt-4 space-y-4">
                    <label htmlFor="ai-base-url" className="field-label">URL base
                        <input id="ai-base-url" type="url" value={settings.baseUrl} onChange={(event) => onChange({ baseUrl: event.target.value })} placeholder="https://api.openai.com/v1" className="field mt-1.5" />
                    </label>
                    <label htmlFor="ai-api-key" className="field-label">API Key
                        <span className="relative mt-1.5 block">
                            <input id="ai-api-key" type={showKey ? 'text' : 'password'} value={settings.apiKey} onChange={(event) => onChange({ apiKey: event.target.value })} placeholder="sk-..." autoComplete="off" className="field pr-16" />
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
                <p className="form-kicker">Modelo</p>
                <label htmlFor="ai-model" className="field-label mt-3 block">Modelo seleccionado <span className="font-normal text-[color:var(--text-3)]">(los gratuitos van primero)</span>
                    <span className="select-shell mt-1.5 block">
                        <select id="ai-model" value={settings.model} onChange={(event) => onChange({ model: event.target.value })} className="field field-select">
                            <option value="">{settings.models.length ? 'Selecciona un modelo' : 'Conecta primero para listar modelos'}</option>
                            {settings.models.map((model) => <option key={model.id} value={model.id}>{model.free ? 'GRATIS' : 'Pago'} · {model.id}</option>)}
                        </select>
                        <Icon name="chevronDown" size={14} />
                    </span>
                </label>
                {!settings.apiKey && <p className="mt-3 rounded-xl border border-[color:var(--amber-border)] bg-[color:var(--amber-soft)] p-3 text-xs text-[color:var(--amber-text)]"><Icon name="info" size={14} className="inline mr-1.5" /> Sin API Key configurada, los botones de IA del formulario no estarán disponibles.</p>}
            </section>
        </div>
    );
};

AiSettings.propTypes = { settings: PropTypes.object.isRequired, onChange: PropTypes.func.isRequired };

export default AiSettings;
