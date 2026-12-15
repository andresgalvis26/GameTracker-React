import PropTypes from 'prop-types';
import { getGameTargetYear } from '../constants/gameOptions';
import Icon from './Icon';
import { getStatusMeta } from '../utils/gameUi';

const statusStyles = {
    Jugando: 'bg-blue-600 text-always-white',
    Completado: 'bg-emerald-600 text-always-white',
    Backlog: 'bg-amber-500 text-gray-950'
};

const RandomGameModal = ({ game = null, onReroll, onPlay, onOpen, onClose }) => {
    if (!game) {
        return (
            <div className="p-8 text-center">
                <div className="empty-orb"><Icon name="dice" size={32} /></div>
                <p className="text-lg font-black text-[color:var(--text)]">No hay candidatos</p>
                <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-[color:var(--text-2)]">Añade juegos al backlog o a "Jugando" para usar el azar.</p>
                <button type="button" onClick={onClose} className="btn btn-secondary btn-sm mt-5">Cerrar</button>
            </div>
        );
    }

    const status = getStatusMeta(game.status);
    return (
        <div className="p-5 sm:p-7">
            <div className="grid gap-6 sm:grid-cols-[170px_1fr] sm:items-center">
                <div className="mx-auto aspect-[3/4] w-full max-w-[170px] overflow-hidden rounded-2xl border border-[color:var(--border-strong)] bg-[color:var(--surface-3)] shadow-2xl">
                    <img src={game.imageUrl || '/GameTracker.ico'} alt={`Portada de ${game.title}`} className="h-full w-full object-cover" onError={(event) => { event.currentTarget.src = '/GameTracker.ico'; }} />
                </div>
                <div className="min-w-0 text-center sm:text-left">
                    <p className="eyebrow justify-center sm:justify-start"><span className="eyebrow-dot" /> El azar ha dicho...</p>
                    <h3 className="mt-2 text-2xl font-black tracking-[-0.035em] text-[color:var(--text)]">{game.title}</h3>
                    <div className="mt-3 flex flex-wrap justify-center gap-2 sm:justify-start">
                        <span className={`badge ${status.className}`}><Icon name={status.icon} size={12} /> {status.label}</span>
                        <span className="badge badge-neutral">{game.platform}</span>
                        {getGameTargetYear(game) && <span className="badge badge-neutral">{getGameTargetYear(game)}</span>}
                    </div>
                    {game.description && <p className="mt-4 line-clamp-3 text-sm leading-6 text-[color:var(--text-2)]">{game.description}</p>}
                    <div className="mt-6 flex flex-col gap-2 sm:flex-row sm:justify-start">
                        <button type="button" onClick={() => onPlay(game)} className="btn btn-primary btn-sm"><Icon name="play" size={14} /> Lo juego ahora</button>
                        <button type="button" onClick={onReroll} className="btn btn-secondary btn-sm"><Icon name="dice" size={14} /> Otra vuelta</button>
                        <button type="button" onClick={() => onOpen(game)} className="btn btn-secondary btn-sm"><Icon name="external" size={14} /> Ver ficha</button>
                    </div>
                </div>
            </div>
        </div>
    );
};

RandomGameModal.propTypes = {
    game: PropTypes.object,
    onReroll: PropTypes.func.isRequired,
    onPlay: PropTypes.func.isRequired,
    onOpen: PropTypes.func.isRequired,
    onClose: PropTypes.func.isRequired
};

export default RandomGameModal;
