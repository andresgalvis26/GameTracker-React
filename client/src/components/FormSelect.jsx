import { useEffect, useId, useRef, useState } from 'react';
import PropTypes from 'prop-types';
import Icon from './Icon';

const FormSelect = ({ id, label, value, options, empty = '', onChange, icon = 'layers', className = '', invalid = false }) => {
    const [isOpen, setIsOpen] = useState(false);
    const [highlighted, setHighlighted] = useState(0);
    const rootRef = useRef(null);
    const buttonRef = useRef(null);
    const labelId = useId();
    const valueId = useId();
    const listId = useId();
    const optionId = (index) => `${listId}-option-${index}`;
    const items = [
        ...(empty ? [{ value: '', label: empty, placeholder: true }] : []),
        ...options.map((option) => ({ value: option, label: option }))
    ];
    const selectedIndex = Math.max(0, items.findIndex((item) => item.value === value));
    const selected = items[selectedIndex];

    useEffect(() => {
        if (!isOpen) return undefined;
        const handlePointerDown = (event) => {
            if (rootRef.current && !rootRef.current.contains(event.target)) setIsOpen(false);
        };
        document.addEventListener('pointerdown', handlePointerDown);
        return () => document.removeEventListener('pointerdown', handlePointerDown);
    }, [isOpen]);

    useEffect(() => {
        if (isOpen) document.getElementById(`${listId}-option-${highlighted}`)?.scrollIntoView({ block: 'nearest' });
    }, [isOpen, highlighted, listId]);

    const openMenu = () => {
        setHighlighted(selectedIndex);
        setIsOpen(true);
    };

    const closeMenu = () => {
        setIsOpen(false);
        requestAnimationFrame(() => buttonRef.current?.focus());
    };

    const choose = (item) => {
        onChange(item.value);
        closeMenu();
    };

    const handleKeyDown = (event) => {
        if (event.key === 'Tab') {
            if (isOpen) setIsOpen(false);
            return;
        }
        if (event.key === 'Escape' && isOpen) {
            event.preventDefault();
            setIsOpen(false);
            buttonRef.current?.focus();
            return;
        }
        if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
            event.preventDefault();
            if (!isOpen) {
                openMenu();
                return;
            }
            if (!items.length) return;
            setHighlighted((current) => (event.key === 'ArrowDown' ? (current + 1) % items.length : (current - 1 + items.length) % items.length));
            return;
        }
        if (event.key === 'Home' && isOpen) {
            event.preventDefault();
            setHighlighted(0);
            return;
        }
        if (event.key === 'End' && isOpen) {
            event.preventDefault();
            setHighlighted(items.length - 1);
            return;
        }
        if (event.key === 'Enter' || event.key === ' ') {
            if (event.target.closest('[role="option"]')) return;
            event.preventDefault();
            if (isOpen) {
                if (items[highlighted]) choose(items[highlighted]);
            } else if (items.length) {
                openMenu();
            }
        }
    };

    return (
        <div className={`custom-select ${className}`} ref={rootRef} onKeyDown={handleKeyDown}>
            <span id={labelId} className="field-label">{label}</span>
            <button
                ref={buttonRef}
                type="button"
                id={id}
                className={`field select-trigger ${isOpen ? 'select-trigger-open' : ''} ${invalid ? 'field-error' : ''}`}
                aria-haspopup="listbox"
                aria-expanded={isOpen}
                aria-controls={listId}
                aria-labelledby={`${labelId} ${valueId}`}
                aria-activedescendant={isOpen ? optionId(highlighted) : undefined}
                aria-invalid={invalid || undefined}
                onClick={() => (isOpen ? setIsOpen(false) : items.length && openMenu())}
            >
                <span className="select-prefix"><Icon name={icon} size={15} /></span>
                <span id={valueId} className={`select-trigger-value ${selected.placeholder ? 'is-placeholder' : ''}`}>{selected.label}</span>
                <Icon name="chevronDown" size={15} className="select-chevron" />
            </button>
            {isOpen && (
                <ul id={listId} role="listbox" aria-labelledby={labelId} className="select-menu">
                    {items.map((item, index) => {
                        const isSelected = item.value === value;
                        return (
                            <li
                                key={item.value || '__empty'}
                                id={optionId(index)}
                                role="option"
                                aria-selected={isSelected}
                                className={`select-option ${index === highlighted ? 'select-option-highlight' : ''} ${isSelected ? 'select-option-selected' : ''} ${item.placeholder ? 'select-option-placeholder' : ''}`}
                                onMouseEnter={() => setHighlighted(index)}
                                onMouseDown={(event) => event.preventDefault()}
                                onClick={() => choose(item)}
                            >
                                <span className="truncate">{item.label}</span>
                                {isSelected && <Icon name="check" size={14} />}
                            </li>
                        );
                    })}
                </ul>
            )}
        </div>
    );
};

FormSelect.propTypes = {
    id: PropTypes.string.isRequired,
    label: PropTypes.string.isRequired,
    value: PropTypes.string.isRequired,
    options: PropTypes.arrayOf(PropTypes.string).isRequired,
    empty: PropTypes.string,
    onChange: PropTypes.func.isRequired,
    icon: PropTypes.string,
    className: PropTypes.string,
    invalid: PropTypes.bool
};

export default FormSelect;
