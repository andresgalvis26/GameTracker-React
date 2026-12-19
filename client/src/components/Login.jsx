import { useState } from 'react';
import PropTypes from 'prop-types';
import { APP_VERSION } from '../constants/appMeta';
import { authApi } from '../services/api';
import Icon from './Icon';

const Login = ({ onLogin, theme = 'dark' }) => {
    const [credentials, setCredentials] = useState({ email: '', password: '' });
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState('');

    const handleSubmit = async (event) => {
        event.preventDefault();
        setIsLoading(true);
        setError('');
        try {
            const res = await authApi.login(credentials);
            const token = res.data && (res.data.token || res.data.accessToken || res.data?.token);
            if (!token) throw new Error('No se recibió token del servidor');
            onLogin(token);
        } catch (requestError) {
            setError(requestError.response?.data?.message || requestError.message || 'Error al iniciar sesión');
        } finally {
            setIsLoading(false);
        }
    };

    const handleChange = (event) => {
        const { name, value } = event.target;
        setCredentials((previous) => ({ ...previous, [name]: value }));
        setError('');
    };

    return (
        <main className="login-shell">
            <div className="login-layout animate-fade-up">
                <section className="login-story" aria-label="Presentación de GameTracker">
                    <div className="login-story-content">
                        <div>
                            <div>
                                <img
                                    src={theme === 'light' ? '/brand/logo-light.png' : '/brand/logo-dark.png'}
                                    alt="GameTracker"
                                    className="login-logo"
                                    width="712"
                                    height="720"
                                    decoding="async"
                                />
                                <p className="login-logo-caption">Colección, progreso y estadísticas</p>
                            </div>
                            <p className="eyebrow mt-8"><span className="eyebrow-dot" /> Tu biblioteca personal</p>
                            <h1 className="login-title">Cada partida.<br /><span className="text-gradient">Una historia.</span></h1>
                            <p className="login-copy">Organiza tu colección, sigue tu progreso real y descubre patrones en todo lo que juegas. Un lugar bonito para todo lo que amas jugar.</p>
                        </div>
                        <ul className="login-feature-list">
                            <li className="login-feature"><span className="login-feature-icon"><Icon name="library" size={14} /></span> Colección visual con portadas, estados y progreso.</li>
                            <li className="login-feature"><span className="login-feature-icon"><Icon name="chart" size={14} /></span> Estadísticas claras para decidir tu próxima aventura.</li>
                            <li className="login-feature"><span className="login-feature-icon"><Icon name="shield" size={14} /></span> Tus datos, centralizados y bajo tu control.</li>
                        </ul>
                    </div>
                </section>

                <section className="login-form-wrap">
                    <p className="eyebrow"><span className="eyebrow-dot" /> Acceso privado</p>
                    <h2 className="login-form-title mt-2">Inicia sesión</h2>
                    <p className="login-form-subtitle">Vuelve a tu colección donde la dejaste.</p>

                    <form onSubmit={handleSubmit} className="mt-7 space-y-5">
                        <div>
                            <label htmlFor="login-email" className="field-label mb-2">Correo electrónico</label>
                            <input
                                id="login-email"
                                type="email"
                                name="email"
                                value={credentials.email}
                                onChange={handleChange}
                                className="field"
                                placeholder="tu@email.com"
                                autoComplete="email"
                                required
                            />
                        </div>
                        <div>
                            <label htmlFor="login-password" className="field-label mb-2">Contraseña</label>
                            <input
                                id="login-password"
                                type="password"
                                name="password"
                                value={credentials.password}
                                onChange={handleChange}
                                className="field"
                                placeholder="Tu contraseña"
                                autoComplete="current-password"
                                required
                            />
                        </div>

                        {error && (
                            <div className="flex items-start gap-2 rounded-xl border border-[color:var(--rose-border)] bg-[color:var(--rose-soft)] p-3 text-xs text-[color:var(--rose-text)]" role="alert">
                                <Icon name="info" size={15} className="mt-0.5 shrink-0" /> {error}
                            </div>
                        )}

                        <button type="submit" disabled={isLoading} className="btn btn-primary btn-lg w-full">
                            {isLoading ? <><span className="inline-block h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" aria-hidden="true" /> Iniciando sesión...</> : <><Icon name="play" size={16} /> Entrar a mi colección</>}
                        </button>
                    </form>

                    <p className="mt-8 text-center text-[0.68rem] text-[color:var(--text-3)]">
                        © {new Date().getFullYear()} GameTracker <span aria-hidden="true">·</span> <span className="app-version-badge">v{APP_VERSION}</span>
                        <span className="mt-1 block">Hecho con cariño para gamers.</span>
                    </p>
                </section>
            </div>
        </main>
    );
};

Login.propTypes = {
    onLogin: PropTypes.func.isRequired,
    theme: PropTypes.oneOf(['dark', 'light'])
};

export default Login;
