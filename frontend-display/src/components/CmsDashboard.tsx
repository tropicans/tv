import React, { useState, useEffect, useCallback, useRef } from "react";
import { ConfirmModal } from "./ConfirmModal";
import { 
  fetchAgendaEvents, 
  createAgendaEvent, 
  deleteAgendaEvent,
  fetchEmployeeLeaves,
  createEmployeeLeave,
  deleteEmployeeLeave,
  restoreEmployeeLeave,
  fetchCurrentUser,
  loginWithGoogle,
  fetchAuthConfig,
  logout
} from "../api";
import { useClock } from "../hooks/useClock";
import { 
  LayoutDashboard,
  Calendar, 
  Users, 
  Plus, 
  Trash2, 
  Check, 
  AlertCircle, 
  ArrowLeft,
  LogOut,
  UserCheck,
  Info,
  BookOpen,
  Menu,
  X,
  Archive,
  RotateCcw
} from "lucide-react";

interface AgendaItem {
  id: string;
  title: string;
  timeText: string;
  location: string;
  dateText: string;
  date: string;
}

interface LeaveItem {
  id: string;
  employeeName: string;
  dateRange: string;
  monthText: string;
}

const EMPLOYEE_LIST = [
  "Danang Mukhtar Hafid",
  "Sri Prastiwi Utami",
  "Djoko Suntoro",
  "Yudhi Ardinal",
  "Nur Rahmi Pangesti",
  "Mohammad Harris Pratama",
  "Lina Marselya",
  "Anggun Jayanti Niandani",
  "Azhari Kurniawan",
  "Amelia Noviyanti",
  "Hilma Yulis",
  "Lisa Mariska",
  "Tita Asfarandita Istirahati",
  "Ratna Nurwitasari",
  "Hermawan Setiaji",
  "Satria Adi Putra",
  "Butet Tobing",
  "Novi Muryanto",
  "Isna Irawati Hidayah",
  "Henny Indriani",
  "Fetty Hardiyanti",
  "Handi Sucipto",
  "Rr. Eva Mahardika Sri Handayani",
  "Widy Hastuti",
  "Dhian Deliani",
  "Suryani Melawati",
  "Lestari Purwaningsih",
  "Ihsanira Dhevina E.",
  "Maria Emilia Tyas Wulan Wahyu Dhati",
  "Kukuh Pamuji",
  "Meiryzka Widyarini",
  "Muhammad Farid Zeno",
  "Miladiyatu Tsania Zulfa",
  "Dwi Ayu Lestari",
  "Safira Arum Nisa",
  "Ariel Matius Surbakti",
  "Eka Aprilia Saraswati",
  "Wahidya Difta Sunanda",
  "Najlaa Syarif",
  "Ulfina Yusman",
  "Bayu Prabowo",
  "Soehendra",
  "Esha Rahmanshah Abrar",
  "Syahrul Maliki",
  "Adi Suparman",
  "Anita Susilowati"
];

const getCurrentJakartaMonthText = (): string => {
  return new Intl.DateTimeFormat("id-ID", {
    month: "long",
    year: "numeric",
    timeZone: "Asia/Jakarta",
  }).format(new Date());
};

const formatIndonesianDateText = (dateString: string): string => {
  if (!dateString) return "";
  const parts = dateString.split("-"); // "YYYY-MM-DD"
  if (parts.length !== 3) return "";
  
  const year = parseInt(parts[0], 10);
  const month = parseInt(parts[1], 10) - 1; // 0-indexed
  const day = parseInt(parts[2], 10);
  
  const dateObj = new Date(year, month, day);
  if (isNaN(dateObj.getTime())) return "";

  const dayName = ["Minggu", "Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"][dateObj.getDay()];
  const dayNum = day.toString().padStart(2, "0");
  const months = [
    "Januari", "Februari", "Maret", "April", "Mei", "Juni", 
    "Juli", "Agustus", "September", "Oktober", "November", "Desember"
  ];
  const monthName = months[month];

  return `${dayName}, ${dayNum} ${monthName} ${year}`;
};

