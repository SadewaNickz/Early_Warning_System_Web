import { useState, useEffect, useRef } from 'react';
import {
  ArrowDownToLine,
  ArrowRight,
  ArrowUpRight,
  Bell,
  ChevronDown,
  ChevronRight,
  CircleHelp,
  CloudRain,
  Droplets,
  LayoutGrid,
  MapPin,
  Radio,
  Settings2,
  ShieldCheck,
  Video,
  Waves,
  Wifi,
  X,
  Check,
  Clock3,
  Search,
  Menu,
  SlidersHorizontal,
  LogOut,
  Lock,
  User,
  Eye,
  EyeOff,
  Calendar,
  Printer,
  FileSpreadsheet,
  TrendingUp,
  Filter,
} from 'lucide-react';
import {
  Area,
  AreaChart,
  Bar,
  CartesianGrid,
  ComposedChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';

import { formatWater, isWaterReading } from './waterData';
import { type AlertLimits, defaultLimits, rainCondition } from './rainfall';
import type { WaterReading } from './waterData';

type DeviceState = 'online' | 'offline' | 'unconfigured';
type DeviceStatus = Record<'sensors' | 'cameras', Partial<Record<string, DeviceState>>>;
type StationNotice = { name: string; conditions: string[] };
type DailyRainReport = {
  node_id: string;
  name: string;
  today_rainfall_mm: number;
  today_rain_from_wib?: string | null;
  today_rain_to_wib?: string | null;
};
const deviceLabels: Record<DeviceState, string> = {
  online: 'Online',
  offline: 'Offline',
  unconfigured: 'Belum dikonfigurasi',
};

interface UserProfile {
  name: string;
  role: string;
  agency: string;
  initials: string;
  id: string;
}

const baseStations = [
  { id: 'ST-BUGANGAN', name: 'Sungai Banger', area: 'ST-BUGANGAN', height: 2.35, rain: 12, limit: 4.5, status: 'Aman', online: true },
  { id: 'ST-TRIMULYO', name: 'Rumah Pompa Trimulyo', area: 'ST-TRIMULYO', height: 3.82, rain: 28, limit: 4.5, status: 'Mendekati batas', online: true },
  { id: 'ST-AHMAD-DAHLAN', name: 'Saluran Jalan Ahmad Dahlan', area: 'ST-AHMAD-DAHLAN', height: 1.85, rain: 8, limit: 4, status: 'Aman', online: true },
];

const nav = [
  { label: 'Ringkasan', icon: LayoutGrid },
  { label: 'CCTV sungai', icon: Video },
  { label: 'Riwayat & laporan', icon: Clock3 },
  { label: 'Perangkat & jaringan', icon: Radio },
];


const baseHistoricalLogs = [
  {
    id: 'LOG-8891',
    time: '05 Okt 2026, 10:00 WIB',
    stationIndex: 1,
    stationName: 'Rumah Pompa Trimulyo',
    area: 'ST-TRIMULYO',
    height: 3.82,
    delta: '+0,12 m',
    deltaType: 'up',
    rainHour: 14.2,
    rainTotal: 28.0,
    limit: 4.5,
    status: 'Mendekati batas',
    action: 'Notifikasi Alarm Siaga Dikirim • Pemantauan Diintensifkan',
  },
  {
    id: 'LOG-8890',
    time: '05 Okt 2026, 09:00 WIB',
    stationIndex: 1,
    stationName: 'Rumah Pompa Trimulyo',
    area: 'ST-TRIMULYO',
    height: 3.70,
    delta: '+0,15 m',
    deltaType: 'up',
    rainHour: 18.0,
    rainTotal: 25.0,
    limit: 4.5,
    status: 'Mendekati batas',
    action: 'Pintu Air DPU Siaga • Petugas Standby',
  },
  {
    id: 'LOG-8889',
    time: '05 Okt 2026, 08:30 WIB',
    stationIndex: 0,
    stationName: 'Sungai Banger',
    area: 'ST-BUGANGAN',
    height: 2.35,
    delta: '+0,05 m',
    deltaType: 'up',
    rainHour: 6.0,
    rainTotal: 12.0,
    limit: 4.5,
    status: 'Aman',
    action: 'Normal • Aliran Terkendali',
  },
  {
    id: 'LOG-8887',
    time: '05 Okt 2026, 07:00 WIB',
    stationIndex: 2,
    stationName: 'Saluran Jalan Ahmad Dahlan',
    area: 'ST-AHMAD-DAHLAN',
    height: 1.85,
    delta: '+0,02 m',
    deltaType: 'up',
    rainHour: 4.0,
    rainTotal: 8.0,
    limit: 4.0,
    status: 'Aman',
    action: 'Normal • Pengukuran Rutin',
  },
  {
    id: 'LOG-8884',
    time: '05 Okt 2026, 04:00 WIB',
    stationIndex: 1,
    stationName: 'Rumah Pompa Trimulyo',
    area: 'ST-TRIMULYO',
    height: 3.55,
    delta: '+0,20 m',
    deltaType: 'up',
    rainHour: 22.5,
    rainTotal: 20.0,
    limit: 4.5,
    status: 'Aman',
    action: 'Hujan Intensitas Lebat Terdeteksi',
  },
  {
    id: 'LOG-8883',
    time: '05 Okt 2026, 03:00 WIB',
    stationIndex: 0,
    stationName: 'Sungai Banger',
    area: 'ST-BUGANGAN',
    height: 2.30,
    delta: '+0,08 m',
    deltaType: 'up',
    rainHour: 5.0,
    rainTotal: 10.0,
    limit: 4.5,
    status: 'Aman',
    action: 'Normal • Pemantauan Radar',
  },
  {
    id: 'LOG-8881',
    time: '04 Okt 2026, 23:00 WIB',
    stationIndex: 1,
    stationName: 'Rumah Pompa Trimulyo',
    area: 'ST-TRIMULYO',
    height: 3.35,
    delta: '+0,10 m',
    deltaType: 'up',
    rainHour: 10.0,
    rainTotal: 12.0,
    limit: 4.5,
    status: 'Aman',
    action: 'Normal • Hujan Sedang',
  },
  {
    id: 'LOG-8880',
    time: '04 Okt 2026, 20:00 WIB',
    stationIndex: 2,
    stationName: 'Saluran Jalan Ahmad Dahlan',
    area: 'ST-AHMAD-DAHLAN',
    height: 1.83,
    delta: '-0,05 m',
    deltaType: 'down',
    rainHour: 1.0,
    rainTotal: 7.0,
    limit: 4.0,
    status: 'Aman',
    action: 'Normal • Air Terpantau Stabil',
  },
];

const cameraUrls: Record<string, string | undefined> = {
  'ST-BUGANGAN': import.meta.env.VITE_CCTV_PLAYER_URL || '/api/cctv/bugangan/',
  'ST-TRIMULYO': import.meta.env.VITE_CCTV_TRIMULYO_URL,
  'ST-AHMAD-DAHLAN': import.meta.env.VITE_CCTV_AHMAD_DAHLAN_URL || '/api/cctv/ahmad-dahlan/',
};

function StationCamera({ station }: { station: { id: string; name: string } }) {
  const url = cameraUrls[station.id];
  return url ? (
    <iframe className="camera-view" title={`CCTV ${station.name}`} src={url} allow="autoplay; fullscreen" allowFullScreen />
  ) : (
    <div className="camera-view camera-idle"><Video size={24} aria-hidden="true" /><span>Kamera belum dikonfigurasi</span></div>
  );
}

function RainGauge({ title, amount, max, detect = false, rule = defaultLimits(4.5) }: {
  title: string;
  amount: number | undefined;
  max: number;
  detect?: boolean; rule?: AlertLimits;
}) {
  const angle = (amount ?? 0) / max * 180;
  const condition = detect ? rainCondition(amount, rule) : undefined;
  const segments = detect
    ? `#16886c 0deg ${rule.light / max * 180}deg, #d89b35 0deg ${rule.heavy / max * 180}deg, #cf5651 0deg 180deg`
    : `#16886c 0deg ${angle}deg, #e5eeea 0deg 180deg`;

  return (
    <div className="rain-gauge">
      <h3>{title}</h3>
      <div className="rain-gauge-dial" aria-hidden="true">
        <div className="rain-gauge-arc" style={{
          background: `conic-gradient(from 270deg at 50% 100%, ${segments}, transparent 180deg)`,
        }} />
        {amount != null && (
          <span className="rain-gauge-needle" style={{ transform: `rotate(${angle}deg)` }} />
        )}
      </div>
      <div className="rain-gauge-scale" aria-hidden="true">
        <span>0</span>
        <span>{max} mm</span>
      </div>
      {amount != null && <p className="rain-gauge-value">{amount.toLocaleString('id-ID')} mm</p>}
      {condition && <span className={`badge ${condition.color}`}>{condition.label}</span>}
      {!detect && amount == null && <p>Belum ada data</p>}
    </div>
  );
}

const loginWave = 'M0 105 C200 105 260 26 460 26 S860 166 1040 130 Q1120 105 1200 105 C1400 105 1460 26 1660 26 S2060 166 2240 130 Q2320 105 2400 105'

export default function App() {
  // Authentication State
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [currentUser, setCurrentUser] = useState<UserProfile | null>(null);
  const [loginUsername, setLoginUsername] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loginError, setLoginError] = useState('');

  // Application State
  const [page, setPage] = useState('Ringkasan');
  const [mobileMenu, setMobileMenu] = useState(false);
  const [selected, setSelected] = useState(0);
  const [stationRanges, setStationRanges] = useState<Record<string, string>>({});
  const stationSections = useRef<Record<string, HTMLElement | null>>({});
  const [filter, setFilter] = useState('Semua status');
  const [search, setSearch] = useState('');
  const [modal, setModal] = useState('');
  const [notice, setNotice] = useState<string | StationNotice[]>('');
  useEffect(() => {
    if (!notice) return;
    const timer = window.setTimeout(() => setNotice(''), 2000);
    return () => window.clearTimeout(timer);
  }, [notice]);
  const [rules, setRules] = useState<Record<string, AlertLimits>>({});
  const [draft, setDraft] = useState(defaultLimits(4.5));
  const [saveError, setSaveError] = useState('');


  // Riwayat & Laporan State
  const [reportStation, setReportStation] = useState<string>('all');
  const [reportPeriod, setReportPeriod] = useState<string>('24 jam');
  const [reportStatusFilter, setReportStatusFilter] = useState<string>('Semua status');
  const [reportSearch, setReportSearch] = useState<string>('');
  const [reportData, setReportData] = useState<any>(null);
  const [reportLoading, setReportLoading] = useState(false);
  const cameraDialog = useRef<HTMLDialogElement>(null);
  const [cameraExpanded, setCameraExpanded] = useState(false);
  const mainShellRef = useRef<HTMLDivElement>(null);
  const [deviceStatus, setDeviceStatus] = useState<DeviceStatus | null>(null);
  const [deviceStatusFailed, setDeviceStatusFailed] = useState(false);

  useEffect(() => {
    if (!isAuthenticated || page !== 'Perangkat & jaringan') return;
    const controller = new AbortController();
    let timer: ReturnType<typeof setTimeout>;
    const base = (import.meta.env.VITE_EWS_API_URL || '').replace(/\/+$/, '');
    setDeviceStatus(null);
    setDeviceStatusFailed(false);

    async function refreshDevices() {
      try {
        const response = await fetch(base + '/api/devices/status', {
          credentials: 'include',
          cache: 'no-store',
          signal: AbortSignal.any([controller.signal, AbortSignal.timeout(20000)]),
        });
        if (!response.ok) throw new Error();
        const status: DeviceStatus = await response.json();
        if (controller.signal.aborted) return;
        setDeviceStatus(status);
        setDeviceStatusFailed(false);
      } catch {
        if (controller.signal.aborted) return;
        setDeviceStatus(null);
        setDeviceStatusFailed(true);
      }
      timer = setTimeout(refreshDevices, 20000);
    }
    void refreshDevices();
    return () => { controller.abort(); clearTimeout(timer); };
  }, [isAuthenticated, page]);

  useEffect(() => {
    mainShellRef.current?.scrollTo({ top: 0, behavior: 'instant' });
  }, [page]);

  const [dailyRain, setDailyRain] = useState<Record<string, number>>({});
  const [hourlyRain, setHourlyRain] = useState<Partial<Record<string, number>>>({});
  const waterAlertActive = useRef(new Map<string,string>());
  const rainAlertActive = useRef(new Map<string,string>());
  const [latestWater, setLatestWater] = useState<Record<string, WaterReading>>({});
  const [waterConnected, setWaterConnected] = useState<Record<string, boolean>>({});
  const [waterNow, setWaterNow] = useState(() => Date.now());
  useEffect(() => {
    if (!isAuthenticated) return;
    const controller = new AbortController();
    let timer: ReturnType<typeof setTimeout>;
    const base = (import.meta.env.VITE_EWS_API_URL || '').replace(/\/+$/, '');
    const mode = import.meta.env.VITE_EWS_MODE || 'SIMULATION';
    async function refresh() {
      const signal = AbortSignal.any([controller.signal, AbortSignal.timeout(5000)]);
      const newAlerts = new Map<string, string[]>();
      let latestRules: Record<string, AlertLimits> = {};
      try {
        const settings = await fetch(base + '/api/alert-limits', { credentials: 'include', signal });
        if (!settings.ok) throw new Error();
        latestRules = await settings.json();
        if (controller.signal.aborted) return;
        setRules(latestRules);
        const response = await fetch(`${base}/api/rainfall/today?mode=${encodeURIComponent(mode)}`, {
          credentials: 'include', cache: 'no-store',
          signal,
        });
        if (response.status === 401 && !controller.signal.aborted) setIsAuthenticated(false);
        if (!response.ok) throw new Error();
        const result = await response.json();
        if (!controller.signal.aborted && result?.totals && typeof result.totals === 'object') {
          setDailyRain(result.totals as Record<string, number>);
          const readings: Partial<Record<string, number>> = {};

          for (const { id } of baseStations) {
            const amount = result.last_hour?.[id];
            if (typeof amount !== 'number' || !Number.isFinite(amount) || amount < 0) continue;
            readings[id] = amount;
            const label = rainCondition(amount, latestRules[id]).label;
            if (amount < (latestRules[id] ?? defaultLimits(4.5)).light) {
              rainAlertActive.current.delete(id);
            } else if (rainAlertActive.current.get(id) !== label) {
              rainAlertActive.current.set(id, label);
              newAlerts.set(id, [label]);
            }
          }
          setHourlyRain(readings);
        }
      } catch {
        if (!controller.signal.aborted) {
          setDailyRain({});
          setHourlyRain({});
        }
      }

      const waterResults = await Promise.allSettled(
        baseStations.map(async (item) => {
          const response = await fetch(
            `${base}/api/latest?mode=${encodeURIComponent(mode)}&node_id=${encodeURIComponent(item.id)}`,
            { credentials: 'include', cache: 'no-store',
              signal: AbortSignal.any([controller.signal, AbortSignal.timeout(5000)]) }
          );
          if (!response.ok) throw new Error();
          const row = await response.json();
          if (!isWaterReading(row)) throw new Error();
          return [item.id, row] as const;
        })
      );

      if (!controller.signal.aborted) {
        for (const result of waterResults) {
          if (result.status !== 'fulfilled') continue;
          const [id, row] = result.value;
          const rule = latestRules[id];
          if (!rule || Date.now() - Date.parse(row.timestamp) > 15000) continue;
          const label = row.water_level >= rule.danger ? 'Bahaya' : row.water_level >= rule.warning ? 'Mendekati batas' : '';
          if (label && waterAlertActive.current.get(id) !== label) {
            newAlerts.set(id, [label, ...(newAlerts.get(id) ?? [])]);
          }
          waterAlertActive.current.set(id, label);
        }
        if (newAlerts.size) {
          setNotice(baseStations.flatMap(({ id, name }) => {
            const conditions = newAlerts.get(id);
            return conditions ? [{ name, conditions }] : [];
          }));
        }
        setWaterNow(Date.now());
        setWaterConnected(Object.fromEntries(waterResults.map((result, index) =>
          [baseStations[index].id, result.status === 'fulfilled'])));
        setLatestWater((prev) => {
          const next = { ...prev };
          for (const res of waterResults) {
            if (res.status === 'fulfilled') {
              const [id, level] = res.value;
              if (!next[id] || level.id >= next[id].id) next[id] = level;
            }
          }
          return next;
        });
      }

      if (!controller.signal.aborted) {
        timer = setTimeout(refresh, 5000);
      }
    }
    void refresh();
    return () => { controller.abort(); clearTimeout(timer); };
  }, [isAuthenticated]);

  const stations = baseStations.map((item) => {
    const rule = rules[item.id] ?? defaultLimits(item.limit);
    const boundary = rule.talut;
    const reading = latestWater[item.id];
    const height = reading?.water_level ?? Number.NaN;
    const online = !!waterConnected[item.id] && !!reading && waterNow - Date.parse(reading.timestamp) <= 15000;
    const rainToday = dailyRain[item.id];
    const status = !reading
      ? 'Belum ada data'
      : !online
      ? 'Data terputus'
      : height >= rule.danger
      ? 'Bahaya'
      : height >= rule.warning
      ? 'Mendekati batas'
      : 'Aman';
    return { ...item, online, height, rain: rainToday ?? 0, rainToday, limit: boundary, status };
  });

  const dangerCount = stations.filter((item) => item.status === 'Bahaya').length;
  const warningCount = stations.filter((item) => item.status === 'Mendekati batas').length;
  const rainAlerts = stations.filter(item => (hourlyRain[item.id] ?? 0) >= (rules[item.id] ?? defaultLimits(item.limit)).light);
  const rainGaugeMax = Math.ceil(Math.max(20, ...stations.map(item => hourlyRain[item.id] ?? 0)) / 10) * 10;
  const alerts = stations
    .filter((item) => item.status === 'Bahaya' || item.status === 'Mendekati batas')
    .sort((first, second) => Number(second.status === 'Bahaya') - Number(first.status === 'Bahaya'));
  const alertStation = alerts[0];

  const statusColor = (status: string) =>
    status === 'Bahaya' ? 'danger' : status === 'Mendekati batas' ? 'amber' : status === 'Aman' ? 'green' : 'gray';

  const station = stations[selected];
  const threshold = station.limit;

  // Keep the overview illustration separate from the database-backed report exports.
  const overviewSeries = [1.65, 1.72, 1.68, 1.78, 1.82, 1.76, 1.93, 2.08, 2.03, 2.17, 2.12, 2.23, 2.29, 2.22, 2.35];
  const latestReading = latestWater[station.id];
  const readingTime = latestReading
    ? new Date(latestReading.timestamp).toLocaleString('id-ID') : 'Belum ada pembacaan';

  const shown = stations.filter(
    (item) =>
      (filter === 'Semua status' || item.status === filter) &&
      `${item.name} ${item.area}`.toLowerCase().includes(search.toLowerCase())
  );

  const [loggingIn, setLoggingIn] = useState(false);
  const authBase = (import.meta.env.VITE_EWS_API_URL || '').replace(/\/+$/, '');

  const [restoringSession, setRestoringSession] = useState(true);
  useEffect(() => {
    let active = true;
    async function restoreSession() {
      try {
        const response = await fetch(authBase + '/api/auth/session', {
          credentials: 'include', signal: AbortSignal.timeout(10000),
        });
        if (!response.ok) return;
        const { user } = await response.json();
        if (active && user) {
          setCurrentUser(user);
          setIsAuthenticated(true);
        }
      } catch {
        if (active) setLoginError('Gateway tidak dapat dihubungi.');
      } finally {
        if (active) setRestoringSession(false);
      }
    }
    void restoreSession();
    return () => { active = false; };
  }, [authBase]);

  async function handleLoginSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoginError('');
    if (!loginUsername.trim() || !loginPassword.trim()) {
      setLoginError('Nama pengguna dan kata sandi wajib diisi.');
      return;
    }
    if (loggingIn) return;
    setLoggingIn(true);
    try {
      const response = await fetch(`${authBase}/api/auth/login`, {
        method: 'POST', credentials: 'include', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: loginUsername.trim(), password: loginPassword }),
        signal: AbortSignal.timeout(10000),
      });
      if (!response.ok) {
        setLoginError(response.status === 401 ? 'ID atau kata sandi salah.' : 'Login gagal. Periksa isian atau gateway.');
        return;
      }
      const { user } = await response.json();
      setCurrentUser(user);
      setLoginPassword('');
      setIsAuthenticated(true);
      setNotice(`Selamat datang, ${user.name}.`);
    } catch {
      setLoginError('Gateway tidak dapat dihubungi.');
    } finally {
      setLoggingIn(false);
    }
  }

  function handleLogout() {
    void fetch(`${authBase}/api/auth/logout`, { method: 'POST', credentials: 'include' }).catch(() => {});
    setIsAuthenticated(false);
    setCurrentUser(null);
    setModal('');
    setMobileMenu(false);
    setNotice('Anda telah berhasil keluar dari sistem.');
  }

  const [passwordError, setPasswordError] = useState('');
  const [changingPassword, setChangingPassword] = useState(false);
  async function changePassword(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const fields = new FormData(event.currentTarget);
    if (fields.get('new') !== fields.get('confirm')) {
      setPasswordError('Konfirmasi password tidak cocok.');
      return;
    }
    setChangingPassword(true);
    setPasswordError('');
    try {
      const response = await fetch(authBase + '/api/auth/password', {
        method: 'POST', credentials: 'include', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ current: fields.get('current'), new: fields.get('new') }),
      });
      if (!response.ok) {
        const error = await response.json();
        setPasswordError(typeof error.detail === 'string' ? error.detail : 'Gagal mengganti password.');
        return;
      }
      handleLogout();
      setNotice('Password berubah. Silakan login kembali.');
    } catch { setPasswordError('Server tidak dapat dihubungi.'); }
    finally { setChangingPassword(false); }
  }

  const reportHoursMap: Record<string, number> = {
    '6 jam': 6,
    '24 jam': 24,
    '3 hari': 72,
    '7 hari': 168,
    '30 hari': 720,
  };
  const reportHours = reportHoursMap[reportPeriod] ?? 24;
  const selectedReportNodeId =
    reportStation === 'all' ? undefined : baseStations[Number(reportStation)]?.id;

  useEffect(() => {
    if (!isAuthenticated || page !== 'Riwayat & laporan') return;
    const controller = new AbortController();
    const base = (import.meta.env.VITE_EWS_API_URL || '').replace(/\/+$/, '');
    const mode = import.meta.env.VITE_EWS_MODE || 'SIMULATION';
    const timer = setTimeout(async () => {
      setReportLoading(true);
      try {
        const params = new URLSearchParams({
          mode,
          hours: String(reportHours),
          limit: '150',
        });
        if (selectedReportNodeId) params.set('node_id', selectedReportNodeId);
        if (reportStatusFilter !== 'Semua status') params.set('status', reportStatusFilter);
        if (reportSearch.trim()) params.set('search', reportSearch.trim());

        const response = await fetch(`${base}/api/reports/summary?${params.toString()}`, {
          credentials: 'include',
          cache: 'no-store',
          signal: AbortSignal.any([controller.signal, AbortSignal.timeout(10000)]),
        });
        if (response.status === 401 && !controller.signal.aborted) {
          setIsAuthenticated(false);
          return;
        }
        if (!response.ok) throw new Error();
        const data = await response.json();
        if (!controller.signal.aborted) {
          setReportData(data);
        }
      } catch {
        // Keep last loaded reportData if request fails temporarily
      } finally {
        if (!controller.signal.aborted) setReportLoading(false);
      }
    }, reportSearch.trim() ? 250 : 0);
    return () => {
      controller.abort();
      clearTimeout(timer);
    };
  }, [isAuthenticated, page, reportHours, selectedReportNodeId, reportStatusFilter, reportSearch]);

  async function downloadBackendReport(format: 'pdf' | 'csv') {
    const base = (import.meta.env.VITE_EWS_API_URL || '').replace(/\/+$/, '');
    const mode = import.meta.env.VITE_EWS_MODE || 'SIMULATION';
    const params = new URLSearchParams({
      format,
      mode,
      hours: String(reportHours),
      limit: format === 'csv' ? '2000' : '200',
    });
    if (selectedReportNodeId) params.set('node_id', selectedReportNodeId);
    if (reportStatusFilter !== 'Semua status') params.set('status', reportStatusFilter);
    if (reportSearch.trim()) params.set('search', reportSearch.trim());

    try {
      const response = await fetch(`${base}/api/reports/export?${params.toString()}`, {
        credentials: 'include',
        cache: 'no-store',
      });
      if (response.status === 401) {
        setIsAuthenticated(false);
        return;
      }
      if (!response.ok) throw new Error();
      const blob = await response.blob();
      const disposition = response.headers.get('content-disposition') || '';
      const match = /filename="?([^";]+)"?/.exec(disposition);
      const fallback = `Laporan-GITA-CANTIK-Semarang-${new Date().toISOString().slice(0, 10)}.${format}`;
      const filename = match?.[1] || fallback;
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement('a');
      anchor.href = url;
      anchor.download = filename;
      anchor.click();
      URL.revokeObjectURL(url);
      setNotice(`Laporan ${format.toUpperCase()} dari database berhasil diunduh.`);
    } catch {
      setNotice(`Gagal mengunduh laporan ${format.toUpperCase()} dari gateway.`);
    }
  }

  // Perhitungan Data Riwayat & Laporan dari Database
  const filteredReportLogs: typeof baseHistoricalLogs = Array.isArray(reportData?.logs)
    ? reportData.logs.map((row: any) => ({
        id: row.id,
        time: row.formatted_time || row.timestamp,
        stationIndex: Math.max(0, baseStations.findIndex((s) => s.id === row.node_id)),
        stationName: row.station_name || row.node_id,
        area: row.node_id,
        height: Number(row.water_level ?? 0),
        delta: row.delta || '0,00 m',
        deltaType: row.delta_type || 'steady',
        rainHour: Number(row.rainfall ?? 0),
        rainTotal: Number(row.rain_total ?? 0),
        limit: Number(row.limit ?? 4.5),
        status: row.status || 'Aman',
        action: row.action || '-',
      }))
    : [];

  const activeReportStation = reportStation === 'all' ? stations[1] : stations[Number(reportStation)];
  const activeReportLimit = rules[activeReportStation.id]?.talut ?? activeReportStation.limit;

  const reportChartData: { time: string; water: number; rain: number }[] =
    Array.isArray(reportData?.hourly_series) && reportData.hourly_series.length > 0
    ? reportData.hourly_series.map((pt: any) => ({
        time: pt.label,
        water: Number(pt.avg_water_level ?? 0),
        rain: Number(pt.rainfall_mm ?? 0),
      }))
    : [{ time: '—', water: 0, rain: 0 }];
  const reportWaterStep = Math.ceil(Math.max(6, activeReportLimit, ...reportChartData.map(point => point.water)) / 6) * 1.5;
  const reportRainStep = Math.ceil(Math.max(30, ...reportChartData.map(point => point.rain)) / 30) * 10;

  const reportMaxWater = reportData?.kpis ? Number(reportData.kpis.peak_water_level ?? 0) : 0;
  const reportMaxRain = reportData?.kpis ? Number(reportData.kpis.max_sample_rainfall_mm ?? 0) : 0;
  const reportTotalRain = (reportData?.kpis ? Number(reportData.kpis.total_rainfall_mm ?? 0) : 0).toFixed(1);
  const reportAlertEvents = reportData?.kpis ? Number(reportData.kpis.alarm_events ?? 0) : 0;
  const reportTotalSamples = reportData?.kpis ? Number(reportData.kpis.total_samples ?? 0) : filteredReportLogs.length;

  function exportReportCSV() {
    void downloadBackendReport('csv');
  }

  function printReport() {
    window.print();
  }

  // JIKA BELUM LOGIN
  if (restoringSession) return <main role="status">Memeriksa sesi...</main>;

  if (!isAuthenticated || !currentUser) {
    return (
      <div className="login-page">
        <div className="login-water" aria-hidden="true">
          {['mist', 'tide', 'current'].map(layer => (
            <svg key={layer} className={layer} viewBox="0 0 2400 400" preserveAspectRatio="none">
              <defs>
                <linearGradient id={layer} x2="0" y2="1">
                  <stop stopColor="currentColor" />
                  <stop offset="1" stopColor="#087967" />
                </linearGradient>
                <path id={`wave-${layer}`} d={loginWave} />
              </defs>
              <path fill={`url(#${layer})`} d={loginWave + " V400 H0Z"} />
              {[0, 7, 16, 28, 44, 65, 92].map(offset => (
                <use key={offset} href={`#wave-${layer}`} y={offset} fill="none" stroke="white" opacity={0.8 - offset / 130} />
              ))}
            </svg>
          ))}
        </div>
        <div className="login-card">
          <div className="login-header">
            <div className="login-logo">
              <span className="brand-icon">
                <Waves size={22} />
              </span>
              <h1>GITA CANTIK</h1>
            </div>
            <p className="login-subtitle">Digitalisasi Peringatan Dini Cuaca dan Tinggi Muka Air Sungai</p>
          </div>

          <form className="login-form" onSubmit={handleLoginSubmit}>
            <div className="login-field">
              <label htmlFor="login-user">Nama pengguna</label>
              <div className="login-input-wrap">
                <User size={16} className="input-icon" />
                <input
                  id="login-user"
                  type="text"
                  placeholder="NIP atau ID petugas"
                  autoComplete="username"
                  value={loginUsername}
                  onChange={(e) => { setLoginUsername(e.target.value); setLoginError(''); }}
                />
              </div>
            </div>

            <div className="login-field">
              <label htmlFor="login-pass">Kata sandi</label>
              <div className="login-input-wrap">
                <Lock size={16} className="input-icon" />
                <input
                  id="login-pass"
                  type={showPassword ? 'text' : 'password'}
                  placeholder="Masukkan kata sandi"
                  autoComplete="current-password"
                  value={loginPassword}
                  onChange={(e) => { setLoginPassword(e.target.value); setLoginError(''); }}
                />
                <button
                  type="button"
                  className="toggle-pwd"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? 'Sembunyikan sandi' : 'Tampilkan sandi'}
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            {loginError && <p className="login-error" role="alert">{loginError}</p>}

            <button type="submit" className="login-btn-submit" disabled={loggingIn}>{loggingIn ? 'Memeriksa akun...' : 'Masuk'}</button>
          </form>

          <div className="login-footer-meta">
            <span>Dinas Pekerjaan Umum Kota Semarang</span>
            <small>v1.0</small>
          </div>
        </div>

        {typeof notice === 'string' && notice && (
          <div className="toast" role="status">
            <Check size={17} />
            <span className="toast-message">{notice}</span>
            <button aria-label="Tutup" onClick={() => setNotice('')}>
              <X size={16} />
            </button>
          </div>
        )}
      </div>
    );
  }

  // JIKA SUDAH LOGIN: TAMPILKAN DASHBOARD/Pusat Pemantauan GITA CANTIK
  return (
    <div className="app-shell">
      {mobileMenu && (
        <button
          className="mobile-scrim"
          aria-label="Tutup menu navigasi"
          onClick={() => setMobileMenu(false)}
        />
      )}

      <aside className={`sidebar ${mobileMenu ? 'mobile-open' : ''}`}>
        <button
          className="mobile-menu-close"
          aria-label="Tutup menu"
          onClick={() => setMobileMenu(false)}
        >
          <X size={22} />
        </button>

        <a className="brand" href="#" onClick={() => setPage('Ringkasan')}>
          <span className="brand-icon">
            <Waves size={24} />
          </span>
          <span>
            GITA CANTIK<span className="brand-sub">KOTA SEMARANG</span>
          </span>
        </a>

        <div className="workspace">
          <span className="workspace-icon">
            <ShieldCheck size={19} />
          </span>
          <div>
            <b>Pusat pemantauan</b>
            <span>{currentUser.agency}</span>
          </div>
          <ChevronDown size={15} />
        </div>

        <span className="nav-caption">PEMANTAUAN</span>
        <nav>
          {nav.map((item) => (
            <button
              className={page === item.label ? 'nav-item active' : 'nav-item'}
              key={item.label}
              onClick={() => {
                setPage(item.label);
                setMobileMenu(false);
              }}
            >
              <item.icon size={19} />
              {item.label}
            </button>
          ))}
          <button className="nav-item" onClick={() => setModal('Peringatan')}>
            <Bell size={19} />
            Peringatan
            <span className="alert-count">{alerts.length + rainAlerts.length}</span>
          </button>
        </nav>

        <span className="nav-caption management">PENGELOLAAN</span>
        {currentUser.role.toLowerCase() === 'administrator' && <button className="nav-item" onClick={() => setModal('Kelola pengguna')}><ShieldCheck size={19} />Kelola pengguna</button>}
        <button
          className="nav-item"
          onClick={() => {
            setDraft(rules[station.id] ?? defaultLimits(threshold));
            setSaveError('');
            setModal('Pengaturan ambang batas');
          }}
        >
          <Settings2 size={19} />
          Pengaturan sistem
        </button>

        <div className="sidebar-bottom">
          <div className="help-box">
            <span className="help-icon">
              <CircleHelp size={20} />
            </span>
            <b>Butuh bantuan?</b>
            <p>Panduan pemantauan GITA CANTIK.</p>
            <button onClick={() => setModal('Panduan pemantauan')}>
              Buka panduan <ArrowUpRight size={15} />
            </button>
          </div>

          <div className="profile">
            <span className="avatar">{currentUser.initials}</span>
            <div>
              <b>{currentUser.name}</b>
              <span>{currentUser.role}</span>
            </div>
            <button aria-label="Keluar dari akun" onClick={handleLogout} title="Keluar / Logout">
              <LogOut size={17} />
            </button>
          </div>
        </div>
      </aside>

      <div className="main-shell" ref={mainShellRef}>
        <header className="topbar">
          <div>
            <button
              className="mobile-menu-trigger"
              aria-label="Buka navigasi"
              aria-expanded={mobileMenu}
              onClick={() => setMobileMenu(true)}
            >
              <Menu size={22} />
            </button>
            <span className="desktop-breadcrumb">Pemantauan</span>
            <ChevronRight size={14} />
            <b>{page}</b>
          </div>
          <div>
            <span className="system-live">
              <i />
              Sistem aktif
            </span>
            <span className="top-divider" />
            <button
              className="bell-button"
              aria-label="Lihat peringatan"
              onClick={() => setModal('Peringatan')}
            >
              <Bell size={19} />
              <i />
            </button>
            <button aria-label="Informasi akun" onClick={() => setModal('Akun operator')}>
              <span className="avatar small">{currentUser.initials}</span>
            </button>
          </div>
        </header>

        <main className={page === 'CCTV sungai' ? 'cctv-page' : undefined}>
          <div className="page-heading">
            <div>
              <div className="eyebrow">Digitalisasi Peringatan Dini Cuaca dan Tinggi Muka Air Sungai</div>
              <h1>{page === 'Ringkasan' ? 'Ringkasan pemantauan' : page === 'Riwayat & laporan' ? 'Riwayat & laporan berkala' : page}</h1>
              <p>
                {page === 'Riwayat & laporan'
                  ? 'Arsip pencatatan sensor muka air, telemetri curah hujan tipping bucket, dan rekam jejak peringatan dini.'
                  : page === 'CCTV sungai'
                  ? 'Pemantauan visual langsung dari seluruh titik CCTV sungai di Kota Semarang.'
                  : page === 'Perangkat & jaringan'
                  ? 'Status konektivitas sensor IoT, gateway telemetri, dan infrastruktur transmisi data.'
                  : 'Pantau kondisi sungai dan kesiapan sistem dalam satu tampilan.'}
              </p>
            </div>
            {page === 'Riwayat & laporan' && (
              <div className="heading-actions">
                <button className="button" onClick={() => void downloadBackendReport('pdf')} title="Unduh Laporan PDF Rapi">
                  <ArrowDownToLine size={16} />
                  Unduh PDF
                </button>
                <button className="button" onClick={exportReportCSV} title="Unduh CSV data historis">
                  <FileSpreadsheet size={16} />
                  Ekspor CSV
                </button>
                <button className="button print-btn" onClick={printReport} title="Cetak laporan">
                  <Printer size={16} />
                  Cetak
                </button>
              </div>
            )}
          </div>

          <div className="date-row">
            <span>
              {(import.meta.env.VITE_EWS_MODE || 'SIMULATION') === 'SIMULATION' && (
                <><b>Mode Demo (data sensor simulasi)</b> · </>
              )}
              Pembacaan terakhir: {readingTime}
            </span>
          </div>

          {page !== 'Riwayat & laporan' && alertStation && (
            <div className={`warning-banner ${dangerCount ? 'danger-banner' : ''}`}>
              <span className="warning-symbol" aria-hidden="true">!</span>
              <div className="warning-copy">
                <b>
                  {dangerCount
                    ? `Bahaya di ${dangerCount} lokasi`
                    : `${warningCount} lokasi mendekati batas`}
                </b>
                <p>
                  <span className="warning-station">{alertStation.name}</span>
                  <span>Tinggi air {formatWater(alertStation.height)} m · Batas {formatWater(alertStation.limit)} m</span>
                </p>
              </div>
              <button
                onClick={() => {
                  setSelected(stations.indexOf(alertStation));
                  setModal('Detail lokasi');
                }}
              >
                Lihat lokasi <ArrowRight size={16} />
              </button>
            </div>
          )}

          {page !== 'Riwayat & laporan' && (
            <section className="stats-grid">
              {[
                {
                  label: 'Lokasi pemantauan',
                  icon: MapPin,
                  value: String(stations.length),
                  unit: 'lokasi',
                  note: 'Tersebar di Kota Semarang',
                  color: 'neutral',
                },
                {
                  label: 'Kondisi aman',
                  icon: ShieldCheck,
                  value: String(stations.filter((item) => item.status === 'Aman').length),
                  unit: 'lokasi',
                  note: 'Muka air di bawah batas',
                  color: 'green',
                },
                {
                  label: dangerCount ? 'Kondisi bahaya' : 'Mendekati batas',
                  icon: Waves,
                  value: String(dangerCount || warningCount),
                  unit: 'lokasi',
                  note: dangerCount ? 'Muka air melebihi batas talut' : 'Memerlukan perhatian',
                  color: dangerCount ? 'danger' : 'amber',
                },
                {
                  label: 'Perangkat online',
                  icon: Wifi,
                  value: String(stations.filter(item => item.online).length),
                  unit: `/ ${stations.length} gateway`,
                  note: 'Gateway di lokasi pemantauan',
                  color: 'neutral',
                },
              ].map((item) => (
                <article className={`stat-card ${item.color}`} key={item.label}>
                  <div className="stat-label">
                    {item.label}
                    <item.icon size={19} />
                  </div>
                  <div className="stat-number">
                    {item.value}
                    <span>{item.unit}</span>
                  </div>
                  <div className="stat-note">
                    {item.color !== 'neutral' && <i />}
                    {item.note}
                    
                  </div>
                </article>
              ))}
            </section>
          )}

          {page === 'Ringkasan' && stations.map((station, stationIndex) => {
            const range = stationRanges[station.id] ?? '24 jam';
            const threshold = station.limit;
            const latestReading = latestWater[station.id];
            const data = Number.isFinite(station.height) ? overviewSeries.map((value, index) => ({
              time: range === '7 hari'
                ? `Hari ${Math.min(7, Math.floor(index / 2) + 1)}`
                : `${String(Math.floor(range === '6 jam' ? 4 + index / 3 : index * 1.6)).padStart(2, '0')}:00`,
              water: Math.max(0, +(value + station.height - 2.35).toFixed(2)),
            })) : [];
            return (
            <section
              className="monitor-grid"
              key={station.id}
              id={`monitor-${station.id}`}
              aria-labelledby={`monitor-title-${station.id}`}
              ref={(element) => { stationSections.current[station.id] = element; }}
            >
              <article className="panel chart-panel">
                <h2 className="monitor-heading" id={`monitor-title-${station.id}`}>{station.name}</h2>
                <div className="panel-title">
                  <h3>Tinggi muka air</h3>
                  <div className="segmented">
                    {['6 jam', '24 jam', '7 hari'].map((item) => (
                      <button
                        className={range === item ? 'selected' : ''}
                        onClick={() => setStationRanges(previous => ({ ...previous, [station.id]: item }))}
                        key={item}
                      >
                        {item}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="chart-toolbar">
                  <select
                    aria-label={`Pindah sungai dari ${station.name}`}
                    value={stationIndex}
                    onChange={(event) => {
                      const index = Number(event.target.value);
                      setSelected(index);
                      stationSections.current[stations[index].id]?.scrollIntoView({
                        behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
                        block: 'start',
                      });
                    }}
                  >
                    {stations.map((item, index) => (
                      <option value={index} key={item.name}>
                        {item.name}
                      </option>
                    ))}
                  </select>
                  <span className={`badge ${statusColor(station.status)}`}>
                    <i />
                    {station.status}
                  </span>
                </div>

                <div className="water-value">
                  {formatWater(station.height).replace('.', ',')}
                  <span>m</span>
                  <span className="change">
                    <small>{latestReading ? station.online ? 'Data terkini' : 'Data terakhir' : 'Menunggu data gateway'}</small>
                  </span>
                </div>

                <div className="chart">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={data} margin={{ top: 10, right: 12, left: -28, bottom: 0 }}>
                      <defs>
                        <linearGradient id={`waterFill-${station.id}`} x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor="#13987a" stopOpacity={0.18} />
                          <stop offset="100%" stopColor="#13987a" stopOpacity={0.015} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 4" vertical={false} stroke="#e7ece9" />
                      <XAxis
                        dataKey="time"
                        tickLine={false}
                        axisLine={false}
                        interval={2}
                        tick={{ fontSize: 10, fill: '#819087' }}
                        dy={8}
                      />
                      <YAxis
                        domain={[0, (maximum: number) => Math.max(6, threshold + 0.5, maximum + 0.5)]}
                        ticks={[0, 1.5, 3, 4.5, 6]}
                        tickFormatter={(value) => `${value.toFixed(1)}`}
                        tickLine={false}
                        axisLine={false}
                        tick={{ fontSize: 10, fill: '#819087' }}
                      />
                      <Tooltip
                        formatter={(value) => [`${value} m`, 'Muka air']}
                        contentStyle={{ borderRadius: 8, fontSize: 12 }}
                      />
                      <ReferenceLine
                        y={threshold}
                        stroke="#d89b35"
                        strokeDasharray="5 5"
                        label={{
                          value: `Batas talut ${threshold.toFixed(1)} m`,
                          position: 'insideTopRight',
                          fill: '#a97724',
                          fontSize: 10,
                        }}
                      />
                      <Area
                        type="monotone"
                        isAnimationActive={false}
                        dataKey="water"
                        stroke="#16886c"
                        strokeWidth={2.5}
                        fill={`url(#waterFill-${station.id})`}
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>

                <div className="chart-footer">
                  <span>
                    <i />
                    Tinggi muka air (ilustrasi)
                  </span>
                  <span>
                    <i className="dashed" />
                    Batas talut / limpasan
                  </span>
                  <button
                    onClick={() => {
                      setSelected(stationIndex);
                      setDraft(rules[station.id] ?? defaultLimits(threshold));
            setSaveError('');
                      setModal('Pengaturan ambang batas');
                    }}
                  >
                    <SlidersHorizontal size={13} />
                    Atur ambang batas
                  </button>
                </div>

                <div className="rain-gauges">
                  <RainGauge title="Curah hujan saat ini (1 jam terakhir)" amount={hourlyRain[station.id]} max={Math.max(rainGaugeMax, rules[station.id]?.heavy ?? 10)} rule={rules[station.id]} detect />
                </div>
              </article>

              <article className="panel station-detail">
                <h3>Detail lokasi</h3>
                <h4>{station.name}</h4>
                <small>{station.id}</small>
                <div className="detail-stats">
                  <div><Droplets /><b>{formatWater(station.height)} m</b><span>Tinggi muka air</span></div>
                  <div><CloudRain /><b>{hourlyRain[station.id]?.toLocaleString('id-ID') ?? '—'} mm</b><span>Hujan 1 jam terakhir</span></div>
                </div>
                <p>Batas talut <b>{formatWater(threshold)} m</b> ? Status <b>{station.status}</b></p>
                <div className="station-preview">
                  {cameraUrls[station.id] ? <button aria-label={`Ketuk untuk lihat video ${station.name}`} onClick={() => {
                    setSelected(stationIndex);
                    setCameraExpanded(true);
                    cameraDialog.current?.showModal();
                  }}>
                    {['ST-BUGANGAN', 'ST-AHMAD-DAHLAN'].includes(station.id) &&
                      <img loading="lazy" alt="" src={`/api/cctv/${station.id.slice(3).toLowerCase()}/preview.jpg`} />}
                    <span>Ketuk untuk lihat video</span>
                  </button> : <StationCamera station={station} />}
                </div>
              </article>
            </section>
            );
          })}

          {page === 'CCTV sungai' && (
            <section className="panel camera-section">
              <div className="panel-title">
                <div>
                  <h2>Pemantauan visual sungai</h2>
                  <p>Tayangan langsung per lokasi pemantauan</p>
                </div>
                <span className="badge gray">{baseStations.length} lokasi</span>
              </div>
              <div className="camera-grid">
                {baseStations.map((site, index) => (
                  <article className="camera-tile" key={site.id}>
                    <StationCamera station={site} />
                    <header><span className="camera-number">0{index + 1}</span><div><h3>{site.name}</h3><p>{site.id}</p></div></header>
                  </article>
                ))}
              </div>
            </section>
          )}

          {page === 'Perangkat & jaringan' && (
            <section className="panel network-panel">
              <div className="panel-title">
                <div>
                  <h2>Status sensor dan kamera</h2>
                  <p>Status terbaru di tiap lokasi. Sensor muka air dan hujan dilaporkan bersama oleh gateway.</p>
                </div>
              </div>
              <div className="network-grid device-status-grid">
                {([
                  { key: 'water', source: 'sensors', title: 'Sensor muka air', Icon: Droplets },
                  { key: 'rain', source: 'sensors', title: 'Sensor curah hujan (tipping bucket)', Icon: CloudRain },
                  { key: 'cameras', source: 'cameras', title: 'Kamera CCTV', Icon: Video },
                ] as const).map(({ key, source, title, Icon }) => {
                  const isCamera = source === 'cameras';
                  const statuses = deviceStatus?.[source];
                  const online = baseStations.filter(site => statuses?.[site.id] === 'online').length;
                  return (
                    <div key={key}>
                      <Icon size={24} aria-hidden="true" />
                      <h3>{title}</h3>
                      <p role="status">{statuses ? `${online} dari ${baseStations.length} ${isCamera ? 'kamera online' : 'lokasi mengirim data'}`
                        : deviceStatusFailed ? 'Status tidak tersedia' : 'Memeriksa status…'}</p>
                      <ul>
                        {baseStations.map(site => {
                          const status = statuses?.[site.id];
                          return (
                            <li key={site.id}>
                              <span>{site.name}</span>
                              <span className={`badge ${status === 'online' ? 'green' : 'gray'}`}>
                                {status ? isCamera ? deviceLabels[status]
                                  : status === 'online' ? 'Data masuk' : 'Belum ada data terbaru' : '—'}
                              </span>
                            </li>
                          );
                        })}
                      </ul>
                    </div>
                  );
                })}
              </div>
            </section>
          )}

          {page === 'Riwayat & laporan' && (
            <div className="report-wrapper">
              {/* 1. Filter Toolbar */}
              <div className="report-filter-bar">
                <div className="filter-group">
                  <span className="filter-label">
                    <MapPin size={14} /> Pos Sungai:
                  </span>
                  <select
                    aria-label="Pilih stasiun sungai"
                    value={reportStation}
                    onChange={(e) => setReportStation(e.target.value)}
                  >
                    <option value="all">Semua Pos Sungai ({stations.length} Stasiun)</option>
                    {stations.map((item, idx) => (
                      <option value={idx} key={item.name}>
                        {item.name} ({item.area})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="filter-group">
                  <span className="filter-label">
                    <Calendar size={14} /> Periode:
                  </span>
                  <div className="segmented">
                    {['24 jam', '3 hari', '7 hari', '30 hari'].map((item) => (
                      <button
                        key={item}
                        className={reportPeriod === item ? 'selected' : ''}
                        onClick={() => setReportPeriod(item)}
                      >
                        {item}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="filter-group">
                  <span className="filter-label">
                    <Filter size={14} /> Filter Status:
                  </span>
                  <select
                    aria-label="Filter status laporan"
                    value={reportStatusFilter}
                    onChange={(e) => setReportStatusFilter(e.target.value)}
                  >
                    <option>Semua status</option>
                    <option>Mendekati batas</option>
                    <option>Bahaya</option>
                    <option>Aman</option>
                    <option>Data terputus</option>
                  </select>
                </div>
              </div>

              {/* 2. Report KPI Summary Cards */}
              <div className="report-kpi-grid">
                <div className="report-kpi-card">
                  <div className="kpi-header">
                    <span>Tinggi Air Puncak (Peak)</span>
                    <TrendingUp size={17} className="kpi-icon-amber" />
                  </div>
                  <div className="kpi-value amber">
                    {reportMaxWater.toFixed(2).replace('.', ',')} <span>m</span>
                  </div>
                  <div className="kpi-footer">
                    <span>
                      {reportData?.kpis?.peak_station_name ||
                        (reportStation === 'all' ? 'Semua Pos' : activeReportStation.name)}
                    </span>
                    <small>Batas: {activeReportLimit.toFixed(2)} m</small>
                  </div>
                </div>

                <div className="report-kpi-card">
                  <div className="kpi-header">
                    <span>Intensitas Hujan Puncak</span>
                    <CloudRain size={17} className="kpi-icon-blue" />
                  </div>
                  <div className="kpi-value blue">
                    {reportMaxRain.toFixed(1).replace('.', ',')} <span>mm/jam</span>
                  </div>
                  <div className="kpi-footer">
                    <span>Sensor Tipping Bucket</span>
                    <small className="kpi-tag amber">Hujan Lebat</small>
                  </div>
                </div>

                <div className="report-kpi-card">
                  <div className="kpi-header">
                    <span>Akumulasi Hujan Periode</span>
                    <Droplets size={17} className="kpi-icon-green" />
                  </div>
                  <div className="kpi-value green">
                    {reportTotalRain.replace('.', ',')} <span>mm</span>
                  </div>
                  <div className="kpi-footer">
                    <span>Total curah hujan terukur</span>
                    <small>Periode {reportPeriod}</small>
                  </div>
                </div>

                <div className="report-kpi-card">
                  <div className="kpi-header">
                    <span>Log Peringatan Terpicu</span>
                    <Bell size={17} className={reportAlertEvents > 0 ? 'kpi-icon-amber' : 'kpi-icon-green'} />
                  </div>
                  <div className="kpi-value">
                    {reportAlertEvents} <span>kejadian</span>
                  </div>
                  <div className="kpi-footer">
                    <span>{reportLoading ? 'Memuat data...' : 'Rekaman sensor'}</span>
                    <small className="uptime">{reportTotalSamples} sampel</small>
                  </div>
                </div>
              </div>

              {Array.isArray(reportData?.stations) && reportData.stations.length > 0 && (
                <article className="panel">
                  <div className="panel-title">
                    <div>
                      <h2>Total curah hujan hari ini</h2>
                      <p>Jumlah hujan sejak awal hari. Waktu pembacaan ditampilkan dalam WIB.</p>
                    </div>
                  </div>
                  <ul className="report-daily-rain">
                    {reportData.stations.map((item: DailyRainReport) => (
                      <li key={item.node_id}>
                        <strong>{baseStations.find(site => site.id === item.node_id)?.name ?? item.name}</strong>
                        {item.today_rain_from_wib && item.today_rain_to_wib ? (
                          <>
                            <b>{item.today_rainfall_mm.toLocaleString('id-ID')} mm</b>
                            <span>Pembacaan pukul {item.today_rain_from_wib}–{item.today_rain_to_wib} WIB</span>
                          </>
                        ) : <span>Jam pembacaan belum tersedia.</span>}
                      </li>
                    ))}
                  </ul>
                </article>
              )}

              {/* 3. Dual-Axis Historical Chart: Muka Air & Curah Hujan */}
              <article className="panel report-chart-panel">
                <div className="panel-title">
                  <div>
                    <h2>Tinggi muka air dan curah hujan</h2>
                    <p>
                      Data per jam untuk {reportStation === 'all' ? 'semua lokasi' : activeReportStation.name}
                    </p>
                  </div>
                  <span className="badge green">
                    <i /> Sinkronisasi Telemetri
                  </span>
                </div>

                <div className="report-chart-container">
                  <div className="report-chart-legend">
                    <span><i className="report-chart-water" />Tinggi muka air</span>
                    <span><i className="report-chart-rain" />Curah hujan</span>
                    <span><i className="report-chart-limit" />Batas talut {activeReportLimit.toFixed(2)} m</span>
                  </div>
                  <ResponsiveContainer width="100%" height={260}>
                    <ComposedChart data={reportChartData} margin={{ top: 12, right: 4, left: 0, bottom: 5 }}>
                      <defs>
                        <linearGradient id="reportWaterFill" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor="#13987a" stopOpacity={0.25} />
                          <stop offset="100%" stopColor="#13987a" stopOpacity={0.02} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid yAxisId="left" strokeDasharray="3 4" vertical={false} stroke="#e7ece9" />
                      <XAxis
                        dataKey="time"
                        tickLine={false}
                        axisLine={false}
                        tick={{ fontSize: 10, fill: '#819087' }}
                      />
                      <YAxis
                        yAxisId="left"
                        width={48}
                        domain={[0, reportWaterStep * 4]}
                        ticks={[0, 1, 2, 3, 4].map(step => step * reportWaterStep)}
                        interval={0}
                        tickFormatter={(v) => `${v.toFixed(1)} m`}
                        tickLine={false}
                        axisLine={false}
                        tick={{ fontSize: 10, fill: '#819087' }}
                      />
                      <YAxis
                        yAxisId="right"
                        orientation="right"
                        width={60}
                        domain={[0, reportRainStep * 3]}
                        ticks={[0, 1, 2, 3].map(step => step * reportRainStep)}
                        interval={0}
                        tickFormatter={(v) => `${v} mm`}
                        tickLine={false}
                        axisLine={false}
                        tick={{ fontSize: 10, fill: '#3b82f6' }}
                      />
                      <Tooltip
                        formatter={(val: any, name: any) => [
                          name === 'Tinggi muka air' ? `${Number(val).toFixed(2)} m` : `${Number(val).toFixed(1)} mm`,
                          name,
                        ]}
                        contentStyle={{ borderRadius: 8, fontSize: 12 }}
                      />
                      <ReferenceLine
                        yAxisId="left"
                        y={activeReportLimit}
                        stroke="#d89b35"
                        strokeDasharray="5 5"
                      />
                      <Area
                        yAxisId="left"
                        type="monotone"
                        dataKey="water"
                        name="Tinggi muka air"
                        stroke="#138568"
                        strokeWidth={2.5}
                        fill="url(#reportWaterFill)"
                      />
                      <Bar
                        yAxisId="right"
                        dataKey="rain"
                        name="Curah hujan"
                        fill="#60a5fa"
                        radius={[3, 3, 0, 0]}
                        maxBarSize={28}
                      />
                    </ComposedChart>
                  </ResponsiveContainer>
                </div>
              </article>

              {/* 4. Detailed Audit Log Table */}
              <article className="panel report-table-panel">
                <div className="panel-title">
                  <div>
                    <h2>Riwayat sensor dan peringatan</h2>
                  </div>
                  <div className="table-controls">
                    <label className="search-input">
                      <Search size={15} />
                      <input
                        aria-label="Cari riwayat"
                        placeholder="Cari waktu, sungai, atau status"
                        value={reportSearch}
                        onChange={(e) => setReportSearch(e.target.value)}
                      />
                    </label>
                  </div>
                </div>

                <div className="table-scroll">
                  <table>
                    <thead>
                      <tr>
                        <th>ID LOG</th>
                        <th>WAKTU CATAT</th>
                        <th>TITIK POS SUNGAI</th>
                        <th>TINGGI AIR</th>
                        <th>BATAS TALUT</th>
                        <th>CURAH HUJAN (TIPPING BUCKET)</th>
                        <th>STATUS</th>
                        <th>TINDAKAN / ALARM</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredReportLogs.map((log) => (
                        <tr key={log.id}>
                          <td data-label="ID log">
                            <span className="log-id">{log.id}</span>
                          </td>
                          <td className="log-time" data-label="Waktu">
                            <b>{log.time}</b>
                          </td>
                          <td className="report-station-cell">
                            <div className="table-location">
                              <span className="river-icon">
                                <Waves size={16} />
                              </span>
                              <div>
                                <b>{log.stationName}</b>
                                <span>{log.area}</span>
                              </div>
                            </div>
                          </td>
                          <td className="table-number" data-label="Tinggi muka air">
                            <b>{log.height.toFixed(2).replace('.', ',')}</b> <span>m</span>
                            <span className={`delta-indicator ${log.deltaType}`}>
                              {log.delta}
                            </span>
                          </td>
                          <td className="table-number text-muted" data-label="Batas talut">
                            {log.limit.toFixed(2).replace('.', ',')} <span>m</span>
                          </td>
                          <td className="table-number" data-label="Curah hujan">
                            <b>{log.rainHour.toFixed(1).replace('.', ',')}</b> <span>mm/jam</span>
                            <small className="rain-total">({log.rainTotal} mm/hari)</small>
                          </td>
                          <td data-label="Kondisi">
                            <span className={`badge ${statusColor(log.status)}`}>
                              <i />
                              {log.status}
                            </span>
                          </td>
                          <td className="report-action-cell" data-label="Tindakan">
                            <span className="log-action">{log.action}</span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  {filteredReportLogs.length === 0 && (
                    <p className="empty">Tidak ada data log yang cocok dengan filter.</p>
                  )}
                </div>

                <div className="table-bottom">
                  <span>
                    Menampilkan <b>{filteredReportLogs.length}</b> dari {reportTotalSamples} rekaman database
                  </span>
                </div>
              </article>
            </div>
          )}

          {page !== 'CCTV sungai' && page !== 'Perangkat & jaringan' && page !== 'Riwayat & laporan' && (
            <section className="panel locations-panel">
              <div className="panel-title">
                <div>
                  <h2>
                    Lokasi pemantauan <span className="title-count">{stations.length}</span>
                  </h2>
                  <p>Status terkini seluruh titik pemantauan sungai</p>
                </div>
                <div className="table-controls">
                    <label className="search-input">
                      <Search size={15} />
                      <input
                        placeholder="Cari lokasi..."
                        value={search}
                        onChange={(event) => setSearch(event.target.value)}
                      />
                    </label>
                  <select
                    aria-label="Filter status"
                    value={filter}
                    onChange={(event) => setFilter(event.target.value)}
                  >
                    <option>Semua status</option>
                    <option>Aman</option>
                    <option>Mendekati batas</option>
                    <option>Bahaya</option>
                    <option>Data terputus</option>
                  </select>

                </div>
              </div>

              <div className="table-scroll">
                <table>
                  <thead>
                    <tr>
                      <th>LOKASI SUNGAI</th>
                      <th>TINGGI MUKA AIR</th>
                      <th>HUJAN HARI INI</th>
                      <th>STATUS KONDISI</th>
                      <th>PERANGKAT</th>
                      <th>PEMBARUAN</th>
                      <th />
                    </tr>
                  </thead>
                  <tbody>
                    {shown.map((item) => (
                      <tr
                        key={item.name}
                        onClick={() => {
                          setSelected(stations.indexOf(item));
                          setModal('Detail lokasi');
                        }}
                      >
                        <td>
                          <div className="table-location">
                            <span className="river-icon">
                              <Waves size={18} />
                            </span>
                            <div>
                              <b>{item.name}</b>
                              <span>{item.area}</span>
                            </div>
                          </div>
                        </td>
                        <td className="table-number" data-label="Tinggi muka air">
                          {formatWater(item.height).replace('.', ',')} <span>m</span>
                        </td>
                        <td className="table-number" data-label="Curah hujan">
                          {item.rainToday ?? '\u2014'} <span>mm</span>
                        </td>
                        <td className="location-status-cell" data-label="Kondisi">
                          <span className={`badge ${statusColor(item.status)}`}>
                            <i />
                            {item.status}
                          </span>
                        </td>
                        <td data-label="Perangkat">
                          <span className={item.online ? 'connection' : 'connection offline'}>
                            <i />
                            {item.online ? 'Online' : 'Offline'}
                          </span>
                        </td>
                        <td className="updated" data-label="Pembaruan">
                          {latestWater[item.id] ? new Date(latestWater[item.id].timestamp).toLocaleString('id-ID') : 'Belum ada data'}
                        </td>
                        <td className="location-action-cell">
                          <button aria-label={`Detail ${item.name}`}>
                            <ChevronRight size={16} />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {shown.length === 0 && <p className="empty">Tidak ada lokasi yang cocok.</p>}
              </div>

              <div className="table-bottom">
                <span>
                  Menampilkan {shown.length} dari {stations.length} lokasi
                </span>
                <span>
                  <i className="live-dot" />
                  Data sensor diperbarui setiap 60 detik <small>• simulasi</small>
                </span>
              </div>
            </section>
          )}

          <footer>
            <span>
              <ShieldCheck size={13} />
              GITA CANTIK · Dinas Pekerjaan Umum Kota Semarang
            </span>
            <span>
              Zona waktu: WIB (UTC+7)<span className="footer-dot">•</span>Versi 1.0
            </span>
          </footer>
        </main>
      </div>

      <dialog className="camera-dialog" ref={cameraDialog} onClose={() => setCameraExpanded(false)} aria-label={`CCTV ${station.name}`}>
        {cameraExpanded && <><header><b>CCTV {station.name}</b><button onClick={() => cameraDialog.current?.close()} aria-label="Tutup CCTV"><X /></button></header><StationCamera station={station} /></>}
      </dialog>
      <nav className="mobile-bottom-nav" aria-label="Navigasi mobile">
        {nav.slice(0, 3).map((item, index) => (
          <button
            key={item.label}
            className={page === item.label ? 'active' : ''}
            aria-current={page === item.label ? 'page' : undefined}
            onClick={() => {
              setPage(item.label);
              setMobileMenu(false);
            }}
          >
            <item.icon size={21} />
            <span>{['Ringkasan', 'CCTV', 'Riwayat'][index]}</span>
          </button>
        ))}
        <button
          className={mobileMenu ? 'active' : ''}
          aria-expanded={mobileMenu}
          onClick={() => setMobileMenu(!mobileMenu)}
        >
          <Menu size={21} />
          <span>Lainnya</span>
        </button>
      </nav>

      {notice && (
        <div className={`toast${Array.isArray(notice) ? ' toast-alerts' : ''}`} role="status">
          {Array.isArray(notice) ? <Bell size={17} aria-hidden="true" /> : <Check size={17} aria-hidden="true" />}
          <div className="toast-message">
            {Array.isArray(notice) ? (
              <>
                <strong>Peringatan sungai</strong>
                <ul>
                  {notice.map(({ name, conditions }) => (
                    <li key={name}><span>{name.replace(/^Sungai /, '')}</span><span>{conditions.join(' · ')}</span></li>
                  ))}
                </ul>
              </>
            ) : notice}
          </div>
          <button aria-label="Tutup pemberitahuan" onClick={() => setNotice('')}>
            <X size={16} />
          </button>
        </div>
      )}

      {modal && (
        <div className="modal-backdrop" onClick={() => setModal('')}>
          <section
            className={modal === 'Akun operator' ? 'modal account-modal' : 'modal'}
            role="dialog"
            aria-modal="true"
            aria-label={modal === 'Akun operator' ? 'Akun saya' : modal}
            onClick={(event) => event.stopPropagation()}
          >
            <div className="modal-header">
              <h2>{modal === 'Akun operator' ? 'Akun saya' : modal}</h2>
              <button className={modal === 'Akun operator' ? 'account-close' : undefined} aria-label="Tutup" onClick={() => setModal('')}>
                <X size={20} />
              </button>
            </div>

            {modal === 'Kelola pengguna' && currentUser.role.toLowerCase() === 'administrator' ? <AdminUsers base={authBase} /> : modal === 'Pengaturan ambang batas' ? (
              <>
                <p>{station.name} ? Curah hujan dihitung selama satu jam terakhir.</p>
                {Object.entries({talut:'Batas talut (m)', warning:'Mendekati talut mulai (m)', danger:'Bahaya mulai (m)', drizzle:'Gerimis mulai (mm)', light:'Hujan ringan mulai (mm)', heavy:'Hujan lebat mulai (mm)'}).map(([key,label]) =>
                  <label className="form-label" key={key}>{label}
                    <input type="number" min="0" step="any" value={Number.isFinite(draft[key as keyof AlertLimits]) ? draft[key as keyof AlertLimits] : ''}
                      onChange={e => setDraft({...draft, [key]: e.target.valueAsNumber})}/>
                  </label>)}
                {saveError && <p role="alert">{saveError}</p>}
                <button className="button primary" disabled={currentUser.role.toLowerCase() !== 'administrator'} onClick={async () => {
                  try {
                    const res = await fetch(authBase + '/api/alert-limits/' + station.id, {method:'PUT', credentials:'include', headers:{'Content-Type':'application/json'}, body:JSON.stringify(draft)});
                    if (!res.ok) throw new Error(res.status === 422 ? 'Periksa urutan ambang dan nilai talut (maksimal 15 m).' : 'Gagal menyimpan pengaturan.');
                    setRules(previous => ({...previous, [station.id]:draft}));
                    setModal('');
                    setNotice('Pengaturan notifikasi disimpan.');
                  } catch (error) {setSaveError(String(error));}
                }}>Simpan pengaturan</button>
              </>
            ) : modal === 'Peringatan' ? (
              <>
                {rainAlerts.map(item => {
                  const rain = hourlyRain[item.id];
                  const condition = rainCondition(rain, rules[item.id]);
                  return (
                    <div className="alert-detail" key={`rain-${item.id}`}>
                      <CloudRain aria-hidden="true" />
                      <div>
                        <h3>{item.name}</h3>
                        <span className={`badge ${condition.color}`}>{condition.label}</span>
                        <p>{rain?.toLocaleString('id-ID')} mm dalam 1 jam terakhir.</p>
                      </div>
                    </div>
                  );
                })}
                {alerts.length ? (
                  alerts.map((item) => (
                    <div
                      className={`alert-detail ${item.status === 'Bahaya' ? 'danger-banner' : ''}`}
                      key={item.name}
                    >
                      <CloudRain />
                      <div>
                        <h3>{item.name}</h3>
                        <span className={`badge ${statusColor(item.status)}`}>{item.status}</span>
                        <p>
                          Tinggi air {formatWater(item.height)} m. Batas talut {item.limit.toFixed(2)} m.
                        </p>
                        <span>Data simulasi</span>
                        <button
                          className="button primary"
                          onClick={() => {
                            setSelected(stations.indexOf(item));
                            setModal('Detail lokasi');
                          }}
                        >
                          Lihat lokasi <ArrowRight size={16} />
                        </button>
                      </div>
                    </div>
                  ))
                ) : !rainAlerts.length && (
                  <p>Tidak ada peringatan aktif.</p>
                )}
              </>
            ) : modal === 'Panduan pemantauan' ? (
              <>
                <p>
                  <b>Aman:</b> muka air berada di bawah ambang perhatian.
                </p>
                <p>
                  <b>Mendekati batas:</b> tingkatkan pemantauan tinggi muka air dan curah hujan.
                </p>
                <p>
                  <b>Bahaya:</b> muka air melebihi batas talut, ikuti prosedur tanggap darurat.
                </p>
                <p>
                  <b>Data terputus:</b> periksa koneksi gateway; jangan menganggap data lama sebagai
                  kondisi aktual.
                </p>
                <p>
                  CCTV dan pieschal digunakan sebagai referensi visual terpisah dari pengukuran sensor.
                  Ambang tiap lokasi perlu divalidasi oleh operator.
                </p>
              </>
            ) : modal === 'Akun operator' ? (
              <>
                <div className="account-identity">
                  <span className="avatar account-avatar" aria-hidden="true">{currentUser.initials}</span>
                  <h3>{currentUser.name}</h3>
                </div>
                <dl className="account-details">
                  <div><dt>Peran</dt><dd>{currentUser.role}</dd></div>
                  <div><dt>Instansi</dt><dd>{currentUser.agency}</dd></div>
                  <div><dt>ID petugas</dt><dd>{currentUser.id}</dd></div>
                </dl>
                <div className="account-actions">
                  <button className="button" onClick={() => {
                    setPasswordError('');
                    setModal('Ganti password');
                  }}>
                    <Lock size={16} aria-hidden="true" />
                    Ganti kata sandi
                  </button>
                  <button className="button account-logout" onClick={handleLogout}>
                    <LogOut size={16} aria-hidden="true" />
                    Keluar
                  </button>
                </div>
              </>
            ) : modal === 'Ganti password' ? (
              <form className="admin-user-form" onSubmit={changePassword}>
                <label>Password saat ini<input type="password" name="current" autoComplete="current-password" required /></label>
                <label>Password baru (12–256 karakter)<input type="password" name="new" autoComplete="new-password" minLength={12} maxLength={256} required /></label>
                <label>Ulangi password baru<input type="password" name="confirm" autoComplete="new-password" required /></label>
                {passwordError && <p role="alert">{passwordError}</p>}
                <button className="button" disabled={changingPassword}>Simpan password</button>
              </form>
            ) : (
              <>
                <h3>{station.name}</h3>
                <p>{station.area}</p>
                <div className="detail-stats">
                  <div>
                    <Droplets />
                    <b>{formatWater(station.height)} m</b>
                    <span>Tinggi muka air</span>
                  </div>
                  <div>
                    <CloudRain />
                    <b>{hourlyRain[station.id]?.toLocaleString('id-ID') ?? '—'} mm</b>
                    <span>Hujan 1 jam terakhir</span>
                  </div>
                </div>
                <p>
                  Batas talut: <b>{threshold} m</b> · Status: <b>{station.status}</b>
                </p>
                <StationCamera station={station} />
                <p className="modal-note">
                  Data simulasi. Sensor radar dan tipping bucket dikirim melalui IoT gateway; jalur
                  CCTV terpisah.
                </p>
              </>
            )}
          </section>
        </div>
      )}
    </div>
  );
}
import AdminUsers from './AdminUsers';
