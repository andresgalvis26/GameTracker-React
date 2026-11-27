import PropTypes from 'prop-types';
import { useEffect, useId, useRef } from 'react';
import { createPortal } from 'react-dom';
import Swal from 'sweetalert2';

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
    return createPortal(<div className="fixed inset-0 z-50 flex items-end justify-center p-2 sm:items-center sm:p-6" role="presentation">
        <button type="button" className="absolute inset-0 bg-black/80 backdrop-blur-sm" onClick={onClose} aria-label="Cerrar modal" />
        <div ref={dialogRef} tabIndex="-1" role="dialog" aria-modal="true" aria-labelledby={titleId} className={`relative flex max-h-[calc(100dvh-1rem)] w-full flex-col overflow-hidden rounded-2xl border border-gray-700 bg-gray-900 shadow-2xl sm:max-h-[calc(100dvh-3rem)] ${size === 'wide' ? 'max-w-5xl' : 'max-w-2xl'}`}>
            <header className="flex shrink-0 items-center justify-between gap-2 border-b border-gray-800 bg-gray-900/95 p-3 sm:p-5">
                <div className="min-w-0"><p className="mb-1 text-xs font-bold uppercase tracking-[0.2em] text-blue-400">Game Tracker</p><h2 id={titleId} className="truncate text-lg font-bold sm:text-xl">{title}</h2></div>
                <button type="button" onClick={onClose} className="shrink-0 rounded-lg p-2 text-xl text-gray-400 transition hover:bg-gray-800 hover:text-white" aria-label="Cerrar modal">✕</button>
            </header>
            <div className="min-h-0 overflow-y-auto overscroll-contain">{children}</div>
            {showFooter && <footer className="shrink-0 border-t border-gray-700 p-4 text-right"><button type="button" onClick={onClose} className="rounded-lg border border-gray-600 bg-gray-700 px-4 py-2 text-white hover:bg-gray-600">Cerrar</button></footer>}
        </div>
    </div>, document.body);
};

Modal.propTypes = { isOpen: PropTypes.bool.isRequired, onClose: PropTypes.func.isRequired, title: PropTypes.string.isRequired, children: PropTypes.node.isRequired, showFooter: PropTypes.bool, size: PropTypes.oneOf(['default', 'wide']) };
export default Modal;
