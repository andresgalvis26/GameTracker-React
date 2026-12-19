import PropTypes from 'prop-types';
import { formatGB, getDriveTypeMeta, getStatusMeta } from '../constants/storageOptions';
import Icon from './Icon';

const StatusTile = ({ status, count, sizeGB }) => {
    const meta = getStatusMeta(status);
    return (
        <div className={`storage-status-tile storage-status-tile-${status.toLowerCase()}`}>
            <span className="storage-status-tile-label">
                <span className="storage-status-dot" aria-hidden="true" />
                {meta.label}
            </span>
            <span className="storage-status-tile-value">{count} · {formatGB(sizeGB)}</span>
        </div>
    );
};

const StorageDriveCard = ({ drive, summary, games, heaviestGameId, hasFilters, onAddGame, onEditDrive, onDeleteDrive, onEditGame, onDeleteGame }) => {
    const typeMeta = getDriveTypeMeta(drive.type);
    const driveName = drive.name.trim().toLowerCase();
    const typeLabel = typeMeta.label.toLowerCase();
    const sameAsType = driveName === typeLabel || driveName.startsWith(typeLabel);
    const typeSubtitle = sameAsType
        ? `Compatible con ${typeMeta.platforms.join(' y ')}`
        : `${typeMeta.label} · ${typeMeta.platforms.join(' / ')}`;
    const configured = summary.usableGB !== null;
    const barClass = summary.overflowGB > 0 || summary.usedPercent >= 90
        ? 'storage-bar-danger'
        : summary.usedPercent >= 75 ? 'storage-bar-warn' : '';
    const isScrollableList = games.length > 6;

    return (
        <article className={`storage-drive tone-${typeMeta.tone}`} aria-labelledby={`storage-drive-${drive.id}`}>
            <header className="storage-drive-head">
                <div className="storage-drive-identity">
                    <span className="storage-drive-icon"><Icon name={typeMeta.icon} size={19} /></span>
                    <div className="min-w-0">
                        <h2 id={`storage-drive-${drive.id}`} className="storage-drive-name">{drive.name}</h2>
                        <p className="storage-drive-type">{typeSubtitle}</p>
                    </div>
                </div>
                <div className="storage-drive-actions">
                    <button type="button" onClick={() => onEditDrive(drive)} className="icon-btn icon-btn-xs" aria-label={`Editar ${drive.name}`} title="Editar disco">
                        <Icon name="edit" size={14} />
                    </button>
                    <button type="button" onClick={() => onDeleteDrive(drive)} className="icon-btn icon-btn-xs icon-btn-danger" aria-label={`Eliminar ${drive.name}`} title="Eliminar disco">
                        <Icon name="trash" size={14} />
                    </button>
                </div>
            </header>

            <div className="storage-usage">
                {configured ? (
                    <>
                        <div className="storage-usage-head">
                            <div className="storage-usage-main">
                                <span className="storage-usage-value">{summary.usedPercent}%</span>
                                <span className="storage-usage-label">ocupado</span>
                            </div>
                            {summary.overflowGB > 0 ? (
                                <span className="badge storage-status-overflow">Excede {formatGB(summary.overflowGB)}</span>
                            ) : (
                                <span className="badge badge-neutral">{formatGB(summary.freeGB)} libres</span>
                            )}
                        </div>
                        <div
                            className={`progress-track storage-bar ${barClass}`}
                            role="progressbar"
                            aria-label={`Ocupación de ${drive.name}`}
                            aria-valuemin="0"
                            aria-valuemax="100"
                            aria-valuenow={summary.usedPercent}
                        >
                            <div className="progress-bar" style={{ width: `${summary.usedPercent}%` }} />
                        </div>
                        <p className="storage-capacity-line">
                            <span><strong>{formatGB(summary.occupiedGB)}</strong> de {formatGB(summary.usableGB)} útiles</span>
                            <span>{formatGB(summary.capacityGB)} totales · {formatGB(summary.reservedGB)} reservados</span>
                        </p>
                    </>
                ) : (
                    <div className="storage-unconfigured">
                        <div className="min-w-0">
                            <p className="storage-unconfigured-title"><Icon name="info" size={14} /> Capacidad sin configurar</p>
                            <p className="storage-unconfigured-text">Añade capacidad total y espacio reservado para ver la ocupación real.</p>
                        </div>
                        <button type="button" onClick={() => onEditDrive(drive)} className="btn btn-secondary btn-sm shrink-0">
                            <Icon name="edit" size={13} /> Configurar
                        </button>
                    </div>
                )}
            </div>

            <div className="storage-status-grid">
                <StatusTile status="Instalado" count={summary.installedGames} sizeGB={summary.installedGB} />
                <StatusTile status="Descargando" count={summary.downloadingGames} sizeGB={summary.downloadingGB} />
                <StatusTile status="Pendiente" count={summary.pendingGames} sizeGB={summary.pendingGB} />
            </div>

            {configured && summary.plannedOverflowGB > 0 && summary.pendingGames > 0 && (
                <div className="storage-note" role="status">
                    <Icon name="info" size={14} className="mt-0.5 shrink-0" />
                    <span>Los pendientes superan la capacidad útil en {formatGB(summary.plannedOverflowGB)}.</span>
                </div>
            )}

            <div className="storage-drive-games">
                <div className="storage-games-head">
                    <div className="storage-games-title-wrap">
                        <h3 className="storage-games-title">Juegos</h3>
                        <span className="storage-games-count">
                            {hasFilters ? `${games.length} de ${summary.totalGames}` : summary.totalGames}
                        </span>
                    </div>
                    <button type="button" onClick={() => onAddGame(drive.id)} className="btn btn-secondary btn-sm">
                        <Icon name="plus" size={14} /> Añadir
                    </button>
                </div>

                {games.length === 0 ? (
                    <div className="storage-games-empty">
                        <span className="storage-games-empty-icon"><Icon name="gamepad" size={17} /></span>
                        <p>{hasFilters && summary.totalGames > 0 ? 'Sin coincidencias con la búsqueda o el filtro.' : 'Todavía no hay juegos en este disco.'}</p>
                    </div>
                ) : (
                    <ul
                        className="storage-game-list"
                        aria-label={`Juegos en ${drive.name}`}
                        tabIndex={isScrollableList ? 0 : undefined}
                    >
                        {games.map((game) => {
                            const statusMeta = getStatusMeta(game.status);
                            return (
                                <li key={game.id} className="storage-game-row">
                                    <span className={`storage-game-dot storage-game-dot-${game.status.toLowerCase()}`} aria-hidden="true" />
                                    <div className="storage-game-main">
                                        <p className="storage-game-title">{game.title}</p>
                                        <div className="storage-game-meta">
                                            <span className="platform-pill">{game.platform}</span>
                                            <span className={`badge storage-status storage-status-${game.status.toLowerCase()}`}>
                                                <Icon name={statusMeta.icon} size={11} /> {statusMeta.label}
                                            </span>
                                            {String(game.id) === String(heaviestGameId) && (
                                                <span className="badge storage-heaviest-badge" title="Juego con mayor tamaño en este disco">
                                                    <Icon name="arrowUpDown" size={10} /> Más pesado
                                                </span>
                                            )}
                                        </div>
                                    </div>
                                    <span className="storage-game-size">{formatGB(game.sizeGB)}</span>
                                    <div className="storage-game-actions">
                                        <button type="button" onClick={() => onEditGame(game)} className="icon-btn icon-btn-xs" aria-label={`Editar ${game.title}`} title="Editar juego">
                                            <Icon name="edit" size={13} />
                                        </button>
                                        <button type="button" onClick={() => onDeleteGame(game)} className="icon-btn icon-btn-xs icon-btn-danger" aria-label={`Eliminar ${game.title}`} title="Eliminar juego">
                                            <Icon name="trash" size={13} />
                                        </button>
                                    </div>
                                </li>
                            );
                        })}
                    </ul>
                )}
            </div>
        </article>
    );
};

StatusTile.propTypes = {
    status: PropTypes.oneOf(['Instalado', 'Descargando', 'Pendiente']).isRequired,
    count: PropTypes.number.isRequired,
    sizeGB: PropTypes.number.isRequired
};

StorageDriveCard.propTypes = {
    drive: PropTypes.shape({
        id: PropTypes.oneOfType([PropTypes.string, PropTypes.number]).isRequired,
        name: PropTypes.string.isRequired,
        type: PropTypes.string.isRequired
    }).isRequired,
    summary: PropTypes.object.isRequired,
    games: PropTypes.array.isRequired,
    heaviestGameId: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
    hasFilters: PropTypes.bool.isRequired,
    onAddGame: PropTypes.func.isRequired,
    onEditDrive: PropTypes.func.isRequired,
    onDeleteDrive: PropTypes.func.isRequired,
    onEditGame: PropTypes.func.isRequired,
    onDeleteGame: PropTypes.func.isRequired
};

export default StorageDriveCard;
