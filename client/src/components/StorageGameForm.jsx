import { useRef, useState } from 'react';
import PropTypes from 'prop-types';
import {
    formatGB,
    getDriveOptionLabel,
    getDriveTypeMeta,
    getStatusMeta,
    getSupportedPlatforms,
    STORAGE_PLATFORMS,
    STORAGE_STATUSES,
    summarizeDrive,
    validateGameForm
} from '../constants/storageOptions';
import Icon from './Icon';

const FIELD_IDS = {
    driveId: 'storage-game-drive',
    title: 'storage-game-title',
    platform: 'storage-game-platform',
    sizeGB: 'storage-game-size',
    status: 'storage-game-status'
};

const ErrorMessage = ({ children }) => <p className="mt-1 text-xs text-[color:var(--rose-text)]" role="alert">{children}</p>;

const StorageGameForm = ({ form, editingId, drives, games, isSaving = false, onChange, onSubmit, onCancel }) => {
    const [errors, setErrors] = useState({});
    const errorSummaryRef = useRef(null);
    const selectedDrive = drives.find((drive) => String(drive.id) === String(form.driveId)) || null;
    const typeMeta = selectedDrive ? getDriveTypeMeta(selectedDrive.type) : null;
    const supportedPlatforms = selectedDrive ? getSupportedPlatforms(selectedDrive) : STORAGE_PLATFORMS;

    const update = (changes) => {
        onChange({ ...form, ...changes });
        setErrors((current) => {
            const next = { ...current };
            Object.keys(changes).forEach((key) => { delete next[key]; });
            return next;
        });
    };

    const changeDrive = (driveId) => {
        const drive = drives.find((item) => String(item.id) === String(driveId));
        const allowed = drive ? getSupportedPlatforms(drive) : STORAGE_PLATFORMS;
        const platform = allowed.includes(form.platform) ? form.platform : allowed[0];
        update({ driveId, platform });
    };

    const handleSubmit = (event) => {
        event.preventDefault();
        const nextErrors = validateGameForm(form, { drives });
        setErrors(nextErrors);
        if (Object.keys(nextErrors).length) {
            requestAnimationFrame(() => errorSummaryRef.current?.focus());
            return;
        }
        onSubmit({
            driveId: Number(form.driveId),
            title: form.title.trim(),
            platform: form.platform,
            sizeGB: Number(form.sizeGB),
            status: form.status
        });
    };

    const baseGames = games.filter((game) => String(game.id) !== String(editingId));
    const driveSummary = selectedDrive ? summarizeDrive(selectedDrive, baseGames) : null;
    const size = Number(form.sizeGB);
    const consumesSpace = form.status === 'Instalado' || form.status === 'Descargando';
    const exceedsFree = Boolean(
        driveSummary && driveSummary.freeGB !== null && consumesSpace
        && Number.isFinite(size) && size > 0 && size > driveSummary.freeGB
    );

    return (
        <form onSubmit={handleSubmit} className="bg-[color:var(--surface-solid)]" noValidate>
            {Object.keys(errors).some((field) => errors[field]) && (
                <div ref={errorSummaryRef} tabIndex="-1" className="mx-4 mt-4 rounded-xl border border-[color:var(--rose-border)] bg-[color:var(--rose-soft)] p-4 text-sm text-[color:var(--rose-text)] sm:mx-5" role="alert">
                    <p className="font-bold">Revisa estos datos antes de guardar:</p>
                    <ul className="mt-2 list-disc pl-5">
                        {Object.entries(errors).filter(([, message]) => message).map(([field, message]) => (
                            <li key={field}>
                                <button type="button" className="text-left underline underline-offset-2" onClick={() => document.getElementById(FIELD_IDS[field])?.focus()}>{message}</button>
                            </li>
                        ))}
                    </ul>
                </div>
            )}

            <div className="space-y-4 p-4 sm:p-5">
                <div>
                    <label htmlFor={FIELD_IDS.driveId} className="field-label">Disco <span className="text-[color:var(--accent)]">*</span></label>
                    <select
                        id={FIELD_IDS.driveId}
                        value={form.driveId}
                        onChange={(event) => changeDrive(event.target.value)}
                        className={`field field-select mt-1.5 ${errors.driveId ? 'field-error' : ''}`}
                        aria-invalid={Boolean(errors.driveId)}
                    >
                        <option value="">Elige un disco</option>
                        {drives.map((drive) => (
                            <option key={drive.id} value={drive.id}>{getDriveOptionLabel(drive)}</option>
                        ))}
                    </select>
                    {typeMeta && <p className="field-hint mt-1.5">{typeMeta.description}</p>}
                    {errors.driveId && <ErrorMessage>{errors.driveId}</ErrorMessage>}
                </div>

                <div>
                    <label htmlFor={FIELD_IDS.title} className="field-label">Título del juego <span className="text-[color:var(--accent)]">*</span></label>
                    <input
                        id={FIELD_IDS.title}
                        type="text"
                        value={form.title}
                        maxLength={140}
                        placeholder="Ej. Marvel's Spider-Man 2"
                        onChange={(event) => update({ title: event.target.value })}
                        className={`field mt-1.5 ${errors.title ? 'field-error' : ''}`}
                        aria-invalid={Boolean(errors.title)}
                    />
                    {errors.title && <ErrorMessage>{errors.title}</ErrorMessage>}
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                        <p className="field-label mb-1.5">Plataforma <span className="text-[color:var(--accent)]">*</span></p>
                        <div id={FIELD_IDS.platform} className="grid grid-cols-2 gap-2" role="group" aria-label="Plataforma del juego">
                            {supportedPlatforms.map((platform) => (
                                <button
                                    key={platform}
                                    type="button"
                                    onClick={() => update({ platform })}
                                    aria-pressed={form.platform === platform}
                                    className={`platform-option ${form.platform === platform ? 'platform-option-active' : ''}`}
                                >
                                    {platform}
                                </button>
                            ))}
                        </div>
                        {selectedDrive?.type === 'external-hdd' && <p className="field-hint mt-1.5">El HDD externo solo admite juegos PS4.</p>}
                        {errors.platform && <ErrorMessage>{errors.platform}</ErrorMessage>}
                    </div>
                    <div>
                        <label htmlFor={FIELD_IDS.sizeGB} className="field-label">Tamaño (GB) <span className="text-[color:var(--accent)]">*</span></label>
                        <input
                            id={FIELD_IDS.sizeGB}
                            type="number"
                            min="0"
                            step="any"
                            inputMode="decimal"
                            value={form.sizeGB}
                            placeholder="Ej. 65.4"
                            onChange={(event) => update({ sizeGB: event.target.value })}
                            className={`field mt-1.5 ${errors.sizeGB ? 'field-error' : ''}`}
                            aria-invalid={Boolean(errors.sizeGB)}
                        />
                        {driveSummary && (
                            <p className="field-hint mt-1">
                                {driveSummary.freeGB === null
                                    ? 'Configura la capacidad del disco para calcular el espacio libre.'
                                    : `Espacio libre en este disco: ${formatGB(driveSummary.freeGB)} de ${formatGB(driveSummary.usableGB)} útiles.`}
                            </p>
                        )}
                        {errors.sizeGB && <ErrorMessage>{errors.sizeGB}</ErrorMessage>}
                    </div>
                </div>

                {exceedsFree && (
                    <div className="storage-note storage-note-danger" role="status">
                        <Icon name="info" size={15} className="mt-0.5 shrink-0" />
                        <span>Este juego supera el espacio libre del disco ({formatGB(driveSummary.freeGB)}). Puedes guardarlo igualmente, pero el disco quedará por encima de su capacidad útil.</span>
                    </div>
                )}

                <div>
                    <p className="field-label mb-1.5">Estado <span className="text-[color:var(--accent)]">*</span></p>
                    <div id={FIELD_IDS.status} className="grid gap-2 sm:grid-cols-3" role="group" aria-label="Estado del juego">
                        {STORAGE_STATUSES.map((status) => {
                            const meta = getStatusMeta(status);
                            return (
                                <button
                                    key={status}
                                    type="button"
                                    onClick={() => update({ status })}
                                    aria-pressed={form.status === status}
                                    className={`status-option ${form.status === status ? 'status-option-active' : ''}`}
                                >
                                    <span className="status-option-title"><Icon name={meta.icon} size={15} /> {meta.label}</span>
                                    <span className="status-option-hint">{meta.hint}</span>
                                </button>
                            );
                        })}
                    </div>
                    {errors.status && <ErrorMessage>{errors.status}</ErrorMessage>}
                </div>
            </div>

            <footer className="form-footer">
                <button type="button" onClick={onCancel} className="btn btn-secondary btn-sm" disabled={isSaving}>Cancelar</button>
                <button type="submit" className="btn btn-primary btn-sm" disabled={isSaving}>
                    <Icon name="check" size={15} /> {isSaving ? 'Guardando...' : editingId ? 'Guardar cambios' : 'Añadir juego'}
                </button>
            </footer>
        </form>
    );
};

ErrorMessage.propTypes = { children: PropTypes.node.isRequired };

StorageGameForm.propTypes = {
    form: PropTypes.shape({
        driveId: PropTypes.string,
        title: PropTypes.string,
        platform: PropTypes.string,
        sizeGB: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
        status: PropTypes.string
    }).isRequired,
    editingId: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
    drives: PropTypes.array.isRequired,
    games: PropTypes.array.isRequired,
    isSaving: PropTypes.bool,
    onChange: PropTypes.func.isRequired,
    onSubmit: PropTypes.func.isRequired,
    onCancel: PropTypes.func.isRequired
};

export default StorageGameForm;
