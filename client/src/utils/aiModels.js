import { normalizeText } from './search';

export const splitModelId = (id) => {
    const value = String(id || '');
    const slashIndex = value.indexOf('/');
    if (slashIndex <= 0 || slashIndex === value.length - 1) return { vendor: '', name: value };
    return { vendor: value.slice(0, slashIndex + 1), name: value.slice(slashIndex + 1) };
};

export const countAiModels = (models = []) => models.reduce((counts, model) => {
    if (!model || typeof model !== 'object') return counts;
    counts.total += 1;
    if (model.free) counts.free += 1;
    else counts.paid += 1;
    return counts;
}, { total: 0, free: 0, paid: 0 });

export const filterAiModels = (models = [], { search = '', tier = 'all' } = {}) => {
    const query = normalizeText(search);
    return models.filter((model) => {
        if (!model || typeof model.id !== 'string' || !model.id) return false;
        if (tier === 'free' && !model.free) return false;
        if (tier === 'paid' && model.free) return false;
        if (!query) return true;
        return normalizeText(model.id).includes(query);
    });
};
