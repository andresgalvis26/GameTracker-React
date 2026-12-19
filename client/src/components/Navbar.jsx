import { useRef, useState } from 'react';
import PropTypes from 'prop-types';
import { APP_VERSION } from '../constants/appMeta';
import Icon from './Icon';

const GoalEditor = ({ id, formId, yearGoal, completedThisYear, goalDraft, setGoalDraft, onSave, onClear, onEscape }) => {
    const goalPercent = yearGoal ? Math.min(100, Math.round((completedThisYear / yearGoal) * 100)) : 0;
    return (
        <form id={formId} onSubmit={onSave} onKeyDown={(event) => { if (event.key === 'Escape') { event.preventDefault(); onEscape(); } }} className="mt-3 rounded-xl border border-[color:var(--border)] bg-[color:var(--surface-2)] p-3">
            <div className="flex items-center justify-between gap-2">
                <label htmlFor={id} className="text-[0.68rem] font-bold uppercase tracking-[0.12em] text-violet-300">
                    Meta {new Date().getFullYear()}
                </label>
                <span className="text-[0.68rem] text-[color:var(--text-3)]">{completedThisYear}{yearGoal ? `/${yearGoal}` : ''}</span>
            </div>
            <input
                id={id}
                type="number"
                min="1"
                max="999"
                value={goalDraft}
                onChange={(event) => setGoalDraft(event.target.value)}
                placeholder="Ej. 12 juegos"
                className="field mt-2 py-2 text-xs"
            />
            {yearGoal > 0 && (
                <div className="progress-track mt-3 h-1.5">
                    <div className="progress-bar progress-bar-violet" style={{ width: `${goalPercent}%` }} />
                </div>
            )}
            <div className="mt-3 flex gap-2">
                <button type="submit" className="btn btn-primary btn-sm flex-1">Guardar</button>
                <button type="button" onClick={onClear} className="btn btn-secondary btn-sm">Quitar</button>
            </div>
        </form>
    );
};

