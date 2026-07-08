import React, { useEffect, useState, useRef } from 'react';
import api from '../services/api';
import {
  Chart as ChartJS, ArcElement, Tooltip, Legend, CategoryScale,
  LinearScale, BarElement, LineElement, PointElement, Filler,
} from 'chart.js';
import { Doughnut, Bar, Line } from 'react-chartjs-2';
import { MapContainer, TileLayer, CircleMarker, Popup } from 'react-leaflet';
import {
  LayoutDashboardIcon, TrendingUpIcon, MapPinIcon, AlertTriangleIcon,
  CheckCircle2Icon, MailIcon, ClockIcon, RefreshCwIcon,
} from 'lucide-react';

ChartJS.register(ArcElement, Tooltip, Legend, CategoryScale, LinearScale, BarElement, LineElement, PointElement, Filler);

const CATEGORY_COLORS = { ROADS: '#3755c3', SEWAGE: '#006c49', GARBAGE: '#6b4200' };
const STATUS_COLORS = { SENT: '#006c49', PENDING: '#6b4200', IN_PROGRESS: '#1e40af', ESCALATED: '#ba1a1a', RESOLVED: '#10b981' };

const StatCard = ({ label, value, icon: Icon, color }) => (
  <div className="card p-6 flex items-center gap-4">
    <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${color}`}>
      <Icon className="w-6 h-6 text-white" />
    </div>
    <div>
      <p className="font-display font-extrabold text-3xl text-on-surface">{value ?? '—'}</p>
      <p className="text-sm text-on-surface-variant">{label}</p>
    </div>
  </div>
);

const CHART_OPTIONS = {
  responsive: true,
  plugins: { legend: { display: false } },
  scales: {
    x: { grid: { display: false }, ticks: { font: { family: 'Inter' } } },
    y: { grid: { color: '#c4c5d520' }, ticks: { font: { family: 'Inter' } } },
  },
};

const Dashboard = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const mapRef = useRef(null);

  const fetchData = async () => {
    setLoading(true);
    try {
      const res = await api.get('/dashboard');
      setData(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchData(); }, []);

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="w-10 h-10 rounded-full border-4 border-primary-fixed border-t-primary animate-spin" />
          <p className="text-on-surface-variant text-sm">Loading dashboard data…</p>
        </div>
      </div>
    );
  }

  const catLabels = data?.categoryBreakdown?.map(c => c._id) || [];
  const catCounts = data?.categoryBreakdown?.map(c => c.count) || [];

  const statusLabels = data?.statusBreakdown?.map(s => s._id) || [];
  const statusCounts = data?.statusBreakdown?.map(s => s.count) || [];

  const trendLabels = data?.dailyTrend?.map(d => d._id.slice(5)) || [];
  const trendCounts = data?.dailyTrend?.map(d => d.count) || [];

  const areaLabels = data?.areaBreakdown?.map(a => a._id) || [];
  const areaCounts = data?.areaBreakdown?.map(a => a.count) || [];

  const mapCenter = data?.heatmapData?.length > 0
    ? [data.heatmapData[0].latitude, data.heatmapData[0].longitude]
    : [20.5937, 78.9629]; // India center

  return (
    <div className="page-wrapper">
      <div className="page-content">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8 animate-fade-in">
          <div>
            <h1 className="font-display text-3xl font-bold text-on-surface">CiviTrack Operations</h1>
            <p className="text-on-surface-variant mt-1">Municipal issue monitoring, service readiness, and location-based incident visibility</p>
          </div>
          <button onClick={fetchData} className="btn-secondary flex items-center gap-2 self-start">
            <RefreshCwIcon className="w-4 h-4" /> Refresh
          </button>
        </div>

        {/* Stat cards */}
        <div className="grid grid-cols-2 lg:grid-cols-5 gap-4 mb-8 animate-slide-up">
          <StatCard label="Total Complaints" value={data?.stats?.total} icon={LayoutDashboardIcon} color="hero-gradient" />
          <StatCard label="Sent" value={data?.stats?.sent} icon={MailIcon} color="bg-secondary" />
          <StatCard label="Pending" value={data?.stats?.pending} icon={ClockIcon} color="bg-tertiary" />
          <StatCard label="Escalated" value={data?.stats?.escalated} icon={AlertTriangleIcon} color="bg-red-500" />
          <StatCard label="Resolved" value={data?.stats?.resolved} icon={CheckCircle2Icon} color="bg-green-600" />
        </div>

        <div className="grid lg:grid-cols-3 gap-6 mb-8 animate-slide-up">
          {/* Category Doughnut */}
          <div className="card p-6">
            <h2 className="font-display font-bold text-lg text-on-surface mb-6">By Category</h2>
            {catLabels.length > 0 ? (
              <>
                <Doughnut data={{
                  labels: catLabels,
                  datasets: [{ data: catCounts, backgroundColor: catLabels.map(c => CATEGORY_COLORS[c] || '#757684'), borderWidth: 0, hoverOffset: 6 }],
                }} options={{ plugins: { legend: { position: 'bottom', labels: { font: { family: 'Inter' }, boxWidth: 12 } } } }} />
              </>
            ) : <p className="text-center text-outline py-12 text-sm">No data yet</p>}
          </div>

          {/* Status Doughnut */}
          <div className="card p-6">
            <h2 className="font-display font-bold text-lg text-on-surface mb-6">By Status</h2>
            {statusLabels.length > 0 ? (
              <Doughnut data={{
                labels: statusLabels,
                datasets: [{ data: statusCounts, backgroundColor: statusLabels.map(s => STATUS_COLORS[s] || '#757684'), borderWidth: 0, hoverOffset: 6 }],
              }} options={{ plugins: { legend: { position: 'bottom', labels: { font: { family: 'Inter' }, boxWidth: 12 } } } }} />
            ) : <p className="text-center text-outline py-12 text-sm">No data yet</p>}
          </div>

          {/* Top Areas */}
          <div className="card p-6">
            <h2 className="font-display font-bold text-lg text-on-surface mb-4">Top Areas</h2>
            {areaLabels.length > 0 ? (
              <div className="space-y-3">
                {data.areaBreakdown.slice(0, 6).map((a, i) => (
                  <div key={a._id} className="flex items-center gap-3">
                    <span className="font-display font-bold text-sm w-5 text-outline">{i + 1}</span>
                    <div className="flex-1 min-w-0">
                      <div className="flex justify-between mb-1">
                        <span className="text-xs text-on-surface font-medium truncate max-w-[160px]">{a._id}</span>
                        <span className="text-xs font-bold text-primary">{a.count}</span>
                      </div>
                      <div className="h-1.5 bg-surface-container-high rounded-full overflow-hidden">
                        <div className="h-full hero-gradient rounded-full transition-all duration-500"
                          style={{ width: `${(a.count / (data.areaBreakdown[0]?.count || 1)) * 100}%` }} />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : <p className="text-center text-outline py-12 text-sm">No data yet</p>}
          </div>
        </div>

        {/* Daily Trend */}
        <div className="card p-6 mb-8 animate-slide-up">
          <h2 className="font-display font-bold text-lg text-on-surface mb-6">Complaints Over Last 30 Days</h2>
          {trendLabels.length > 0 ? (
            <Line
              data={{
                labels: trendLabels,
                datasets: [{
                  label: 'Complaints',
                  data: trendCounts,
                  borderColor: '#1e40af',
                  backgroundColor: 'rgba(30, 64, 175, 0.08)',
                  borderWidth: 2.5,
                  pointBackgroundColor: '#1e40af',
                  pointRadius: 4,
                  fill: true,
                  tension: 0.4,
                }],
              }}
              options={{ ...CHART_OPTIONS, plugins: { legend: { display: false } } }}
            />
          ) : <p className="text-center text-outline py-12 text-sm">No trend data yet</p>}
        </div>

        {/* Area Bar Chart */}
        {areaLabels.length > 0 && (
          <div className="card p-6 mb-8 animate-slide-up">
            <h2 className="font-display font-bold text-lg text-on-surface mb-6">Area-wise Complaint Volume</h2>
            <Bar
              data={{
                labels: areaLabels,
                datasets: [{
                  label: 'Complaints',
                  data: areaCounts,
                  backgroundColor: 'rgba(30, 64, 175, 0.7)',
                  borderRadius: 8,
                  borderSkipped: false,
                  hoverBackgroundColor: '#1e40af',
                }],
              }}
              options={{ ...CHART_OPTIONS, plugins: { legend: { display: false } } }}
            />
          </div>
        )}

        {/* Heatmap (Leaflet) */}
        <div className="card p-6 animate-slide-up">
          <div className="flex items-center gap-2 mb-4">
            <MapPinIcon className="w-5 h-5 text-primary" />
            <h2 className="font-display font-bold text-lg text-on-surface">Issue Heatmap</h2>
            <span className="ml-2 text-xs text-outline">{data?.heatmapData?.length || 0} reports plotted</span>
          </div>
          <div className="h-[450px] rounded-xl overflow-hidden">
            {typeof window !== 'undefined' && (
              <MapContainer
                center={mapCenter}
                zoom={data?.heatmapData?.length > 0 ? 10 : 5}
                style={{ height: '100%', width: '100%' }}
                ref={mapRef}
              >
                <TileLayer
                  attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
                  url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                />
                {data?.heatmapData?.map((point, i) => (
                  <CircleMarker
                    key={i}
                    center={[point.latitude, point.longitude]}
                    radius={10}
                    fillColor={CATEGORY_COLORS[point.category] || '#1e40af'}
                    fillOpacity={0.65}
                    stroke={false}
                  >
                    <Popup>
                      <div className="text-xs">
                        <strong>{point.category}</strong><br />
                        Status: {point.status}
                      </div>
                    </Popup>
                  </CircleMarker>
                ))}
              </MapContainer>
            )}
          </div>
          <div className="flex flex-wrap gap-4 mt-4">
            {Object.entries(CATEGORY_COLORS).map(([k, v]) => (
              <div key={k} className="flex items-center gap-2 text-xs text-on-surface-variant">
                <span className="w-3 h-3 rounded-full" style={{ backgroundColor: v }} />
                {k}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
