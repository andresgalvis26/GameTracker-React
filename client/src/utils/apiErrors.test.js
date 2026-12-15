import { describe, expect, it } from 'vitest';
import { apiErrorText, parseApiError } from './apiErrors';

describe('errores de la API', () => {
    it('explica el error de progreso sin mostrar el error dto derivado', () => {
        const error = { response: { data: { mensaje: 'El request enviado no es válido.', errores: [
            { campo: 'dto', errores: ['The dto field is required.'] },
            { campo: '$.progress', errores: ['The JSON value could not be converted to System.Int32. Path: $.progress | LineNumber: 0.'] }
        ] } } };
        expect(parseApiError(error)).toEqual({
            message: 'Revisa los siguientes datos:',
            details: ['Progreso: Debe ser un número entero entre 0 y 100.']
        });
    });

    it('acepta el formato estándar de validación y conserva mensajes específicos', () => {
        expect(apiErrorText({ response: { data: { errors: { Title: ['Ya existe un juego con este nombre.'] } } } }))
            .toContain('Nombre del videojuego: Ya existe un juego con este nombre.');
    });

    it('muestra el mensaje del servidor y un aviso de conexión cuando corresponde', () => {
        expect(apiErrorText({ response: { data: { mensaje: 'No tienes permiso.' } } })).toBe('No tienes permiso.');
        expect(apiErrorText({})).toContain('No se pudo conectar con la API');
    });
});
