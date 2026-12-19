import { useState } from 'react';
import PropTypes from 'prop-types';
import Swal from 'sweetalert2';
import EmptyState from './EmptyState';
import Icon from './Icon';
import Modal from './Modal';
import StorageDriveCard from './StorageDriveCard';
import StorageDriveForm from './StorageDriveForm';
import StorageGameForm from './StorageGameForm';
import {
    EMPTY_DRIVE_FORM,
    EMPTY_GAME_FORM,
    STORAGE_STATUSES,
    driveToForm,
    filterStorageGames,
    formatGB,
    gameToForm,
    getHeaviestGame,
    getSupportedPlatforms,
    sortStorageGames,
    summarizeDrive,
    summarizeStorage
} from '../constants/storageOptions';
import { useStorage } from '../hooks/useStorage';
import { apiErrorText } from '../utils/apiErrors';

const Storage = ({ theme = 'dark' }) => {
    const {
        drives, games, isLoading, isSaving, error, reload,
        addDrive, updateDrive, deleteDrive, seedDefaultDrives,
        addGame, updateGame, deleteGame
    } = useStorage();
    const [search, setSearch] = useState('');
    const [statusFilter, setStatusFilter] = useState('');
    const [sortBy, setSortBy] = useState('default');
    const [sortOrder, setSortOrder] = useState('desc');
    const [driveModalOpen, setDriveModalOpen] = useState(false);
    const [editingDriveId, setEditingDriveId] = useState(null);
    const [driveForm, setDriveForm] = useState(EMPTY_DRIVE_FORM);
    const [gameModalOpen, setGameModalOpen] = useState(false);
    const [editingGameId, setEditingGameId] = useState(null);
    const [gameForm, setGameForm] = useState(EMPTY_GAME_FORM);

    const alertBase = theme === 'light'
        ? { background: '#ffffff', color: '#0f172a', confirmButtonColor: '#2563eb' }
        : { background: '#0f172a', color: '#f4f7ff', confirmButtonColor: '#5b7cfa' };

    const summary = summarizeStorage(drives, games);
    const filteredGames = filterStorageGames(games, { search, status: statusFilter });
    const hasFilters = Boolean(search.trim() || statusFilter);
    const editingDrive = drives.find((drive) => drive.id === editingDriveId) || null;
    const editingGame = games.find((game) => game.id === editingGameId) || null;

    const clearFilters = () => {
        setSearch('');
        setStatusFilter('');
    };

    const handleSizeSort = () => {
        if (sortBy !== 'size') {
            setSortBy('size');
            setSortOrder('desc');
        } else {
            setSortOrder((current) => (current === 'desc' ? 'asc' : 'desc'));
        }
    };

    const openCreateDrive = () => {
        setEditingDriveId(null);
        setDriveForm(EMPTY_DRIVE_FORM);
        setDriveModalOpen(true);
    };

    const openEditDrive = (drive) => {
        setEditingDriveId(drive.id);
        setDriveForm(driveToForm(drive));
        setDriveModalOpen(true);
    };

    const closeDriveModal = () => {
        setDriveModalOpen(false);
        setEditingDriveId(null);
        setDriveForm(EMPTY_DRIVE_FORM);
    };

    const submitDrive = async (payload) => {
        const wasEditing = Boolean(editingDriveId);
        try {
            if (wasEditing) await updateDrive(editingDriveId, payload);
            else await addDrive(payload);
            closeDriveModal();
            await Swal.fire({ ...alertBase, title: wasEditing ? 'Disco actualizado' : 'Disco añadido', icon: 'success', timer: 1300, showConfirmButton: false });
        } catch (requestError) {
            await Swal.fire({
                ...alertBase,
                title: 'No se pudo guardar',
                text: apiErrorText(requestError, 'No se pudo guardar el disco.'),
                customClass: { htmlContainer: 'whitespace-pre-line text-left' },
                icon: 'error'
            });
        }
    };

    const removeDrive = async (drive) => {
        const gameCount = games.filter((game) => String(game.driveId) === String(drive.id)).length;
        const result = await Swal.fire({
            ...alertBase,
            title: '¿Eliminar disco?',
            text: gameCount
                ? `Se eliminará "${drive.name}" y sus ${gameCount} ${gameCount === 1 ? 'juego registrado' : 'juegos registrados'}.`
                : `Se eliminará "${drive.name}" del inventario.`,
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#dc2626',
            confirmButtonText: 'Eliminar',
            cancelButtonText: 'Cancelar'
        });
        if (!result.isConfirmed) return;
        try {
            await deleteDrive(drive.id);
            await Swal.fire({ ...alertBase, title: 'Disco eliminado', icon: 'success', timer: 1200, showConfirmButton: false });
        } catch (requestError) {
            await Swal.fire({
                ...alertBase,
                title: 'No se pudo eliminar',
                text: apiErrorText(requestError, 'No se pudo eliminar el disco.'),
                customClass: { htmlContainer: 'whitespace-pre-line text-left' },
                icon: 'error'
            });
        }
    };

    const seedDefaults = async () => {
        try {
            await seedDefaultDrives();
        } catch (requestError) {
            if (requestError?.response?.status === 409) {
                await reload();
                return;
            }
            await Swal.fire({
                ...alertBase,
                title: 'No se pudieron crear los discos',
                text: apiErrorText(requestError, 'No se pudieron crear los discos por defecto.'),
                customClass: { htmlContainer: 'whitespace-pre-line text-left' },
                icon: 'error'
            });
        }
    };

    const emptyGameForm = (driveId = '') => {
        const targetDrive = drives.find((drive) => String(drive.id) === String(driveId)) || drives[0];
        if (!targetDrive) return EMPTY_GAME_FORM;
        const platforms = getSupportedPlatforms(targetDrive);
        return { ...EMPTY_GAME_FORM, driveId: String(targetDrive.id), platform: platforms.includes('PS5') ? 'PS5' : platforms[0] };
    };

    const openCreateGame = (driveId) => {
        if (!drives.length) return;
        setEditingGameId(null);
        setGameForm(emptyGameForm(driveId));
        setGameModalOpen(true);
    };

    const openEditGame = (game) => {
        setEditingGameId(game.id);
        setGameForm(gameToForm(game));
        setGameModalOpen(true);
    };

    const closeGameModal = () => {
        setGameModalOpen(false);
        setEditingGameId(null);
        setGameForm(EMPTY_GAME_FORM);
    };

    const submitGame = async (payload) => {
        const wasEditing = Boolean(editingGameId);
        try {
            if (wasEditing) await updateGame(editingGameId, payload);
            else await addGame(payload);
            closeGameModal();
            await Swal.fire({ ...alertBase, title: wasEditing ? 'Juego actualizado' : 'Juego añadido', icon: 'success', timer: 1300, showConfirmButton: false });
        } catch (requestError) {
            await Swal.fire({
                ...alertBase,
                title: 'No se pudo guardar',
                text: apiErrorText(requestError, 'No se pudo guardar el juego.'),
                customClass: { htmlContainer: 'whitespace-pre-line text-left' },
                icon: 'error'
            });
        }
    };

    const removeGame = async (game) => {
        const result = await Swal.fire({
            ...alertBase,
            title: '¿Eliminar juego?',
            text: `Se eliminará "${game.title}" del registro de almacenamiento.`,
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#dc2626',
            confirmButtonText: 'Eliminar',
            cancelButtonText: 'Cancelar'
        });
        if (!result.isConfirmed) return;
        try {
            await deleteGame(game.id);
            await Swal.fire({ ...alertBase, title: 'Juego eliminado', icon: 'success', timer: 1200, showConfirmButton: false });
        } catch (requestError) {
            await Swal.fire({
                ...alertBase,
                title: 'No se pudo eliminar',
                text: apiErrorText(requestError, 'No se pudo eliminar el juego.'),
                customClass: { htmlContainer: 'whitespace-pre-line text-left' },
                icon: 'error'
            });
        }
    };

    const metrics = [
        {
            label: 'Discos',
            value: drives.length,
            hint: summary.configuredDrives === drives.length && drives.length > 0
                ? 'Capacidades configuradas'
                : `${summary.configuredDrives} de ${drives.length} con capacidad configurada`,
            icon: 'drive',
            tone: 'blue'
        },
        {
            label: 'Juegos registrados',
            value: summary.totalGames,
            hint: `${summary.installedGames} instalados · ${summary.downloadingGames} descargando · ${summary.pendingGames} pendientes`,
            icon: 'library',
            tone: 'violet'
        },
        {
            label: 'Espacio ocupado',
            value: formatGB(summary.occupiedGB),
            hint: summary.usableGB > 0 ? `${summary.usedPercent}% de la capacidad útil` : 'Capacidad útil sin configurar',
            icon: 'chart',
            tone: 'cyan'
        },
        {
            label: 'Espacio libre',
            value: summary.configuredDrives > 0 ? formatGB(summary.freeGB) : '—',
            hint: summary.configuredDrives > 0 ? `${formatGB(summary.reservedGB)} reservados en total` : 'Configura capacidad y reservado',
            icon: 'shield',
            tone: 'emerald'
        }
    ];

    return (
        <section className="storage-page animate-fade-up" aria-labelledby="storage-title">
            <header className="collection-header storage-header !mb-0">
                <div className="min-w-0">
                    <p className="eyebrow"><span className="eyebrow-dot" /> Almacenamiento</p>
                    <h1 id="storage-title" className="collection-title">Tus discos, <span className="text-gradient">bajo control.</span></h1>
                    <p className="collection-subtitle">Controla el espacio real de tu SSD interno PS5, tu SSD NVMe externo y tu HDD de PS4, y qué juegos tienes en cada uno.</p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                    <button type="button" onClick={openCreateDrive} disabled={isLoading || Boolean(error)} className="btn btn-secondary btn-lg">
                        <Icon name="drive" size={17} /> Añadir disco
                    </button>
                    <button
                        type="button"
                        onClick={() => openCreateGame()}
                        disabled={!drives.length || isLoading || Boolean(error)}
                        title={!drives.length ? 'Añade primero un disco' : undefined}
                        className="btn btn-primary btn-lg"
                    >
                        <Icon name="plus" size={18} /> Añadir juego
                    </button>
                </div>
            </header>

            {isLoading ? (
                <div className="loading-state" role="status" aria-live="polite">
                    <span className="spinner" aria-hidden="true" />
                    <p className="text-sm text-[color:var(--text-2)]">Cargando tu almacenamiento...</p>
                </div>
            ) : error ? (
                <EmptyState icon="⚠️" title="No se pudo cargar" message={error} actionLabel="Reintentar" onAction={reload} />
            ) : drives.length === 0 ? (
                <EmptyState
                    icon="💽"
                    title="Aún no tienes discos"
                    message="Crea los tres discos de PlayStation por defecto (SSD interno PS5, SSD NVMe externo y HDD externo PS4) o añade uno manualmente con «Añadir disco»."
                    actionLabel="Crear discos de PlayStation"
                    onAction={seedDefaults}
                />
            ) : (
                <>
                    <div className="metric-grid" role="list" aria-label="Resumen del almacenamiento">
                        {metrics.map((metric) => (
                            <div key={metric.label} role="listitem" className={`metric-card tone-${metric.tone}`}>
                                <span className="metric-head">
                                    <span className="metric-label">{metric.label}</span>
                                    <span className="metric-icon"><Icon name={metric.icon} size={17} /></span>
                                </span>
                                <span className="metric-value">{metric.value}</span>
                                <span className="metric-hint">{metric.hint}</span>
                            </div>
                        ))}
                    </div>

                    <div className="storage-toolbar">
                        <div className="min-w-0">
                            <h2 className="text-lg font-black tracking-[-0.03em] text-[color:var(--text)]">Discos y juegos</h2>
                            <p className="mt-1 text-[0.72rem] text-[color:var(--text-3)]">
                                {games.length ? `${filteredGames.length} de ${games.length} juegos visibles` : 'Sin juegos registrados todavía'}
                            </p>
                        </div>
                        <div className="storage-toolbar-controls">
                            <div className="search-shell storage-search">
                                <Icon name="search" size={14} />
                                <input
                                    id="storage-search"
                                    type="search"
                                    value={search}
                                    onChange={(event) => setSearch(event.target.value)}
                                    placeholder="Buscar juego..."
                                    aria-label="Buscar juego en almacenamiento"
                                    className="field search-input py-2 text-sm"
                                />
                                {search && (
                                    <button type="button" onClick={() => setSearch('')} className="icon-btn icon-btn-xs search-clear" aria-label="Limpiar búsqueda">
                                        <Icon name="close" size={13} />
                                    </button>
                                )}
                            </div>
                            <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Filtrar juegos por estado">
                                {['', ...STORAGE_STATUSES].map((status) => (
                                    <button
                                        key={status || 'all'}
                                        type="button"
                                        onClick={() => setStatusFilter(status)}
                                        aria-pressed={statusFilter === status}
                                        className={`chip ${statusFilter === status ? 'chip-active' : ''}`}
                                    >
                                        {status || 'Todos'}
                                    </button>
                                ))}
                            </div>
                            <div className="storage-sort" role="group" aria-label="Ordenar juegos">
                                <button
                                    type="button"
                                    onClick={() => setSortBy('default')}
                                    className={`storage-sort-btn ${sortBy === 'default' ? 'is-active' : ''}`}
                                    aria-pressed={sortBy === 'default'}
                                    title="Ordenar por estado y nombre"
                                >
                                    <Icon name="layers" size={13} /> Estado
                                </button>
                                <button
                                    type="button"
                                    onClick={handleSizeSort}
                                    className={`storage-sort-btn ${sortBy === 'size' ? 'is-active' : ''}`}
                                    aria-pressed={sortBy === 'size'}
                                    aria-label={sortBy === 'size'
                                        ? `Ordenar por peso, ${sortOrder === 'asc' ? 'menor a mayor' : 'mayor a menor'}. Pulsa para invertir`
                                        : 'Ordenar por peso, de mayor a menor'}
                                    title={sortBy === 'size'
                                        ? `${sortOrder === 'asc' ? 'Peso: menor a mayor' : 'Peso: mayor a menor'} · clic para invertir`
                                        : 'Ordenar por peso: mayor a menor'}
                                >
                                    <Icon name="arrowUpDown" size={13} /> Peso
                                    <Icon name={sortBy === 'size' && sortOrder === 'asc' ? 'chevronUp' : 'chevronDown'} size={13} />
                                </button>
                            </div>
                            {hasFilters && (
                                <button type="button" onClick={clearFilters} className="btn btn-ghost btn-sm">Limpiar filtros</button>
                            )}
                        </div>
                    </div>

                    <div className="storage-drive-list stagger">
                        {drives.map((drive) => {
                            const driveSummary = summarizeDrive(drive, games);
                            const driveGames = games.filter((game) => String(game.driveId) === String(drive.id));
                            const heaviestGame = getHeaviestGame(driveGames);
                            const visibleGames = sortStorageGames(
                                filteredGames.filter((game) => String(game.driveId) === String(drive.id)),
                                { sortBy, sortOrder }
                            );
                            return (
                                <StorageDriveCard
                                    key={drive.id}
                                    drive={drive}
                                    summary={driveSummary}
                                    games={visibleGames}
                                    heaviestGameId={heaviestGame?.id ?? null}
                                    hasFilters={hasFilters}
                                    onAddGame={openCreateGame}
                                    onEditDrive={openEditDrive}
                                    onDeleteDrive={removeDrive}
                                    onEditGame={openEditGame}
                                    onDeleteGame={removeGame}
                                />
                            );
                        })}
                    </div>

                    <p className="storage-footnote">
                        <Icon name="info" size={14} /> Tus discos y juegos se guardan en tu cuenta y se sincronizan con la API.
                    </p>
                </>
            )}

            <Modal
                isOpen={driveModalOpen}
                onClose={closeDriveModal}
                title={editingDrive ? `Editar disco: ${editingDrive.name}` : 'Añadir disco'}
                showFooter={false}
            >
                {driveModalOpen && (
                    <StorageDriveForm
                        key={editingDriveId || 'new-drive'}
                        form={driveForm}
                        editingId={editingDriveId}
                        drives={drives}
                        games={games}
                        isSaving={isSaving}
                        onChange={setDriveForm}
                        onSubmit={submitDrive}
                        onCancel={closeDriveModal}
                    />
                )}
            </Modal>

            <Modal
                isOpen={gameModalOpen}
                onClose={closeGameModal}
                title={editingGame ? `Editar juego: ${editingGame.title}` : 'Añadir juego'}
                showFooter={false}
            >
                {gameModalOpen && (
                    <StorageGameForm
                        key={editingGameId || 'new-game'}
                        form={gameForm}
                        editingId={editingGameId}
                        drives={drives}
                        games={games}
                        isSaving={isSaving}
                        onChange={setGameForm}
                        onSubmit={submitGame}
                        onCancel={closeGameModal}
                    />
                )}
            </Modal>
        </section>
    );
};

Storage.propTypes = {
    theme: PropTypes.oneOf(['dark', 'light'])
};

export default Storage;
