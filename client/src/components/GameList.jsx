import PropTypes from 'prop-types';
import { getGameProgress, getGameTargetYear } from '../constants/gameOptions';
import { formatDate, formatHours, getStatusMeta } from '../utils/gameUi';
import Icon from './Icon';

const GameList = ({ games, onClick, onEdit, onDelete }) => (
    <div className="table-shell animate-fade-up">
        <table className="data-table">
            <caption className="sr-only">Lista de juegos de la colección</caption>
            <thead>
                <tr>
                    <th scope="col">Juego</th>
                    <th scope="col">Plataforma</th>
                    <th scope="col">Estado</th>
                    <th scope="col">Progreso</th>
                    <th scope="col">Rating</th>
                    <th scope="col">Año</th>
                    <th scope="col">Acciones</th>
                </tr>
            </thead>
            <tbody>
                {games.map((game) => {
                    const status = getStatusMeta(game.status);
                    const progress = getGameProgress(game);
                    const targetYear = getGameTargetYear(game);
                    return (
                        <tr key={game.id}>
                            <td>
                                <div className="table-game">
                                    <div className="table-cover">
                                        <img src={game.imageUrl || '/android-chrome-192x192.png'} alt="" loading="lazy" decoding="async" onError={(event) => { event.currentTarget.src = '/android-chrome-192x192.png'; }} />
                                    </div>
                                    <div className="min-w-0">
                                        <button type="button" className="table-title-btn" onClick={() => onClick(game)}>{game.title}</button>
                                        <p className="table-subtext">
                                            {Array.isArray(game.genres) && game.genres.length > 0 ? game.genres.slice(0, 2).join(' · ') : formatDate(game.createdAt)}
                                        </p>
                                    </div>
                                </div>
                            </td>
                            <td><span className="platform-pill">{game.platform}</span></td>
                            <td>
                                <span className={`badge ${status.className}`}><Icon name={status.icon} size={12} /> {status.label}</span>
                            </td>
                            <td>
                                {progress !== null && !game.isOnline ? (
                                    <div className="table-progress">
                                        <div className="flex justify-between text-[0.64rem] text-[color:var(--text-3)]"><span>Progreso</span><strong className="text-[color:var(--cyan-text)]">{progress}%</strong></div>
                                        <div className="progress-track mt-1 h-1.5"><div className="progress-bar" style={{ width: `${progress}%` }} /></div>
                                    </div>
                                ) : (
                                    <span className="text-xs text-[color:var(--text-3)]">{game.isOnline ? 'Online' : formatHours(game.hoursPlayed)}</span>
                                )}
                            </td>
                            <td><span className="table-rating">{game.rating ? `${Number(game.rating).toFixed(1)}/10` : '—'}</span></td>
                            <td><span className="table-year">{targetYear || '—'}</span></td>
                            <td>
                                <div className="table-actions">
                                    <button type="button" onClick={() => onEdit(game)} className="icon-btn icon-btn-xs" aria-label={`Editar ${game.title}`} title="Editar"><Icon name="edit" size={14} /></button>
                                    <button type="button" onClick={() => onDelete(game)} className="icon-btn icon-btn-xs icon-btn-danger" aria-label={`Eliminar ${game.title}`} title="Eliminar"><Icon name="trash" size={14} /></button>
                                </div>
                            </td>
                        </tr>
                    );
                })}
            </tbody>
        </table>
    </div>
);

GameList.propTypes = {
    games: PropTypes.array.isRequired,
    onClick: PropTypes.func.isRequired,
    onEdit: PropTypes.func.isRequired,
    onDelete: PropTypes.func.isRequired
};

export default GameList;
