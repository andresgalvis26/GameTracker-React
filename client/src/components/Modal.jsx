import PropTypes from 'prop-types';
import { useEffect, useId, useRef } from 'react';
import Icon from './Icon';

const Modal = ({ isOpen, onClose, title, children, showFooter = true, size = 'default' }) => {
    const dialogRef = useRef(null);
    const closeRef = useRef(onClose);
    const titleId = useId();

    useEffect(() => { closeRef.current = onClose; }, [onClose]);

    useEffect(() => {
        if (!isOpen) return undefined;
        const handleKeyDown = (event) => {
            if (event.key === 'Escape') closeRef.current();
            if (event.key !== 'Tab' || !dialogRef.current) return;
            const elements = Array.from(dialogRef.current.querySelectorAll('button, input, select, textarea, a[href], [tabindex]:not([tabindex="-1"])'))
                .filter((element) => !element.disabled && element.offsetParent !== null);
            if (!elements.length) return;
            const first = elements[0];
            const last = elements[elements.length - 1];
            if (event.shiftKey && document.activeElement === first) {
                event.preventDefault();
                last.focus();
            } else if (!event.shiftKey && document.activeElement === last) {
                event.preventDefault();
                first.focus();
            }
        };
        document.addEventListener('keydown', handleKeyDown);
        const previousOverflow = document.body.style.overflow;
        document.body.style.overflow = 'hidden';
        requestAnimationFrame(() => dialogRef.current?.focus());
        return () => {
            document.removeEventListener('keydown', handleKeyDown);
            document.body.style.overflow = previousOverflow;
        };
    }, [isOpen]);

    if (!isOpen) return null;

    return (
        <div className="modal-layer" role="presentation">
            <button type="button" className="modal-backdrop" onClick={onClose} aria-label="Cerrar modal" tabIndex="-1" />
            <div
                ref={dialogRef}
                tabIndex="-1"
                role="dialog"
                aria-modal="true"
                aria-labelledby={titleId}
                className={`modal-panel ${size === 'wide' ? 'modal-wide' : ''}`}
            >
                <header className="modal-header">
                    <div className="min-w-0">
                        <p className="modal-kicker">Game Tracker</p>
                        <h2 id={titleId} className="modal-title">{title}</h2>
                    </div>
                    <button type="button" onClick={onClose} className="icon-btn shrink-0" aria-label="Cerrar modal">
                        <Icon name="close" size={17} />
                    </button>
                </header>
                <div className="modal-body">{children}</div>
                {showFooter && (
                    <footer className="modal-footer">
                        <button type="button" onClick={onClose} className="btn btn-secondary btn-sm">Cerrar</button>
                    </footer>
                )}
            </div>
        </div>
    );
};

Modal.propTypes = {
    isOpen: PropTypes.bool.isRequired,
    onClose: PropTypes.func.isRequired,
    title: PropTypes.string.isRequired,
    children: PropTypes.node.isRequired,
    showFooter: PropTypes.bool,
    size: PropTypes.oneOf(['default', 'wide'])
};

export default Modal;
