import PropTypes from 'prop-types';
import { getGameProgress, getGameTargetYear } from '../constants/gameOptions';
import { formatDate, formatHours, getStatusMeta } from '../utils/gameUi';
import Icon from './Icon';

const GameDetails = ({ game, onEdit, onClose }) => {
    const hasRating = game.rating !== null && game.rating !== undefined && Number(game.rating) > 0;
    const targetYear = getGameTargetYear(game);
    const progress = getGameProgress(game);
    const status = getStatusMeta(game.status);
    const cover = game.imageUrl || '/android-chrome-192x192.png';

    return (
        <div className="game-detail">
            <header className="detail-hero">
                {game.imageUrl && <img src={game.imageUrl} alt="" aria-hidden="true" className="detail-backdrop" onError={(event) => { event.currentTarget.style.display = 'none'; }} />}
                <div className="detail-hero-inner">
                    <div className="detail-cover">
                        <img src={cover} alt={`Portada de ${game.title}`} onError={(event) => { event.currentTarget.src = '/android-chrome-192x192.png'; }} />
                    </div>
                    <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                            <span className={`badge ${status.className}`}><Icon name={status.icon} size={12} /> {status.label}</span>
                            {game.isOnline && <span className="badge badge-online"><Icon name="globe" size={12} /> Online · fuera del progreso</span>}
                            {game.wishlist && <span className="badge badge-wishlist"><Icon name="bookmark" size={12} /> Lista de deseos</span>}
                            {game.platinated && <span className="badge badge-platinum"><Icon name="trophy" size={12} /> Platino</span>}
                            {game.replayable && <span className="badge badge-replayable"><Icon name="play" size={12} /> Rejugable</span>}
                            <span className="badge badge-neutral">{game.platform}</span>
                            {game.pcStore && <span className="badge badge-neutral">{game.pcStore}</span>}
                        </div>
                        <h1 className="detail-title">{game.title}</h1>
                        <p className="detail-date">Añadido el {formatDate(game.createdAt)}</p>
                        <div className="detail-metrics">
                            <div>
                                <p className="detail-metric-label">Tu puntuación</p>
                                <p className="detail-metric-value rating">{hasRating ? Number(game.rating).toFixed(1) : '—'}<span className="text-base font-medium text-[color:var(--text-3)]"> /10</span></p>
                            </div>
                            <div>
                                <p className="detail-metric-label">{game.isOnline ? 'Tipo' : game.status === 'Completado' ? 'Completado' : 'Año objetivo'}</p>
                                <p className={`detail-metric-value ${game.isOnline ? 'text-[color:var(--cyan-text)]' : targetYear ? '' : 'text-[color:var(--text-3)]'}`}>{game.isOnline ? 'Online' : targetYear || 'Sin definir'}</p>
                            </div>
                            <div>
                                <p className="detail-metric-label">Tiempo jugado</p>
                                <p className={`detail-metric-value ${Number(game.hoursPlayed) > 0 ? '' : 'text-[color:var(--text-3)]'}`}>{formatHours(game.hoursPlayed)}</p>
                            </div>
                        </div>
                        {progress !== null && !game.isOnline && (
                            <div className="detail-progress">
                                <div className="flex items-center justify-between text-[0.62rem] font-bold uppercase tracking-[0.16em] text-[color:var(--text-3)]">
                                    <span>Progreso</span><span className="text-[color:var(--text)]">{progress}%</span>
                                </div>
                                <div className="progress-track mt-2 h-2.5"><div className="progress-bar" style={{ width: `${progress}%` }} /></div>
                            </div>
                        )}
                    </div>
                </div>
            </header>

            <div className="detail-body">
                {(game.status === 'Completado' && (game.platinated || game.replayable)) && (
                    <section>
                        <p className="detail-section-kicker">Logros personales</p>
                        <h2 className="detail-section-title">Tu experiencia</h2>
                        <div className="mt-3 grid gap-3 sm:grid-cols-2">
                            {game.platinated && <Highlight icon="trophy" title="Juego platinado" text="Conseguiste el 100% de los logros o trofeos." tone="gold" />}
                            {game.replayable && <Highlight icon="play" title="Vale la pena rejugar" text="Lo volverías a jugar en el futuro." tone="violet" />}
                        </div>
                    </section>
                )}

                <section>
                    <p className="detail-section-kicker">Notas personales</p>
                    <h2 className="detail-section-title">Sobre este juego</h2>
                    {game.description ? (
                        <p className="detail-note">{game.description}</p>
                    ) : (
                        <p className="detail-note detail-note-empty">Todavía no has añadido una descripción.</p>
                    )}
                </section>

                <section>
                    <p className="detail-section-kicker">Resumen</p>
                    <h2 className="detail-section-title">Información del juego</h2>
                    <div className="detail-info-grid">
                        <Info label="Estado" value={status.label} />
                        <Info label="Tipo" value={game.isOnline ? 'Online' : 'Local / campaña'} />
                        <Info label="Rating" value={hasRating ? `${Number(game.rating).toFixed(1)} / 10` : 'Sin puntuar'} />
                        <Info label="Horas" value={formatHours(game.hoursPlayed)} />
                        <Info label="Progreso" value={progress !== null ? (game.isOnline ? 'No aplica' : `${progress}%`) : 'Sin registrar'} />
                        <Info label={game.isOnline ? 'Seguimiento' : game.status === 'Completado' ? 'Año completado' : 'Año objetivo'} value={game.isOnline ? 'Excluido del progreso' : targetYear ? String(targetYear) : 'Sin definir'} />
                        {Array.isArray(game.genres) && game.genres.length > 0 && (
                            <div className="detail-info col-span-2 sm:col-span-2">
                                <p className="detail-info-label">Géneros</p>
                                <div className="mt-1.5 flex flex-wrap gap-1.5">
                                    {game.genres.map((genre) => <span key={genre} className="genre-tag">{genre}</span>)}
                                </div>
                            </div>
                        )}
                    </div>
                </section>

                <div className="detail-footer">
                    <button type="button" onClick={onClose} className="btn btn-secondary btn-sm">Cerrar</button>
                    <button type="button" onClick={() => onEdit(game)} className="btn btn-primary btn-sm"><Icon name="edit" size={14} /> Editar juego</button>
                </div>
            </div>
        </div>
    );
};

const Highlight = ({ icon, title, text, tone }) => (
    <div className={`detail-highlight tone-${tone}`}>
        <span className="detail-highlight-icon"><Icon name={icon} size={18} /></span>
        <div>
            <h3 className="detail-highlight-title">{title}</h3>
            <p className="detail-highlight-text">{text}</p>
        </div>
    </div>
);

const Info = ({ label, value }) => (
    <div className="detail-info">
        <p className="detail-info-label">{label}</p>
        <p className="detail-info-value">{value}</p>
    </div>
);

Highlight.propTypes = { icon: PropTypes.string.isRequired, title: PropTypes.string.isRequired, text: PropTypes.string.isRequired, tone: PropTypes.string.isRequired };
Info.propTypes = { label: PropTypes.string.isRequired, value: PropTypes.string.isRequired };
GameDetails.propTypes = { game: PropTypes.object.isRequired, onEdit: PropTypes.func.isRequired, onClose: PropTypes.func.isRequired };

export default GameDetails;