const Navbar = ({
    totalGames, trackedTotal, gamesCompleted, gamesPlaying, gamesBacklog,
    theme, onToggleTheme, onOpenSettings, onLogout,
    yearGoal = null, completedThisYear = 0, onSetYearGoal,
    activeView = 'collection', onChangeView
}) => {
    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const [goalDraft, setGoalDraft] = useState('');
    const [isGoalOpen, setIsGoalOpen] = useState(false);
    const menuButtonRef = useRef(null);
    const desktopGoalButtonRef = useRef(null);
    const mobileGoalButtonRef = useRef(null);
    const closeGoal = () => {
        setIsGoalOpen(false);
        requestAnimationFrame(() => {
            const candidates = [desktopGoalButtonRef.current, mobileGoalButtonRef.current, menuButtonRef.current];
            candidates.find((element) => element?.getClientRects().length)?.focus();
        });
    };

    const completionPercentage = trackedTotal === 0 ? 0 : Math.round((gamesCompleted / trackedTotal) * 100);

    const toggleGoal = () => {
        setGoalDraft(yearGoal ? String(yearGoal) : '');
        setIsGoalOpen((open) => !open);
    };

    const saveGoal = (event) => {
        event.preventDefault();
        const value = Number(goalDraft);
        onSetYearGoal(Number.isFinite(value) && value > 0 ? Math.floor(value) : null);
        closeGoal();
    };

    const clearGoal = () => {
        onSetYearGoal(null);
        closeGoal();
    };

    const cycleView = (nextView) => {
        onChangeView(nextView);
        setIsMenuOpen(false);
    };

    return (
        <>
            <aside className="sidebar" aria-label="Navegación principal">
                <div className="sidebar-brand">
                    <div className="brand-mark"><img src="/android-chrome-192x192.png" alt="" width="42" height="42" /></div>
                    <div className="min-w-0">
                        <div className="flex items-center gap-2">
                            <p className="sidebar-title">GameTracker</p>
                            <span className="app-version-badge" title={`Versión instalada ${APP_VERSION}`}>v{APP_VERSION}</span>
                        </div>
                        <p className="sidebar-subtitle">Colección y progreso</p>
                    </div>
                </div>

                <div className="flex-1 space-y-5">
                    <div>
                        <p className="sidebar-section-label">Espacio de trabajo</p>
                        <nav className="space-y-1" aria-label="Vistas">
                            <button type="button" onClick={() => onChangeView('collection')} className={`nav-item ${activeView === 'collection' ? 'nav-item-active' : ''}`} aria-current={activeView === 'collection' ? 'page' : undefined}>
                                <span className="nav-item-icon"><Icon name="library" size={18} /></span>
                                Mi colección
                                <span className="nav-item-badge">{totalGames}</span>
                            </button>
                            <button type="button" onClick={() => onChangeView('storage')} className={`nav-item ${activeView === 'storage' ? 'nav-item-active' : ''}`} aria-current={activeView === 'storage' ? 'page' : undefined}>
                                <span className="nav-item-icon"><Icon name="drive" size={18} /></span>
                                Almacenamiento
                            </button>
                            <button type="button" onClick={() => onChangeView('statistics')} className={`nav-item ${activeView === 'statistics' ? 'nav-item-active' : ''}`} aria-current={activeView === 'statistics' ? 'page' : undefined}>
                                <span className="nav-item-icon"><Icon name="chart" size={18} /></span>
                                Estadísticas
                            </button>
                        </nav>
                    </div>

                    <div className="sidebar-card">
                        <div className="flex items-center justify-between gap-2">
                            <div>
                                <p className="sidebar-section-label !m-0 !px-0">Progreso jugable</p>
                                <p className="mt-1 text-[0.68rem] text-[color:var(--text-3)]">{gamesCompleted} de {trackedTotal} completados</p>
                            </div>
                            <span className="text-2xl font-black tracking-[-0.05em] text-[color:var(--accent)]">{completionPercentage}%</span>
                        </div>
                        <div className="progress-track mt-3" role="progressbar" aria-label="Progreso jugable" aria-valuemin="0" aria-valuemax="100" aria-valuenow={completionPercentage}>
                            <div className="progress-bar" style={{ width: `${completionPercentage}%` }} />
                        </div>
                        <div className="sidebar-stat-grid mt-3">
                            <div className="sidebar-stat"><p className="sidebar-stat-value">{totalGames}</p><p className="sidebar-stat-label">Total</p></div>
                            <div className="sidebar-stat"><p className="sidebar-stat-value text-[color:var(--emerald-text)]">{gamesPlaying}</p><p className="sidebar-stat-label">Jugando</p></div>
                            <div className="sidebar-stat"><p className="sidebar-stat-value text-[color:var(--amber-text)]">{gamesBacklog}</p><p className="sidebar-stat-label">Backlog</p></div>
                            <div className="sidebar-stat"><p className="sidebar-stat-value text-[color:var(--cyan-text)]">{gamesCompleted}</p><p className="sidebar-stat-label">Completados</p></div>
                        </div>
                    </div>

                    <div className="sidebar-card">
                        <div className="flex items-center justify-between gap-2">
                            <div>
                                <p className="sidebar-section-label !m-0 !px-0">Meta anual</p>
                                <p className="mt-1 text-[0.7rem] text-[color:var(--text-2)]">{completedThisYear} completados en {new Date().getFullYear()}</p>
                            </div>
                            <button ref={desktopGoalButtonRef} type="button" onClick={toggleGoal} className="icon-btn icon-btn-xs" aria-label="Editar meta anual" aria-expanded={isGoalOpen} aria-controls="goal-editor-desktop">
                                <Icon name="target" size={15} />
                            </button>
                        </div>
                        {isGoalOpen && <GoalEditor id="year-goal-desktop" formId="goal-editor-desktop" yearGoal={yearGoal} completedThisYear={completedThisYear} goalDraft={goalDraft} setGoalDraft={setGoalDraft} onSave={saveGoal} onClear={clearGoal} onEscape={closeGoal} />}
                    </div>
                </div>

                <div className="space-y-2 border-t border-line pt-4">
                    <div className="grid grid-cols-2 gap-2">
                        <button type="button" onClick={onOpenSettings} className="btn btn-secondary btn-sm" aria-label="Configuración de IA" title="Configuración de IA">
                            <Icon name="settings" size={15} /> IA
                        </button>
                        <button type="button" onClick={onToggleTheme} className="btn btn-secondary btn-sm" aria-label={theme === 'dark' ? 'Activar modo claro' : 'Activar modo oscuro'} title={theme === 'dark' ? 'Modo claro' : 'Modo oscuro'}>
                            <Icon name={theme === 'dark' ? 'sun' : 'moon'} size={15} /> {theme === 'dark' ? 'Claro' : 'Oscuro'}
                        </button>
                    </div>
                    <button type="button" onClick={onLogout} className="btn btn-ghost btn-sm w-full justify-start text-[color:var(--rose-text)]">
                        <Icon name="logout" size={15} /> Cerrar sesión
                    </button>
                </div>
            </aside>

            <header className="mobile-header lg:hidden">
                <div className="flex min-w-0 items-center gap-2.5">
                    <div className="brand-mark !h-9 !w-9 !rounded-xl"><img src="/android-chrome-192x192.png" alt="" width="36" height="36" /></div>
                    <div className="min-w-0">
                        <p className="truncate text-sm font-black tracking-[-0.02em] text-[color:var(--text)]">GameTracker <span className="app-version-badge app-version-badge-mobile">v{APP_VERSION}</span></p>
                        <p className="truncate text-[0.6rem] uppercase tracking-[0.12em] text-[color:var(--text-3)]">Colección y progreso</p>
                    </div>
                </div>
                <div className="flex items-center gap-1.5">
                    <button type="button" onClick={onToggleTheme} className="icon-btn icon-btn-xs" aria-label={theme === 'dark' ? 'Activar modo claro' : 'Activar modo oscuro'}>
                        <Icon name={theme === 'dark' ? 'sun' : 'moon'} size={15} />
                    </button>
                    <button ref={menuButtonRef} type="button" onClick={() => setIsMenuOpen((open) => !open)} className="icon-btn icon-btn-xs" aria-expanded={isMenuOpen} aria-controls="mobile-menu" aria-label={isMenuOpen ? 'Cerrar menú' : 'Abrir menú'}>
                        <Icon name={isMenuOpen ? 'close' : 'menu'} size={16} />
                    </button>
                </div>
            </header>

            {isMenuOpen && (
                <div id="mobile-menu" className="mobile-menu lg:hidden" onKeyDown={(event) => { if (event.key === 'Escape') { setIsMenuOpen(false); requestAnimationFrame(() => menuButtonRef.current?.focus()); } }}>
                    <div className="grid grid-cols-2 gap-2">
                        <div className="surface-inset rounded-xl p-3"><p className="text-lg font-black text-[color:var(--accent)]">{totalGames}</p><p className="text-[0.62rem] text-[color:var(--text-3)]">Total de juegos</p></div>
                        <div className="surface-inset rounded-xl p-3"><p className="text-lg font-black text-[color:var(--emerald-text)]">{gamesCompleted}</p><p className="text-[0.62rem] text-[color:var(--text-3)]">Completados</p></div>
                        <div className="surface-inset rounded-xl p-3"><p className="text-lg font-black text-[color:var(--cyan-text)]">{gamesPlaying}</p><p className="text-[0.62rem] text-[color:var(--text-3)]">Jugando</p></div>
                        <div className="surface-inset rounded-xl p-3"><p className="text-lg font-black text-[color:var(--amber-text)]">{gamesBacklog}</p><p className="text-[0.62rem] text-[color:var(--text-3)]">Backlog</p></div>
                    </div>
                    <div className="mt-3 rounded-xl border border-line bg-[color:var(--surface-2)] p-3">
                        <div className="flex items-center justify-between text-xs"><span className="text-[color:var(--text-2)]">Progreso jugable</span><strong className="text-[color:var(--accent)]">{completionPercentage}%</strong></div>
                        <div className="progress-track mt-2" role="progressbar" aria-label="Progreso jugable" aria-valuemin="0" aria-valuemax="100" aria-valuenow={completionPercentage}><div className="progress-bar" style={{ width: `${completionPercentage}%` }} /></div>
                    </div>
                    <div className="mt-3 rounded-xl border border-line bg-[color:var(--surface-2)] p-3">
                        <div className="flex items-center justify-between gap-2">
                            <div><p className="text-[0.64rem] font-bold uppercase tracking-[0.12em] text-violet-300">Meta {new Date().getFullYear()}</p><p className="mt-1 text-xs text-[color:var(--text-2)]">{completedThisYear}{yearGoal ? `/${yearGoal}` : ''} completados</p></div>
                            <button ref={mobileGoalButtonRef} type="button" onClick={toggleGoal} className="icon-btn icon-btn-xs" aria-label="Editar meta anual" aria-expanded={isGoalOpen} aria-controls="goal-editor-mobile"><Icon name="target" size={15} /></button>
                        </div>
                        {isGoalOpen && <GoalEditor id="year-goal-mobile" formId="goal-editor-mobile" yearGoal={yearGoal} completedThisYear={completedThisYear} goalDraft={goalDraft} setGoalDraft={setGoalDraft} onSave={saveGoal} onClear={clearGoal} onEscape={closeGoal} />}
                    </div>
                    <div className="mt-3 grid grid-cols-2 gap-2">
                        <button type="button" onClick={() => { setIsMenuOpen(false); onOpenSettings(); }} className="btn btn-secondary btn-sm"><Icon name="settings" size={15} /> IA</button>
                        <button type="button" onClick={() => { setIsMenuOpen(false); onLogout(); }} className="btn btn-danger btn-sm"><Icon name="logout" size={15} /> Salir</button>
                    </div>
                </div>
            )}

            <nav className="mobile-bottom-nav lg:hidden" aria-label="Navegación inferior">
                <button type="button" onClick={() => cycleView('collection')} className={`mobile-nav-item ${activeView === 'collection' ? 'mobile-nav-item-active' : ''}`} aria-current={activeView === 'collection' ? 'page' : undefined}>
                    <Icon name="library" size={17} /> Colección
                </button>
                <button type="button" onClick={() => cycleView('storage')} className={`mobile-nav-item ${activeView === 'storage' ? 'mobile-nav-item-active' : ''}`} aria-current={activeView === 'storage' ? 'page' : undefined} aria-label="Almacenamiento">
                    <Icon name="drive" size={17} /> Almacén
                </button>
                <button type="button" onClick={() => cycleView('statistics')} className={`mobile-nav-item ${activeView === 'statistics' ? 'mobile-nav-item-active' : ''}`} aria-current={activeView === 'statistics' ? 'page' : undefined}>
                    <Icon name="chart" size={17} /> Estadísticas
                </button>
            </nav>
        </>
    );
};

GoalEditor.propTypes = {
    id: PropTypes.string.isRequired,
    formId: PropTypes.string.isRequired,
    yearGoal: PropTypes.number,
    completedThisYear: PropTypes.number.isRequired,
    goalDraft: PropTypes.string.isRequired,
    setGoalDraft: PropTypes.func.isRequired,
    onSave: PropTypes.func.isRequired,
    onClear: PropTypes.func.isRequired,
    onEscape: PropTypes.func.isRequired
};

Navbar.propTypes = {
    totalGames: PropTypes.number.isRequired,
    trackedTotal: PropTypes.number.isRequired,
    gamesCompleted: PropTypes.number.isRequired,
    gamesPlaying: PropTypes.number.isRequired,
    gamesBacklog: PropTypes.number.isRequired,
    theme: PropTypes.oneOf(['dark', 'light']).isRequired,
    onToggleTheme: PropTypes.func.isRequired,
    onOpenSettings: PropTypes.func.isRequired,
    onLogout: PropTypes.func.isRequired,
    yearGoal: PropTypes.number,
    completedThisYear: PropTypes.number,
    onSetYearGoal: PropTypes.func.isRequired,
    activeView: PropTypes.string,
    onChangeView: PropTypes.func
};

export default Navbar;
