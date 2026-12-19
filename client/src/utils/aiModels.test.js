import { describe, expect, it } from 'vitest';
import { countAiModels, filterAiModels, splitModelId } from './aiModels';

const models = [
    { id: 'openai/gpt-4o-mini', free: false },
    { id: 'meta-llama/llama-3.1-8b-instruct:free', free: true },
    { id: 'deepseek/deepseek-r1:free', free: true },
    { id: 'claude-3-5-haiku', free: false }
];

describe('aiModels', () => {
    it('separa proveedor y nombre del modelo', () => {
        expect(splitModelId('openai/gpt-4o-mini')).toEqual({ vendor: 'openai/', name: 'gpt-4o-mini' });
        expect(splitModelId('claude-3-5-haiku')).toEqual({ vendor: '', name: 'claude-3-5-haiku' });
        expect(splitModelId('')).toEqual({ vendor: '', name: '' });
    });

    it('cuenta modelos gratuitos y de pago', () => {
        expect(countAiModels(models)).toEqual({ total: 4, free: 2, paid: 2 });
        expect(countAiModels([])).toEqual({ total: 0, free: 0, paid: 0 });
    });

    it('filtra por texto y por costo conservando el orden', () => {
        expect(filterAiModels(models).map((model) => model.id)).toEqual(models.map((model) => model.id));
        expect(filterAiModels(models, { search: 'OPENAI' }).map((model) => model.id)).toEqual(['openai/gpt-4o-mini']);
        expect(filterAiModels(models, { tier: 'free' }).map((model) => model.id)).toEqual([
            'meta-llama/llama-3.1-8b-instruct:free',
            'deepseek/deepseek-r1:free'
        ]);
        expect(filterAiModels(models, { tier: 'paid', search: 'haiku' }).map((model) => model.id)).toEqual(['claude-3-5-haiku']);
        expect(filterAiModels(models, { tier: 'free', search: 'gpt' })).toEqual([]);
    });
});
