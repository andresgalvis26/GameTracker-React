import { lazy, Suspense, useEffect, useState } from 'react';
import PropTypes from 'prop-types';
import Swal from 'sweetalert2';
import AiSettings from './components/AiSettings';
import DashboardSummary from './components/DashboardSummary';
import EmptyState from './components/EmptyState';
import GameCard from './components/GameCard';
import GameDetails from './components/GameDetails';
import GameFilters from './components/GameFilters';
import GameForm from './components/GameForm';
import GameList from './components/GameList';
import Icon from './components/Icon';
import Login from './components/Login';
import Modal from './components/Modal';
import Navbar from './components/Navbar';
import RandomGameModal from './components/RandomGameModal';
import { EMPTY_FORM, gameToForm, pickRandomGame, completedInYear } from './constants/gameOptions';
import { useAiSettings } from './hooks/useAiSettings';
import { useCovers } from './hooks/useCovers';
import { useGameFilters } from './hooks/useGameFilters';
import { useGames } from './hooks/useGames';
import { useTheme } from './hooks/useTheme';
import { useYearGoal } from './hooks/useYearGoal';
import { apiErrorText } from './utils/apiErrors';

const Statistics = lazy(() => import('./components/Statistics'));
const Storage = lazy(() => import('./components/Storage'));

