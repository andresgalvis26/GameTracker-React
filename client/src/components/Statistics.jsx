import { memo } from 'react';
import PropTypes from 'prop-types';
import {
    PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, CartesianGrid,
    Tooltip, ResponsiveContainer, Area, AreaChart
} from 'recharts';
import { getGameProgress } from '../constants/gameOptions';
import Icon from './Icon';
import StorageStats from './StorageStats';

const PLATFORM_COLORS = ['#7c9cff', '#22d3ee', '#a78bfa', '#34d399', '#fbbf24', '#fb7185', '#f472b6', '#38bdf8'];
const STATUS_COLORS = {
    Backlog: '#fbbf24',
    Jugando: '#34d399',
    Rejugando: '#34d399',
    Completado: '#60a5fa',
    'En pausa': '#94a3b8',
    Abandonado: '#fb7185',
    'Sin especificar': '#64748b'
};
const RATING_COLORS = ['#fb7185', '#fb923c', '#fbbf24', '#a3e635', '#34d399'];
const PRIORITY_COLORS = { Alta: '#fb7185', Normal: '#7c9cff', Baja: '#94a3b8' };

const tooltipLabel = (key) => ({
    count: 'Juegos',
    rating: 'Rating medio',
    games: 'Juegos añadidos'
}[key] || key);

const ChartTooltip = ({ active, payload, label }) => {
    if (!active || !payload || !payload.length) return null;
    const title = label || payload[0]?.name || payload[0]?.payload?.name || '';
    return (
        <div className="chart-tooltip">
            <p className="chart-tooltip-title">{title}</p>
            {payload.map((entry, index) => (
                <div key={`${entry.dataKey}-${index}`} className="chart-tooltip-row">
                    <span className="legend-dot" style={{ background: entry.color || entry.payload?.color || 'var(--accent)' }} />
                    <span>{entry.name || tooltipLabel(entry.dataKey)}</span>
                    <span className="chart-tooltip-value">{entry.value}{entry.dataKey === 'rating' ? '/10' : ''}</span>
                </div>
            ))}
        </div>
    );
};

const StatTile = ({ title, value, detail, icon, tone }) => (
    <div className={`stat-tile tone-${tone}`}>
        <div className="stat-tile-head">
            <span className="stat-tile-label">{title}</span>
            <span className="chart-icon !h-8 !w-8"><Icon name={icon} size={16} /></span>
        </div>
        <p className="stat-tile-value">{value}</p>
        <p className="stat-tile-detail">{detail}</p>
    </div>
);

const ChartCard = ({ title, subtitle, icon, tone = 'blue', children, className = '' }) => (
    <section className={`stats-card ${className}`}>
        <div className="chart-head">
            <div>
                <h3 className="chart-title">{title}</h3>
                {subtitle && <p className="chart-subtitle">{subtitle}</p>}
            </div>
            <span className={`chart-icon tone-${tone}`}><Icon name={icon} size={17} /></span>
        </div>
        <div className="chart-body">{children}</div>
    </section>
);

const ChartEmpty = ({ message }) => <div className="chart-empty">{message}</div>;

const Legend = ({ items }) => (
    <div className="chart-legend">
        {items.map((item) => (
            <span key={item.name} className="chart-legend-item">
                <span className="legend-dot" style={{ background: item.color }} />
                {item.name}
                {item.extra && <span className="text-[color:var(--text-3)]">· {item.extra}</span>}
            </span>
        ))}
    </div>
);

const groupWithOther = (items, total, limit = 5) => {
    const sorted = [...items].sort((a, b) => b.count - a.count);
    if (sorted.length <= limit) return sorted.map((item, index) => ({ ...item, color: PLATFORM_COLORS[index % PLATFORM_COLORS.length], percentage: total ? Math.round((item.count / total) * 100) : 0 }));
    const head = sorted.slice(0, limit);
    const rest = sorted.slice(limit).reduce((sum, item) => sum + item.count, 0);
    return [...head, { name: 'Otros', count: rest }].map((item, index) => ({ ...item, color: index === limit ? '#64748b' : PLATFORM_COLORS[index % PLATFORM_COLORS.length], percentage: total ? Math.round((item.count / total) * 100) : 0 }));
};

