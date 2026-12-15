import PropTypes from 'prop-types';
import Icon from './Icon';

const EmptyState = ({ icon, title, message, actionLabel, onAction }) => (
    <div className="empty-state animate-fade-up" role="status">
        <div className="empty-orb" aria-hidden="true">{icon}</div>
        <h2 className="empty-title">{title}</h2>
        <p className="empty-message">{message}</p>
        {actionLabel && (
            <button type="button" onClick={onAction} className="btn btn-primary mt-6">
                <Icon name="sparkles" size={16} /> {actionLabel}
            </button>
        )}
    </div>
);

EmptyState.propTypes = {
    icon: PropTypes.string.isRequired,
    title: PropTypes.string.isRequired,
    message: PropTypes.string.isRequired,
    actionLabel: PropTypes.string,
    onAction: PropTypes.func
};

export default EmptyState;
