import PropTypes from 'prop-types';
import DataTools from './DataTools';
import Icon from './Icon';
import { GENRES, PC_STORES, PLATFORMS, STATUSES } from '../constants/gameOptions';
import { getStatusMeta } from '../utils/gameUi';

const GameFilters = ({ filters, games, filteredGames, showFilters, onToggle, onUpdate, onClear, sortBy, sortOrder, onSortBy, onToggleSort, resultCount, totalCount }) => {
    const activeChips = [
        filters.searchText && { key: 'searchText', label: `“${filters.searchText}”`, icon: 'search', value: '' },
        filters.status && { key: 'status', label: getStatusMeta(filters.status).label, icon: getStatusMeta(filters.status).icon, value: '', status: true },
        filters.platform && { key: 'platform', label: filters.platform, icon: 'gamepad', value: '' },
        filters.pcStore && { key: 'pcStore', label: filters.pcStore, icon: 'layers', value: '' },
        filters.genre && { key: 'genre', label: filters.genre, icon: 'sparkles', value: '' },
        filters.minRating && { key: 'minRating', label: `★ ≥ ${filters.minRating}`, icon: 'star', value: '' },
        filters.maxRating && { key: 'maxRating', label: `★ ≤ ${filters.maxRating}`, icon: 'star', value: '' },
        filters.online === 'true' && { key: 'online', label: 'Online', icon: 'globe', value: '' },
        filters.online === 'false' && { key: 'online', label: 'No online', icon: 'globe', value: '' },
        filters.wishlist === 'true' && { key: 'wishlist', label: 'Deseados', icon: 'bookmark', value: '' },
        filters.wishlist === 'false' && { key: 'wishlist', label: 'Sin deseados', icon: 'bookmark', value: '' }
    ].filter(Boolean);

    const hasActiveFilters = activeChips.length > 0;

    return (
        <section className="filter-panel animate-fade-up" aria-labelledby="filters-title">
            <div className="filter-head">
                <div className="flex flex-wrap items-center gap-2.5">
                    <h2 id="filters-title" className="filter-title">Explora tu colección</h2>
                    <span className="filter-count" aria-live="polite">{resultCount} de {totalCount}</span>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                    <DataTools games={games} filteredGames={filteredGames} />
                    <button type="button" onClick={onClear} disabled={!hasActiveFilters} className="btn btn-secondary btn-sm disabled:opacity-40">
                        <Icon name="close" size={14} /> Limpiar
                    </button>
                    <button type="button" onClick={onToggle} aria-expanded={showFilters} aria-controls="advanced-filters" className={`btn btn-sm ${showFilters ? 'btn-primary' : 'btn-secondary'}`}>
                        <Icon name="sliders" size={15} /> Filtros
                        <Icon name="chevronDown" size={13} className={`transition-transform ${showFilters ? 'rotate-180' : ''}`} />
                    </button>
                </div>
            </div>

            <div className="search-shell">
                <Icon name="search" size={17} />
                <label htmlFor="game-search" className="sr-only">Buscar juegos</label>
                <input
                    id="game-search"
                    type="search"
                    value={filters.searchText}
                    onChange={(event) => onUpdate({ searchText: event.target.value })}
                    placeholder="Buscar por título, descripción, género o plataforma..."
                    className="field search-input"
                />
                {filters.searchText && (
                    <button type="button" onClick={() => onUpdate({ searchText: '' })} className="icon-btn icon-btn-xs search-clear" aria-label="Limpiar búsqueda">
                        <Icon name="close" size={13} />
                    </button>
                )}
            </div>

            <div className="quick-pills" role="group" aria-label="Filtros rápidos">
                {['', ...STATUSES, 'wishlist'].map((status) => {
                    const isWishlist = status === 'wishlist';
                    const active = isWishlist ? filters.wishlist === 'true' : filters.status === status && !filters.wishlist;
                    const meta = isWishlist ? { label: 'Deseados', icon: 'bookmark' } : status ? getStatusMeta(status) : { label: 'Todos', icon: 'grid' };
                    return (
                        <button
                            type="button"
                            key={status || 'all'}
                            onClick={() => (isWishlist ? onUpdate({ wishlist: filters.wishlist === 'true' ? '' : 'true', status: '' }) : onUpdate({ status, wishlist: '' }))}
                            className={`chip ${active ? (isWishlist ? 'chip-pink-active' : 'chip-active') : ''}`}
                            aria-pressed={active}
                        >
                            <Icon name={meta.icon} size={13} /> {meta.label}
                        </button>
                    );
                })}
            </div>

            {hasActiveFilters && (
                <div className="active-filters" aria-label="Filtros activos">
                    <span className="active-filters-label">Activos</span>
                    {activeChips.map((chip) => (
                        <button
                            type="button"
                            key={chip.key}
                            onClick={() => onUpdate({ [chip.key]: chip.value })}
                            className={`chip ${chip.status ? 'chip-active' : ''}`}
                            aria-label={`Quitar filtro ${chip.label}`}
                        >
                            <Icon name={chip.icon} size={12} /> {chip.label}
                            <span className="chip-remove"><Icon name="close" size={9} /></span>
                        </button>
                    ))}
                </div>
            )}

            {showFilters && (
                <div id="advanced-filters" className="filter-advanced animate-fade-up">
                    <FilterSelect label="Plataforma" value={filters.platform} options={PLATFORMS} empty="Todas" onChange={(value) => onUpdate({ platform: value, pcStore: value === 'PC' ? filters.pcStore : '' })} />
                    {filters.platform === 'PC' && <FilterSelect label="Tienda PC" value={filters.pcStore} options={PC_STORES} empty="Todas" onChange={(value) => onUpdate({ pcStore: value })} />}
                    <FilterSelect label="Género" value={filters.genre} options={GENRES} empty="Todos" onChange={(value) => onUpdate({ genre: value })} />
                    <FilterSelect label="Mínimo rating" value={filters.minRating} options={['1', '4', '6', '7', '8', '9']} empty="Sin mínimo" onChange={(value) => onUpdate({ minRating: value })} />
                    <FilterSelect label="Máximo rating" value={filters.maxRating} options={['4', '6', '7', '8', '9']} empty="Sin máximo" onChange={(value) => onUpdate({ maxRating: value })} />
                    <FilterSelect label="Tipo de juego" value={filters.online} options={['true', 'false']} labels={['Solo online', 'No online']} empty="Todos" onChange={(value) => onUpdate({ online: value })} />
                    <FilterSelect label="Lista de deseos" value={filters.wishlist} options={['true', 'false']} labels={['Solo deseados', 'Sin deseados']} empty="Todos" onChange={(value) => onUpdate({ wishlist: value })} />
                    <div>
                        <label htmlFor="sort-by" className="field-label">Ordenar por</label>
                        <div className="mt-1.5 flex gap-2">
                            <div className="select-shell min-w-0 flex-1">
                                <select id="sort-by" value={sortBy} onChange={(event) => onSortBy(event.target.value)} className="field field-select py-2">
                                    <option value="createdAt">Fecha añadido</option>
                                    <option value="title">Nombre</option>
                                    <option value="rating">Rating</option>
                                    <option value="platform">Plataforma</option>
                                    <option value="status">Estado</option>
                                    <option value="targetYear">Año</option>
                                </select>
                                <Icon name="chevronDown" size={14} />
                            </div>
                            <button type="button" onClick={onToggleSort} className="icon-btn !h-auto !w-10 shrink-0" aria-label={`Cambiar orden, actualmente ${sortOrder === 'asc' ? 'ascendente' : 'descendente'}`} title={sortOrder === 'asc' ? 'Ascendente' : 'Descendente'}>
                                <Icon name="arrowUpDown" size={15} />
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </section>
    );
};

const FilterSelect = ({ label, value, options, labels = options, empty, onChange }) => {
    const id = `filter-${label.toLowerCase().replaceAll(' ', '-')}`;
    return (
        <div>
            <label htmlFor={id} className="field-label">{label}</label>
            <div className="select-shell mt-1.5">
                <select id={id} value={value} onChange={(event) => onChange(event.target.value)} className="field field-select py-2">
                    <option value="">{empty}</option>
                    {options.map((option, index) => <option key={option} value={option}>{labels[index]}</option>)}
                </select>
                <Icon name="chevronDown" size={14} />
            </div>
        </div>
    );
};

FilterSelect.propTypes = {
    label: PropTypes.string.isRequired,
    value: PropTypes.string.isRequired,
    options: PropTypes.arrayOf(PropTypes.string).isRequired,
    labels: PropTypes.arrayOf(PropTypes.string),
    empty: PropTypes.string.isRequired,
    onChange: PropTypes.func.isRequired
};

GameFilters.propTypes = {
    filters: PropTypes.object.isRequired,
    games: PropTypes.array.isRequired,
    filteredGames: PropTypes.array.isRequired,
    showFilters: PropTypes.bool.isRequired,
    onToggle: PropTypes.func.isRequired,
    onUpdate: PropTypes.func.isRequired,
    onClear: PropTypes.func.isRequired,
    sortBy: PropTypes.string.isRequired,
    sortOrder: PropTypes.string.isRequired,
    onSortBy: PropTypes.func.isRequired,
    onToggleSort: PropTypes.func.isRequired,
    resultCount: PropTypes.number.isRequired,
    totalCount: PropTypes.number.isRequired
};

export default GameFilters;
