import { useEffect, useRef, useState } from 'react';
import PropTypes from 'prop-types';
import Swal from 'sweetalert2';
import { gamesApi } from '../services/api';
import { exportCsv, exportJson, parseImportFile } from '../utils/dataExport';
import Icon from './Icon';

const DataTools = ({ games, filteredGames }) => {
    const containerRef = useRef(null);
    const inputRef = useRef(null);
    const [isOpen, setIsOpen] = useState(false);
    const [isImporting, setIsImporting] = useState(false);

    useEffect(() => {
        if (!isOpen) return undefined;
        const handlePointer = (event) => {
            if (containerRef.current && !containerRef.current.contains(event.target)) setIsOpen(false);
        };
        const handleKey = (event) => {
            if (event.key === 'Escape') setIsOpen(false);
        };
        document.addEventListener('pointerdown', handlePointer);
        document.addEventListener('keydown', handleKey);
        return () => {
            document.removeEventListener('pointerdown', handlePointer);
            document.removeEventListener('keydown', handleKey);
        };
    }, [isOpen]);

    const alertSkin = () => {
        const light = document.documentElement.dataset.theme === 'light';
        return light
            ? { background: '#ffffff', color: '#0f172a' }
            : { background: '#0f172a', color: '#f4f7ff' };
    };

    const importFile = async (event) => {
        const [file] = event.target.files;
        event.target.value = '';
        if (!file) return;
        setIsImporting(true);
        try {
            const importedGames = await parseImportFile(file);
            const confirmation = await Swal.fire({
                title: '¿Importar colección?',
                text: `Se añadirán ${importedGames.length} juegos a tu colección. Los existentes no se modificarán.`,
                icon: 'question',
                showCancelButton: true,
                confirmButtonText: 'Importar',
                cancelButtonText: 'Cancelar',
                confirmButtonColor: '#5b7cfa',
                ...alertSkin()
            });
            if (!confirmation.isConfirmed) return;
            for (const game of importedGames) await gamesApi.create(game);
            await Swal.fire({ title: 'Importación completada', text: `${importedGames.length} juegos añadidos.`, icon: 'success', timer: 1600, showConfirmButton: false, ...alertSkin() });
            window.location.reload();
        } catch (error) {
            await Swal.fire({ title: 'No se pudo importar', text: error.message || 'Comprueba el archivo y vuelve a intentarlo.', icon: 'error', ...alertSkin() });
        } finally {
            setIsImporting(false);
        }
    };

    const runExport = (callback) => {
        callback();
        setIsOpen(false);
    };

    return (
        <div className="relative" ref={containerRef}>
            <button type="button" onClick={() => setIsOpen((value) => !value)} aria-haspopup="menu" aria-expanded={isOpen} className="btn btn-secondary btn-sm">
                <Icon name="layers" size={15} /> Datos
                <Icon name="chevronDown" size={13} className={`transition-transform ${isOpen ? 'rotate-180' : ''}`} />
            </button>
            {isOpen && (
                <div className="menu-popover" role="menu" aria-label="Herramientas de datos">
                    <p className="px-2.5 pb-1.5 pt-2 text-[0.6rem] font-bold uppercase tracking-[0.16em] text-[color:var(--text-3)]">Copia y comparte</p>
                    <button type="button" role="menuitem" onClick={() => runExport(() => exportJson(games))} className="menu-item"><Icon name="download" size={15} /> Exportar JSON completo</button>
                    <button type="button" role="menuitem" onClick={() => runExport(() => exportCsv(games))} className="menu-item"><Icon name="download" size={15} /> Exportar CSV completo</button>
                    <button type="button" role="menuitem" onClick={() => runExport(() => exportJson(filteredGames))} className="menu-item"><Icon name="filter" size={15} /> Exportar resultados filtrados</button>
                    <div className="my-1.5 border-t border-line" />
                    <button type="button" role="menuitem" disabled={isImporting} onClick={() => inputRef.current?.click()} className="menu-item menu-item-accent disabled:opacity-50">
                        <Icon name="uploadCloud" size={15} /> {isImporting ? 'Importando...' : 'Importar JSON'}
                    </button>
                    <input ref={inputRef} type="file" accept="application/json,.json" onChange={importFile} className="hidden" />
                </div>
            )}
        </div>
    );
};

DataTools.propTypes = {
    games: PropTypes.array.isRequired,
    filteredGames: PropTypes.array.isRequired
};

export default DataTools;
