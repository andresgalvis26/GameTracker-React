import { describe, expect, it } from 'vitest';
import { getAiProviderLabel, normalizeBaseUrl } from './aiOptions';

describe('getAiProviderLabel', () => {
    it('reconoce los proveedores predefinidos aunque cambien barras o espacios', () => {
        expect(getAiProviderLabel('https://openrouter.ai/api/v1/')).toBe('OpenRouter');
        expect(getAiProviderLabel('  https://api.openai.com/v1  ')).toBe('OpenAI');
        expect(getAiProviderLabel('https://api.groq.com/openai/v1')).toBe('Groq');
    });

    it('usa el host como etiqueta para un proveedor personalizado', () => {
        expect(getAiProviderLabel('https://mi-proxy.example.com/v1')).toBe('mi-proxy.example.com');
        expect(getAiProviderLabel('')).toBe('Sin proveedor');
    });

    it('normaliza la URL antes de comparar', () => {
        expect(normalizeBaseUrl('https://api.x.ai')).toBe('https://api.x.ai/v1');
        expect(getAiProviderLabel('https://api.x.ai')).toBe('xAI');
    });
});