const Statistics = ({ games }) => {
    const trackableGames = games.filter((game) => !game.isOnline);
    const onlineCount = games.length - trackableGames.length;
    const ratedGames = games.filter((game) => Number(game.rating) > 0);
    const completedGames = trackableGames.filter((game) => game.status === 'Completado');
    const backlogGames = trackableGames.filter((game) => game.status === 'Backlog').length;

    const averageRating = ratedGames.length
        ? ratedGames.reduce((sum, game) => sum + Number(game.rating), 0) / ratedGames.length
        : 0;
    const completionRate = trackableGames.length ? (completedGames.length / trackableGames.length) * 100 : 0;
    const replayableGames = completedGames.filter((game) => game.replayable).length;
    const replayabilityRate = completedGames.length ? (replayableGames / completedGames.length) * 100 : 0;
    const totalHours = games.reduce((sum, game) => sum + (Number(game.hoursPlayed) || 0), 0);
    const gamesWithHours = games.filter((game) => Number(game.hoursPlayed) > 0).length;
    const wishlistCount = games.filter((game) => game.wishlist).length;
    const progressValues = trackableGames.map((game) => getGameProgress(game)).filter((value) => value !== null);
    const averageProgress = progressValues.length ? Math.round(progressValues.reduce((sum, value) => sum + value, 0) / progressValues.length) : 0;

    const platformCounts = Object.entries(games.reduce((acc, game) => {
        const platform = game.platform || 'Sin especificar';
        acc[platform] = (acc[platform] || 0) + 1;
        return acc;
    }, {})).map(([name, count]) => ({ name, count }));
    const platformChartData = groupWithOther(platformCounts, games.length, 5);

    const statusCounts = Object.entries(games.reduce((acc, game) => {
        const status = game.status || 'Sin especificar';
        acc[status] = (acc[status] || 0) + 1;
        return acc;
    }, {})).map(([name, count]) => ({ name, count, percentage: games.length ? Math.round((count / games.length) * 100) : 0 }));
    const statusChartData = statusCounts.sort((a, b) => b.count - a.count);
    const statusLegend = statusChartData.map((item) => ({ name: item.name, color: STATUS_COLORS[item.name] || '#64748b', extra: `${item.count} · ${item.percentage}%` }));

    const ratingByPlatform = ratedGames.reduce((acc, game) => {
        if (!acc[game.platform]) acc[game.platform] = { total: 0, count: 0 };
        acc[game.platform].total += Number(game.rating);
        acc[game.platform].count += 1;
        return acc;
    }, {});
    const ratingChartData = Object.entries(ratingByPlatform)
        .map(([platform, data]) => ({ platform, rating: Math.round((data.total / data.count) * 10) / 10, games: data.count }))
        .sort((a, b) => b.rating - a.rating);

    const ratingBuckets = [
        { range: '9-10', test: (rating) => rating >= 9 },
        { range: '8-9', test: (rating) => rating >= 8 && rating < 9 },
        { range: '7-8', test: (rating) => rating >= 7 && rating < 8 },
        { range: '6-7', test: (rating) => rating >= 6 && rating < 7 },
        { range: '1-6', test: (rating) => rating < 6 }
    ];
    const ratingDistributionData = ratingBuckets.map((bucket, index) => ({
        range: bucket.range,
        count: ratedGames.filter((game) => bucket.test(Number(game.rating))).length,
        color: RATING_COLORS[index]
    }));

    const monthlyCounts = games.reduce((acc, game) => {
        const date = new Date(game.createdAt);
        if (Number.isNaN(date.getTime())) return acc;
        const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
        acc[key] = (acc[key] || 0) + 1;
        return acc;
    }, {});
    const monthNames = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'];
    const now = new Date();
    const last8Months = Array.from({ length: 8 }, (_, index) => {
        const date = new Date(now.getFullYear(), now.getMonth() - (7 - index), 1);
        const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
        return { month: `${monthNames[date.getMonth()]} '${String(date.getFullYear()).slice(2)}`, games: monthlyCounts[key] || 0 };
    });

    const topRatedGames = [...ratedGames]
        .sort((a, b) => Number(b.rating) - Number(a.rating))
        .slice(0, 5)
        .map((game) => ({ id: game.id, title: game.title, fullTitle: game.title, rating: game.rating, platform: game.platform, imageUrl: game.imageUrl }));

    const pcGames = games.filter((game) => game.platform === 'PC' && game.pcStore);
    const pcStoreChartData = groupWithOther(
        Object.entries(pcGames.reduce((acc, game) => { acc[game.pcStore] = (acc[game.pcStore] || 0) + 1; return acc; }, {})).map(([name, count]) => ({ name, count })),
        pcGames.length,
        4
    );

    const genreCounts = Object.entries(games.reduce((acc, game) => {
        if (Array.isArray(game.genres)) game.genres.filter(Boolean).forEach((genre) => { acc[genre] = (acc[genre] || 0) + 1; });
        return acc;
    }, {})).map(([name, count]) => ({ name, count })).sort((a, b) => b.count - a.count).slice(0, 6);
    const genreTotal = genreCounts.reduce((sum, item) => sum + item.count, 0);

    const priorityCounts = Object.entries(games.reduce((acc, game) => {
        const priority = game.priority || 'Normal';
        acc[priority] = (acc[priority] || 0) + 1;
        return acc;
    }, {})).map(([name, count]) => ({ name, count, color: PRIORITY_COLORS[name] || '#7c9cff', percentage: games.length ? Math.round((count / games.length) * 100) : 0 }))
        .sort((a, b) => b.count - a.count);

    const onlineChartData = [
        { name: 'Jugables', count: trackableGames.length, color: '#7c9cff' },
        { name: 'Online', count: onlineCount, color: '#22d3ee' }
    ].filter((item) => item.count > 0);

    const avgGamesPerMonth = last8Months.reduce((sum, month) => sum + month.games, 0) / 8;
    const estimatedBacklogMonths = avgGamesPerMonth > 0 ? Math.ceil(backlogGames / avgGamesPerMonth) : 0;
    const bestPlatform = ratingChartData[0]?.platform;

    const balanceRows = [
        { label: 'Completados', count: completedGames.length, percent: completionRate, color: 'linear-gradient(90deg, #34d399, #22d3ee)' },
        { label: 'Backlog', count: backlogGames, percent: trackableGames.length ? (backlogGames / trackableGames.length) * 100 : 0, color: 'linear-gradient(90deg, #fbbf24, #fb923c)' }
    ];

    return (
        <div className="stats-page">
            <section className="stats-hero animate-fade-up">
                <div className="relative z-10 flex flex-wrap items-end justify-between gap-4">
                    <div>
                        <p className="eyebrow"><span className="eyebrow-dot" /> Analítica personal</p>
                        <h2 className="mt-2 text-2xl font-black tracking-[-0.04em] text-[color:var(--text)] sm:text-3xl">Tu colección en datos</h2>
                        <p className="mt-2 max-w-2xl text-sm leading-6 text-[color:var(--text-2)]">Descubre tus hábitos, tu progreso real y hacia dónde se mueve tu biblioteca.</p>
                    </div>
                    <div className="flex flex-wrap gap-2">
                        <span className="badge badge-neutral"><Icon name="trophy" size={12} /> {completedGames.length} completados</span>
                        <span className="badge badge-online"><Icon name="globe" size={12} /> {onlineCount} online</span>
                        <span className="badge badge-wishlist"><Icon name="bookmark" size={12} /> {wishlistCount} deseados</span>
                    </div>
                </div>
            </section>

            <div className="stagger grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-6">
                <StatTile title="Promedio" value={`${averageRating.toFixed(1)}/10`} detail={`${ratedGames.length} juegos puntuados`} icon="star" tone="gold" />
                <StatTile title="Completado" value={`${completionRate.toFixed(1)}%`} detail={`${completedGames.length} de ${trackableGames.length} jugables`} icon="check" tone="emerald" />
                <StatTile title="Rejugabilidad" value={`${replayabilityRate.toFixed(0)}%`} detail={`${replayableGames} de ${completedGames.length} completados`} icon="play" tone="violet" />
                <StatTile title="Backlog" value={estimatedBacklogMonths > 0 ? `~${estimatedBacklogMonths}m` : 'N/A'} detail={`${backlogGames} pendientes · ${avgGamesPerMonth > 0 ? `${avgGamesPerMonth.toFixed(1)}/mes` : 'sin ritmo'}`} icon="clock" tone="amber" />
                <StatTile title="Horas jugadas" value={`${totalHours.toLocaleString('es-ES', { maximumFractionDigits: 1 })} h`} detail={gamesWithHours > 0 ? `En ${gamesWithHours} juegos` : 'Sin horas registradas'} icon="clockHistory" tone="cyan" />
                <StatTile title="Progreso medio" value={`${averageProgress}%`} detail={`${progressValues.length} juegos con progreso`} icon="chart" tone="blue" />
            </div>

            <StorageStats />

            <div className="grid gap-4 xl:grid-cols-[1.45fr_1fr]">
                <ChartCard title="Actividad mensual" subtitle="Juegos añadidos durante los últimos 8 meses" icon="chart" tone="blue">
                    <ResponsiveContainer width="100%" height={280}>
                        <AreaChart data={last8Months} margin={{ top: 10, right: 14, left: -18, bottom: 0 }}>
                            <defs>
                                <linearGradient id="activityGradient" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="5%" stopColor="#5b7cfa" stopOpacity={0.5} />
                                    <stop offset="95%" stopColor="#5b7cfa" stopOpacity={0.02} />
                                </linearGradient>
                            </defs>
                            <CartesianGrid strokeDasharray="3 6" stroke="var(--chart-grid)" vertical={false} />
                            <XAxis dataKey="month" tick={{ fill: 'var(--chart-tick)', fontSize: 11 }} tickLine={false} axisLine={false} />
                            <YAxis allowDecimals={false} tick={{ fill: 'var(--chart-tick)', fontSize: 11 }} tickLine={false} axisLine={false} />
                            <Tooltip content={<ChartTooltip />} cursor={{ stroke: 'var(--border-strong)', strokeDasharray: '4 4' }} />
                            <Area type="monotone" dataKey="games" stroke="#7c9cff" strokeWidth={3} fill="url(#activityGradient)" activeDot={{ r: 5, fill: '#22d3ee', stroke: '#0b1224', strokeWidth: 2 }} />
                        </AreaChart>
                    </ResponsiveContainer>
                </ChartCard>

                <ChartCard title="Progreso y equilibrio" subtitle="Avance de los juegos jugables" icon="target" tone="cyan">
                    <div className="gauge-wrap">
                        <div className="gauge" style={{ '--value': averageProgress }} role="img" aria-label={`Progreso medio ${averageProgress}%`}>
                            <div><p className="gauge-value">{averageProgress}%</p><p className="gauge-label">progreso medio</p></div>
                        </div>
                        <div className="min-w-[10rem] flex-1 space-y-3">
                            {balanceRows.map((row) => (
                                <div key={row.label} className="balance-row">
                                    <div className="balance-row-head"><span>{row.label}</span><strong>{row.count}</strong></div>
                                    <div className="progress-track h-2"><div className="progress-bar" style={{ width: `${Math.max(0, Math.min(100, row.percent))}%`, background: row.color }} /></div>
                                </div>
                            ))}
                            <div className="flex flex-wrap gap-2 pt-1">
                                <span className="badge badge-neutral"><Icon name="library" size={12} /> {trackableGames.length} jugables</span>
                                <span className="badge badge-online"><Icon name="globe" size={12} /> {onlineCount} online</span>
                            </div>
                        </div>
                    </div>
                </ChartCard>
            </div>

            <div className="grid gap-4 lg:grid-cols-2 xl:grid-cols-3">
                <ChartCard title="Estado de la colección" subtitle="Distribución actual de todos tus juegos" icon="layers" tone="amber">
                    <ResponsiveContainer width="100%" height={220}>
                        <BarChart data={statusChartData} margin={{ top: 10, right: 8, left: -22, bottom: 0 }}>
                            <CartesianGrid strokeDasharray="3 6" stroke="var(--chart-grid)" vertical={false} />
                            <XAxis dataKey="name" tick={{ fill: 'var(--chart-tick)', fontSize: 10 }} tickLine={false} axisLine={false} interval={0} />
                            <YAxis allowDecimals={false} tick={{ fill: 'var(--chart-tick)', fontSize: 11 }} tickLine={false} axisLine={false} />
                            <Tooltip content={<ChartTooltip />} cursor={{ fill: 'var(--surface-2)' }} />
                            <Bar dataKey="count" radius={[7, 7, 3, 3]} maxBarSize={48}>
                                {statusChartData.map((entry) => <Cell key={entry.name} fill={STATUS_COLORS[entry.name] || '#64748b'} />)}
                            </Bar>
                        </BarChart>
                    </ResponsiveContainer>
                    <Legend items={statusLegend} />
                </ChartCard>

                <ChartCard title="Plataformas" subtitle="Dónde vive tu colección" icon="gamepad" tone="blue">
                    {platformChartData.length ? (
                        <>
                            <ResponsiveContainer width="100%" height={205}>
                                <PieChart>
                                    <Pie data={platformChartData} dataKey="count" nameKey="name" innerRadius={56} outerRadius={88} paddingAngle={3} stroke="none">
                                        {platformChartData.map((entry) => <Cell key={entry.name} fill={entry.color} />)}
                                    </Pie>
                                    <Tooltip content={<ChartTooltip />} />
                                </PieChart>
                            </ResponsiveContainer>
                            <Legend items={platformChartData.map((item) => ({ name: item.name, color: item.color, extra: `${item.count} · ${item.percentage}%` }))} />
                        </>
                    ) : <ChartEmpty message="Añade juegos para ver tus plataformas." />}
                </ChartCard>

                <ChartCard title="Online vs jugables" subtitle="Qué parte de la colección entra al progreso" icon="globe" tone="cyan">
                    {onlineChartData.length ? (
                        <>
                            <ResponsiveContainer width="100%" height={205}>
                                <PieChart>
                                    <Pie data={onlineChartData} dataKey="count" nameKey="name" innerRadius={56} outerRadius={88} paddingAngle={4} stroke="none">
                                        {onlineChartData.map((entry) => <Cell key={entry.name} fill={entry.color} />)}
                                    </Pie>
                                    <Tooltip content={<ChartTooltip />} />
                                </PieChart>
                            </ResponsiveContainer>
                            <Legend items={onlineChartData.map((item) => ({ name: item.name, color: item.color, extra: `${item.count} juegos` }))} />
                        </>
                    ) : <ChartEmpty message="Sin datos de tipo de juego." />}
                </ChartCard>
            </div>

            <div className="grid gap-4 lg:grid-cols-2">
                <ChartCard title="Distribución de calificaciones" subtitle="Cómo puntúas lo que juegas" icon="star" tone="gold">
                    {ratedGames.length ? (
                        <ResponsiveContainer width="100%" height={260}>
                            <BarChart data={ratingDistributionData} layout="vertical" margin={{ top: 5, right: 18, left: 4, bottom: 0 }}>
                                <CartesianGrid strokeDasharray="3 6" stroke="var(--chart-grid)" horizontal={false} />
                                <XAxis type="number" allowDecimals={false} tick={{ fill: 'var(--chart-tick)', fontSize: 11 }} tickLine={false} axisLine={false} />
                                <YAxis dataKey="range" type="category" tick={{ fill: 'var(--chart-tick)', fontSize: 11 }} tickLine={false} axisLine={false} width={42} />
                                <Tooltip content={<ChartTooltip />} cursor={{ fill: 'var(--surface-2)' }} />
                                <Bar dataKey="count" radius={[3, 7, 7, 3]} maxBarSize={24}>
                                    {ratingDistributionData.map((entry) => <Cell key={entry.range} fill={entry.color} />)}
                                </Bar>
                            </BarChart>
                        </ResponsiveContainer>
                    ) : <ChartEmpty message="Puntúa tus juegos para descubrir tus preferencias." />}
                </ChartCard>

                <ChartCard title="Rating medio por plataforma" subtitle="Dónde encuentras tus mejores experiencias" icon="trophy" tone="violet">
                    {ratingChartData.length ? (
                        <ResponsiveContainer width="100%" height={260}>
                            <BarChart data={ratingChartData} margin={{ top: 10, right: 10, left: -22, bottom: 0 }}>
                                <CartesianGrid strokeDasharray="3 6" stroke="var(--chart-grid)" vertical={false} />
                                <XAxis dataKey="platform" tick={{ fill: 'var(--chart-tick)', fontSize: 10 }} tickLine={false} axisLine={false} />
                                <YAxis domain={[0, 10]} tick={{ fill: 'var(--chart-tick)', fontSize: 11 }} tickLine={false} axisLine={false} />
                                <Tooltip content={<ChartTooltip />} cursor={{ fill: 'var(--surface-2)' }} />
                                <Bar dataKey="rating" radius={[7, 7, 3, 3]} maxBarSize={48}>
                                    {ratingChartData.map((entry, index) => <Cell key={entry.platform} fill={PLATFORM_COLORS[index % PLATFORM_COLORS.length]} />)}
                                </Bar>
                            </BarChart>
                        </ResponsiveContainer>
                    ) : <ChartEmpty message="Aún no hay ratings por plataforma." />}
                    {bestPlatform && <p className="mt-2 text-[0.7rem] text-[color:var(--text-3)]"><Icon name="trophy" size={12} className="inline mr-1 text-[color:var(--gold-text)]" /> Mejor plataforma: <strong className="text-[color:var(--text-2)]">{bestPlatform}</strong></p>}
                </ChartCard>
            </div>

            <div className="grid gap-4 lg:grid-cols-2 xl:grid-cols-3">
                <ChartCard title="Géneros favoritos" subtitle="Los géneros más presentes en tu colección" icon="sparkles" tone="pink">
                    {genreCounts.length ? (
                        <>
                            <ResponsiveContainer width="100%" height={230}>
                                <BarChart data={genreCounts} layout="vertical" margin={{ top: 5, right: 18, left: 4, bottom: 0 }}>
                                    <CartesianGrid strokeDasharray="3 6" stroke="var(--chart-grid)" horizontal={false} />
                                    <XAxis type="number" allowDecimals={false} hide />
                                    <YAxis dataKey="name" type="category" tick={{ fill: 'var(--chart-tick)', fontSize: 10 }} tickLine={false} axisLine={false} width={82} />
                                    <Tooltip content={<ChartTooltip />} cursor={{ fill: 'var(--surface-2)' }} />
                                    <Bar dataKey="count" fill="#f472b6" radius={[3, 7, 7, 3]} maxBarSize={20} />
                                </BarChart>
                            </ResponsiveContainer>
                            <p className="mt-1 text-[0.68rem] text-[color:var(--text-3)]">{genreTotal} etiquetas de género en total</p>
                        </>
                    ) : <ChartEmpty message="Añade géneros a tus juegos para ver esta gráfica." />}
                </ChartCard>

                <ChartCard title="Prioridad de la colección" subtitle="Cómo se reparten tus juegos por prioridad" icon="flag" tone="rose">
                    <ResponsiveContainer width="100%" height={230}>
                        <BarChart data={priorityCounts} layout="vertical" margin={{ top: 5, right: 18, left: 4, bottom: 0 }}>
                            <CartesianGrid strokeDasharray="3 6" stroke="var(--chart-grid)" horizontal={false} />
                            <XAxis type="number" allowDecimals={false} hide />
                            <YAxis dataKey="name" type="category" tick={{ fill: 'var(--chart-tick)', fontSize: 10 }} tickLine={false} axisLine={false} width={52} />
                            <Tooltip content={<ChartTooltip />} cursor={{ fill: 'var(--surface-2)' }} />
                            <Bar dataKey="count" radius={[3, 7, 7, 3]} maxBarSize={22}>
                                {priorityCounts.map((entry) => <Cell key={entry.name} fill={entry.color} />)}
                            </Bar>
                        </BarChart>
                    </ResponsiveContainer>
                    <Legend items={priorityCounts.map((item) => ({ name: item.name, color: item.color, extra: `${item.count} · ${item.percentage}%` }))} />
                </ChartCard>

                <ChartCard title="Tiendas PC favoritas" subtitle="Dónde compras tus juegos de PC" icon="layers" tone="amber">
                    {pcStoreChartData.length ? (
                        <>
                            <ResponsiveContainer width="100%" height={205}>
                                <PieChart>
                                    <Pie data={pcStoreChartData} dataKey="count" nameKey="name" innerRadius={52} outerRadius={82} paddingAngle={3} stroke="none">
                                        {pcStoreChartData.map((entry) => <Cell key={entry.name} fill={entry.color} />)}
                                    </Pie>
                                    <Tooltip content={<ChartTooltip />} />
                                </PieChart>
                            </ResponsiveContainer>
                            <Legend items={pcStoreChartData.map((item) => ({ name: item.name, color: item.color, extra: `${item.count}` }))} />
                        </>
                    ) : <ChartEmpty message="Añade la tienda a tus juegos de PC para verlas aquí." />}
                </ChartCard>
            </div>

            <div className="grid gap-4 xl:grid-cols-[1.1fr_1fr]">
                <ChartCard title="Top 5 mejor puntuados" subtitle="Tus experiencias favoritas hasta ahora" icon="trophy" tone="gold">
                    {topRatedGames.length ? (
                        <div className="top-list">
                            {topRatedGames.map((game, index) => (
                                <div key={game.id ?? index} className="top-item">
                                    <div className="flex min-w-0 items-center gap-3">
                                        <span className={`top-rank ${index === 0 ? 'top-rank-1' : index === 1 ? 'top-rank-2' : index === 2 ? 'top-rank-3' : ''}`}>{index + 1}</span>
                                        <div className="min-w-0">
                                            <p className="truncate text-sm font-bold text-[color:var(--text)]" title={game.fullTitle}>{game.title}</p>
                                            <p className="mt-0.5 text-[0.68rem] text-[color:var(--text-3)]">{game.platform}</p>
                                        </div>
                                    </div>
                                    <div className="flex shrink-0 items-baseline gap-1 text-[color:var(--gold-text)]">
                                        <Icon name="star" size={14} />
                                        <span className="text-lg font-black">{Number(game.rating).toFixed(1)}</span>
                                        <span className="text-[0.68rem] text-[color:var(--text-3)]">/10</span>
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : <ChartEmpty message="Puntúa tus juegos para ver el top." />}
                </ChartCard>

                <section className="stats-card">
                    <div className="chart-head">
                        <div><h3 className="chart-title">Insights de tu colección</h3><p className="chart-subtitle">Lecturas rápidas para decidir tu próxima partida</p></div>
                        <span className="chart-icon tone-violet"><Icon name="sparkles" size={17} /></span>
                    </div>
                    <div className="insight-grid">
                        <div className="insight-card">
                            <h4 className="insight-title"><Icon name="chart" size={15} className="text-[color:var(--accent)]" /> Análisis de actividad</h4>
                            <p className="insight-text">
                                {avgGamesPerMonth > 0
                                    ? `Añades aproximadamente ${avgGamesPerMonth.toFixed(1)} juegos por mes. ${backlogGames > 0 ? `Con tu backlog actual, te tomaría unos ${estimatedBacklogMonths} meses vaciarlo.` : 'No tienes backlog pendiente.'}`
                                    : 'Añade más juegos durante algunos meses para obtener una estimación de tu ritmo.'}
                            </p>
                        </div>
                        <div className="insight-card">
                            <h4 className="insight-title"><Icon name="target" size={15} className="text-[color:var(--violet-text)]" /> Recomendación</h4>
                            <p className="insight-text">
                                {replayabilityRate < 30
                                    ? 'Prueba juegos con mayor valor de rejugabilidad para sacar más partido a tu colección.'
                                    : replayabilityRate > 70
                                        ? '¡Excelente! Tienes muy buen ojo para juegos con alta rejugabilidad.'
                                        : 'Tienes un buen equilibrio entre experiencias únicas y juegos rejugables.'}
                            </p>
                        </div>
                    </div>
                </section>
            </div>
        </div>
    );
};

ChartTooltip.propTypes = { active: PropTypes.bool, payload: PropTypes.array, label: PropTypes.oneOfType([PropTypes.string, PropTypes.number]) };
StatTile.propTypes = { title: PropTypes.string.isRequired, value: PropTypes.string.isRequired, detail: PropTypes.string.isRequired, icon: PropTypes.string.isRequired, tone: PropTypes.string.isRequired };
ChartCard.propTypes = { title: PropTypes.string.isRequired, subtitle: PropTypes.string, icon: PropTypes.string.isRequired, tone: PropTypes.string, children: PropTypes.node.isRequired, className: PropTypes.string };
ChartEmpty.propTypes = { message: PropTypes.string.isRequired };
Legend.propTypes = { items: PropTypes.array.isRequired };
Statistics.propTypes = { games: PropTypes.array.isRequired };

export default memo(Statistics);
