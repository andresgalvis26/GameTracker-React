import { describe, expect, it } from 'vitest';
import { APP_NAME, APP_VERSION } from './appMeta';

describe('appMeta', () => {
    it('expone el nombre y una versión SemVer', () => {
        expect(APP_NAME).toBe('GameTracker');
        expect(APP_VERSION).toMatch(/^\d+\.\d+\.\d+(?:[-+][0-9A-Za-z.-]+)?$/);
    });
});