function App() {
    const [isAuthenticated, setIsAuthenticated] = useState(() => Boolean(localStorage.getItem('authToken')));
    const { games, isLoading, isSaving, error, reload, createGame, updateGame, deleteGame } = useGames(isAuthenticated);
    const filters = useGameFilters(games);
    const [form, setForm] = useState(EMPTY_FORM);
    const [formDirty, setFormDirty] = useState(false);
    const [editingId, setEditingId] = useState(null);
    const [selectedGame, setSelectedGame] = useState(null);
    const [formOpen, setFormOpen] = useState(false);
    const [detailsOpen, setDetailsOpen] = useState(false);
    const [showFilters, setShowFilters] = useState(false);
    const [view, setView] = useState('collection');
    const [layout, setLayout] = useState('cards');
    const [settingsOpen, setSettingsOpen] = useState(false);
    const [randomOpen, setRandomOpen] = useState(false);
    const [randomGame, setRandomGame] = useState(null);
    const { covers, isLoadingCovers, coversError, loadCovers } = useCovers(isAuthenticated, formOpen);
    const { theme, toggleTheme } = useTheme();
    const { settings: aiSettings, updateSettings: updateAiSettings } = useAiSettings();
    const { yearGoal, setYearGoal } = useYearGoal();
    const openSettings = () => setSettingsOpen(true);
    const alertBase = theme === 'light'
        ? { background: '#ffffff', color: '#0f172a', confirmButtonColor: '#2563eb' }
        : { background: '#0f172a', color: '#f4f7ff', confirmButtonColor: '#5b7cfa' };

    const anyModalOpen = formOpen || detailsOpen || settingsOpen || randomOpen;

    useEffect(() => {
        if (!isAuthenticated) return undefined;
        const onKeyDown = (event) => {
            const tag = event.target?.tagName;
            const typing = tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || event.target?.isContentEditable;
            if (typing || event.metaKey || event.ctrlKey || event.altKey) return;
            if (anyModalOpen) return;
            if (view !== 'collection') return;
            if (event.key === '/') {
                event.preventDefault();
                setView('collection');
                requestAnimationFrame(() => document.getElementById('game-search')?.focus());
            }
            if (event.key === 'n' || event.key === 'N') {
                event.preventDefault();
                setForm(EMPTY_FORM); setFormDirty(false); setEditingId(null); setFormOpen(true);
            }
        };
        document.addEventListener('keydown', onKeyDown);
        return () => document.removeEventListener('keydown', onKeyDown);
    }, [isAuthenticated, anyModalOpen, view]);

    if (!isAuthenticated) return <Login theme={theme} onLogin={(token) => { localStorage.setItem('authToken', token); setIsAuthenticated(true); }} />;

    const trackableGames = games.filter((game) => !game.isOnline);
    const completedGames = trackableGames.filter((game) => game.status === 'Completado');
    const playingGames = trackableGames.filter((game) => ['Jugando', 'Rejugando'].includes(game.status));
    const backlogGames = trackableGames.filter((game) => game.status === 'Backlog');
    const currentYear = new Date().getFullYear();
    const completedThisYear = games.filter((game) => completedInYear(game, currentYear)).length;
    const randomPool = games.filter((game) => game.status === 'Backlog' || game.status === 'Jugando');
    const currentGame = playingGames[0] || games.find((game) => game.status === 'Rejugando') || null;
    const totalHours = games.reduce((sum, game) => sum + (Number(game.hoursPlayed) || 0), 0);
    const stats = {
        total: games.length,
        trackedTotal: trackableGames.length,
        completed: completedGames.length,
        playing: playingGames.length,
        backlog: backlogGames.length,
        online: games.filter((game) => game.isOnline).length,
        wishlist: games.filter((game) => game.wishlist).length,
        hours: totalHours,
        completionRate: trackableGames.length ? Math.round((completedGames.length / trackableGames.length) * 100) : 0
    };

    const openRandom = () => {
        setRandomGame(pickRandomGame(randomPool));
        setRandomOpen(true);
    };
    const rerollRandom = () => setRandomGame(pickRandomGame(randomPool, randomGame?.id));
    const openCreate = () => { setForm(EMPTY_FORM); setFormDirty(false); setEditingId(null); setFormOpen(true); };
    const openEdit = (game) => { setForm(gameToForm(game)); setFormDirty(false); setEditingId(game.id); setFormOpen(true); };
    const openDetails = (game) => { setSelectedGame(game); setDetailsOpen(true); };
    const editFromDetails = (game) => { setDetailsOpen(false); openEdit(game); };

    const resetForm = async (force = false) => {
        if (!force && formDirty) {
            const result = await Swal.fire({ ...alertBase, title: '¿Descartar cambios?', text: 'Los datos introducidos se perderán.', icon: 'warning', showCancelButton: true, confirmButtonColor: '#dc2626', confirmButtonText: 'Descartar', cancelButtonText: 'Seguir editando' });
            if (!result.isConfirmed) return;
        }
        setForm(EMPTY_FORM); setFormDirty(false); setEditingId(null); setFormOpen(false);
    };

    const submitForm = async (event) => {
        event.preventDefault();
        const { coverFile, ...rest } = form;
        const payload = {
            ...rest,
            imageUrl: form.imageKey ? '' : form.imageUrl,
            rating: form.rating === '' ? null : Number(form.rating),
            targetYear: form.targetYear === '' ? null : Number(form.targetYear),
            hoursPlayed: form.hoursPlayed === '' ? null : Number(form.hoursPlayed),
            wishlist: Boolean(form.wishlist),
            genres: Array.isArray(form.genres) ? form.genres : [],
            progress: form.progress === '' ? 0 : Number(form.progress)
        };
        try {
            if (editingId) await updateGame(editingId, payload, coverFile); else await createGame(payload, coverFile);
            await resetForm(true);
            await Swal.fire({ ...alertBase, title: editingId ? 'Juego actualizado' : 'Juego agregado', icon: 'success', timer: 1400, showConfirmButton: false });
        } catch (requestError) {
            await Swal.fire({ ...alertBase, title: 'No se pudo guardar', text: apiErrorText(requestError, 'No se pudo guardar el juego.'), customClass: { htmlContainer: 'whitespace-pre-line text-left' }, icon: 'error' });
        }
    };

    const playRandomGame = async (game) => {
        try {
            await updateGame(game.id, { ...game, status: 'Jugando' });
            setRandomOpen(false);
            await Swal.fire({ ...alertBase, title: '¡A jugar!', text: `"${game.title}" pasa a Jugando.`, icon: 'success', timer: 1400, showConfirmButton: false });
            await reload();
        } catch (requestError) {
            await Swal.fire({ ...alertBase, title: 'No se pudo actualizar', text: apiErrorText(requestError, 'No se pudo actualizar el juego.'), customClass: { htmlContainer: 'whitespace-pre-line text-left' }, icon: 'error' });
        }
    };

    const removeGame = async (game) => {
        const result = await Swal.fire({ ...alertBase, title: '¿Eliminar juego?', text: `Se eliminará "${game.title}" de tu colección.`, icon: 'warning', showCancelButton: true, confirmButtonColor: '#dc2626', confirmButtonText: 'Eliminar', cancelButtonText: 'Cancelar' });
        if (!result.isConfirmed) return;
        try {
            await deleteGame(game.id);
            await Swal.fire({ ...alertBase, title: 'Juego eliminado', icon: 'success', timer: 1200, showConfirmButton: false });
        } catch (requestError) {
            await Swal.fire({ ...alertBase, title: 'No se pudo eliminar', text: apiErrorText(requestError, 'No se pudo eliminar el juego.'), customClass: { htmlContainer: 'whitespace-pre-line text-left' }, icon: 'error' });
        }
    };

    const handleFormChange = (updater) => { setForm(updater); setFormDirty(true); };
    const logout = () => { localStorage.removeItem('authToken'); setIsAuthenticated(false); };
    const changeView = (nextView) => setView(nextView);

    return (
        <div className="app-bg min-h-screen">
            <a href="#main-content" className="skip-link">Saltar al contenido principal</a>
            <Navbar
                totalGames={stats.total}
                trackedTotal={stats.trackedTotal}
                gamesCompleted={stats.completed}
                gamesPlaying={stats.playing}
                gamesBacklog={stats.backlog}
                theme={theme}
                onToggleTheme={toggleTheme}
                onOpenSettings={openSettings}
                onLogout={logout}
                yearGoal={yearGoal}
                completedThisYear={completedThisYear}
                onSetYearGoal={setYearGoal}
                activeView={view}
                onChangeView={changeView}
            />

            <div className="lg:pl-[280px]">
                <main id="main-content" tabIndex="-1" className="mx-auto max-w-[1480px] px-4 pb-28 pt-5 sm:px-6 lg:px-10 lg:pb-12 lg:pt-8">
                    {view === 'collection' ? (
                        <>
                            <header className="collection-header animate-fade-up">
                                <div className="min-w-0">
                                    <p className="eyebrow"><span className="eyebrow-dot" /> Panel de colección</p>
                                    <h1 className="collection-title">Tu biblioteca, <span className="text-gradient">en primer plano.</span></h1>
                                    <p className="collection-subtitle">Organiza cada partida, sigue tu progreso real y decide qué jugar después.</p>
                                </div>
                                <div className="flex flex-wrap items-center gap-2">
                                    <button type="button" onClick={openRandom} className="btn btn-secondary btn-lg"><Icon name="dice" size={17} /> <span className="hidden sm:inline">Sorpresa</span></button>
                                    <button type="button" onClick={openCreate} className="btn btn-primary btn-lg"><Icon name="plus" size={18} /> Añadir juego</button>
                                </div>
                            </header>

                            <DashboardSummary
                                stats={stats}
                                currentGame={currentGame}
                                onOpenGame={openDetails}
                                onRandom={openRandom}
                                onAdd={openCreate}
                                onStatus={(status) => filters.updateFilters({ status })}
                            />

                            <Modal isOpen={formOpen} onClose={() => resetForm()} title={editingId ? `Editar: ${form.title}` : 'Añadir juego'} size="wide" showFooter={false}>
                                <GameForm
                                    form={form}
                                    isEditing={Boolean(editingId)}
                                    isSaving={isSaving}
                                    onChange={handleFormChange}
                                    onSubmit={submitForm}
                                    onCancel={() => resetForm()}
                                    aiSettings={aiSettings}
                                    onOpenSettings={openSettings}
                                    covers={covers}
                                    coversLoading={isLoadingCovers}
                                    coversError={coversError}
                                    onReloadCovers={loadCovers}
                                />
                            </Modal>

                            <GameFilters
                                {...filters}
                                showFilters={showFilters}
                                onToggle={() => setShowFilters((value) => !value)}
                                onUpdate={filters.updateFilters}
                                onClear={filters.clearFilters}
                                onSortBy={filters.setSortBy}
                                onToggleSort={filters.toggleSort}
                                resultCount={filters.filteredGames.length}
                                totalCount={games.length}
                            />

                            {isLoading ? (
                                <Loading />
                            ) : error ? (
                                <EmptyState icon="⚠️" title="No se pudo cargar" message={error} actionLabel="Reintentar" onAction={reload} />
                            ) : games.length === 0 ? (
                                <EmptyState icon="🎮" title="Tu colección está vacía" message="Añade tu primer videojuego para empezar a construirla." actionLabel="Añadir juego" onAction={openCreate} />
                            ) : filters.filteredGames.length === 0 ? (
                                <EmptyState icon="🔎" title="Sin resultados" message="Prueba a cambiar o limpiar los filtros." actionLabel="Limpiar filtros" onAction={filters.clearFilters} />
                            ) : (
                                <>
                                    <div className="collection-toolbar">
                                        <div className="flex flex-wrap items-center gap-2 text-xs text-[color:var(--text-3)]">
                                            <Icon name={layout === 'cards' ? 'grid' : 'list'} size={15} />
                                            <span>{filters.filteredGames.length} juegos · página {filters.page} de {Math.max(1, filters.totalPages)}</span>
                                        </div>
                                        <div className="view-switch" role="group" aria-label="Vista de la colección">
                                            <button type="button" onClick={() => setLayout('cards')} aria-pressed={layout === 'cards'} className={`view-switch-btn ${layout === 'cards' ? 'view-switch-btn-active' : ''}`}><Icon name="grid" size={14} /> Tarjetas</button>
                                            <button type="button" onClick={() => setLayout('list')} aria-pressed={layout === 'list'} className={`view-switch-btn ${layout === 'list' ? 'view-switch-btn-active' : ''}`}><Icon name="list" size={14} /> Lista</button>
                                        </div>
                                    </div>

                                    {layout === 'cards' ? (
                                        <div className="stagger grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-3 2xl:grid-cols-4">
                                            {filters.currentPageGames.map((game) => (
                                                <GameCard key={game.id} game={game} onClick={openDetails} onEdit={openEdit} onDelete={removeGame} />
                                            ))}
                                        </div>
                                    ) : (
                                        <GameList games={filters.currentPageGames} onClick={openDetails} onEdit={openEdit} onDelete={removeGame} />
                                    )}

                                    <Pagination page={filters.page} totalPages={filters.totalPages} count={filters.filteredGames.length} onPage={filters.setCurrentPage} />
                                </>
                            )}
                        </>
                    ) : view === 'storage' ? (
                        <Suspense fallback={<Loading message="Cargando almacenamiento..." />}>
                            <Storage theme={theme} />
                        </Suspense>
                    ) : (
                        <section aria-labelledby="stats-title" className="animate-fade-up">
                            <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
                                <div>
                                    <p className="eyebrow"><span className="eyebrow-dot" /> Estadísticas</p>
                                    <h1 id="stats-title" className="mt-2 text-3xl font-black tracking-[-0.045em] text-[color:var(--text)] sm:text-4xl">Tu colección <span className="text-gradient">en datos.</span></h1>
                                </div>
                            </div>
                            {games.length ? (
                                <Suspense fallback={<Loading />}>
                                    <Statistics games={games} />
                                </Suspense>
                            ) : (
                                <EmptyState icon="📊" title="Sin estadísticas todavía" message="Añade juegos para empezar a ver datos." actionLabel="Ir a la colección" onAction={() => changeView('collection')} />
                            )}
                        </section>
                    )}
                </main>
            </div>

            <Modal isOpen={detailsOpen} onClose={() => setDetailsOpen(false)} title="Detalle del juego" size="wide" showFooter={false}>
                {selectedGame && <GameDetails game={selectedGame} onEdit={editFromDetails} onClose={() => setDetailsOpen(false)} />}
            </Modal>
            <Modal isOpen={settingsOpen} onClose={() => setSettingsOpen(false)} title="Configuración de IA" showFooter={false}>
                <AiSettings settings={aiSettings} onChange={updateAiSettings} />
            </Modal>
            <Modal isOpen={randomOpen} onClose={() => setRandomOpen(false)} title="Sorpresa" showFooter={false}>
                <RandomGameModal game={randomGame} onReroll={rerollRandom} onPlay={playRandomGame} onOpen={(game) => { setRandomOpen(false); openDetails(game); }} onClose={() => setRandomOpen(false)} />
            </Modal>
        </div>
    );
}

