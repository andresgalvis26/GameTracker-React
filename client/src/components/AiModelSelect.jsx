import { useEffect, useId, useMemo, useRef, useState } from 'react';
import PropTypes from 'prop-types';
import { countAiModels, filterAiModels, splitModelId } from '../utils/aiModels';
import Icon from './Icon';

const TIERS = [
    { key: 'all', label: 'Todos' },
    { key: 'free', label: 'Gratis' },
    { key: 'paid', label: 'Pago' }
];

const AiModelSelect = ({ id, label, value, models, onChange, disabled = false, placeholder = 'Selecciona un modelo' }) => {
    const [isOpen, setIsOpen] = useState(false);
    const [search, setSearch] = useState('');
    const [tier, setTier] = useState('all');
    const [highlighted, setHighlighted] = useState(0);
    const rootRef = useRef(null);
    const triggerRef = useRef(null);
    const searchRef = useRef(null);
    const labelId = useId();
    const valueId = useId();
    const listId = useId();
    const optionId = (index) => `${listId}-option-${index}`;

    const filtered = useMemo(() => filterAiModels(models, { search, tier }), [models, search, tier]);
    const counts = useMemo(() => countAiModels(models), [models]);
    const selected = models.find((model) => model.id === value) || null;
    const selectedParts = selected ? splitModelId(selected.id) : null;

    const closeMenu = (restoreFocus = true) => {
        setIsOpen(false);
        if (restoreFocus) requestAnimationFrame(() => triggerRef.current?.focus());
    };

    const openMenu = () => {
        if (disabled || !models.length) return;
        setSearch('');
        setTier('all');
        const selectedIndex = selected ? models.findIndex((model) => model.id === selected.id) : 0;
        setHighlighted(Math.max(0, selectedIndex));
        setIsOpen(true);
    };

    useEffect(() => {
        if (!isOpen) return undefined;
        const handlePointerDown = (event) => {
            if (rootRef.current && !rootRef.current.contains(event.target)) setIsOpen(false);
        };
        document.addEventListener('pointerdown', handlePointerDown);
        return () => document.removeEventListener('pointerdown', handlePointerDown);
    }, [isOpen]);

    useEffect(() => {
        if (!isOpen) return undefined;
        const frame = requestAnimationFrame(() => searchRef.current?.focus());
        return () => cancelAnimationFrame(frame);
    }, [isOpen]);

    useEffect(() => {
        if (!isOpen) return undefined;
        document.getElementById(`${listId}-option-${highlighted}`)?.scrollIntoView?.({ block: 'nearest' });
        return undefined;
    }, [isOpen, highlighted, listId]);

    const updateSearch = (nextSearch) => {
        setSearch(nextSearch);
        setHighlighted(0);
    };

    const updateTier = (nextTier) => {
        setTier(nextTier);
        setHighlighted(0);
        searchRef.current?.focus();
    };

    const resetFilters = () => {
        setSearch('');
        setTier('all');
        setHighlighted(0);
        searchRef.current?.focus();
    };

    const choose = (model) => {
        onChange(model.id);
        closeMenu();
    };

    const handleKeyDown = (event) => {
        if (event.key === 'Tab') {
            if (isOpen) setIsOpen(false);
            return;
        }
        if (event.key === 'Escape' && isOpen) {
            event.preventDefault();
            closeMenu();
            return;
        }
        if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
            event.preventDefault();
            if (!isOpen) {
                openMenu();
                return;
            }
            if (!filtered.length) return;
            setHighlighted((current) => {
                const next = event.key === 'ArrowDown' ? current + 1 : current - 1;
                return (next + filtered.length) % filtered.length;
            });
            return;
        }
        if (event.key === 'Home' && isOpen && event.target !== searchRef.current) {
            event.preventDefault();
            setHighlighted(0);
            return;
        }
        if (event.key === 'End' && isOpen && event.target !== searchRef.current) {
            event.preventDefault();
            setHighlighted(Math.max(0, filtered.length - 1));
            return;
        }
        if (event.key === 'Enter' || event.key === ' ') {
            if (isOpen) {
                if (event.target === searchRef.current && event.key === ' ') return;
                if (event.target === searchRef.current || event.target === triggerRef.current) {
                    event.preventDefault();
                    if (filtered[highlighted]) choose(filtered[highlighted]);
                }
                return;
            }
            if (event.target === triggerRef.current) {
                event.preventDefault();
                openMenu();
            }
        }
    };

    return (
        <div ref={rootRef} className={`ai-model-select ${isOpen ? 'is-open' : ''}`} onKeyDown={handleKeyDown}>
            <span id={labelId} className="field-label">{label}</span>
            <button
                ref={triggerRef}
                type="button"
                id={id}
                disabled={disabled || !models.length}
                className={`field ai-model-trigger ${isOpen ? 'ai-model-trigger-open' : ''}`}
                aria-haspopup="listbox"
                aria-expanded={isOpen}
                aria-controls={listId}
                aria-labelledby={`${labelId} ${valueId}`}
                onClick={() => (isOpen ? closeMenu(false) : openMenu())}
            >
                <span className="ai-model-trigger-icon"><Icon name="sparkles" size={16} /></span>
                {selected && selectedParts ? (
                    <>
                        <span id={valueId} className="ai-model-trigger-main" title={selected.id}>
                            {selectedParts.vendor && <span className="ai-model-trigger-vendor">{selectedParts.vendor}</span>}
                            {selectedParts.name}
                        </span>
                        <span className={`ai-model-badge ${selected.free ? 'is-free' : 'is-paid'}`}>
                            <span className="ai-model-badge-dot" aria-hidden="true" /> {selected.free ? 'Gratis' : 'Pago'}
                        </span>
                    </>
                ) : (
                    <span id={valueId} className="ai-model-trigger-main is-placeholder">
                        {models.length ? placeholder : 'Conecta primero para listar modelos'}
                    </span>
                )}
                <Icon name="chevronDown" size={15} className="ai-model-chevron" />
            </button>

            {isOpen && (
                <div className="ai-model-menu" role="presentation">
                    <div className="ai-model-menu-head">
                        <div className="ai-model-search">
                            <Icon name="search" size={14} />
                            <input
                                ref={searchRef}
                                type="text"
                                value={search}
                                onChange={(event) => updateSearch(event.target.value)}
                                placeholder="Buscar modelo o proveedor..."
                                className="field ai-model-search-input"
                                role="combobox"
                                aria-label="Buscar modelo"
                                aria-expanded="true"
                                aria-controls={listId}
                                aria-autocomplete="list"
                                aria-activedescendant={filtered.length ? optionId(highlighted) : undefined}
                                autoComplete="off"
                                spellCheck="false"
                            />
                            {search && (
                                <button
                                    type="button"
                                    className="icon-btn icon-btn-xs ai-model-search-clear"
                                    aria-label="Limpiar búsqueda"
                                    onMouseDown={(event) => event.preventDefault()}
                                    onClick={() => { updateSearch(''); searchRef.current?.focus(); }}
                                >
                                    <Icon name="close" size={12} />
                                </button>
                            )}
                        </div>
                        <div className="ai-model-filters" role="group" aria-label="Filtrar modelos por costo">
                            {TIERS.map((item) => {
                                const count = item.key === 'free' ? counts.free : item.key === 'paid' ? counts.paid : counts.total;
                                return (
                                    <button
                                        key={item.key}
                                        type="button"
                                        className={`ai-model-filter ${tier === item.key ? 'is-active' : ''} ${item.key !== 'all' ? `is-${item.key}` : ''}`}
                                        aria-pressed={tier === item.key}
                                        onMouseDown={(event) => event.preventDefault()}
                                        onClick={() => updateTier(item.key)}
                                    >
                                        {item.key !== 'all' && <span className={`ai-model-badge-dot is-${item.key}`} aria-hidden="true" />}
                                        <span>{item.label}</span>
                                        <span className="ai-model-filter-count">{count}</span>
                                    </button>
                                );
                            })}
                        </div>
                    </div>

                    {filtered.length ? (
                        <ul id={listId} role="listbox" aria-labelledby={labelId} className="ai-model-list">
                            {filtered.map((model, index) => {
                                const isSelected = model.id === value;
                                const isHighlighted = index === highlighted;
                                const parts = splitModelId(model.id);
                                return (
                                    <li
                                        key={model.id}
                                        id={optionId(index)}
                                        role="option"
                                        aria-selected={isSelected}
                                        className={`ai-model-option ${model.free ? 'is-free' : 'is-paid'} ${isHighlighted ? 'is-highlighted' : ''} ${isSelected ? 'is-selected' : ''}`}
                                        title={model.id}
                                        onMouseEnter={() => setHighlighted(index)}
                                        onMouseDown={(event) => event.preventDefault()}
                                        onClick={() => choose(model)}
                                    >
                                        <span className="ai-model-option-name">
                                            {parts.vendor && <span className="ai-model-vendor">{parts.vendor}</span>}
                                            <strong className="ai-model-name">{parts.name}</strong>
                                        </span>
                                        <span className="ai-model-option-side">
                                            <span className={`ai-model-badge ${model.free ? 'is-free' : 'is-paid'}`}>
                                                <span className="ai-model-badge-dot" aria-hidden="true" /> {model.free ? 'Gratis' : 'Pago'}
                                            </span>
                                            <span className="ai-model-option-check" aria-hidden="true">
                                                {isSelected && <Icon name="check" size={14} />}
                                            </span>
                                        </span>
                                    </li>
                                );
                            })}
                        </ul>
                    ) : (
                        <div className="ai-model-empty" role="status">
                            <span className="ai-model-empty-icon"><Icon name="search" size={18} /></span>
                            <p>Ningún modelo coincide con la búsqueda o el filtro seleccionado.</p>
                            <button type="button" className="btn btn-secondary btn-sm" onClick={resetFilters}>Limpiar filtros</button>
                        </div>
                    )}

                    <div className="ai-model-menu-foot">
                        <span><span className="ai-model-badge-dot is-free" aria-hidden="true" /> {counts.free} gratis</span>
                        <span><span className="ai-model-badge-dot is-paid" aria-hidden="true" /> {counts.paid} de pago</span>
                        <span className="ai-model-menu-hint">Gratis primero · Enter para elegir</span>
                    </div>
                </div>
            )}
        </div>
    );
};

AiModelSelect.propTypes = {
    id: PropTypes.string.isRequired,
    label: PropTypes.string.isRequired,
    value: PropTypes.string,
    models: PropTypes.arrayOf(PropTypes.shape({
        id: PropTypes.string.isRequired,
        free: PropTypes.bool
    })).isRequired,
    onChange: PropTypes.func.isRequired,
    disabled: PropTypes.bool,
    placeholder: PropTypes.string
};

export default AiModelSelect;
