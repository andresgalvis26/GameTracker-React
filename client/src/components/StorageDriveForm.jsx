import { useRef, useState } from 'react';
import PropTypes from 'prop-types';
import { DRIVE_TYPE_OPTIONS, formatGB, getDriveTypeMeta, validateDriveForm } from '../constants/storageOptions';
import FormSelect from './FormSelect';
import Icon from './Icon';

const FIELD_IDS = {
    name: 'storage-drive-name',
    type: 'storage-drive-type',
    capacityGB: 'storage-drive-capacity',
    reservedGB: 'storage-drive-reserved'
};

const ErrorMessage = ({ children }) => <p className="mt-1 text-xs text-[color:var(--rose-text)]" role="alert">{children}</p>;

const StorageDriveForm = ({ form, editingId, drives, games, isSaving = false, onChange, onSubmit, onCancel }) => {
    const [errors, setErrors] = useState({});
    const errorSummaryRef = useRef(null);

    const update = (changes) => {
        onChange({ ...form, ...changes });
        setErrors((current) => {
            const next = { ...current };
            Object.keys(changes).forEach((key) => { delete next[key]; });
            if ('capacityGB' in changes || 'reservedGB' in changes) {
                delete next.capacityGB;
                delete next.reservedGB;
            }
            return next;
        });
    };

    const handleSubmit = (event) => {
        event.preventDefault();
        const nextErrors = validateDriveForm(form, { drives, games, editingId });
        setErrors(nextErrors);
        if (Object.keys(nextErrors).length) {
            requestAnimationFrame(() => errorSummaryRef.current?.focus());
            return;
        }
        onSubmit({
            name: form.name.trim(),
            type: form.type,
            capacityGB: Number(form.capacityGB),
            reservedGB: form.reservedGB === '' || form.reservedGB === null || form.reservedGB === undefined ? 0 : Number(form.reservedGB)
        });
    };

    const typeMeta = getDriveTypeMeta(form.type);
    const typeLabel = DRIVE_TYPE_OPTIONS.find((option) => option.value === form.type)?.label || typeMeta.label;
    const capacity = Number(form.capacityGB);
    const reserved = form.reservedGB === '' || form.reservedGB === null || form.reservedGB === undefined ? 0 : Number(form.reservedGB);
    const usablePreview = Number.isFinite(capacity) && capacity > 0 && Number.isFinite(reserved) && reserved >= 0 && reserved < capacity
        ? capacity - reserved
        : null;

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
                    <label htmlFor={FIELD_IDS.name} className="field-label">Nombre del disco <span className="text-[color:var(--accent)]">*</span></label>
                    <input
                        id={FIELD_IDS.name}
                        type="text"
                        value={form.name}
                        maxLength={60}
                        placeholder="Ej. SSD interno PS5"
                        onChange={(event) => update({ name: event.target.value })}
                        className={`field mt-1.5 ${errors.name ? 'field-error' : ''}`}
                        aria-invalid={Boolean(errors.name)}
                    />
                    {errors.name && <ErrorMessage>{errors.name}</ErrorMessage>}
                </div>

                <div>
                    <FormSelect
                        id={FIELD_IDS.type}
                        label="Tipo de disco *"
                        value={typeLabel}
                        options={DRIVE_TYPE_OPTIONS.map((option) => option.label)}
                        onChange={(label) => {
                            const option = DRIVE_TYPE_OPTIONS.find((item) => item.label === label);
                            if (option) update({ type: option.value });
                        }}
                        icon="drive"
                        invalid={Boolean(errors.type)}
                    />
                    <p className="field-hint mt-1.5">{typeMeta.description}</p>
                    {errors.type && <ErrorMessage>{errors.type}</ErrorMessage>}
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                        <label htmlFor={FIELD_IDS.capacityGB} className="field-label">Capacidad total (GB) <span className="text-[color:var(--accent)]">*</span></label>
                        <input
                            id={FIELD_IDS.capacityGB}
                            type="number"
                            min="0"
                            step="any"
                            inputMode="decimal"
                            value={form.capacityGB}
                            placeholder="Ej. 825"
                            onChange={(event) => update({ capacityGB: event.target.value })}
                            className={`field mt-1.5 ${errors.capacityGB ? 'field-error' : ''}`}
                            aria-invalid={Boolean(errors.capacityGB)}
                        />
                        <p className="field-hint mt-1">Capacidad real del disco, por ejemplo 825, 1000 o 2000 GB.</p>
                        {errors.capacityGB && <ErrorMessage>{errors.capacityGB}</ErrorMessage>}
                    </div>
                    <div>
                        <label htmlFor={FIELD_IDS.reservedGB} className="field-label">Espacio reservado (GB)</label>
                        <input
                            id={FIELD_IDS.reservedGB}
                            type="number"
                            min="0"
                            step="any"
                            inputMode="decimal"
                            value={form.reservedGB}
                            placeholder="Ej. 0"
                            onChange={(event) => update({ reservedGB: event.target.value })}
                            className={`field mt-1.5 ${errors.reservedGB ? 'field-error' : ''}`}
                            aria-invalid={Boolean(errors.reservedGB)}
                        />
                        <p className="field-hint mt-1">Espacio del sistema u otro uso no disponible para juegos (0 si no aplica).</p>
                        {errors.reservedGB && <ErrorMessage>{errors.reservedGB}</ErrorMessage>}
                    </div>
                </div>

                {usablePreview !== null && (
                    <div className="surface-inset flex items-center justify-between gap-3 rounded-xl px-3.5 py-3 text-xs">
                        <span className="flex items-center gap-2 text-[color:var(--text-2)]"><Icon name="drive" size={15} /> Capacidad útil para juegos</span>
                        <strong className="text-[color:var(--cyan-text)]">{formatGB(usablePreview)}</strong>
                    </div>
                )}
            </div>

            <footer className="form-footer">
                <button type="button" onClick={onCancel} className="btn btn-secondary btn-sm" disabled={isSaving}>Cancelar</button>
                <button type="submit" className="btn btn-primary btn-sm" disabled={isSaving}>
                    <Icon name="check" size={15} /> {isSaving ? 'Guardando...' : editingId ? 'Guardar cambios' : 'Añadir disco'}
                </button>
            </footer>
        </form>
    );
};

ErrorMessage.propTypes = { children: PropTypes.node.isRequired };

StorageDriveForm.propTypes = {
    form: PropTypes.shape({
        name: PropTypes.string,
        type: PropTypes.string,
        capacityGB: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
        reservedGB: PropTypes.oneOfType([PropTypes.string, PropTypes.number])
    }).isRequired,
    editingId: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
    drives: PropTypes.array.isRequired,
    games: PropTypes.array.isRequired,
    isSaving: PropTypes.bool,
    onChange: PropTypes.func.isRequired,
    onSubmit: PropTypes.func.isRequired,
    onCancel: PropTypes.func.isRequired
};

export default StorageDriveForm;
