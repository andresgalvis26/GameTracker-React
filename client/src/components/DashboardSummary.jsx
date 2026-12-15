import PropTypes from 'prop-types';
import Icon from './Icon';
import { getGameProgress, getGameTargetYear } from '../constants/gameOptions';
import { getStatusMeta } from '../utils/gameUi';

const DashboardSummary = ({ stats, currentGame, onOpenGame, onRandom, onAdd, onStatus }) => {
    const metrics = [
        { label: 'Colección', value: stats.total, hint: `${stats.online} online · ${stats.wishlist} deseados`, icon: 'library', tone: 'blue', status: '' },
        { label: 'Completados', value: stats.completed, hint: `${stats.completionRate}% del catálogo jugable`, icon: 'trophy', tone: 'emerald', status: 'Completado' },
        { label: 'Jugando', value: stats.playing, hint: stats.hours > 0 ? `${stats.hours.toLocaleString('es-ES', { maximumFractionDigits: 1 })} h registradas` : 'Nada activo ahora', icon: 'play', tone: 'amber', status: 'Jugando' },
        { label: 'Backlog', value: stats.backlog, hint: `${stats.trackedTotal} juegos jugables`, icon: 'layers', tone: 'violet', status: 'Backlog' }
    ];

    const progress = currentGame ? getGameProgress(currentGame) : null;
    const targetYear = currentGame ? getGameTargetYear(currentGame) : '';
    const statusMeta = currentGame ? getStatusMeta(currentGame.status) : null;

    return (
        <section className="dashboard-grid stagger" aria-label="Resumen de la colección">
            <div className="min-w-0">
                <div className="metric-grid">
                    {metrics.map((metric) => (
                        <button
                            type="button"
                            key={metric.label}
                            onClick={() => onStatus(metric.status)}
                            className={`metric-card tone-${metric.tone} text-left`}
                            aria-label={`Ver ${metric.label}`}
                        >
                            <span className="metric-head">
                                <span className="metric-label">{metric.label}</span>
                                <span className="metric-icon"><Icon name={metric.icon} size={17} /></span>
                            </span>
                            <span className="metric-value">{metric.value}</span>
                            <span className="metric-hint">{metric.hint}</span>
                        </button>
                    ))}
                </div>
                <div className="collection-progress-card">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                            <span className="grid h-8 w-8 place-items-center rounded-lg tone-cyan border border-[color:var(--cyan-border)] bg-[color:var(--cyan-soft)] text-[color:var(--cyan-text)]"><Icon name="sparkles" size={16} /></span>
                            <div>
                                <p className="text-xs font-bold text-[color:var(--text)]">Progreso de la colección jugable</p>
                                <p className="text-[0.68rem] text-[color:var(--text-3)]">{stats.completed} de {stats.trackedTotal} juegos completados · {stats.online} online fuera del cálculo</p>
                            </div>
                        </div>
                        <strong className="text-xl font-black tracking-[-0.04em] text-[color:var(--cyan-text)]">{stats.completionRate}%</strong>
                    </div>
                    <div className="progress-track mt-3 h-2.5">
                        <div className="progress-bar" style={{ width: `${stats.completionRate}%` }} />
                    </div>
                </div>
            </div>

            <article className="featured-game animate-fade-up">
                {currentGame?.imageUrl && (
                    <img src={currentGame.imageUrl} alt="" aria-hidden="true" className="featured-backdrop" onError={(event) => { event.currentTarget.style.display = 'none'; }} />
                )}
                <div className="featured-content">
                    <p className="eyebrow !text-[color:var(--cyan-text)]"><span className="eyebrow-dot" /> Ahora mismo</p>
                    {currentGame ? (
                        <>
                            <div className="mt-3 flex items-end justify-between gap-3 pr-20">
                                <div className="min-w-0">
                                    <h2 className="truncate text-xl font-black tracking-[-0.035em] text-[color:var(--text)]">{currentGame.title}</h2>
                                    <div className="mt-2 flex flex-wrap items-center gap-2">
                                        <span className={`badge ${statusMeta.className}`}><Icon name={statusMeta.icon} size={12} /> {statusMeta.label}</span>
                                        <span className="badge badge-neutral">{currentGame.platform}</span>
                                        {targetYear && <span className="badge badge-neutral">{targetYear}</span>}
                                    </div>
                                </div>
                            </div>
                            {progress !== null && !currentGame.isOnline && (
                                <div className="mt-4">
                                    <div className="flex justify-between text-[0.68rem] text-[color:var(--text-3)]"><span>Progreso actual</span><strong className="text-[color:var(--cyan-text)]">{progress}%</strong></div>
                                    <div className="progress-track mt-1.5 h-2"><div className="progress-bar" style={{ width: `${progress}%` }} /></div>
                                </div>
                            )}
                            <div className="mt-4 flex flex-wrap gap-2">
                                <button type="button" onClick={() => onOpenGame(currentGame)} className="btn btn-primary btn-sm"><Icon name="play" size={14} /> Ver ficha</button>
                                <button type="button" onClick={onRandom} className="btn btn-secondary btn-sm"><Icon name="dice" size={14} /> Sorpresa</button>
                            </div>
                        </>
                    ) : (
                        <>
                            <h2 className="mt-3 text-xl font-black tracking-[-0.035em] text-[color:var(--text)]">Sin partida activa</h2>
                            <p className="mt-2 max-w-sm text-xs leading-6 text-[color:var(--text-2)]">Elige tu próxima aventura en el backlog o deja que el azar decida por ti.</p>
                            <div className="mt-4 flex flex-wrap gap-2">
                                <button type="button" onClick={onRandom} className="btn btn-primary btn-sm"><Icon name="dice" size={14} /> Elegir al azar</button>
                                <button type="button" onClick={onAdd} className="btn btn-secondary btn-sm"><Icon name="plus" size={14} /> Añadir juego</button>
                            </div>
                        </>
                    )}
                </div>
                {currentGame?.imageUrl && <img src={currentGame.imageUrl} alt={`Portada de ${currentGame.title}`} className="featured-cover" onError={(event) => { event.currentTarget.style.display = 'none'; }} />}
            </article>
        </section>
    );
};

DashboardSummary.propTypes = {
    stats: PropTypes.shape({
        total: PropTypes.number.isRequired,
        trackedTotal: PropTypes.number.isRequired,
        online: PropTypes.number.isRequired,
        wishlist: PropTypes.number.isRequired,
        completed: PropTypes.number.isRequired,
        playing: PropTypes.number.isRequired,
        backlog: PropTypes.number.isRequired,
        completionRate: PropTypes.number.isRequired,
        hours: PropTypes.number.isRequired
    }).isRequired,
    currentGame: PropTypes.object,
    onOpenGame: PropTypes.func.isRequired,
    onRandom: PropTypes.func.isRequired,
    onAdd: PropTypes.func.isRequired,
    onStatus: PropTypes.func.isRequired
};

export default DashboardSummary;
