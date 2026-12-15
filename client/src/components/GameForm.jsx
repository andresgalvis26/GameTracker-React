import { useEffect, useRef, useState } from 'react';
import PropTypes from 'prop-types';
import { coverLabel } from '../constants/coverOptions';
import { PC_STORES, PLATFORMS, STATUSES, GENRES } from '../constants/gameOptions';
import { generate, looksLikeReasoning, sanitizeAiText } from '../services/aiService';
import Icon from './Icon';
import { getStatusMeta } from '../utils/gameUi';

const isPerGameCover = (key) => /(^|\/)game-covers\/[^/]+\//.test(key) || key.startsWith('uploads/games/');
const errorFieldIds = { title: 'game-title', rating: 'rating', imageUrl: 'image-url', coverFile: 'cover-file', hoursPlayed: 'hours-played', progress: 'progress' };

const spanishish = (value) => /[áéíóñ¿¡]|\b(de|la|el|los|las|que|por|para|con|una|un|juego|aventura|historia|mecánicas)\b/i.test(String(value || ''));

const initialCoverMode = (form) => {
    if (form.coverFile) return 'upload';
    if (form.imageKey) return isPerGameCover(form.imageKey) ? 'upload' : 'library';
    if (form.imageUrl && !/^https?:\/\//i.test(form.imageUrl)) return 'library';
    if (form.imageUrl) return 'url';
    return 'library';
};

const GameForm = ({ form, isEditing, isSaving, onChange, onSubmit, onCancel, aiSettings, onOpenSettings, covers, coversLoading, coversError, onReloadCovers }) => {
    const [coverMode, setCoverMode] = useState(() => initialCoverMode(form));
    const [coverSearch, setCoverSearch] = useState('');
    const [errors, setErrors] = useState({});
    const [imageError, setImageError] = useState(false);
    const [aiAction, setAiAction] = useState(null);
    const [aiError, setAiError] = useState('');
    const [coverPreview, setCoverPreview] = useState('');
    const [aiStatus, setAiStatus] = useState('');
    const descriptionRef = useRef(null);
    const errorSummaryRef = useRef(null);

    const update = (changes) => {
        onChange((current) => ({ ...current, ...changes }));
        setErrors((current) => ({ ...current, ...Object.fromEntries(Object.keys(changes).map((key) => [key, ''])) }));
    };
    const completed = form.status === 'Completado';

    useEffect(() => {
        if (!form.coverFile) { setCoverPreview(''); return undefined; }
        const url = URL.createObjectURL(form.coverFile);
        setCoverPreview(url);
        return () => URL.revokeObjectURL(url);
    }, [form.coverFile]);

    useEffect(() => {
        const el = descriptionRef.current;
        if (!el) return;
        el.style.height = 'auto';
        el.style.height = `${Math.min(Math.max(el.scrollHeight, 210), 480)}px`;
    }, [form.description, aiAction]);

    useEffect(() => {
        if (aiAction !== 'description') { setAiStatus(''); return undefined; }
        const messages = [
            'Preparando el contexto del juego...',
            'Consultando el modelo de IA...',
            'Redactando la descripción...',
            'Puliendo el texto final...'
        ];
        let index = 0;
        setAiStatus(messages[0]);
        const timer = setInterval(() => {
            index = Math.min(index + 1, messages.length - 1);
            setAiStatus(messages[index]);
        }, 1600);
        return () => clearInterval(timer);
    }, [aiAction]);

    const selectedCover = covers.find((cover) => cover.key === form.imageKey);
    const previewSrc = coverPreview || form.imageUrl || selectedCover?.url || '';
    const visibleCovers = covers
        .map((cover) => ({ ...cover, label: coverLabel(cover.file) }))
        .filter((cover) => cover.label.toLowerCase().includes(coverSearch.toLowerCase()));

    const ensureAiReady = () => {
        setAiError('');
        if (!aiSettings.apiKey.trim() || !aiSettings.model) {
            onOpenSettings();
            return false;
        }
        return true;
    };

    const gameContext = () => [
        `Título: ${form.title.trim() || '(sin título)'}`,
        `Plataforma: ${form.platform}`,
        form.pcStore && `Tienda PC: ${form.pcStore}`,
        form.targetYear && `Año: ${form.targetYear}`,
        form.isOnline ? 'Tipo: juego online' : 'Tipo: juego local/campaña'
    ].filter(Boolean).join('\n');

    const typeIntoDescription = async (fullText) => {
        const chunkSize = 6;
        const delay = 18;
        update({ description: '' });
        for (let index = chunkSize; index <= fullText.length; index += chunkSize) {
            update({ description: fullText.slice(0, index) });
            await new Promise((resolve) => { setTimeout(resolve, delay); });
        }
        update({ description: fullText });
    };

    const generateDescription = async () => {
        if (!ensureAiReady()) return;
        setAiAction('description');
        try {
            const raw = await generate({
                baseUrl: aiSettings.baseUrl,
                apiKey: aiSettings.apiKey,
                model: aiSettings.model,
                maxTokens: 1600,
                messages: [
                    { role: 'system', content: 'Eres un redactor de fichas de videojuegos en ESPAÑOL. REGLAS ESTRICTAS: 1) Responde SOLO con el texto final de la descripción. 2) NO razones, NO uses inglés, NO listes datos de trabajo, NO digas "let me", "the user wants", "developer:", etc. 3) Tono neutro y factual, sin emoji, sin spoilers, sin opinión personal. 4) Si no sabes el juego, di una descripción breve basada en el título.' },
                    { role: 'user', content: `Escribe la descripción final (ya redactada) de este videojuego. Género, premisa, mecánicas y puntos destacados. Máximo 1800 caracteres. SOLO la descripción en español.\n\nJuego:\n${gameContext()}` }
                ]
            });
            let cleaned = sanitizeAiText(raw);
            if (!cleaned || looksLikeReasoning(cleaned)) {
                cleaned = sanitizeAiText(raw.split(/\n\s*\n/).filter((part) => spanishish(part)).pop() || '');
            }
            if (!cleaned || looksLikeReasoning(cleaned) || cleaned.length < 40) {
                throw new Error('El modelo devolvió razonamiento interno en vez de la descripción. Elige un modelo de chat normal (p. ej. gpt-4o-mini, llama-3.3, gemini) y no uno "reasoner".');
            }
            cleaned = cleaned.slice(0, 2000);
            setAiAction('typing');
            await typeIntoDescription(cleaned);
        } catch (error) {
            setAiError(error.message || 'No se pudo generar la descripción.');
        } finally {
            setAiAction(null);
        }
    };

    const suggestTitle = async () => {
        if (!ensureAiReady()) return;
        setAiAction('title');
        try {
            const raw = await generate({
                baseUrl: aiSettings.baseUrl,
                apiKey: aiSettings.apiKey,
                model: aiSettings.model,
                maxTokens: 80,
                temperature: 0.2,
                messages: [
                    { role: 'system', content: 'Respondes ÚNICAMENTE con el título oficial del videojuego. Sin comillas, sin explicaciones, sin razonamiento, en una sola línea y en el idioma oficial del juego.' },
                    { role: 'user', content: `Título aproximado: "${form.title.trim() || '(vacío)'}"\nPlataforma: ${form.platform}\nTítulo oficial:` }
                ]
            });
            const cleaned = sanitizeAiText(raw).split('\n').map((line) => line.trim()).filter((line) => line && !/^(the |let me |i )/i.test(line)).slice(-1)[0] || '';
            const title = cleaned.replace(/^["'“”]+|["'“”]+$/g, '').trim().slice(0, 200);
            if (title) update({ title });
            else throw new Error('No se pudo obtener un título válido.');
        } catch (error) {
            setAiError(error.message || 'No se pudo sugerir el título.');
        } finally {
            setAiAction(null);
        }
    };

    const validateAndSubmit = (event) => {
        event.preventDefault();
        const nextErrors = {};
        if (!form.title.trim()) nextErrors.title = 'Escribe el nombre del juego.';
        if (form.rating !== '' && (!Number.isFinite(Number(form.rating)) || Number(form.rating) < 0 || Number(form.rating) > 10)) nextErrors.rating = 'La puntuación debe estar entre 0 y 10.';
        if (form.imageUrl && !/^https?:\/\//i.test(form.imageUrl) && !form.imageUrl.startsWith('/')) nextErrors.imageUrl = 'Usa una URL http(s) válida.';
        if (form.coverFile && form.coverFile.size > 5 * 1024 * 1024) nextErrors.coverFile = 'La imagen excede los 5 MB.';
        if (form.hoursPlayed !== '' && (!Number.isFinite(Number(form.hoursPlayed)) || Number(form.hoursPlayed) < 0)) nextErrors.hoursPlayed = 'Las horas deben ser un número positivo.';
        if (form.progress !== '' && (!Number.isInteger(Number(form.progress)) || Number(form.progress) < 0 || Number(form.progress) > 100)) nextErrors.progress = 'El progreso debe ser un número entero entre 0 y 100.';
        setErrors(nextErrors);
        if (Object.keys(nextErrors).length) requestAnimationFrame(() => errorSummaryRef.current?.focus());
        else onSubmit(event);
    };

    return (
        <form onSubmit={validateAndSubmit} className="game-form" noValidate>
            {Object.keys(errors).some((field) => errors[field]) && (
                <div ref={errorSummaryRef} tabIndex="-1" className="mx-4 mt-4 rounded-xl border border-[color:var(--rose-border)] bg-[color:var(--rose-soft)] p-4 text-sm text-[color:var(--rose-text)] sm:mx-5" role="alert">
                    <p className="font-bold">Revisa estos datos antes de guardar:</p>
                    <ul className="mt-2 list-disc pl-5">
                        {Object.entries(errors).filter(([, message]) => message).map(([field, message]) => (
                            <li key={field}>
                                <button type="button" className="text-left underline underline-offset-2" onClick={() => document.getElementById(errorFieldIds[field])?.focus()}>{message}</button>
                            </li>
                        ))}
                    </ul>
                </div>
            )}
            <div className="game-form-grid">
                <aside className="game-form-aside">
                    <div className="flex items-start justify-between gap-2">
                        <div>
                            <p className="form-kicker">Portada</p>
                            <h3 className="form-section-title">Identidad visual</h3>
                        </div>
                        {previewSrc && <span className="badge badge-neutral">Previsualización</span>}
                    </div>

                    <div className="game-cover-preview">
                        {previewSrc ? (
                            <img
                                src={imageError ? '/GameTracker.ico' : previewSrc}
                                alt="Previsualización de la portada"
                                onError={() => setImageError(true)}
                            />
                        ) : (
                            <div className="game-cover-placeholder">
                                <Icon name="image" size={34} />
                                <span className="mt-2 text-[0.66rem]">Sin portada seleccionada</span>
                            </div>
                        )}
                        {previewSrc && (
                            <button
                                type="button"
                                onClick={() => { update({ imageUrl: '', imageKey: '', coverFile: null }); setImageError(false); }}
                                className="icon-btn icon-btn-xs game-cover-remove"
                                aria-label="Quitar portada"
                                title="Quitar portada"
                            >
                                <Icon name="close" size={13} />
                            </button>
                        )}
                    </div>

                    <div className="mode-tabs" role="group" aria-label="Origen de la portada">
                        {[
                            { id: 'library', label: 'Biblioteca', icon: 'image' },
                            { id: 'upload', label: 'Subir', icon: 'upload' },
                            { id: 'url', label: 'URL', icon: 'external' }
                        ].map((mode) => (
                            <button
                                type="button"
                                key={mode.id}
                                aria-pressed={coverMode === mode.id}
                                onClick={() => setCoverMode(mode.id)}
                                className={`mode-tab ${coverMode === mode.id ? 'mode-tab-active' : ''}`}
                            >
                                <Icon name={mode.icon} size={12} className="inline mr-1" /> {mode.label}
                            </button>
                        ))}
                    </div>

                    {coverMode === 'url' && (
                        <div className="mt-3">
                            <label htmlFor="image-url" className="field-label">URL o ruta personalizada</label>
                            <input
                                id="image-url"
                                type="text"
                                value={form.imageUrl}
                                onChange={(event) => { setImageError(false); update({ imageUrl: event.target.value, imageKey: '', coverFile: null }); }}
                                placeholder="https://.../portada.jpg"
                                className={`field mt-1.5 py-2 text-xs ${errors.imageUrl ? 'field-error' : ''}`}
                            />
                            {errors.imageUrl && <ErrorMessage>{errors.imageUrl}</ErrorMessage>}
                        </div>
                    )}

                    {coverMode === 'upload' && (
                        <div className="mt-3">
                            <label htmlFor="cover-file" className="field-label">Subir imagen</label>
                            <input
                                id="cover-file"
                                type="file"
                                accept="image/jpeg,image/png,image/webp"
                                onChange={(event) => { setImageError(false); update({ coverFile: event.target.files?.[0] || null, imageKey: '', imageUrl: '' }); }}
                                className={`field file-input mt-1.5 py-2 text-xs ${errors.coverFile ? 'field-error' : ''}`}
                            />
                            <p className="field-hint mt-1">JPG, PNG o WebP · máximo 5 MB</p>
                            {form.coverFile && <p className="mt-1 truncate text-xs text-[color:var(--text-2)]"><Icon name="image" size={12} className="inline mr-1" /> {form.coverFile.name}</p>}
                            {errors.coverFile && <ErrorMessage>{errors.coverFile}</ErrorMessage>}
                        </div>
                    )}

                    {coverMode === 'library' && (
                        <div className="mt-3">
                            <label htmlFor="cover-search" className="sr-only">Buscar portada</label>
                            <div className="search-shell">
                                <Icon name="search" size={14} />
                                <input
                                    id="cover-search"
                                    type="search"
                                    value={coverSearch}
                                    onChange={(event) => setCoverSearch(event.target.value)}
                                    placeholder="Buscar portada..."
                                    className="field search-input py-2 text-xs"
                                />
                            </div>
                            {coversLoading ? (
                                <p className="mt-2 text-xs text-[color:var(--text-3)]">Cargando portadas…</p>
                            ) : coversError ? (
                                <p className="mt-2 text-xs text-[color:var(--rose-text)]">{coversError} <button type="button" onClick={onReloadCovers} className="underline">Reintentar</button></p>
                            ) : visibleCovers.length === 0 ? (
                                <p className="mt-2 text-xs text-[color:var(--text-3)]">No hay portadas en R2.</p>
                            ) : (
                                <div className="cover-grid">
                                    {visibleCovers.map((cover) => (
                                        <button
                                            type="button"
                                            key={cover.key}
                                            onClick={() => { setImageError(false); update({ imageKey: cover.key, imageUrl: '', coverFile: null }); }}
                                            className={`cover-tile ${form.imageKey === cover.key ? 'cover-tile-active' : ''}`}
                                            title={cover.label}
                                            aria-label={`Seleccionar portada ${cover.label}`}
                                            aria-pressed={form.imageKey === cover.key}
                                        >
                                            <img src={cover.url} alt={cover.label} loading="lazy" />
                                        </button>
                                    ))}
                                </div>
                            )}
                        </div>
                    )}
                </aside>

                <div className="game-form-main">
                    <section className="form-section">
                        <header className="form-section-head">
                            <div>
                                <p className="form-kicker">01 · Información principal</p>
                                <h3 className="form-section-title">Cuéntanos qué juego es</h3>
                                <p className="form-section-desc">El título y una buena descripción hacen que tu colección cobre vida.</p>
                            </div>
                        </header>
                        <div className="space-y-4">
                            <div>
                                <div className="flex items-center justify-between gap-2">
                                    <label htmlFor="game-title" className="field-label">Nombre del videojuego <span className="text-[color:var(--accent)]">*</span></label>
                                    <AiButton onClick={suggestTitle} loading={aiAction === 'title'} idleLabel="Sugerir título" loadingLabel="Pensando..." />
                                </div>
                                <input
                                    id="game-title"
                                    type="text"
                                    value={form.title}
                                    placeholder="Ej. Marvel's Spider-Man 2"
                                    required
                                    onChange={(event) => update({ title: event.target.value })}
                                    className={`field mt-1.5 ${aiAction === 'title' ? 'animate-pulse border-[color:var(--accent)]' : errors.title ? 'field-error' : ''}`}
                                />
                                {errors.title && <ErrorMessage>{errors.title}</ErrorMessage>}
                            </div>
                            <div>
                                <div className="flex items-center justify-between gap-2">
                                    <label htmlFor="description" className="field-label">Descripción <span className="font-normal text-[color:var(--text-3)]">(opcional)</span></label>
                                    <AiButton onClick={generateDescription} loading={aiAction === 'description' || aiAction === 'typing'} idleLabel="Generar con IA" loadingLabel={aiAction === 'typing' ? 'Escribiendo...' : 'Generando...'} />
                                </div>
                                {aiAction === 'description' ? (
                                    <AiLoadingPanel status={aiStatus} />
                                ) : (
                                    <div className="relative mt-1.5">
                                        <textarea
                                            id="description"
                                            ref={descriptionRef}
                                            value={form.description}
                                            onChange={(event) => update({ description: event.target.value })}
                                            maxLength="2000"
                                            placeholder="Notas, opinión o contexto personal..."
                                            rows={8}
                                            readOnly={aiAction === 'typing'}
                                            className={`field min-h-52 w-full resize-y leading-6 max-h-[480px] overflow-y-auto ${aiAction === 'typing' ? 'ai-cursor border-[color:var(--accent)]' : ''}`}
                                        />
                                        {aiAction === 'typing' && <span className="pointer-events-none absolute bottom-3 right-3 rounded-full bg-[color:var(--accent)] px-2.5 py-1 text-[0.65rem] font-semibold text-always-white shadow-lg"><Icon name="sparkles" size={11} className="inline mr-1" /> Escribiendo...</span>}
                                    </div>
                                )}
                                <span className="mt-1 block text-right text-[0.68rem] text-[color:var(--text-3)]">{form.description.length}/2000</span>
                            </div>
                            {aiError && <ErrorMessage>{aiError}</ErrorMessage>}
                        </div>
                    </section>

                    <section className="form-section">
                        <header className="form-section-head">
                            <div>
                                <p className="form-kicker">02 · Clasificación</p>
                                <h3 className="form-section-title">Dónde y cómo lo juegas</h3>
                                <p className="form-section-desc">Marca el estado, la plataforma y si es un juego online.</p>
                            </div>
                        </header>
                        <div className="space-y-5">
                            <div>
                                <p className="field-label mb-2">Estado</p>
                                <div className={`grid gap-2 ${STATUSES.length > 3 ? 'grid-cols-2 sm:grid-cols-3' : 'grid-cols-1 sm:grid-cols-3'}`}>
                                    {STATUSES.map((status) => {
                                        const meta = getStatusMeta(status);
                                        return (
                                            <button
                                                type="button"
                                                key={status}
                                                onClick={() => update({ status, replayable: status === 'Completado' ? form.replayable : false, platinated: status === 'Completado' ? form.platinated : false })}
                                                aria-pressed={form.status === status}
                                                className={`status-option ${form.status === status ? 'status-option-active' : ''}`}
                                            >
                                                <span className="status-option-title"><Icon name={meta.icon} size={15} /> {meta.label}</span>
                                                <span className="status-option-hint">{meta.hint}</span>
                                            </button>
                                        );
                                    })}
                                </div>
                            </div>
                            <div>
                                <p className="field-label mb-2">Plataforma</p>
                                <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                                    {PLATFORMS.map((platform) => (
                                        <button
                                            type="button"
                                            key={platform}
                                            onClick={() => update({ platform, pcStore: platform === 'PC' ? form.pcStore : '' })}
                                            aria-pressed={form.platform === platform}
                                            className={`platform-option ${form.platform === platform ? 'platform-option-active' : ''}`}
                                        >
                                            {platform}
                                        </button>
                                    ))}
                                </div>
                            </div>
                            <div className="grid gap-4 sm:grid-cols-2">
                                {form.platform === 'PC' && (
                                    <Select id="pc-store" label="Tienda de PC" value={form.pcStore} options={PC_STORES} empty="Sin especificar" onChange={(value) => update({ pcStore: value })} />
                                )}
                                <ToggleCard
                                    checked={Boolean(form.isOnline)}
                                    onChange={(value) => update({ isOnline: value })}
                                    title="Juego online"
                                    hint="No contará en el progreso de juegos completables ni en la tasa de completado."
                                    icon="globe"
                                    tone="cyan"
                                />
                            </div>
                        </div>
                    </section>

                    <section className="form-section">
                        <header className="form-section-head">
                            <div>
                                <p className="form-kicker">03 · Tu seguimiento</p>
                                <h3 className="form-section-title">Progreso y notas personales</h3>
                                <p className="form-section-desc">El progreso, tus horas y los géneros alimentan tus estadísticas.</p>
                            </div>
                        </header>
                        <div className="form-grid">
                            <div>
                                <div className="flex items-end justify-between gap-2">
                                    <label htmlFor="rating" className="field-label">Puntuación</label>
                                    <span className="text-sm font-black text-[color:var(--gold-text)]">{form.rating === '' ? 'Sin puntuar' : `${Number(form.rating).toFixed(1)} / 10`}</span>
                                </div>
                                <input id="rating" type="range" min="0" max="10" step="0.1" value={form.rating === '' ? 0 : form.rating} onChange={(event) => update({ rating: event.target.value })} className="range range-amber mt-3" aria-label="Puntuación de 0 a 10" />
                                <div className="mt-1 flex items-center justify-between text-[0.68rem] text-[color:var(--text-3)]"><span>0</span>{form.rating !== '' && <button type="button" onClick={() => update({ rating: '' })} className="underline hover:text-[color:var(--text)]">Sin puntuar</button>}<span>10</span></div>
                                {errors.rating && <ErrorMessage>{errors.rating}</ErrorMessage>}
                            </div>
                            <div>
                                <div className="flex items-end justify-between gap-2">
                                    <label htmlFor="progress" className="field-label">Progreso</label>
                                    <span className={`text-sm font-black ${form.progress === '' ? 'text-[color:var(--text-3)]' : progressTone(form.progress)}`}>{form.progress === '' ? 'Sin registrar' : `${form.progress}%`}</span>
                                </div>
                                <input id="progress" type="range" min="0" max="100" step="1" value={form.progress === '' ? 0 : Number(form.progress)} onChange={(event) => update({ progress: event.target.value })} className="range range-cyan mt-3" aria-label="Progreso de 0 a 100" />
                                <div className="mt-1 flex items-center justify-between text-[0.68rem] text-[color:var(--text-3)]"><span>0%</span>{form.progress !== '' && <button type="button" onClick={() => update({ progress: '' })} className="underline hover:text-[color:var(--text)]">Limpiar</button>}<span>100%</span></div>
                                {errors.progress && <ErrorMessage>{errors.progress}</ErrorMessage>}
                            </div>
                            <Select id="target-year" label={completed ? 'Año de completado' : 'Año objetivo'} value={form.targetYear} options={years().map(String)} empty="Sin especificar" onChange={(value) => update({ targetYear: value })} />
                            <label htmlFor="hours-played" className="field-label">Horas jugadas <span className="font-normal text-[color:var(--text-3)]">(opcional)</span>
                                <input id="hours-played" type="number" min="0" step="0.5" inputMode="decimal" value={form.hoursPlayed} onChange={(event) => update({ hoursPlayed: event.target.value })} placeholder="Ej. 12.5" className={`field mt-1.5 ${errors.hoursPlayed ? 'field-error' : ''}`} />
                                {errors.hoursPlayed && <ErrorMessage>{errors.hoursPlayed}</ErrorMessage>}
                            </label>
                            <div className="form-span-2">
                                <p className="field-label mb-2.5">Géneros</p>
                                <div className="flex flex-wrap gap-2">
                                    {GENRES.map((genre) => {
                                        const active = form.genres.includes(genre);
                                        return (
                                            <button
                                                key={genre}
                                                type="button"
                                                onClick={() => update({ genres: active ? form.genres.filter((item) => item !== genre) : [...form.genres, genre] })}
                                                aria-pressed={active}
                                                className={`genre-chip ${active ? 'genre-chip-active' : ''}`}
                                            >
                                                {genre}
                                            </button>
                                        );
                                    })}
                                </div>
                            </div>
                            <div className="form-span-2 grid gap-3 sm:grid-cols-2">
                                <ToggleCard label="Lista de deseos" title="Lista de deseos" hint="Lo quiero jugar más adelante" checked={Boolean(form.wishlist)} onChange={(value) => update({ wishlist: value })} icon="bookmark" tone="pink" />
                                {completed && (
                                    <>
                                        <ToggleCard title="Lo volvería a jugar" hint="Vale la pena repetirlo" checked={Boolean(form.replayable)} onChange={(value) => update({ replayable: value })} icon="play" tone="violet" />
                                        <ToggleCard title="Platinado / 100%" hint="Todos los logros conseguidos" checked={Boolean(form.platinated)} onChange={(value) => update({ platinated: value })} icon="trophy" tone="gold" />
                                    </>
                                )}
                            </div>
                        </div>
                    </section>
                </div>
            </div>

            <footer className="form-footer">
                <p className="hidden text-[0.7rem] text-[color:var(--text-3)] sm:block">{isEditing ? 'Los cambios se aplicarán al guardar.' : 'Puedes completar estos datos más adelante.'}</p>
                <div className="ml-auto flex flex-1 gap-2 sm:flex-none">
                    <button type="button" onClick={onCancel} className="btn btn-secondary btn-sm flex-1 sm:flex-none">Cancelar</button>
                    <button type="submit" disabled={isSaving} className="btn btn-primary btn-sm min-w-32 flex-1 sm:flex-none">
                        {isSaving ? 'Guardando...' : isEditing ? 'Guardar cambios' : 'Añadir juego'}
                    </button>
                </div>
            </footer>
        </form>
    );
};

const years = () => Array.from({ length: 21 }, (_, index) => new Date().getFullYear() - 10 + index);
const progressTone = (value) => {
    const number = Number(value);
    if (number >= 75) return 'text-[color:var(--emerald-text)]';
    if (number >= 40) return 'text-[color:var(--cyan-text)]';
    return 'text-[color:var(--amber-text)]';
};
const ErrorMessage = ({ children }) => <p className="mt-1 text-xs text-[color:var(--rose-text)]" role="alert">{children}</p>;
const AiButton = ({ onClick, loading, idleLabel, loadingLabel }) => (
    <button type="button" onClick={onClick} disabled={loading} className="ai-button">
        {loading ? <span className="inline-block h-3 w-3 animate-spin rounded-full border-2 border-[color:var(--accent)] border-t-transparent" aria-hidden="true" /> : <Icon name="sparkles" size={12} />}
        {loading ? loadingLabel : idleLabel}
    </button>
);
const AiLoadingPanel = ({ status }) => (
    <div className="ai-panel mt-1.5" role="status" aria-live="polite">
        <div className="absolute inset-0 bg-gradient-to-br from-blue-500/10 via-transparent to-purple-500/10" aria-hidden="true" />
        <div className="relative flex flex-col items-center justify-center gap-3 py-6 text-center">
            <div className="ai-orb flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-500 to-purple-600 text-2xl shadow-lg shadow-blue-900/40"><Icon name="sparkles" size={22} /></div>
            <div>
                <p className="text-sm font-bold text-[color:var(--text)]">La IA está escribiendo tu descripción</p>
                <p className="mt-1 text-xs text-[color:var(--accent)]">{status || 'Trabajando...'}</p>
            </div>
            <div className="w-full max-w-md space-y-2.5" aria-hidden="true">
                <div className="ai-shimmer h-3 w-full rounded-full" />
                <div className="ai-shimmer h-3 w-11/12 rounded-full" style={{ animationDelay: '0.15s' }} />
                <div className="ai-shimmer h-3 w-4/5 rounded-full" style={{ animationDelay: '0.3s' }} />
                <div className="ai-shimmer h-3 w-10/12 rounded-full" style={{ animationDelay: '0.45s' }} />
            </div>
        </div>
    </div>
);
const Select = ({ id, label, value, options, empty, onChange }) => (
    <label htmlFor={id} className="field-label">{label}
        <span className="select-shell mt-1.5 block">
            <select id={id} value={value} onChange={(event) => onChange(event.target.value)} className="field field-select">
                <option value="">{empty}</option>
                {options.map((option) => <option key={option} value={option}>{option}</option>)}
            </select>
            <Icon name="chevronDown" size={14} />
        </span>
    </label>
);
const ToggleCard = ({ label, title, hint, checked, onChange, icon = 'bookmark', tone = 'blue' }) => (
    <label className={`toggle-card tone-${tone} ${checked ? 'toggle-card-active' : ''}`}>
        <input type="checkbox" checked={checked} onChange={(event) => onChange(event.target.checked)} />
        <span className="min-w-0">
            <span className="toggle-title"><Icon name={icon} size={14} className={`text-[color:var(--tone-text)]`} /> {title || label}</span>
            <span className="toggle-hint">{hint}</span>
        </span>
    </label>
);

ErrorMessage.propTypes = { children: PropTypes.node.isRequired };
AiButton.propTypes = { onClick: PropTypes.func.isRequired, loading: PropTypes.bool.isRequired, idleLabel: PropTypes.node.isRequired, loadingLabel: PropTypes.node.isRequired };
AiLoadingPanel.propTypes = { status: PropTypes.string.isRequired };
Select.propTypes = { id: PropTypes.string.isRequired, label: PropTypes.string.isRequired, value: PropTypes.string.isRequired, options: PropTypes.arrayOf(PropTypes.string).isRequired, empty: PropTypes.string.isRequired, onChange: PropTypes.func.isRequired };
ToggleCard.propTypes = { label: PropTypes.string, title: PropTypes.string, hint: PropTypes.string, checked: PropTypes.bool.isRequired, onChange: PropTypes.func.isRequired, icon: PropTypes.string, tone: PropTypes.string };
GameForm.propTypes = {
    form: PropTypes.object.isRequired,
    isEditing: PropTypes.bool.isRequired,
    isSaving: PropTypes.bool.isRequired,
    onChange: PropTypes.func.isRequired,
    onSubmit: PropTypes.func.isRequired,
    onCancel: PropTypes.func.isRequired,
    aiSettings: PropTypes.object.isRequired,
    onOpenSettings: PropTypes.func.isRequired,
    covers: PropTypes.array.isRequired,
    coversLoading: PropTypes.bool.isRequired,
    coversError: PropTypes.string.isRequired,
    onReloadCovers: PropTypes.func.isRequired
};

export default GameForm;
