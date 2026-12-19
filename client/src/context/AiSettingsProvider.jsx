import PropTypes from 'prop-types';
import { AiSettingsContext } from './aiSettingsContext';
import { useAiSettings } from '../hooks/useAiSettings';

const AiSettingsProvider = ({ children }) => {
    const value = useAiSettings();
    return (
        <AiSettingsContext.Provider value={value}>
            {children}
        </AiSettingsContext.Provider>
    );
};

AiSettingsProvider.propTypes = { children: PropTypes.node.isRequired };

export default AiSettingsProvider;
