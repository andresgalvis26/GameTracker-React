import PropTypes from 'prop-types';
import { getGameProgress, getGameTargetYear } from '../constants/gameOptions';
import { formatDate, formatHours, getStatusMeta } from '../utils/gameUi';
import Icon from './Icon';

const GameCard = ({ game, onDelete, onClick, onEdit }) => {
    const targetYear = getGameTargetYear(game);
    const progress = getGameProgress(game);
    const showProgress = progress !== null && !game.isOnline;
    const status = getStatusMeta(game.status);
    const cover = game.imageUrl || '/android-chrome-192x192.png';

    return (
        <article className="game-card" aria-labelledby={`game-${game.id}`}>
            <button type="button" onClick={() => onClick(game)} className="game-cover-button" aria-label={`Ver detalles de ${game.title}`}>
                <div className="game-cover">
                    <img
                        src={cover}
                        alt={`Portada de ${game.title}`}
                        loading="lazy"
                        decoding="async"
                        onError={(event) => { event.currentTarget.src = '/android-chrome-192x192.png'; }}
                    />
                    <div className="game-cover-top">
                        <span className={`badge-on-media ${status.className}`}>
                            <Icon name={status.icon} size={12} /> {status.label}
                        </span>
                        <span className="game-cover-badges">
                            {game.wishlist && <span className="badge-on-media badge-wishlist"><Icon name="bookmark" size={11} /> Deseado</span>}
                            {game.isOnline && <span className="badge-on-media badge-online"><Icon name="globe" size={11} /> Online</span>}
                            {game.platinated && <span className="badge-on-media badge-platinum"><Icon name="trophy" size={11} /> Platino</span>}
                            {game.replayable && <span className="badge-on-media badge-replayable"><Icon name="play" size={11} /> Rejugable</span>}
                        </span>
                    </div>
                    <div className="game-cover-bottom">
                        {showProgress && progress > 0 ? (
                            <span className="game-progress-chip"><Icon name="chart" size={12} /> {progress}%</span>
                        ) : <span />}
                        {game.rating > 0 && (
                            <span className="game-rating" aria-label={`Puntuación ${Number(game.rating).toFixed(1)} de 10`}>
                                <Icon name="star" size={12} /> {Number(game.rating).toFixed(1)}<small>/10</small>
                            </span>
                        )}
                    </div>
                    {showProgress && (
                        <div className="game-cover-progress" aria-hidden="true">
                            <span style={{ width: `${progress}%` }} />
                        </div>
                    )}
                </div>
            </button>

            <div className="game-card-body">
                <div className="game-card-title-row">
                    <h2 id={`game-${game.id}`} className="game-card-title">
                        <button type="button" className="game-card-title-btn" onClick={() => onClick(game)}>{game.title}</button>
                    </h2>
                    <span className="platform-pill">{game.platform}</span>
                </div>

                {Array.isArray(game.genres) && game.genres.length > 0 && (
                    <div className="genre-row">
                        {game.genres.slice(0, 3).map((genre) => <span key={genre} className="genre-tag">{genre}</span>)}
                    </div>
                )}

                {showProgress && (
                    <div className="game-card-progress">
                        <div className="game-card-progress-label"><span>Progreso</span><strong className="text-[color:var(--cyan-text)]">{progress}%</strong></div>
                        <div className="progress-track h-1.5"><div className="progress-bar" style={{ width: `${progress}%` }} /></div>
                    </div>
                )}

                <div className="game-meta-grid">
                    <div>
                        <span className="game-meta-label">{game.isOnline ? 'Tipo' : game.status === 'Completado' ? 'Completado' : 'Año objetivo'}</span>
                        <span className={`game-meta-value ${game.isOnline ? 'cyan' : targetYear ? 'accent' : 'muted'}`}>
                            {game.isOnline ? 'Online' : targetYear || 'Sin definir'}
                        </span>
                    </div>
                    <div className="text-right">
                        <span className="game-meta-label">{Number(game.hoursPlayed) > 0 ? 'Horas' : 'Añadido'}</span>
                        <span className="game-meta-value muted">
                            {Number(game.hoursPlayed) > 0 ? formatHours(game.hoursPlayed) : formatDate(game.createdAt)}
                        </span>
                    </div>
                </div>
            </div>

            <div className="game-card-actions">
                <button type="button" onClick={() => onEdit(game)} className="btn btn-secondary btn-sm" aria-label={`Editar ${game.title}`}>
                    <Icon name="edit" size={14} /> Editar
                </button>
                <button type="button" onClick={() => onDelete(game)} className="btn btn-danger btn-sm" aria-label={`Eliminar ${game.title}`}>
                    <Icon name="trash" size={14} /> Eliminar
                </button>
            </div>
        </article>
    );
};

GameCard.propTypes = {
    game: PropTypes.object.isRequired,
    onDelete: PropTypes.func.isRequired,
    onClick: PropTypes.func.isRequired,
    onEdit: PropTypes.func.isRequired
};

export default GameCard;