export const CmsDashboard: React.FC = () => {
  // Authentication States
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [checkingAuth, setCheckingAuth] = useState(true);
  const [adminEmail, setAdminEmail] = useState("");
  const [googleClientId, setGoogleClientId] = useState<string | null>(null);
  
  // Login Form States
  const [loginError, setLoginError] = useState<string | null>(null);
  const [loginLoading, setLoginLoading] = useState(false);

  // Tab State
  const [activeTab, setActiveTab] = useState<"dashboard" | "agenda" | "cuti">("dashboard");
  const [cutiFilter, setCutiFilter] = useState<"active" | "archived">("active");
  const [cutiToArchive, setCutiToArchive] = useState<LeaveItem | null>(null);
  const [cutiToRestore, setCutiToRestore] = useState<LeaveItem | null>(null);
  const [agendaToDelete, setAgendaToDelete] = useState<AgendaItem | null>(null);
  
  // Data States
  const [agendaEvents, setAgendaEvents] = useState<AgendaItem[]>([]);
  const [cutiList, setCutiList] = useState<LeaveItem[]>([]);
  const [agendaError, setAgendaError] = useState<string | null>(null);
  const [cutiError, setCutiError] = useState<string | null>(null);
  
  // Form States (Agenda)
  const [agendaTitle, setAgendaTitle] = useState("");
  const [agendaTime, setAgendaTime] = useState("");
  const [agendaLocation, setAgendaLocation] = useState("");
  const [agendaDateValue, setAgendaDateValue] = useState("");

  // Form States (Cuti)
  const [cutiName, setCutiName] = useState("");
  const [cutiRange, setCutiRange] = useState("");
  const [cutiMonth, setCutiMonth] = useState(() => getCurrentJakartaMonthText());
  const [showEmployeeDropdown, setShowEmployeeDropdown] = useState(false);
  const [highlightedEmployeeIdx, setHighlightedEmployeeIdx] = useState(-1);
  const [logoFailed, setLogoFailed] = useState(false);

  // Feedback & Mutation States
  const [notif, setNotif] = useState<{ type: "success" | "error"; text: string } | null>(null);
  const [loadingData, setLoadingData] = useState(false);
  const [submittingAgenda, setSubmittingAgenda] = useState(false);
  const [submittingCuti, setSubmittingCuti] = useState(false);
  const [modalLoading, setModalLoading] = useState(false);

  // Refs
  const hamburgerRef = useRef<HTMLButtonElement>(null);
  const closeDrawerRef = useRef<HTMLButtonElement>(null);
  const notifTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Clock Hook
  const { time, dateStr } = useClock();

  // Sidebar State
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  const filteredEmployees = EMPLOYEE_LIST.filter((name) =>
    name.toLowerCase().includes(cutiName.toLowerCase())
  );

  useEffect(() => {
    return () => {
      if (notifTimerRef.current) clearTimeout(notifTimerRef.current);
    };
  }, []);

  useEffect(() => {
    if (!isSidebarOpen) return;
    closeDrawerRef.current?.focus();
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setIsSidebarOpen(false);
        hamburgerRef.current?.focus();
      }
    };
    document.addEventListener("keydown", handleEscape);
    return () => document.removeEventListener("keydown", handleEscape);
  }, [isSidebarOpen]);

  const showNotif = (text: string, type: "success" | "error" = "success") => {
    if (notifTimerRef.current) clearTimeout(notifTimerRef.current);
    setNotif({ text, type });
    notifTimerRef.current = setTimeout(() => setNotif(null), 5000);
  };

  // Check authentication status on mount
  const checkAuthStatus = async () => {
    const token = localStorage.getItem("auth_token");
    if (!token) {
      setIsAuthenticated(false);
      setCheckingAuth(false);
      return;
    }

    try {
      const user = await fetchCurrentUser();
      setAdminEmail(user.email);
      setIsAuthenticated(true);
    } catch (e) {
      console.warn("Session invalid, clearing token");
      logout();
      setIsAuthenticated(false);
    } finally {
      setCheckingAuth(false);
    }
  };

  // Load Google Auth configuration on boot
  const loadAuthConfig = async () => {
    try {
      const config = await fetchAuthConfig();
      setGoogleClientId(config.googleClientId);
    } catch (e) {
      console.error("Failed to load auth config:", e);
    }
  };

  useEffect(() => {
    checkAuthStatus();
    loadAuthConfig();
  }, []);

  const handleGoogleLoginCallback = useCallback(async (response: any) => {
    setLoginLoading(true);
    setLoginError(null);
    try {
      const res = await loginWithGoogle(response.credential);
      showNotif("Berhasil masuk dengan akun Google!");
      setAdminEmail(res.email || "");
      setIsAuthenticated(true);
    } catch (e: any) {
      setLoginError(e.message || "Gagal masuk menggunakan Google.");
    } finally {
      setLoginLoading(false);
    }
  }, []);

  // Initialize Google Sign-In when Client ID is loaded
  useEffect(() => {
    if (checkingAuth || isAuthenticated || !googleClientId) return;

    const script = document.createElement("script");
    script.src = "https://accounts.google.com/gsi/client";
    script.async = true;
    script.defer = true;
    document.body.appendChild(script);

    script.onload = () => {
      if ((window as any).google) {
        (window as any).google.accounts.id.initialize({
          client_id: googleClientId,
          callback: handleGoogleLoginCallback
        });
        (window as any).google.accounts.id.renderButton(
          document.getElementById("google-signin-button"),
          { theme: "outline", size: "large", width: 280 }
        );
      }
    };

    return () => {
      if (document.body.contains(script)) {
        document.body.removeChild(script);
      }
    };
  }, [checkingAuth, isAuthenticated, googleClientId, handleGoogleLoginCallback]);



  const handleLogout = () => {
    logout();
    setIsAuthenticated(false);
    showNotif("Berhasil keluar dari sesi Admin.");
  };

  const loadAgendaData = useCallback(async () => {
    setLoadingData(true);
    setAgendaError(null);
    try {
      const res = await fetchAgendaEvents();
      setAgendaEvents(res);
    } catch (e: any) {
      setAgendaError(e.message || "Gagal memuat daftar agenda.");
      showNotif("Gagal memuat daftar agenda: " + e.message, "error");
    } finally {
      setLoadingData(false);
    }
  }, []);

  const loadCutiData = useCallback(async (filter?: "active" | "archived" | "all") => {
    setLoadingData(true);
    setCutiError(null);
    try {
      const res = await fetchEmployeeLeaves(filter || cutiFilter);
      setCutiList(res);
    } catch (e: any) {
      setCutiError(e.message || "Gagal memuat daftar cuti.");
      showNotif("Gagal memuat daftar cuti: " + e.message, "error");
    } finally {
      setLoadingData(false);
    }
  }, [cutiFilter]);

  useEffect(() => {
    if (!isAuthenticated) return;
    
    if (activeTab === "dashboard") {
      loadAgendaData();
      loadCutiData("active");
    } else if (activeTab === "agenda") {
      loadAgendaData();
    } else if (activeTab === "cuti") {
      loadCutiData(cutiFilter);
    }
  }, [activeTab, isAuthenticated, cutiFilter, loadAgendaData, loadCutiData]);

  const handleAddAgenda = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!agendaTitle || !agendaDateValue) {
      showNotif("Judul dan tanggal kalender wajib diisi!", "error");
      return;
    }

    setSubmittingAgenda(true);
    try {
      const computedDateText = formatIndonesianDateText(agendaDateValue);
      await createAgendaEvent({
        title: agendaTitle,
        timeText: agendaTime,
        location: agendaLocation,
        dateText: computedDateText,
        date: agendaDateValue
      });
      showNotif("Agenda baru berhasil ditambahkan!");
      setAgendaTitle("");
      setAgendaTime("");
      setAgendaLocation("");
      setAgendaDateValue("");
      loadAgendaData();
    } catch (e: any) {
      showNotif("Gagal menambahkan agenda: " + e.message, "error");
    } finally {
      setSubmittingAgenda(false);
    }
  };

  const confirmDeleteAgenda = async () => {
    if (!agendaToDelete) return;
    setModalLoading(true);
    try {
      await deleteAgendaEvent(agendaToDelete.id);
      setAgendaToDelete(null);
      showNotif("Agenda berhasil dihapus!");
      loadAgendaData();
    } catch (e: any) {
      showNotif("Gagal menghapus agenda: " + e.message, "error");
    } finally {
      setModalLoading(false);
    }
  };

  const handleAddCuti = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!cutiName || !cutiRange) {
      showNotif("Nama pegawai dan rentang tanggal wajib diisi!", "error");
      return;
    }

    setSubmittingCuti(true);
    try {
      await createEmployeeLeave({
        employeeName: cutiName,
        dateRange: cutiRange,
        monthText: cutiMonth
      });
      showNotif("Cuti pegawai berhasil ditambahkan!");
      setCutiName("");
      setCutiRange("");
      setCutiFilter("active");
      loadCutiData("active");
    } catch (e: any) {
      showNotif("Gagal menambahkan cuti: " + e.message, "error");
    } finally {
      setSubmittingCuti(false);
    }
  };

  if (checkingAuth) {
    return (
      <div className="h-screen w-screen bg-background flex items-center justify-center font-body p-4">
        <div className="fixed inset-0 bg-gradient-to-br from-surface-bright via-secondary-fixed to-primary-fixed/20 z-[-1]"></div>
        <div role="status" className="text-center bg-white/95 p-10 rounded-2xl border border-slate-200 shadow-lg">
          <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <h1 className="text-on-surface-variant font-label text-xs font-black tracking-widest uppercase">Memeriksa Sesi Admin...</h1>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen w-full bg-background flex items-center justify-center font-body relative p-4">
        <div className="fixed inset-0 bg-gradient-to-br from-surface-bright via-secondary-fixed to-primary-fixed/20 z-[-1]"></div>

        {notif && (
          <div
            role={notif.type === "error" ? "alert" : "status"}
            aria-live="polite"
            className={`fixed top-6 left-1/2 -translate-x-1/2 flex items-center gap-2 px-5 py-3 rounded-2xl shadow-md border text-sm font-semibold z-50 ${
              notif.type === "success"
                ? "bg-emerald-50 text-emerald-900 border-emerald-200"
                : "bg-red-50 text-red-900 border-red-200"
            }`}
          >
            {notif.type === "success" ? <Check aria-hidden="true" size={16} /> : <AlertCircle aria-hidden="true" size={16} />}
            <span>{notif.text}</span>
            <button
              type="button"
              onClick={() => setNotif(null)}
              aria-label="Tutup notifikasi"
              className={`ml-2 p-1 rounded-lg ${
                notif.type === "success"
                  ? "hover:bg-emerald-100 text-emerald-900"
                  : "hover:bg-red-100 text-red-900"
              }`}
            >
              <X aria-hidden="true" size={14} />
            </button>
          </div>
        )}

        <div className="w-full max-w-[440px] bg-white border border-slate-200 p-8 sm:p-10 rounded-3xl shadow-md flex flex-col items-center">
          {logoFailed ? (
            <div className="h-16 w-16 rounded-2xl bg-primary text-white font-headline font-extrabold text-xs flex items-center justify-center leading-tight text-center mb-5">
              SETNEG RI
            </div>
          ) : (
            <img
              src="https://upload.wikimedia.org/wikipedia/commons/thumb/c/c2/Logo_Setneg_RI.svg/960px-Logo_Setneg_RI.svg.png"
              alt="Logo Kementerian Sekretariat Negara RI"
              width={64}
              height={64}
              onError={() => setLogoFailed(true)}
              className="h-16 w-16 object-contain mb-5"
            />
          )}
          <h1 className="font-headline font-black text-2xl text-slate-900 tracking-tight text-center">
            CMS Agenda PPKASN
          </h1>
          <p className="font-label text-xs font-bold text-cyan-800 tracking-wider uppercase mt-1 mb-8 text-center">
            Portal Admin PPKASN
          </p>

          {loginError && (
            <div role="alert" className="w-full bg-red-50 border border-red-200 p-4 rounded-2xl flex items-start gap-2.5 text-xs text-red-900 font-semibold mb-6">
              <AlertCircle aria-hidden="true" size={16} className="shrink-0 mt-0.5" />
              <span>{loginError}</span>
            </div>
          )}

          {googleClientId ? (
            loginLoading ? (
              <div role="status" className="w-full flex flex-col items-center mt-4 text-slate-700 font-label text-xs font-semibold">
                <div className="w-5 h-5 border-2 border-primary border-t-transparent rounded-full animate-spin mb-2 mx-auto"></div>
                <span>Menghubungkan ke Google...</span>
              </div>
            ) : (
              <div className="w-full flex flex-col items-center mt-2">
                <div id="google-signin-button"></div>
              </div>
            )
          ) : (
            <div role="status" className="w-full flex flex-col items-center mt-4 text-slate-700 font-label text-xs font-semibold">
              <div className="w-5 h-5 border-2 border-primary border-t-transparent rounded-full animate-spin mb-2 mx-auto"></div>
              <span>Memuat Google Login...</span>
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="bg-background font-body text-on-background h-screen w-screen flex overflow-hidden">
      {/* Global Background Gradient */}
      <div className="fixed inset-0 bg-gradient-to-br from-surface-bright via-secondary-fixed to-primary-fixed/10 z-[-1]"></div>

      {/* Backdrop for mobile */}
      {isSidebarOpen && (
        <button
          type="button"
          aria-label="Tutup menu sidebar"
          onClick={() => {
            setIsSidebarOpen(false);
            hamburgerRef.current?.focus();
          }}
          className="fixed inset-0 bg-slate-900/40 z-40 lg:hidden transition-opacity duration-300 border-0 p-0"
        />
      )}

      {/* Sidebar Navigation */}
      <aside
        id="cms-sidebar"
        className={`w-[min(20rem,85vw)] bg-white border-r border-slate-200 flex flex-col p-6 shrink-0 h-full fixed inset-y-0 left-0 z-50 transition-transform duration-300 ease-in-out lg:static lg:translate-x-0 ${
          isSidebarOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        {/* Branding header */}
        <div className="flex items-center justify-between pb-6 mb-6 border-b border-slate-200/70">
          <div className="flex items-center gap-3">
            {logoFailed ? (
              <div className="h-10 w-10 rounded-xl bg-primary text-white font-headline font-extrabold text-[10px] flex items-center justify-center leading-tight text-center shrink-0">
                SN
              </div>
            ) : (
              <img
                src="https://upload.wikimedia.org/wikipedia/commons/thumb/c/c2/Logo_Setneg_RI.svg/960px-Logo_Setneg_RI.svg.png"
                alt="Logo Kementerian Sekretariat Negara RI"
                width={40}
                height={40}
                onError={() => setLogoFailed(true)}
                className="h-10 w-10 object-contain shrink-0"
              />
            )}
            <div>
              <p className="font-headline font-black text-sm text-cyan-900 tracking-wide uppercase">
                Agenda CMS
              </p>
              <p className="font-label text-xs font-semibold text-cyan-800 mt-0.5">
                Direktorat PPKASN
              </p>
            </div>
          </div>
          <button
            ref={closeDrawerRef}
            type="button"
            onClick={() => {
              setIsSidebarOpen(false);
              hamburgerRef.current?.focus();
            }}
            className="lg:hidden p-2 text-slate-700 hover:text-slate-900 hover:bg-slate-200/60 rounded-xl transition-colors min-h-[44px] min-w-[44px] flex items-center justify-center"
            aria-label="Tutup menu sidebar"
          >
            <X aria-hidden="true" size={18} />
          </button>
        </div>

        {/* Current Active User Profile */}
        <div className="bg-white/80 border border-slate-200 p-4 rounded-2xl mb-6 flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-cyan-100 flex items-center justify-center text-cyan-900 shrink-0">
            <UserCheck aria-hidden="true" size={18} />
          </div>
          <div className="overflow-hidden">
            <span className="font-label text-xs font-semibold text-slate-600 block">
              Masuk sebagai
            </span>
            <span className="font-headline font-bold text-xs text-slate-800 block truncate">
              {adminEmail}
            </span>
          </div>
        </div>

        {/* Navigation items */}
        <nav aria-label="Menu CMS" className="flex-grow space-y-2">
          <button
            type="button"
            onClick={() => {
              setActiveTab("dashboard");
              setIsSidebarOpen(false);
            }}
            aria-current={activeTab === "dashboard" ? "page" : undefined}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-2xl font-headline font-bold text-sm transition-colors min-h-[44px] ${
              activeTab === "dashboard"
                ? "bg-primary text-white shadow-sm"
                : "text-slate-700 hover:bg-slate-200/60 hover:text-slate-900"
            }`}
          >
            <LayoutDashboard aria-hidden="true" size={18} />
            <span>Dashboard Ringkasan</span>
          </button>
          
          <button
            type="button"
            onClick={() => {
              setActiveTab("agenda");
              setIsSidebarOpen(false);
            }}
            aria-current={activeTab === "agenda" ? "page" : undefined}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-2xl font-headline font-bold text-sm transition-colors min-h-[44px] ${
              activeTab === "agenda"
                ? "bg-primary text-white shadow-sm"
                : "text-slate-700 hover:bg-slate-200/60 hover:text-slate-900"
            }`}
          >
            <Calendar aria-hidden="true" size={18} />
            <span>Kelola Agenda</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setActiveTab("cuti");
              setIsSidebarOpen(false);
            }}
            aria-current={activeTab === "cuti" ? "page" : undefined}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-2xl font-headline font-bold text-sm transition-colors min-h-[44px] ${
              activeTab === "cuti"
                ? "bg-primary text-white shadow-sm"
                : "text-slate-700 hover:bg-slate-200/60 hover:text-slate-900"
            }`}
          >
            <Users aria-hidden="true" size={18} />
            <span>Kelola Cuti</span>
          </button>
        </nav>

        {/* Action buttons */}
        <div className="pt-6 border-t border-slate-200/70 shrink-0 space-y-2.5">
          <a
            href="/"
            className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-white border border-slate-200 rounded-2xl font-headline font-bold text-xs text-slate-800 hover:text-primary hover:border-primary/50 transition-colors min-h-[44px]"
          >
            <ArrowLeft aria-hidden="true" size={14} />
            <span>Buka TV Utama</span>
          </a>

          <a
            href="/agenda"
            className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-white border border-slate-200 rounded-2xl font-headline font-bold text-xs text-slate-800 hover:text-primary hover:border-primary/50 transition-colors min-h-[44px]"
          >
            <ArrowLeft aria-hidden="true" size={14} />
            <span>Buka TV Agenda</span>
          </a>

          <button
            type="button"
            onClick={handleLogout}
            className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-red-50 hover:bg-red-100 text-red-700 border border-red-200 rounded-2xl font-headline font-bold text-xs transition-colors min-h-[44px]"
          >
            <LogOut aria-hidden="true" size={14} />
            <span>Keluar</span>
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-grow h-full flex flex-col p-4 md:p-10 overflow-y-auto">
        
        {/* Top bar with clock and date */}
        <div className="flex flex-col md:flex-row md:items-center justify-between pb-6 mb-6 border-b border-slate-200/70 shrink-0 gap-4">
          <div className="flex items-center gap-3">
            <button
              ref={hamburgerRef}
              type="button"
              aria-expanded={isSidebarOpen}
              aria-controls="cms-sidebar"
              onClick={() => setIsSidebarOpen(true)}
              className="lg:hidden p-2 text-slate-700 hover:text-slate-900 bg-white border border-slate-200 rounded-xl shadow-sm transition-colors min-h-[44px] min-w-[44px] flex items-center justify-center"
              aria-label="Buka menu sidebar"
            >
              <Menu aria-hidden="true" size={20} />
            </button>
            <div>
              <h1 className="font-headline font-black text-2xl text-slate-900 tracking-tight">
                {activeTab === "dashboard" ? "Dashboard Ringkasan" : activeTab === "agenda" ? "Kelola Jadwal Kegiatan" : "Kelola Cuti Pegawai"}
              </h1>
              <p className="text-xs text-slate-700 font-medium mt-1">
                {activeTab === "dashboard" 
                  ? "Selamat datang di CMS Direktorat PPKASN. Kelola jadwal TV Agenda secara langsung."
                  : activeTab === "agenda"
                    ? "Menambah atau menghapus jadwal kegiatan agenda mingguan PPKASN."
                    : "Mengelola daftar cuti pegawai yang ditampilkan di panel samping TV."}
              </p>
            </div>
          </div>

          {/* Clock & Date Header Widget */}
          <div className="flex flex-wrap items-center justify-between md:justify-end gap-4 w-full md:w-auto">
            {notif && (
              <div
                role={notif.type === "error" ? "alert" : "status"}
                aria-live="polite"
                className={`flex items-center gap-2 px-4 py-2.5 rounded-2xl shadow-sm border text-sm font-semibold ${
                  notif.type === "success" 
                    ? "bg-emerald-50 text-emerald-900 border-emerald-200" 
                    : "bg-red-50 text-red-900 border-red-200"
                }`}
              >
                {notif.type === "success" ? <Check aria-hidden="true" size={16} /> : <AlertCircle aria-hidden="true" size={16} />}
                <span>{notif.text}</span>
                <button
                  type="button"
                  onClick={() => setNotif(null)}
                  aria-label="Tutup notifikasi"
                  className="ml-1 min-h-[28px] min-w-[28px] flex items-center justify-center rounded-lg hover:bg-black/10"
                >
                  <X aria-hidden="true" size={14} />
                </button>
              </div>
            )}

            <div className="bg-white/80 border border-slate-200 px-5 py-3 rounded-2xl flex items-center gap-4 min-h-[44px]">
              <span className="font-headline font-black text-xl text-slate-900 tracking-tight tabular-nums">{time}</span>
              <div className="h-6 w-px bg-slate-300"></div>
              <span className="font-label text-[11px] font-bold text-cyan-800 uppercase tracking-wider">{dateStr}</span>
            </div>
          </div>
        </div>

        {/* Tab Contents */}
        <div className="flex-grow">
          {activeTab === "dashboard" && (
            <div className="space-y-8">
              {/* Statistics Overview Cards */}
              {(agendaError || cutiError) && (
                <div role="alert" className="bg-red-50 border border-red-200 rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3 text-sm text-red-900 font-semibold">
                  <div className="flex items-center gap-2">
                    <AlertCircle aria-hidden="true" size={18} className="shrink-0 text-red-700" />
                    <span>{agendaError || cutiError}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      if (agendaError) loadAgendaData();
                      if (cutiError) loadCutiData("active");
                    }}
                    className="px-4 py-2 min-h-[44px] bg-primary hover:bg-primary/90 text-white rounded-xl text-xs font-bold"
                  >
                    Coba Lagi
                  </button>
                </div>
              )}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Agenda Stat Card */}
                <div className="bg-white border border-slate-200 p-6 rounded-2xl shadow-sm flex items-center gap-5">
                  <div className="w-14 h-14 rounded-2xl bg-cyan-100 flex items-center justify-center text-cyan-800 shadow-sm shrink-0">
                    <Calendar aria-hidden="true" size={28} />
                  </div>
                  <div>
                    <span className="font-label text-xs font-black text-slate-600 uppercase tracking-widest block">
                      Total Agenda Terdaftar
                    </span>
                    <span className="font-headline font-black text-3xl text-slate-900 mt-1 block">
                      {agendaError ? "Belum tersedia" : `${agendaEvents.length} Kegiatan`}
                    </span>
                  </div>
                </div>

                {/* Leaves Stat Card */}
                <div className="bg-white border border-slate-200 p-6 rounded-2xl shadow-sm flex items-center gap-5">
                  <div className="w-14 h-14 rounded-2xl bg-teal-100 flex items-center justify-center text-teal-800 shadow-sm shrink-0">
                    <Users aria-hidden="true" size={28} />
                  </div>
                  <div>
                    <span className="font-label text-xs font-black text-slate-600 uppercase tracking-widest block">
                      Total Pegawai Cuti
                    </span>
                    <span className="font-headline font-black text-3xl text-slate-900 mt-1 block">
                      {cutiError ? "Belum tersedia" : `${cutiList.length} Orang`}
                    </span>
                  </div>
                </div>
              </div>

              {/* Instructions Panel */}
              <div className="bg-white/95 border border-slate-200 p-6 md:p-8 rounded-2xl shadow-sm space-y-6">
                <h2 className="font-headline font-black text-lg text-slate-900 flex items-center gap-2">
                  <Info aria-hidden="true" size={20} className="text-primary" />
                  <span>Panduan Pengelolaan Layar TV Agenda</span>
                </h2>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-sm leading-relaxed text-slate-700 font-medium">
                  {/* Agenda Columns instructions */}
                  <div className="bg-white p-6 rounded-2xl border border-slate-200/80 space-y-3">
                    <h3 className="font-headline font-bold text-slate-900 flex items-center gap-2">
                      <BookOpen aria-hidden="true" size={16} className="text-cyan-800" />
                      <span>Pengelompokan 2-Minggu Otomatis</span>
                    </h3>
                    <p className="text-xs">
                      Layar TV akan mengelompokkan kegiatan secara otomatis menjadi <strong>Minggu Ini</strong> dan <strong>Minggu Depan</strong> berdasarkan kolom <strong>Tanggal Kalender</strong> yang Anda input.
                    </p>
                    <ul className="list-disc pl-5 text-xs space-y-1.5">
                      <li><strong>Tanggal Kalender</strong> menentukan urutan hari, posisi minggu, dan judul hari di TV secara otomatis.</li>
                      <li>Agenda yang dimasukkan akan tampil di TV dengan perpindahan halaman minggu otomatis setiap 15 detik.</li>
                    </ul>
                  </div>

                  {/* Cuti sidebar instructions */}
                  <div className="bg-white p-6 rounded-2xl border border-slate-200/80 space-y-3">
                    <h3 className="font-headline font-bold text-slate-900 flex items-center gap-2">
                      <Users aria-hidden="true" size={16} className="text-cyan-800" />
                      <span>Daftar Cuti Pegawai & Cuaca</span>
                    </h3>
                    <p className="text-xs">
                      Daftar pegawai yang sedang cuti akan tampil di panel samping kanan TV Agenda mendampingi kolom kegiatan.
                    </p>
                    <ul className="list-disc pl-5 text-xs space-y-1.5">
                      <li>Tulis <strong>Rentang Tanggal Cuti</strong> dengan format yang konsisten agar mudah dibaca dari jarak jauh.</li>
                      <li>Panel cuti akan menggulir otomatis di TV jika daftar pegawai melebihi kapasitas layar.</li>
                    </ul>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === "agenda" && (
            <div className="flex flex-col lg:grid lg:grid-cols-12 gap-8 h-full">
              {/* Form Tambah Agenda */}
              <div className="col-span-12 lg:col-span-4 bg-white border border-slate-200 p-6 rounded-2xl shadow-sm flex flex-col gap-5 shrink-0 h-max">
                <h2 className="font-headline font-black text-lg text-slate-900 flex items-center gap-2">
                  <Plus aria-hidden="true" size={18} className="text-primary" />
                  <span>Tambah Agenda Manual</span>
                </h2>

                <form onSubmit={handleAddAgenda} className="space-y-4">
                  <div className="flex flex-col gap-1.5">
                    <label htmlFor="agenda-title" className="font-label text-[11px] font-black text-slate-700 uppercase tracking-wider">
                      Judul Kegiatan
                    </label>
                    <input
                      id="agenda-title"
                      type="text"
                      value={agendaTitle}
                      onChange={(e) => setAgendaTitle(e.target.value)}
                      placeholder="Contoh: Rakor PPKASN"
                      className="px-4 py-2.5 bg-white border border-slate-300 rounded-xl font-body text-sm text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:border-primary min-h-[44px]"
                      required
                    />
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label htmlFor="agenda-date" className="font-label text-[11px] font-black text-slate-700 uppercase tracking-wider">
                      Tanggal Kalender (Penentu Urutan)
                    </label>
                    <input
                      id="agenda-date"
                      type="date"
                      value={agendaDateValue}
                      onChange={(e) => setAgendaDateValue(e.target.value)}
                      className="px-4 py-2.5 bg-white border border-slate-300 rounded-xl font-body text-sm text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:border-primary min-h-[44px]"
                      required
                    />
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label htmlFor="agenda-time" className="font-label text-[11px] font-black text-slate-700 uppercase tracking-wider">
                      Waktu Kegiatan
                    </label>
                    <input
                      id="agenda-time"
                      type="text"
                      value={agendaTime}
                      onChange={(e) => setAgendaTime(e.target.value)}
                      placeholder="Contoh: Pkl. 09.00 s.d. 10.30"
                      className="px-4 py-2.5 bg-white border border-slate-300 rounded-xl font-body text-sm text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:border-primary min-h-[44px]"
                    />
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label htmlFor="agenda-location" className="font-label text-[11px] font-black text-slate-700 uppercase tracking-wider">
                      Lokasi Rapat
                    </label>
                    <input
                      id="agenda-location"
                      type="text"
                      value={agendaLocation}
                      onChange={(e) => setAgendaLocation(e.target.value)}
                      placeholder="Contoh: R. Rapat Lt. 1, PPKASN"
                      className="px-4 py-2.5 bg-white border border-slate-300 rounded-xl font-body text-sm text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:border-primary min-h-[44px]"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={submittingAgenda}
                    className="w-full py-3 bg-primary text-white rounded-xl font-headline font-bold text-sm hover:bg-primary/90 transition-colors min-h-[44px] flex items-center justify-center disabled:opacity-60"
                  >
                    {submittingAgenda ? "Menyimpan..." : "Tambah Agenda"}
                  </button>
                </form>
              </div>

              {/* Tabel Agenda List */}
              <div className="col-span-12 lg:col-span-8 bg-white/80 border border-slate-200 p-6 rounded-2xl shadow-sm flex flex-col gap-4 overflow-hidden h-[600px]">
                <h2 className="font-headline font-black text-lg text-slate-900">Daftar Agenda Terdaftar</h2>
                
                <div className="flex-grow overflow-y-auto pr-1">
                  {loadingData ? (
                    <div role="status" className="h-full flex flex-col items-center justify-center gap-3 py-20">
                      <div className="w-8 h-8 border-[3px] border-primary border-t-transparent rounded-full animate-spin"></div>
                      <span className="text-sm font-medium text-slate-700">Memuat daftar agenda...</span>
                    </div>
                  ) : agendaError ? (
                    <div role="alert" className="h-full flex flex-col items-center justify-center gap-3 py-20 text-center">
                      <AlertCircle aria-hidden="true" size={28} className="text-red-700" />
                      <p className="font-semibold text-sm text-red-900">{agendaError}</p>
                      <button
                        type="button"
                        onClick={loadAgendaData}
                        className="px-4 py-2 min-h-[44px] bg-primary hover:bg-primary/90 text-white rounded-xl text-xs font-bold"
                      >
                        Coba Lagi
                      </button>
                    </div>
                  ) : agendaEvents.length === 0 ? (
                    <div className="text-center text-slate-700 py-20 font-medium text-sm">
                      <span>Belum ada agenda terdaftar. Silakan tambah kegiatan manual.</span>
                    </div>
                  ) : (
                    <>
                      {/* Tablet and Desktop View: Table */}
                      <div className="overflow-x-auto hidden md:block">
                        <table className="w-full text-left border-collapse text-sm hidden md:table">
                          <thead>
                            <tr className="border-b border-slate-200 text-slate-700 font-label font-bold text-xs uppercase tracking-wider">
                              <th className="pb-3">Hari & Tanggal</th>
                              <th className="pb-3">Kegiatan</th>
                              <th className="pb-3">Waktu</th>
                              <th className="pb-3">Lokasi</th>
                              <th className="pb-3 text-right">Aksi</th>
                            </tr>
                          </thead>
                          <tbody>
                            {agendaEvents.map((event) => (
                              <tr key={event.id} className="border-b border-slate-200/70 hover:bg-slate-50 transition-colors">
                                <td className="py-4 font-semibold text-slate-800">{event.dateText}</td>
                                <td className="py-4 font-bold text-slate-900 max-w-[200px] truncate">{event.title}</td>
                                <td className="py-4 text-cyan-800 font-label font-bold text-xs">{event.timeText || "-"}</td>
                                <td className="py-4 text-slate-700 text-xs">{event.location || "-"}</td>
                                <td className="py-4 text-right">
                                  <button
                                    type="button"
                                    onClick={() => setAgendaToDelete(event)}
                                    aria-label={`Hapus agenda ${event.title}`}
                                    title="Hapus agenda"
                                    className="text-red-700 hover:bg-red-50 hover:text-red-900 rounded-xl transition-colors min-h-[44px] min-w-[44px] inline-flex items-center justify-center"
                                  >
                                    <Trash2 aria-hidden="true" size={16} />
                                  </button>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>

                      {/* Mobile View: Card List */}
                      <div data-testid="agenda-mobile-list" className="block md:hidden space-y-4">
                        {agendaEvents.map((event) => (
                          <div key={event.id} className="bg-white border border-slate-200 p-4 rounded-2xl flex items-center justify-between gap-4">
                            <div className="space-y-1 min-w-0">
                              <span className="text-[11px] font-bold text-slate-600 uppercase tracking-wider block">{event.dateText}</span>
                              <h3 className="font-bold text-slate-900 text-sm leading-snug">{event.title}</h3>
                              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs mt-1">
                                {event.timeText && (
                                  <span className="text-cyan-800 font-bold font-label">{event.timeText}</span>
                                )}
                                {event.location && (
                                  <span className="text-slate-700">{event.location}</span>
                                )}
                              </div>
                            </div>
                            <button
                              type="button"
                              onClick={() => setAgendaToDelete(event)}
                              className="min-h-[44px] min-w-[44px] shrink-0 flex items-center justify-center text-red-700 hover:bg-red-50 hover:text-red-900 rounded-xl transition-colors"
                              aria-label={`Hapus agenda ${event.title}`}
                            >
                              <Trash2 aria-hidden="true" size={16} />
                            </button>
                          </div>
                        ))}
                      </div>
                    </>
                  )}
                </div>
              </div>
            </div>
          )}

          {activeTab === "cuti" && (
            <div className="flex flex-col lg:grid lg:grid-cols-12 gap-8 h-full">
              {/* Form Tambah Cuti */}
              <div className="col-span-12 lg:col-span-4 bg-white border border-slate-200 p-6 rounded-2xl shadow-sm flex flex-col gap-5 shrink-0 h-max">
                <h2 className="font-headline font-black text-lg text-slate-900 flex items-center gap-2">
                  <Plus aria-hidden="true" size={18} className="text-primary" />
                  <span>Tambah Cuti Manual</span>
                </h2>

                <form onSubmit={handleAddCuti} className="space-y-4">
                  <div className="flex flex-col gap-1.5 relative">
                    <label htmlFor="cuti-name" className="font-label text-[11px] font-black text-slate-700 uppercase tracking-wider">
                      Nama Pegawai
                    </label>
                    <input
                      id="cuti-name"
                      type="text"
                      role="combobox"
                      aria-expanded={showEmployeeDropdown}
                      aria-controls="employee-listbox"
                      aria-autocomplete="list"
                      aria-activedescendant={
                        showEmployeeDropdown && highlightedEmployeeIdx >= 0 && filteredEmployees[highlightedEmployeeIdx]
                          ? `employee-option-${highlightedEmployeeIdx}`
                          : undefined
                      }
                      value={cutiName}
                      onChange={(e) => {
                        setCutiName(e.target.value);
                        setShowEmployeeDropdown(true);
                        setHighlightedEmployeeIdx(-1);
                      }}
                      onFocus={() => setShowEmployeeDropdown(true)}
                      onBlur={() => {
                        setTimeout(() => {
                          setShowEmployeeDropdown(false);
                          setHighlightedEmployeeIdx(-1);
                        }, 150);
                      }}
                      onKeyDown={(e) => {
                        if (!showEmployeeDropdown && (e.key === "ArrowDown" || e.key === "ArrowUp")) {
                          setShowEmployeeDropdown(true);
                          return;
                        }
                        if (e.key === "ArrowDown") {
                          e.preventDefault();
                          setHighlightedEmployeeIdx((prev) =>
                            filteredEmployees.length === 0 ? -1 : (prev + 1) % filteredEmployees.length
                          );
                        } else if (e.key === "ArrowUp") {
                          e.preventDefault();
                          setHighlightedEmployeeIdx((prev) =>
                            filteredEmployees.length === 0
                              ? -1
                              : (prev - 1 + filteredEmployees.length) % filteredEmployees.length
                          );
                        } else if (e.key === "Enter" && showEmployeeDropdown && highlightedEmployeeIdx >= 0) {
                          const picked = filteredEmployees[highlightedEmployeeIdx];
                          if (picked) {
                            e.preventDefault();
                            setCutiName(picked);
                            setShowEmployeeDropdown(false);
                            setHighlightedEmployeeIdx(-1);
                          }
                        } else if (e.key === "Escape") {
                          setShowEmployeeDropdown(false);
                          setHighlightedEmployeeIdx(-1);
                        }
                      }}
                      placeholder="Ketik atau pilih nama pegawai..."
                      className="px-4 py-2.5 bg-white border border-slate-300 rounded-xl font-body text-sm text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:border-primary w-full min-h-[44px]"
                      required
                    />
                    
                    {/* Search Dropdown Overlay */}
                    {showEmployeeDropdown && (
                      <div
                        id="employee-listbox"
                        role="listbox"
                        aria-label="Daftar nama pegawai"
                        className="absolute top-[100%] left-0 w-full bg-white border border-slate-200 rounded-2xl shadow-lg mt-1.5 max-h-60 overflow-y-auto z-[999] scrollbar-thin"
                      >
                        {filteredEmployees.map((name, idx) => {
                          const isSelected = idx === highlightedEmployeeIdx;
                          return (
                            <button
                              key={name}
                              id={`employee-option-${idx}`}
                              type="button"
                              role="option"
                              aria-selected={isSelected}
                              onMouseDown={(e) => {
                                e.preventDefault();
                                setCutiName(name);
                                setShowEmployeeDropdown(false);
                                setHighlightedEmployeeIdx(-1);
                              }}
                              onClick={() => {
                                setCutiName(name);
                                setShowEmployeeDropdown(false);
                                setHighlightedEmployeeIdx(-1);
                              }}
                              className={`w-full text-left px-4 py-3 text-xs font-bold transition-colors border-b border-slate-100 last:border-b-0 min-h-[44px] flex items-center ${
                                isSelected
                                  ? "bg-primary/10 text-primary"
                                  : "text-slate-800 hover:bg-slate-50 hover:text-primary"
                              }`}
                            >
                              {name}
                            </button>
                          );
                        })}
                        {filteredEmployees.length === 0 && (
                          <div className="px-4 py-3 text-xs text-slate-600 font-semibold text-center">
                            Tidak menemukan kecocokan nama, Anda tetap dapat mengetik bebas.
                          </div>
                        )}
                      </div>
                    )}
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label htmlFor="cuti-range" className="font-label text-[11px] font-black text-slate-700 uppercase tracking-wider">
                      Rentang Tanggal Cuti
                    </label>
                    <input
                      id="cuti-range"
                      type="text"
                      value={cutiRange}
                      onChange={(e) => setCutiRange(e.target.value)}
                      placeholder="Contoh: 12 s.d. 14 bulan berjalan"
                      className="px-4 py-2.5 bg-white border border-slate-300 rounded-xl font-body text-sm text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:border-primary min-h-[44px]"
                      required
                    />
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label htmlFor="cuti-month" className="font-label text-[11px] font-black text-slate-700 uppercase tracking-wider">
                      Bulan Cuti (Teks)
                    </label>
                    <input
                      id="cuti-month"
                      type="text"
                      value={cutiMonth}
                      onChange={(e) => setCutiMonth(e.target.value)}
                      placeholder={`Contoh: ${getCurrentJakartaMonthText()}`}
                      className="px-4 py-2.5 bg-white border border-slate-300 rounded-xl font-body text-sm text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:border-primary min-h-[44px]"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={submittingCuti}
                    className="w-full py-3 bg-primary text-white rounded-xl font-headline font-bold text-sm hover:bg-primary/90 transition-colors min-h-[44px] flex items-center justify-center disabled:opacity-60"
                  >
                    {submittingCuti ? "Menyimpan..." : "Tambah Catatan Cuti"}
                  </button>
                </form>
              </div>

              {/* Tabel Cuti List */}
              <div className="col-span-12 lg:col-span-8 bg-white/80 border border-slate-200 p-6 rounded-2xl shadow-sm flex flex-col gap-4 overflow-hidden h-[600px]">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-200 pb-3">
                  <h2 className="font-headline font-black text-lg text-slate-900">Daftar Cuti Terdaftar</h2>
                  <div className="flex bg-slate-100 p-1 rounded-xl w-max">
                    <button
                      type="button"
                      aria-pressed={cutiFilter === "active"}
                      onClick={() => setCutiFilter("active")}
                      className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-colors min-h-[44px] ${
                        cutiFilter === "active"
                          ? "bg-white text-primary shadow-sm"
                          : "text-slate-700 hover:text-slate-900"
                      }`}
                    >
                      Cuti Aktif
                    </button>
                    <button
                      type="button"
                      aria-pressed={cutiFilter === "archived"}
                      onClick={() => setCutiFilter("archived")}
                      className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-colors min-h-[44px] ${
                        cutiFilter === "archived"
                          ? "bg-white text-primary shadow-sm"
                          : "text-slate-700 hover:text-slate-900"
                      }`}
                    >
                      Cuti Terarsip
                    </button>
                  </div>
                </div>
                
                <div className="flex-grow overflow-y-auto pr-1">
                  {loadingData ? (
                    <div role="status" className="h-full flex flex-col items-center justify-center gap-3 py-20">
                      <div className="w-8 h-8 border-[3px] border-primary border-t-transparent rounded-full animate-spin"></div>
                      <span className="text-sm font-medium text-slate-700">Memuat daftar cuti...</span>
                    </div>
                  ) : cutiError ? (
                    <div role="alert" className="h-full flex flex-col items-center justify-center gap-3 py-20 text-center">
                      <AlertCircle aria-hidden="true" size={28} className="text-red-700" />
                      <p className="font-semibold text-sm text-red-900">{cutiError}</p>
                      <button
                        type="button"
                        onClick={() => loadCutiData(cutiFilter)}
                        className="px-4 py-2 min-h-[44px] bg-primary hover:bg-primary/90 text-white rounded-xl text-xs font-bold"
                      >
                        Coba Lagi
                      </button>
                    </div>
                  ) : cutiList.length === 0 ? (
                    <div className="text-center text-slate-700 py-20 font-medium text-sm">
                      <span>
                        {cutiFilter === "active" 
                          ? "Belum ada catatan cuti terdaftar. Silakan tambah data manual." 
                          : "Tidak ada catatan cuti terarsip."}
                      </span>
                    </div>
                  ) : (
                    <>
                      {/* Tablet and Desktop View: Table */}
                      <div className="overflow-x-auto hidden md:block">
                        <table className="w-full text-left border-collapse text-sm hidden md:table">
                          <thead>
                            <tr className="border-b border-slate-200 text-slate-700 font-label font-bold text-xs uppercase tracking-wider">
                              <th className="pb-3">Nama Pegawai</th>
                              <th className="pb-3">Rentang Tanggal Cuti</th>
                              <th className="pb-3">Bulan</th>
                              <th className="pb-3 text-right">Aksi</th>
                            </tr>
                          </thead>
                          <tbody>
                            {cutiList.map((cuti) => (
                              <tr key={cuti.id} className="border-b border-slate-200/70 hover:bg-slate-50 transition-colors">
                                <td className="py-4 font-bold text-slate-900">{cuti.employeeName}</td>
                                <td className="py-4 text-cyan-800 font-label font-bold text-xs uppercase tracking-wider">{cuti.dateRange}</td>
                                <td className="py-4 text-slate-700 text-xs">{cuti.monthText}</td>
                                <td className="py-4 text-right">
                                  {cutiFilter === "active" ? (
                                    <button
                                      type="button"
                                      onClick={() => setCutiToArchive(cuti)}
                                      aria-label={`Arsipkan cuti ${cuti.employeeName}`}
                                      className="text-amber-700 hover:bg-amber-50 hover:text-amber-900 rounded-xl transition-colors min-h-[44px] min-w-[44px] inline-flex items-center justify-center"
                                      title="Arsipkan"
                                    >
                                      <Archive aria-hidden="true" size={16} />
                                    </button>
                                  ) : (
                                    <button
                                      type="button"
                                      onClick={() => setCutiToRestore(cuti)}
                                      aria-label={`Pulihkan cuti ${cuti.employeeName}`}
                                      className="text-emerald-700 hover:bg-emerald-50 hover:text-emerald-900 rounded-xl transition-colors min-h-[44px] min-w-[44px] inline-flex items-center justify-center"
                                      title="Pulihkan"
                                    >
                                      <RotateCcw aria-hidden="true" size={16} />
                                    </button>
                                  )}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
 
                      {/* Mobile View: Card List */}
                      <div data-testid="cuti-mobile-list" className="block md:hidden space-y-4">
                        {cutiList.map((cuti) => (
                          <div key={cuti.id} className="bg-white border border-slate-200 p-4 rounded-2xl flex items-center justify-between gap-4">
                            <div className="space-y-1 min-w-0">
                              <h3 className="font-bold text-slate-900 text-sm leading-snug">{cuti.employeeName}</h3>
                              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs mt-1">
                                <span className="text-cyan-800 font-bold font-label uppercase">{cuti.dateRange}</span>
                                {cuti.monthText && (
                                  <span className="text-slate-700">{cuti.monthText}</span>
                                )}
                              </div>
                            </div>
                            {cutiFilter === "active" ? (
                              <button
                                type="button"
                                onClick={() => setCutiToArchive(cuti)}
                                className="min-h-[44px] min-w-[44px] shrink-0 flex items-center justify-center text-amber-700 hover:bg-amber-50 hover:text-amber-900 rounded-xl transition-colors"
                                aria-label={`Arsipkan cuti ${cuti.employeeName}`}
                              >
                                <Archive aria-hidden="true" size={16} />
                              </button>
                            ) : (
                              <button
                                type="button"
                                onClick={() => setCutiToRestore(cuti)}
                                className="min-h-[44px] min-w-[44px] shrink-0 flex items-center justify-center text-emerald-700 hover:bg-emerald-50 hover:text-emerald-900 rounded-xl transition-colors"
                                aria-label={`Pulihkan cuti ${cuti.employeeName}`}
                              >
                                <RotateCcw aria-hidden="true" size={16} />
                              </button>
                            )}
                          </div>
                        ))}
                      </div>
                    </>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      </main>

      {/* Modal Konfirmasi Hapus Agenda */}
      <ConfirmModal
        open={!!agendaToDelete}
        title="Hapus Agenda Kegiatan"
        icon={<Trash2 aria-hidden="true" className="text-red-700" size={20} />}
        description={
          <>
            Apakah Anda yakin ingin menghapus agenda <strong>{agendaToDelete?.title}</strong>? Tindakan ini tidak dapat dibatalkan.
          </>
        }
        confirmLabel="Hapus"
        confirmClassName="bg-red-700 hover:bg-red-800 text-white"
        loading={modalLoading}
        onCancel={() => setAgendaToDelete(null)}
        onConfirm={confirmDeleteAgenda}
      />

      {/* Modal Konfirmasi Arsipkan */}
      <ConfirmModal
        open={!!cutiToArchive}
        title="Arsipkan Catatan Cuti"
        icon={<Archive aria-hidden="true" className="text-amber-700" size={20} />}
        description={
          <>
            Apakah Anda yakin ingin mengarsipkan catatan cuti untuk <strong>{cutiToArchive?.employeeName}</strong>? Catatan ini akan dipindahkan ke tab &ldquo;Cuti Terarsip&rdquo;.
          </>
        }
        confirmLabel="Arsipkan"
        confirmClassName="bg-amber-700 hover:bg-amber-800 text-white"
        loading={modalLoading}
        onCancel={() => setCutiToArchive(null)}
        onConfirm={async () => {
          if (!cutiToArchive) return;
          const id = cutiToArchive.id;
          setModalLoading(true);
          try {
            await deleteEmployeeLeave(id);
            setCutiToArchive(null);
            showNotif("Catatan cuti berhasil diarsipkan!");
            loadCutiData();
          } catch (e: any) {
            showNotif("Gagal mengarsipkan cuti: " + e.message, "error");
          } finally {
            setModalLoading(false);
          }
        }}
      />

      {/* Modal Konfirmasi Pulihkan */}
      <ConfirmModal
        open={!!cutiToRestore}
        title="Pulihkan Catatan Cuti"
        icon={<RotateCcw aria-hidden="true" className="text-emerald-700" size={20} />}
        description={
          <>
            Apakah Anda yakin ingin memulihkan catatan cuti untuk <strong>{cutiToRestore?.employeeName}</strong>? Catatan ini akan kembali ke tab &ldquo;Cuti Aktif&rdquo;.
          </>
        }
        confirmLabel="Pulihkan"
        confirmClassName="bg-emerald-700 hover:bg-emerald-800 text-white"
        loading={modalLoading}
        onCancel={() => setCutiToRestore(null)}
        onConfirm={async () => {
          if (!cutiToRestore) return;
          const id = cutiToRestore.id;
          setModalLoading(true);
          try {
            await restoreEmployeeLeave(id);
            setCutiToRestore(null);
            showNotif("Catatan cuti berhasil dipulihkan!");
            loadCutiData();
          } catch (e: any) {
            showNotif("Gagal memulihkan cuti: " + e.message, "error");
          } finally {
            setModalLoading(false);
          }
        }}
      />
    </div>
  );
};
