import { formatGB, getDriveTypeMeta, summarizeDrive, summarizeStorage } from '../constants/storageOptions';
import { useStorage } from '../hooks/useStorage';
import Icon from './Icon';

const StorageStats = () => {
    const { drives, games, isLoading, error } = useStorage();

    // Si la API falla o no hay almacenamiento registrado, Estadísticas sigue solo con los juegos.
    if (isLoading || error) return null;

    const summary = summarizeStorage(drives, games);
    const hasData = drives.length > 0 && (summary.configuredDrives > 0 || games.length > 0);
    if (!hasData) return null;

    return (
        <section className="stats-storage animate-fade-up" aria-labelledby="stats-storage-title">
            <div className="stats-storage-head">
                <div className="min-w-0">
                    <p className="eyebrow"><span className="eyebrow-dot" /> Almacenamiento</p>
                    <h3 id="stats-storage-title" className="stats-storage-title">Tus discos en cifras</h3>
                    <p className="stats-storage-subtitle">
                        {summary.totalGames} {summary.totalGames === 1 ? 'juego registrado' : 'juegos registrados'}
                        {' · '}{formatGB(summary.occupiedGB)} ocupados
                        {summary.configuredDrives > 0
                            ? ` · ${formatGB(summary.freeGB)} libres en ${summary.configuredDrives} ${summary.configuredDrives === 1 ? 'disco configurado' : 'discos configurados'}`
                            : ' · capacidad sin configurar'}
                    </p>
                </div>
                <div className="stats-storage-badges">
                    <span className="badge storage-status-instalado"><Icon name="check" size={11} /> {summary.installedGames} instalados</span>
                    <span className="badge storage-status-descargando"><Icon name="download" size={11} /> {summary.downloadingGames} descargando</span>
                    <span className="badge storage-status-pendiente"><Icon name="clock" size={11} /> {summary.pendingGames} pendientes</span>
                </div>
            </div>

            <div className="stats-storage-grid">
                {drives.map((drive) => {
                    const meta = getDriveTypeMeta(drive.type);
                    const driveSummary = summarizeDrive(drive, games);
                    const configured = driveSummary.usableGB !== null;
                    const barClass = driveSummary.overflowGB > 0 || driveSummary.usedPercent >= 90
                        ? 'storage-bar-danger'
                        : driveSummary.usedPercent >= 75 ? 'storage-bar-warn' : '';

                    return (
                        <article key={drive.id} className={`stats-storage-drive tone-${meta.tone}`}>
                            <div className="stats-storage-drive-head">
                                <span className="stats-storage-drive-icon"><Icon name={meta.icon} size={16} /></span>
                                <div className="min-w-0 flex-1">
                                    <p className="stats-storage-drive-name" title={drive.name}>{drive.name}</p>
                                    <p className="stats-storage-drive-type">{meta.label}</p>
                                </div>
                                {configured ? (
                                    <strong className="stats-storage-drive-percent">{driveSummary.usedPercent}%</strong>
                                ) : (
                                    <span className="badge badge-neutral">Sin configurar</span>
                                )}
                            </div>

                            {configured ? (
                                <>
                                    <div
                                        className={`progress-track storage-bar stats-storage-bar ${barClass}`}
                                        role="progressbar"
                                        aria-label={`Ocupación de ${drive.name}`}
                                        aria-valuemin="0"
                                        aria-valuemax="100"
                                        aria-valuenow={driveSummary.usedPercent}
                                    >
                                        <div className="progress-bar" style={{ width: `${driveSummary.usedPercent}%` }} />
                                    </div>
                                    <p className="stats-storage-drive-meta">
                                        <span><strong>{formatGB(driveSummary.occupiedGB)}</strong> de {formatGB(driveSummary.usableGB)}</span>
                                        {driveSummary.overflowGB > 0 ? (
                                            <span className="text-[color:var(--rose-text)]">Excede {formatGB(driveSummary.overflowGB)}</span>
                                        ) : (
                                            <span>{formatGB(driveSummary.freeGB)} libres</span>
                                        )}
                                    </p>
                                </>
                            ) : (
                                <p className="stats-storage-drive-meta">
                                    <span>{formatGB(driveSummary.occupiedGB)} ocupados · configura la capacidad en Almacenamiento</span>
                                </p>
                            )}
                        </article>
                    );
                })}
            </div>
        </section>
    );
};

export default StorageStats;