const Loading = ({ message = 'Cargando tu colección...' }) => (
    <div className="loading-state" role="status" aria-live="polite">
        <span className="spinner" aria-hidden="true" />
        <p className="text-sm text-[color:var(--text-2)]">{message}</p>
    </div>
);

const buildPages = (total, current) => {
    if (total <= 7) return Array.from({ length: total }, (_, index) => index + 1);
    const pages = [1];
    const start = Math.max(2, current - 1);
    const end = Math.min(total - 1, current + 1);
    if (start > 2) pages.push('start-ellipsis');
    for (let number = start; number <= end; number += 1) pages.push(number);
    if (end < total - 1) pages.push('end-ellipsis');
    pages.push(total);
    return pages;
};

const Pagination = ({ page, totalPages, count, onPage }) => {
    if (totalPages <= 1) return <p className="pagination-info mt-6">{count} juegos en tu colección</p>;
    return (
        <nav className="pagination" aria-label="Paginación">
            <button type="button" disabled={page === 1} onClick={() => onPage(page - 1)} className="page-btn" aria-label="Página anterior"><Icon name="chevronLeft" size={15} /></button>
            {buildPages(totalPages, page).map((number) => typeof number === 'number' ? (
                <button key={number} type="button" onClick={() => onPage(number)} aria-current={page === number ? 'page' : undefined} className={`page-btn ${page === number ? 'page-btn-active' : ''}`}>{number}</button>
            ) : <span key={number} className="px-1 text-[color:var(--text-3)]">…</span>)}
            <button type="button" disabled={page === totalPages} onClick={() => onPage(page + 1)} className="page-btn" aria-label="Página siguiente"><Icon name="chevronRight" size={15} /></button>
            <span className="pagination-info">{count} juegos · página {page} de {totalPages}</span>
        </nav>
    );
};

Pagination.propTypes = {
    page: PropTypes.number.isRequired,
    totalPages: PropTypes.number.isRequired,
    count: PropTypes.number.isRequired,
    onPage: PropTypes.func.isRequired
};

export default App;
