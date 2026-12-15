import PropTypes from 'prop-types';
import { useEffect, useId, useRef } from 'react';
import { createPortal } from 'react-dom';
import Swal from 'sweetalert2';
import Icon from './Icon';

const focusableSelector = 'a[href], button:not([disabled]), input:not([disabled]):not([type="hidden"]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';
let openDialogs = 0;
let wasRootInert = false;

const updateDialogInert = () => {
    const dialogs = document.querySelectorAll('[role="dialog"]');
    dialogs.forEach((dialog, index) => { dialog.inert = index < dialogs.length - 1; });
};

const Modal = ({ isOpen, onClose, title, children, showFooter = true, size = 'default' }) => {
    const dialogRef = useRef(null);
    const closeRef = useRef(onClose);
    const titleId = useId();

    useEffect(() => { closeRef.current = onClose; }, [onClose]);

    useEffect(() => {
        if (!isOpen) return undefined;
        const opener = document.activeElement;
        const previousOverflow = document.body.style.overflow;
        const root = document.getElementById('root');
        if (!openDialogs) wasRootInert = root?.inert ?? false;
        openDialogs += 1;
        if (root) root.inert = true;
        updateDialogInert();

        const isTopDialog = () => {
            const dialogs = document.querySelectorAll('[role="dialog"]');
            return dialogs[dialogs.length - 1] === dialogRef.current;
        };

        const handleKeyDown = (event) => {
            if (!isTopDialog() || Swal.isVisible()) return;
            if (event.key === 'Escape') {
                event.preventDefault();
                closeRef.current();
                return;
            }
            if (event.key !== 'Tab') return;
            const elements = Array.from(dialogRef.current.querySelectorAll(focusableSelector))
                .filter((element) => element.getClientRects().length > 0);
            if (!elements.length) {
                event.preventDefault();
                dialogRef.current.focus();
                return;
            }
            const first = elements[0];
            const last = elements[elements.length - 1];
            if (event.shiftKey && (document.activeElement === first || !dialogRef.current.contains(document.activeElement))) {
                event.preventDefault();
                last.focus();
            } else if (!event.shiftKey && (document.activeElement === last || !dialogRef.current.contains(document.activeElement))) {
                event.preventDefault();
                first.focus();
            }
        };

        const keepFocusInside = (event) => {
            if (isTopDialog() && !Swal.isVisible() && !dialogRef.current.contains(event.target)) dialogRef.current.focus();
        };

        document.addEventListener('keydown', handleKeyDown);
        document.addEventListener('focusin', keepFocusInside);
        document.body.style.overflow = 'hidden';
        dialogRef.current?.focus();

        return () => {
            document.removeEventListener('keydown', handleKeyDown);
            document.removeEventListener('focusin', keepFocusInside);
            openDialogs -= 1;
            if (!openDialogs) {
                document.body.style.overflow = previousOverflow;
                if (root) root.inert = wasRootInert;
            }
            requestAnimationFrame(() => {
                updateDialogInert();
                const dialogs = document.querySelectorAll('[role="dialog"]');
                const topDialog = dialogs[dialogs.length - 1];
                if (opener?.isConnected && (!topDialog || topDialog.contains(opener))) opener.focus();
                else if (!topDialog) document.getElementById('main-content')?.focus();
            });
        };
    }, [isOpen]);

    if (!isOpen) return null;

    return createPortal(
        <div className="modal-layer" role="presentation">
            <button type="button" className="modal-backdrop" onClick={onClose} aria-label="Cerrar modal" />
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
        </div>,
        document.body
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
