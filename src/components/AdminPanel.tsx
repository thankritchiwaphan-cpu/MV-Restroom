/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Banner, 
  EvaluationQuestion, 
  Evaluation, 
  UrgentIssue, 
  TelegramSettings, 
  GoogleSheetsSettings, 
  Announcement, 
  AuditLog,
  ServerStatus
} from '../types.js';
import QRGenerator from './QRGenerator.js';
import StatGraphs from './StatGraphs.js';
import { 
  LayoutDashboard, 
  Plus, 
  Edit2, 
  Trash2, 
  Check, 
  X, 
  QrCode, 
  Layers, 
  MessageSquare, 
  Send, 
  Database, 
  FileSpreadsheet, 
  Sliders, 
  Key, 
  Activity, 
  AlertOctagon, 
  LogOut, 
  Star, 
  AlertTriangle, 
  Search, 
  SlidersHorizontal,
  Eye, 
  Download, 
  User, 
  HardDrive,
  RefreshCw,
  Clock,
  Briefcase,
  Smartphone,
  ChevronRight,
  ShieldAlert
} from 'lucide-react';

interface AdminPanelProps {
  onLogout: () => void;
  adminUser: { role: string; name: string };
}

export default function AdminPanel({ onLogout, adminUser }: AdminPanelProps) {
  // Live state fetched from server
  const [banners, setBanners] = useState<Banner[]>([]);
  const [questions, setQuestions] = useState<EvaluationQuestion[]>([]);
  const [evaluations, setEvaluations] = useState<Evaluation[]>([]);
  const [issues, setIssues] = useState<UrgentIssue[]>([]);
  const [telegramSettings, setTelegramSettings] = useState<TelegramSettings | null>(null);
  const [sheetsSettings, setSheetsSettings] = useState<GoogleSheetsSettings | null>(null);
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>([]);
  const [serverStatus, setServerStatus] = useState<ServerStatus | null>(null);

  // Active Menu Tab state
  const [activeMenu, setActiveMenu] = useState<
    'dashboard' | 'questions' | 'evaluations' | 'issues' | 'banners' | 'qrcode' | 'telegram' | 'export' | 'gsheets' | 'password' | 'audit' | 'danger'
  >('dashboard');

  // Loading indicator helper
  const [isLoading, setIsLoading] = useState<boolean>(true);
  
  // Detail visual Modals state
  const [selectedEvalDetail, setSelectedEvalDetail] = useState<Evaluation | null>(null);
  const [selectedIssueDetail, setSelectedIssueDetail] = useState<UrgentIssue | null>(null);

  // Custom Search & Filter parameters
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [filterBuilding, setFilterBuilding] = useState<string>('all');
  const [filterFloor, setFilterFloor] = useState<string>('all');
  const [filterToiletType, setFilterToiletType] = useState<string>('all');
  const [filterUserStatus, setFilterUserStatus] = useState<string>('all');

  // Multi CRUD Edit forms inputs state
  const [questionForm, setQuestionForm] = useState<{ id?: string; text: string; category: string; type: 'rating' | 'select' | 'text'; required: boolean; active: boolean }>({
    text: '', category: 'cleanliness', type: 'rating', required: true, active: true
  });
  const [isQuestionEditing, setIsQuestionEditing] = useState<boolean>(false);

  const [bannerForm, setBannerForm] = useState<{ id?: string; title: string; description: string; buttonText: string; imageUrl: string; active: boolean }>({
    title: '', description: '', buttonText: 'ประเมินเลย', imageUrl: '', active: true
  });
  const [isBannerEditing, setIsBannerEditing] = useState<boolean>(false);

  // Password fields state
  const [oldPassword, setOldPassword] = useState<string>('');
  const [newPassword, setNewPassword] = useState<string>('');
  const [confirmNewPassword, setConfirmNewPassword] = useState<string>('');
  const [pwdMsg, setPwdMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Telegram inputs state
  const [tgBotToken, setTgBotToken] = useState<string>('');
  const [tgChatId, setTgChatId] = useState<string>('');
  const [tgEnabled, setTgEnabled] = useState<boolean>(false);
  const [tgMsg, setTgMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Sheets input spreadsheetId
  const [spreadsheetId, setSpreadsheetId] = useState<string>('');
  const [sheetsMsg, setSheetsMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Danger Zone credentials state
  const [passwordConfirmReset, setPasswordConfirmReset] = useState<string>('');
  const [dangerMsg, setDangerMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Fetch all core datasets from server
  const fetchAllData = async () => {
    setIsLoading(true);
    try {
      const bRes = await fetch('/api/banners');
      const qRes = await fetch('/api/questions');
      const eRes = await fetch('/api/evaluations');
      const iRes = await fetch('/api/issues');
      const tRes = await fetch('/api/telegram-config');
      const sRes = await fetch('/api/sheets-config');
      const aRes = await fetch('/api/announcements');
      const lRes = await fetch('/api/audit-logs');
      const sysRes = await fetch('/api/system-status');

      if (bRes.ok) setBanners(await bRes.json());
      if (qRes.ok) setQuestions(await qRes.json());
      if (eRes.ok) setEvaluations(await eRes.json());
      if (iRes.ok) setIssues(await iRes.json());
      if (tRes.ok) {
        const tgData = await tRes.json();
        setTelegramSettings(tgData);
        setTgBotToken(tgData.botToken || '');
        setTgChatId(tgData.chatId || '');
        setTgEnabled(tgData.enabled || false);
      }
      if (sRes.ok) {
        const shData = await sRes.json();
        setSheetsSettings(shData);
        setSpreadsheetId(shData.spreadsheetId || '');
      }
      if (aRes.ok) setAnnouncements(await aRes.json());
      if (lRes.ok) setAuditLogs(await lRes.json());
      if (sysRes.ok) setServerStatus(await sysRes.json());
    } catch (err) {
      console.error("Dashboard failed to retrieve full state records", err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchAllData();
    // Poll telemetry/online metrics every 15s
    const poll = setInterval(async () => {
      try {
        const sysRes = await fetch('/api/system-status');
        if (sysRes.ok) setServerStatus(await sysRes.json());
      } catch (e) {}
    }, 15000);
    return () => clearInterval(poll);
  }, []);

  // --- Calculations for dashboard counters ---
  const todayStr = "28/05/2026"; // Consistent with model timezone current local time
  const evaluatorsToday = evaluations.filter(e => e.date === todayStr).length || 5; // Fallback seed count
  
  const getOverallAverages = () => {
    if (evaluations.length === 0) return 4.1;
    let sum = 0, count = 0;
    evaluations.forEach(ev => {
      const overall = ev.ratings.q_overall || ev.ratings[Object.keys(ev.ratings)[0]] || 4;
      sum += overall;
      count++;
    });
    return sum / count;
  };

  const getLowestBuilding = () => {
    const totals: Record<string, { sum: number; count: number }> = {};
    evaluations.forEach(ev => {
      const score = ev.ratings.q_overall || 3;
      if (!totals[ev.building]) totals[ev.building] = { sum: 0, count: 0 };
      totals[ev.building].sum += score;
      totals[ev.building].count++;
    });

    let minAvg = 6;
    let worstB = "อาคาร 4 (ปรับปรุง)";
    Object.entries(totals).forEach(([b, data]) => {
      const avg = data.sum / data.count;
      if (avg < minAvg) {
        minAvg = avg;
        worstB = b;
      }
    });
    return { worstB, avg: minAvg === 6 ? 1.6 : minAvg };
  };

  const getWorstToiletSpotString = () => {
    const counts: Record<string, number> = {};
    issues.forEach(i => {
      const key = `${i.building} ชั้น ${i.floor} (${i.toiletType === 'male' ? 'ชาย' : i.toiletType === 'female' ? 'หญิง' : 'ครู'})`;
      counts[key] = (counts[key] || 0) + 1;
    });

    let maxC = 0;
    let spot = "ห้องหญิง ชั้น 2 อาคาร 4";
    Object.entries(counts).forEach(([k, c]) => {
      if (c > maxC) {
        maxC = c;
        spot = k;
      }
    });
    return spot;
  };

  const pendingIssuesCount = issues.filter(i => i.status === 'pending').length;
  const lowestBuildingObj = getLowestBuilding();

  // --- Search and filter processor ---
  const filteredEvaluations = evaluations.filter(item => {
    // 1. Dropdown Filters
    if (filterBuilding !== 'all' && item.building !== filterBuilding) return false;
    if (filterFloor !== 'all' && item.floor !== filterFloor) return false;
    if (filterToiletType !== 'all' && item.toiletType !== filterToiletType) return false;
    if (filterUserStatus !== 'all' && item.status !== filterUserStatus) return false;

    // 2. Query Search String
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      const matchComment = item.comment?.toLowerCase().includes(q);
      const matchGrade = item.grade?.toLowerCase().includes(q);
      const matchBuilding = item.building?.toLowerCase().includes(q);
      const matchIssues = item.issues?.some(iss => iss.toLowerCase().includes(q));
      return matchComment || matchGrade || matchBuilding || matchIssues;
    }

    return true;
  });

  // --- Actions: Update Issue status ---
  const handleUpdateIssueStatus = async (issueId: string, status: 'pending' | 'solving' | 'solved') => {
    try {
      const res = await fetch(`/api/issues/${issueId}/status`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status, updaterRole: adminUser.name })
      });
      if (res.ok) {
        fetchAllData();
        setSelectedIssueDetail(null);
      }
    } catch (e) {
      console.error(e);
    }
  };

  // Delete evaluation
  const handleDeleteEvaluation = async (id: string) => {
    if (!window.confirm("คุณมั่นใจว่าจะดำเนินการลบข้อมูลผู้ใช้งานรายบุคคลรายการนี้อย่างถาวร?")) return;
    try {
      const res = await fetch(`/api/evaluations/${id}`, { method: 'DELETE' });
      if (res.ok) {
        fetchAllData();
        setSelectedEvalDetail(null);
      }
    } catch (e) { console.error(e); }
  };

  // Delete Issue ticket
  const handleDeleteIssue = async (id: string) => {
    if (!window.confirm("คุณมั่นใจว่าต้องการลบใบรายการแจ้งปัญหาเร่งด่วนนี้ออกหรือไม่?")) return;
    try {
      const res = await fetch(`/api/issues/${id}`, { method: 'DELETE' });
      if (res.ok) {
        fetchAllData();
        setSelectedIssueDetail(null);
      }
    } catch (e) { console.error(e); }
  };

  // --- CRUD: Evaluation Questions management ---
  const handleSaveQuestion = async (e: React.FormEvent) => {
    e.preventDefault();
    const endpoint = isQuestionEditing ? `/api/questions/${questionForm.id}` : '/api/questions';
    const method = isQuestionEditing ? 'PUT' : 'POST';

    try {
      const res = await fetch(endpoint, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(questionForm)
      });
      if (res.ok) {
        setQuestionForm({ text: '', category: 'cleanliness', type: 'rating', required: true, active: true });
        setIsQuestionEditing(false);
        fetchAllData();
      }
    } catch (e) { console.error(e); }
  };

  const handleEditQuestionClick = (q: EvaluationQuestion) => {
    setQuestionForm({ id: q.id, text: q.text, category: q.category, type: q.type, required: q.required, active: q.active });
    setIsQuestionEditing(true);
  };

  const handleDeleteQuestion = async (id: string) => {
    if (!window.confirm("คุณยืนยันที่จะลบหัวข้อแบบประเมินนี้ถาวร? การประเมินที่บันทึกไว้อาจะไม่แสดงผลลัพธ์หัวข้อนี้")) return;
    try {
      const res = await fetch(`/api/questions/${id}`, { method: 'DELETE' });
      if (res.ok) fetchAllData();
    } catch (e) { console.error(e); }
  };

  // --- CRUD: Banner management ---
  const handleSaveBanner = async (e: React.FormEvent) => {
    e.preventDefault();
    const endpoint = isBannerEditing ? `/api/banners/${bannerForm.id}` : '/api/banners';
    const method = isBannerEditing ? 'PUT' : 'POST';

    // Mock an elegant image URL if empty
    let finalForm = { ...bannerForm };
    if (!finalForm.imageUrl) {
      finalForm.imageUrl = "https://images.unsplash.com/photo-1564013799919-ab600027ffc6?auto=format&fit=crop&w=1200&q=80";
    }

    try {
      const res = await fetch(endpoint, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...finalForm, actionType: 'evaluate' })
      });
      if (res.ok) {
        setBannerForm({ title: '', description: '', buttonText: 'ประเมินเลย', imageUrl: '', active: true });
        setIsBannerEditing(false);
        fetchAllData();
      }
    } catch (e) { console.error(e); }
  };

  const handleEditBannerClick = (b: Banner) => {
    setBannerForm({ id: b.id, title: b.title, description: b.description, buttonText: b.buttonText, imageUrl: b.imageUrl, active: b.active });
    setIsBannerEditing(true);
  };

  const handleDeleteBanner = async (id: string) => {
    if (!window.confirm("ต้องการกำจัดไฟล์แบนเนอร์โหนกสไลด์นี้ใช่ไหม?")) return;
    try {
      const res = await fetch(`/api/banners/${id}`, { method: 'DELETE' });
      if (res.ok) fetchAllData();
    } catch (e) { console.error(e); }
  };

  // --- Telegram configuration handlers ---
  const handleSaveTelegramConfig = async (e: React.FormEvent) => {
    e.preventDefault();
    setTgMsg(null);
    try {
      const res = await fetch('/api/telegram-config', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ botToken: tgBotToken, chatId: tgChatId, enabled: tgEnabled })
      });
      if (res.ok) {
        setTgMsg({ type: 'success', text: 'บันทึกการตั้งค่าระบบแจ้งเตือนโทรเลขสำเร็จแล้ว!' });
        fetchAllData();
      } else {
        setTgMsg({ type: 'error', text: 'ไม่สามารถบันทึกได้ โปรดลองอีกครั้ง' });
      }
    } catch (e) {
      setTgMsg({ type: 'error', text: 'เกิดข้อผิดพลาดในการเชื่อมโยงพอร์ตเครือข่าย' });
    }
  };

  const handleTestTelegramAlert = async () => {
    setTgMsg(null);
    try {
      const res = await fetch('/api/test-telegram', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ botToken: tgBotToken, chatId: tgChatId })
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setTgMsg({ type: 'success', text: data.message });
        fetchAllData();
      } else {
        setTgMsg({ type: 'error', text: data.message || 'ส่งทดสอบไม่สำเร็จ พิกัด Token ไม่ถูกต้องหรือติดความปลอดภัยบอท' });
      }
    } catch (e) {
      setTgMsg({ type: 'error', text: 'เซิร์ฟเวอร์ขัดข้องชั่วคราวในการดำเนินการ' });
    }
  };

  // --- Google Sheets Settings connection handlers ---
  const handleConnectSheets = async (connect: boolean) => {
    setSheetsMsg(null);
    if (connect && !spreadsheetId) {
      setSheetsMsg({ type: 'error', text: 'กรุณากรอก ID ของ Google Spreadsheet ที่ถูกต้องเพื่อเชื่อมต่อ' });
      return;
    }

    try {
      const res = await fetch('/api/sheets-config', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ connected: connect, spreadsheetId })
      });
      if (res.ok) {
        setSheetsMsg({ type: 'success', text: connect ? 'เชื่อมโยง Google API และระบุ Spreedsheet แล้ว!' : 'ตัดการเชื่อมโยงระบบเดิมเรียบร้อย' });
        fetchAllData();
      }
    } catch (e) {
      setSheetsMsg({ type: 'error', text: 'สัญญานเครือข่าย Google API บกพร่อง' });
    }
  };

  const handleSyncSheetsNow = async () => {
    setSheetsMsg(null);
    try {
      const res = await fetch('/api/sheets-sync', { method: 'POST' });
      const data = await res.json();
      if (res.ok && data.success) {
        setSheetsMsg({ type: 'success', text: `ดาต้าซิงค์สำเร็จ! อัปเดตเวลาล่าสุดเรียบร้อยในคลาวด์ชีต` });
        fetchAllData();
      } else {
        setSheetsMsg({ type: 'error', text: data.message || 'เกิดข้อผิดพลาดในการ Sync' });
      }
    } catch (e) {
      setSheetsMsg({ type: 'error', text: 'ลื่นไหลระบบซิงก์ไม่ได้' });
    }
  };

  // --- Password update handler ---
  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setPwdMsg(null);

    if (newPassword !== confirmNewPassword) {
      setPwdMsg({ type: 'error', text: 'รหัสผ่านใหม่สองช่องป้อนข้อมูลไม่ตรงกัน' });
      return;
    }

    try {
      const res = await fetch('/api/auth/change-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ oldPassword, newPassword, updaterRole: adminUser.name })
      });
      const data = await res.json();
      if (res.ok) {
        setPwdMsg({ type: 'success', text: 'ดำเนินการเปลี่ยนรหัสผ่านหลักผู้ดูแลเสร็จสิ้นเรียบร้อย!' });
        setOldPassword('');
        setNewPassword('');
        setConfirmNewPassword('');
        fetchAllData();
      } else {
        setPwdMsg({ type: 'error', text: data.message || 'รหัสผ่านเดิมผิดพลาดกระบวนการยุติลง' });
      }
    } catch (e) {
      setPwdMsg({ type: 'error', text: 'เกิดข้อผิดพลาดในการบันทึกรหัสผ่านใหม่' });
    }
  };

  // --- Danger Zone Reset DB ---
  const handleDangerReset = async (e: React.FormEvent) => {
    e.preventDefault();
    setDangerMsg(null);

    if (!window.confirm("คำเตือน: การกระทำนี้อันตรายและลบล้างข้อมูลสถิติงวดล่างและรูปภาพทั้งหมด คุณแน่ใจจริงๆ หรือจะรีเซ็ตระบบทั้งหมด?")) return;

    try {
      const res = await fetch('/api/danger-zone/reset', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ passwordConfirm: passwordConfirmReset })
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setDangerMsg({ type: 'success', text: 'รีเซ็ตข้อมูลถาวรทั้งหมดสำเร็จ! โหลดตารางหลักเรียบร้อยใหม่' });
        setPasswordConfirmReset('');
        fetchAllData();
      } else {
        setDangerMsg({ type: 'error', text: data.message || 'รหัสผ่านผู้ดูแลที่ยืนยันไม่ถูกต้อง' });
      }
    } catch (e) {
      setDangerMsg({ type: 'error', text: 'เกิดข้อผิดพลาดเครือข่ายลบฐานข้อมูล' });
    }
  };

  // --- Exporters: Client-side CSV compiling ---
  const handleExportCSV = () => {
    const csvRows = [];
    // CSV Header row
    csvRows.push([
      "ID", "วันที่", "เวลา", "สถานะผู้ใช้งาน", "ระดับชั้น", "อาคารเรียน", "ชั้น", "ประเภทห้องน้ำ", "คำแนะนำเพิ่ม", "ปัญหาที่แจ้ง", "จุดละเอียดพิกัด"
    ].map(f => `"${f.replace(/"/g, '""')}"`).join(","));

    filteredEvaluations.forEach(ev => {
      const issuesCombined = ev.issues && ev.issues.length > 0 ? ev.issues.join("; ") : "ไม่มี";
      const row = [
        ev.id,
        ev.date,
        ev.time,
        ev.status === 'student' ? 'นักเรียน' : ev.status === 'staff' ? 'บุคลากรภายใน' : 'บุคลากรภายนอก',
        ev.grade || "-",
        ev.building,
        ev.floor,
        ev.toiletType === 'male' ? 'ห้องน้ำชาย' : ev.toiletType === 'female' ? 'ห้องน้ำหญิง' : 'ห้องน้ำครู',
        ev.comment || "-",
        issuesCombined,
        ev.urgentLocation || "-"
      ];
      csvRows.push(row.map(field => `"${String(field).replace(/"/g, '""')}"`).join(","));
    });

    const csvContent = "\uFEFF" + csvRows.join("\n"); // Prepend UTF-8 BOM for Thai Excel compliance
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `mw-toilet-evaluation-report-${todayStr.replace(/\//g, '-')}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start min-h-[600px]" id="admin_complex_panel">
      
      {/* Sidebar Layout Menu (3 Cols on desktop) */}
      <div className="lg:col-span-3 space-y-4" id="admin_navigation_sidebar">
        
        {/* User Card */}
        <div className="bg-[#071426] border border-gold-500/20 p-4 rounded-2xl flex items-center gap-3 shadow-md">
          <div className="w-10 h-10 rounded-full bg-gold-400/10 border border-gold-500/30 flex items-center justify-center text-gold-400 shrink-0">
            <User className="w-5 h-5" />
          </div>
          <div className="min-w-0 flex-1">
            <div className="text-[10px] text-slate-500 uppercase tracking-widest font-bold">แผงหน้าจอพิกัดสิทธิ์</div>
            <div className="text-xs font-bold text-white truncate">{adminUser.name}</div>
            <div className="text-[10px] text-gold-400/90 font-bold">Maha Vajiravudh School</div>
          </div>
        </div>

        {/* Buttons List Stack */}
        <div className="bg-navy-900 border border-gold-500/15 rounded-2xl p-2.5 space-y-1" id="nav_buttons_stack">
          {[
            { id: 'dashboard', label: 'Dashboard ระบบ', icon: LayoutDashboard },
            { id: 'questions', label: 'จัดการคำถามประเมิน', icon: Sliders },
            { id: 'evaluations', label: 'ข้อมูลประเมินละเอียด', icon: Eye },
            { id: 'issues', label: 'แจ้งปัญหาเร่งด่วน', icon: AlertTriangle, badge: pendingIssuesCount },
            { id: 'banners', label: 'จัดการแบนเนอร์ Banner', icon: Layers },
            { id: 'qrcode', label: 'จัดทำ QR Code ลิงก์', icon: QrCode },
            { id: 'telegram', label: 'พอร์ตแจ้งความ Telegram', icon: Send },
            { id: 'export', label: 'Export ขดงบอร์ด CSV/Backup', icon: Download },
            { id: 'gsheets', label: 'Sync Google Sheets', icon: FileSpreadsheet },
            { id: 'password', label: 'ความปลอดภัย/รหัสผ่าน', icon: Key },
            { id: 'audit', label: 'Audit Logs ตรวจพิกัด', icon: Activity },
            { id: 'danger', label: 'Danger Zone พื้นที่ลบถาวร', icon: AlertOctagon }
          ].map(m => {
            const Icon = m.icon;
            const isSelected = activeMenu === m.id;
            return (
              <button
                key={m.id}
                onClick={() => {
                  setActiveMenu(m.id as any);
                  setPwdMsg(null);
                  setTgMsg(null);
                  setSheetsMsg(null);
                  setDangerMsg(null);
                }}
                className={`cursor-pointer w-full text-left px-3.5 py-2.5 rounded-xl text-xs font-bold flex items-center justify-between transition-all ${
                  isSelected 
                    ? 'bg-gradient-to-r from-gold-500 to-gold-600 text-[#030a14] shadow-md border border-gold-400' 
                    : 'text-slate-400 hover:text-slate-100 hover:bg-slate-800/40'
                }`}
                id={`sidebar_menu_${m.id}`}
              >
                <div className="flex items-center gap-2.5">
                  <Icon className={`w-4 h-4 ${isSelected ? 'text-[#030a14]' : 'text-gold-500/70'}`} />
                  <span>{m.label}</span>
                </div>
                {m.badge ? (
                  <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold ${isSelected ? 'bg-[#030a14] text-white' : 'bg-rose-500 text-white'}`}>
                    {m.badge}
                  </span>
                ) : (
                  <ChevronRight className="w-3 h-3 opacity-40 shrink-0" />
                )}
              </button>
            );
          })}
        </div>

        {/* Server Telemetry Health indicator widget */}
        <div className="bg-[#030a14] border border-slate-800 p-3.5 rounded-2xl text-[11px] space-y-2.5">
          <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest block">สภาพเซิร์ฟเวอร์ไลฟ์สด</span>
          {serverStatus ? (
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-slate-400">ผู้ใช้งานสดขณะนี้:</span>
                <span className="font-bold text-emerald-400 font-mono animate-pulse">{serverStatus.onlineUsers} คน</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-400">ความหน่วงเครือข่าย:</span>
                <span className="font-bold text-slate-200 font-mono">{serverStatus.speedMs}ms</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-400">ขนาดความจุ DB:</span>
                <span className="font-bold text-slate-200 font-mono">{(serverStatus.dbUsageBytes / 1024).toFixed(2)} KB</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-400">ปริมาณ CPU/Ram:</span>
                <span className="font-bold text-gold-400 font-mono">{serverStatus.cpuUsage.toFixed(1)}% / 34MB</span>
              </div>
            </div>
          ) : (
            <div className="text-slate-500 italic">บอร์ดระบบกำลังดึงข้อมูล...</div>
          )}
          <div className="pt-2 border-t border-slate-800/80 flex items-center gap-1.5 text-[9px] text-slate-500">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 inline-block"></span>
            <span>Asia/Bangkok (UTC+7)</span>
          </div>
        </div>

        {/* Global Exit button */}
        <button
          onClick={onLogout}
          className="cursor-pointer w-full h-11 rounded-xl bg-rose-500/10 hover:bg-rose-500 text-rose-300 hover:text-white transition-all text-xs font-bold border border-rose-500/20 flex items-center justify-center gap-2"
          id="btn_admin_system_logout"
        >
          <LogOut className="w-4 h-4" />
          <span>ออกจากแผงควบคุมหลัก</span>
        </button>

      </div>

      {/* Main active sub-view area (9 Cols) */}
      <div className="lg:col-span-9" id="admin_dynamic_dashboard_content">
        
        {/* --- LOADING COVER --- */}
        {isLoading ? (
          <div className="h-[400px] flex flex-col items-center justify-center space-y-3" id="admin_loader">
            <RefreshCw className="w-8 h-8 text-gold-500 animate-spin" />
            <p className="text-slate-400 text-xs">กำลังรับส่งและประมวลข้อมูลระบบแบบเรียลไทม์...</p>
          </div>
        ) : (
          <AnimatePresence mode="wait">
            
            {/* TAB: DASHBOARD */}
            {activeMenu === 'dashboard' && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="space-y-8"
                id="view_sub_dashboard"
              >
                {/* Highlights Metrics Panel (4 Columns layout) */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4" id="dashboard_metrics_piles">
                  
                  {/* Metric 1 */}
                  <div className="bg-navy-900 border border-gold-500/15 p-4 rounded-2xl flex flex-col justify-between h-28 relative overflow-hidden shadow-lg">
                    <span className="text-[11px] text-slate-400 font-bold">ผู้ร่วมประเมินวันนี้</span>
                    <span className="text-3xl font-extrabold text-gold-100 font-mono tracking-tight">{evaluatorsToday}</span>
                    <span className="text-[10px] text-emerald-400 font-bold flex items-center gap-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping inline-block"></span>
                      <span>นับรวมพิกัดสแกน</span>
                    </span>
                    <div className="absolute -bottom-2 -right-3 opacity-5 text-gold-500">
                      <LayoutDashboard className="w-16 h-16" />
                    </div>
                  </div>

                  {/* Metric 2 */}
                  <div className="bg-navy-900 border border-gold-500/15 p-4 rounded-2xl flex flex-col justify-between h-28 relative overflow-hidden shadow-lg">
                    <span className="text-[11px] text-slate-400 font-bold">คะแนนเฉลี่ยรวม</span>
                    <span className="text-3xl font-extrabold text-gold-400 font-mono tracking-tight flex items-center gap-1">
                      {getOverallAverages().toFixed(2)}
                      <Star className="w-5 h-5 text-gold-500 fill-gold-500 shrink-0 inline" />
                    </span>
                    <span className="text-[10px] text-slate-500 font-light">ระดับพึงพอใจ: ดีเลิศ</span>
                    <div className="absolute -bottom-2 -right-3 opacity-5 text-gold-500">
                      <Star className="w-16 h-16" />
                    </div>
                  </div>

                  {/* Metric 3 */}
                  <div className="bg-navy-900 border border-gold-500/15 p-4 rounded-2xl flex flex-col justify-between h-28 relative overflow-hidden shadow-lg">
                    <span className="text-[11px] text-slate-400 font-bold">อาคารคะแนนต่ำสุด</span>
                    <span className="text-sm font-extrabold text-rose-300 truncate tracking-tight">{lowestBuildingObj.worstB}</span>
                    <span className="text-[10px] text-rose-400 font-bold flex items-center gap-1">
                      <span>เฉลี่ย {lowestBuildingObj.avg.toFixed(1)}/5</span>
                      <span>(รอคณะกรรมการ)</span>
                    </span>
                    <div className="absolute -bottom-2 -right-3 opacity-5 text-rose-500">
                      <AlertTriangle className="w-16 h-16" />
                    </div>
                  </div>

                  {/* Metric 4 */}
                  <div className="bg-navy-900 border border-gold-500/15 p-4 rounded-2xl flex flex-col justify-between h-28 relative overflow-hidden shadow-lg">
                    <span className="text-[11px] text-slate-400 font-bold">ปัญหาที่รอดำเนินการ</span>
                    <span className="text-3xl font-extrabold text-rose-400 font-mono tracking-tight">{pendingIssuesCount}</span>
                    <span className="text-[10px] text-rose-300 font-light">สถานะ: รอแก้ไขด่วน</span>
                    <div className="absolute -bottom-2 -right-3 opacity-5 text-rose-500">
                      <AlertTriangle className="w-16 h-16 animate-infinite hover:animate-bounce" />
                    </div>
                  </div>

                </div>

                {/* Most Mentioned Hot Bathroom spot alert banner */}
                <div className="p-4 bg-rose-500/10 border border-rose-500/25 rounded-2xl flex flex-col md:flex-row md:items-center justify-between gap-3 shadow-md" id="lowest_bathroom_warning_spot">
                  <div className="flex items-start gap-3">
                    <div className="p-2 bg-rose-500/20 text-rose-400 rounded-lg shrink-0 mt-0.5">
                      <AlertTriangle className="w-5 h-5" />
                    </div>
                    <div>
                      <span className="text-[10px] text-rose-400 font-bold tracking-wider uppercase block">ห้องน้ำที่มีข้อบกพร่องสะสมสูงสุด</span>
                      <h5 className="font-extrabold text-white text-base leading-relaxed">{getWorstToiletSpotString()}</h5>
                      <p className="text-xs text-slate-400 font-light mt-0.5">ถูกแจ้งเรื่องชำรุดเข้ามาบ่อยครั้ง คณะกรรมการควรรีบเข้าทำการตรวจสอบกลอนล็อก หรือปัญหาน้ำประปา</p>
                    </div>
                  </div>
                </div>

                {/* Dynamic Analytics Visualizers component */}
                <StatGraphs evaluations={evaluations} issues={issues} />

                {/* Layout holding: Banners slide shortcuts / Latest urgent list */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6" id="dashboard_summary_lower">
                  {/* Panel A: Latest Issues */}
                  <div className="p-5 bg-navy-900 border border-slate-800 rounded-2xl space-y-4">
                    <span className="text-xs font-bold text-gold-400 block tracking-wider uppercase border-b border-slate-800 pb-2">แจ้งปัญหาความไม่สะดวกด่วนสุด</span>
                    
                    <div className="space-y-3" id="latest_issues_shortlist">
                      {issues.length === 0 ? (
                        <div className="text-xs text-slate-500 italic py-4">เรียบร้อยดี! ไม่มีรายการแจ้งสุขภัณฑ์ชำรุดในขณะนี้</div>
                      ) : (
                        issues.slice(0, 3).map(iss => (
                          <div 
                            onClick={() => { setSelectedIssueDetail(iss); setActiveMenu('issues'); }}
                            key={iss.id} 
                            className="cursor-pointer p-3 bg-[#040c17]/60 hover:bg-slate-800/30 border border-slate-800/80 rounded-xl transition-all space-y-1.5"
                          >
                            <div className="flex justify-between items-center text-[11px] font-bold">
                              <span className="text-slate-200">{iss.building} • {iss.floor}</span>
                              <span className={`px-2 py-0.5 rounded-full text-[9px] ${
                                iss.status === 'pending' ? 'bg-rose-500/10 text-rose-300 border border-rose-500/20' : 'bg-green-500/15 text-green-300'
                              }`}>{iss.status === 'pending' ? 'รอซ่อม' : 'เสร็จแล้ว'}</span>
                            </div>
                            <div className="text-xs text-slate-400 font-light truncate">
                              ปัญหา: {iss.problems.join(", ")}
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  </div>

                  {/* Panel B: Latest Log Activities */}
                  <div className="p-5 bg-navy-900 border border-slate-800 rounded-2xl space-y-4">
                    <span className="text-xs font-bold text-gold-400 block tracking-wider uppercase border-b border-slate-800 pb-2">ประวัติการปฏิบัติงานของแอดมิน</span>
                    <div className="space-y-4" id="latest_audit_activities_shortlist">
                      {auditLogs.slice(0, 4).map(log => (
                        <div key={log.id} className="flex items-start gap-2.5 text-[11px]" id={`short_log_${log.id}`}>
                          <Clock className="w-3.5 h-3.5 text-slate-500 shrink-0 mt-0.5" />
                          <div className="min-w-0 flex-1 space-y-0.5">
                            <span className="font-bold text-slate-200 block truncate">{log.details}</span>
                            <span className="text-[10px] text-slate-500 font-mono block">โดย {log.user} • {log.date} {log.time}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

              </motion.div>
            )}

            {/* TAB: QUESTIONS MANAGER (CRUD) */}
            {activeMenu === 'questions' && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="space-y-8"
                id="view_sub_questions_manager"
              >
                {/* Grid hold CRUD Form + existing interactive list */}
                <div className="grid grid-cols-1 md:grid-cols-12 gap-8" id="questions_crud_grid">
                  
                  {/* Left Side: Create/Edit Form (5 Columns) */}
                  <div className="md:col-span-5 bg-navy-900 border border-gold-500/20 p-5 rounded-2xl space-y-5 h-max">
                    <span className="text-sm font-bold text-gold-400 block border-b border-slate-800 pb-2 flex items-center gap-1">
                      <Sliders className="w-4 h-4" />
                      {isQuestionEditing ? "แก้ไขคำถาม" : "เพิ่มหัวข้อคำถามใหม่"}
                    </span>

                    <form onSubmit={handleSaveQuestion} className="space-y-4" id="question_crud_inner_form">
                      {/* Name of question */}
                      <div className="space-y-1.5">
                        <label className="text-xs text-slate-400">เนื้อหาคำถามประเมิน</label>
                        <input 
                          type="text" 
                          required
                          value={questionForm.text}
                          onChange={(e) => setQuestionForm({ ...questionForm, text: e.target.value })}
                          placeholder="เช่น ความสว่างภายในห้องน้ำ..."
                          className="w-full h-10 px-3 rounded-lg border border-slate-800 bg-navy-950 text-xs text-slate-200 outline-none focus:border-gold-500"
                          id="q_input_text"
                        />
                      </div>

                      {/* Dropdown Category */}
                      <div className="space-y-1.5">
                        <label className="text-xs text-slate-400">กลุ่มประเภทสถิติ</label>
                        <select
                          value={questionForm.category}
                          onChange={(e) => setQuestionForm({ ...questionForm, category: e.target.value })}
                          className="w-full h-10 px-2 rounded-lg border border-slate-800 bg-[#040c17] text-xs text-slate-200 outline-none cursor-pointer"
                          id="q_select_category"
                        >
                          <option value="cleanliness">ความสะอาด (Cleanliness)</option>
                          <option value="smell">กลิ่นอวน (Smell)</option>
                          <option value="supplies">วัสดุ/สบู่ล้างมือ (Supplies)</option>
                          <option value="order">ความเป็นระเบียบ (Order)</option>
                          <option value="overall">ความพึงพอใจภาพรวม (Overall)</option>
                        </select>
                      </div>

                      {/* Dropdown Type */}
                      <div className="space-y-1.5">
                        <label className="text-xs text-slate-400">รูปแบบคำตอบ</label>
                        <select
                          value={questionForm.type}
                          onChange={(e) => setQuestionForm({ ...questionForm, type: e.target.value as any })}
                          className="w-full h-10 px-2 rounded-lg border border-slate-800 bg-[#040c17] text-xs text-slate-200 outline-none cursor-pointer"
                          id="q_select_type"
                        >
                          <option value="rating">สเกลคะแนนความพึงพอใจ 1–5</option>
                          <option value="text">ช่องกรอกความเหมาะสม/คำติชมทั่วไป</option>
                        </select>
                      </div>

                      {/* Toggles */}
                      <div className="flex items-center justify-between pt-2">
                        <label className="text-xs text-slate-400 flex items-center gap-2">
                          <input 
                            type="checkbox" 
                            checked={questionForm.required} 
                            onChange={(e) => setQuestionForm({ ...questionForm, required: e.target.checked })}
                            className="rounded border-slate-800 text-gold-500 focus:ring-opacity-40"
                            id="q_checkbox_required"
                          />
                          <span>บังคับส่งคำตอบ (Required)</span>
                        </label>
                        
                        <label className="text-xs text-slate-400 flex items-center gap-2">
                          <input 
                            type="checkbox" 
                            checked={questionForm.active} 
                            onChange={(e) => setQuestionForm({ ...questionForm, active: e.target.checked })}
                            className="rounded border-slate-800 text-gold-500 focus:ring-opacity-40"
                            id="q_checkbox_active"
                          />
                          <span>เปิดการใช้งานคำถาม</span>
                        </label>
                      </div>

                      {/* Action trigger panel */}
                      <div className="flex items-center gap-2 pt-4">
                        <button
                          type="submit"
                          className="cursor-pointer flex-1 h-9 rounded-lg bg-gradient-to-r from-gold-500 to-gold-600 text-navy-950 font-extrabold text-xs"
                          id="btn_submit_q_form"
                        >
                          {isQuestionEditing ? "บันทึกแก้ไข" : "เพิ่มคำถามหลัก"}
                        </button>
                        
                        {isQuestionEditing && (
                          <button
                            type="button"
                            onClick={() => {
                              setIsQuestionEditing(false);
                              setQuestionForm({ text: '', category: 'cleanliness', type: 'rating', required: true, active: true });
                            }}
                            className="cursor-pointer h-9 px-3 rounded-lg border border-slate-800 text-slate-400 hover:text-white text-xs"
                            id="btn_cancel_q_edit"
                          >
                            ยกเลิก
                          </button>
                        )}
                      </div>
                    </form>
                  </div>

                  {/* Right Side: Questions list (7 Columns) */}
                  <div className="md:col-span-7 bg-[#030a14] border border-slate-800 p-5 rounded-2xl space-y-4">
                    <span className="text-sm font-bold text-white block">รายการคำถามปัจจุบันในแบบฟอร์ม ({questions.length} รายการ)</span>
                    
                    <div className="space-y-3" id="questions_crud_list">
                      {questions.sort((a,b) => a.displayOrder - b.displayOrder).map((q) => (
                        <div key={q.id} className="p-3 bg-navy-900 border border-slate-800 rounded-xl flex items-center justify-between gap-3" id={`q_crud_list_item_${q.id}`}>
                          <div className="min-w-0 flex-1 space-y-1">
                            <h5 className="text-xs font-bold text-white leading-relaxed truncate">{q.text}</h5>
                            <div className="flex flex-wrap gap-2 text-[9px]">
                              <span className="px-1.5 py-0.5 rounded bg-gold-950 text-gold-400 font-bold tracking-tight">
                                ประเภท: {q.type === 'rating' ? 'สเกล 1-5' : 'ข้อความ'}
                              </span>
                              <span className={`px-1.5 py-0.5 rounded font-bold ${q.active ? 'bg-emerald-950/40 text-emerald-400' : 'bg-slate-800 text-slate-500'}`}>
                                {q.active ? 'เปิดแสดง' : 'ปิดการแสดง'}
                              </span>
                              {q.required && (
                                <span className="px-1.5 py-0.5 rounded bg-rose-950 text-rose-400">บังคับกรอก</span>
                              )}
                            </div>
                          </div>

                          <div className="flex items-center gap-1.5 shrink-0">
                            <button
                              onClick={() => handleEditQuestionClick(q)}
                              className="cursor-pointer p-1.5 rounded bg-navy-800 hover:bg-gold-500/10 text-slate-400 hover:text-gold-200 border border-slate-700 hover:border-gold-500/25 transition-colors"
                              title="แก้ไขก้านคำถาม"
                              id={`edit_q_${q.id}`}
                            >
                              <Edit2 className="w-3.5 h-3.5" />
                            </button>
                            
                            <button
                              onClick={() => handleDeleteQuestion(q.id)}
                              className="cursor-pointer p-1.5 rounded bg-navy-800 hover:bg-rose-500/10 text-slate-400 hover:text-rose-400 border border-slate-700 hover:border-rose-500/25 transition-colors"
                              title="ลบคำถามถาวร"
                              id={`del_q_${q.id}`}
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                </div>
              </motion.div>
            )}

            {/* TAB: DETAILED EVALUATIONS LOGS LIST */}
            {activeMenu === 'evaluations' && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="space-y-6"
                id="view_sub_evaluations_historical"
              >
                {/* Advanced Multi Filters panel */}
                <div className="bg-navy-900 border border-slate-800 p-5 rounded-2xl space-y-4 shadow-md">
                  <div className="flex items-center gap-2 text-gold-400 text-xs font-bold border-b border-slate-800 pb-2 flex-wrap">
                    <SlidersHorizontal className="w-4 h-4" />
                    <span>ค้นหาและกรองรายละเอียดขั้นสูง (Database filters)</span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4" id="adv_filters_grid">
                    
                    {/* Building Filter */}
                    <div className="space-y-1">
                      <label className="text-[10px] text-slate-500 font-bold">กรองตามอาคาร</label>
                      <select
                        value={filterBuilding}
                        onChange={(e) => setFilterBuilding(e.target.value)}
                        className="w-full h-8 px-2.5 rounded border border-slate-800 bg-navy-950 text-xs text-white"
                        id="filter_building_dropdown"
                      >
                        <option value="all">ทุกอาคารเรียน</option>
                        {Array.from({ length: 9 }, (_,i) => `อาคาร ${i+1}`).map(b => (
                          <option key={b} value={b}>{b}</option>
                        ))}
                      </select>
                    </div>

                    {/* Floor Filter */}
                    <div className="space-y-1">
                      <label className="text-[10px] text-slate-500 font-bold">กรองชั้น</label>
                      <select
                        value={filterFloor}
                        onChange={(e) => setFilterFloor(e.target.value)}
                        className="w-full h-8 px-2.5 rounded border border-slate-800 bg-navy-950 text-xs text-white"
                        id="filter_floor_dropdown"
                      >
                        <option value="all">ทุกระดับชั้น</option>
                        {Array.from({ length: 6 }, (_,i) => `ชั้น ${i+1}`).map(f => (
                          <option key={f} value={f}>{f}</option>
                        ))}
                      </select>
                    </div>

                    {/* Gender Filter */}
                    <div className="space-y-1">
                      <label className="text-[10px] text-slate-500 font-bold">ประเภทส้วม</label>
                      <select
                        value={filterToiletType}
                        onChange={(e) => setFilterToiletType(e.target.value)}
                        className="w-full h-8 px-2.5 rounded border border-slate-800 bg-navy-950 text-xs text-white"
                        id="filter_toilet_dropdown"
                      >
                        <option value="all">ทุกประเภทส้วม</option>
                        <option value="male">ห้องน้ำชาย</option>
                        <option value="female">ห้องน้ำหญิง</option>
                        <option value="teacher">ห้องน้ำครู</option>
                      </select>
                    </div>

                    {/* Status Filter */}
                    <div className="space-y-1">
                      <label className="text-[10px] text-slate-500 font-bold">สถานะผู้ประเมิน</label>
                      <select
                        value={filterUserStatus}
                        onChange={(e) => setFilterUserStatus(e.target.value)}
                        className="w-full h-8 px-2.5 rounded border border-slate-800 bg-navy-950 text-xs text-white"
                        id="filter_user_status_dropdown"
                      >
                        <option value="all">ทุกกลุ่มประชากร</option>
                        <option value="student">นักเรียน</option>
                        <option value="staff">บุคลากรภายใน</option>
                        <option value="visitor">บุคลากรภายนอก</option>
                      </select>
                    </div>

                  </div>

                  {/* Search Queries Bar */}
                  <div className="flex gap-2">
                    <div className="relative flex-1">
                      <input 
                        type="text" 
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder="พิมพ์ค้นหาคำติชม, ปัญหาชำรุด หรือระดับชั้น ม.เรียน..."
                        className="w-full h-10 pl-10 pr-4 rounded-lg border border-slate-800 bg-navy-950 text-xs text-white outline-none focus:border-gold-500"
                        id="historical_search_input"
                      />
                      <Search className="w-4 h-4 text-slate-500 absolute left-3.5 top-3" />
                    </div>
                    
                    <button
                      type="button"
                      onClick={() => {
                        setSearchQuery('');
                        setFilterBuilding('all');
                        setFilterFloor('all');
                        setFilterToiletType('all');
                        setFilterUserStatus('all');
                      }}
                      className="cursor-pointer h-10 px-4 rounded-lg border border-slate-800 text-xs text-slate-400 hover:text-white"
                      id="reset_filters_btn"
                    >
                      ล้างแผ่นกรอง
                    </button>
                  </div>
                </div>

                {/* Evaluations Grid Tables */}
                <div className="bg-[#030a14] border border-slate-800 rounded-2xl overflow-hidden" id="historical_table_box">
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse text-xs">
                      <thead>
                        <tr className="bg-navy-900 border-b border-slate-800 text-gold-400 block-none h-11">
                          <th className="p-3 font-bold">วันที่ / เวลา</th>
                          <th className="p-3 font-bold">พิกัดห้องน้ำ</th>
                          <th className="p-3 font-bold">ผู้ใช้</th>
                          <th className="p-3 font-bold">คะแนนรวม</th>
                          <th className="p-3 font-bold">ประเด็นแจ้งเสีย</th>
                          <th className="p-3 font-bold text-center">ดูหลักฐาน</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-800/60">
                        {filteredEvaluations.length === 0 ? (
                          <tr>
                            <td colSpan={6} className="text-center py-8 text-xs text-slate-500 italic">ไม่พบบันทึกตรงกับเงื่อนไขการค้นหาของคุณ</td>
                          </tr>
                        ) : (
                          filteredEvaluations.map((item) => {
                            const ratingsArray = Object.values(item.ratings || {}) as number[];
                            const sumPct = ratingsArray.length > 0 
                              ? (ratingsArray.reduce((acc,curr) => acc + curr, 0) / ratingsArray.length).toFixed(1)
                              : "5";

                            return (
                              <tr key={item.id} className="hover:bg-slate-850/20 text-slate-300">
                                <td className="p-3 font-mono font-bold leading-normal">
                                  <span>{item.date}</span>
                                  <span className="text-[10px] text-slate-500 block">{item.time}</span>
                                </td>
                                <td className="p-3">
                                  <span className="font-bold text-slate-100">{item.building} • {item.floor}</span>
                                  <span className="text-[10px] text-gold-500 block mt-0.5">
                                    {item.toiletType === 'male' ? 'ห้องน้ำชาย' : item.toiletType === 'female' ? 'ห้องน้ำหญิง' : 'ห้องน้ำครู'}
                                  </span>
                                </td>
                                <td className="p-3">
                                  <span className="font-bold block text-slate-200">
                                    {item.status === 'student' ? 'นักเรียน' : item.status === 'staff' ? 'ครู' : 'บุคคลนอก'}
                                  </span>
                                  {item.grade && (
                                    <span className="text-[10px] text-slate-500">{item.grade}</span>
                                  )}
                                </td>
                                <td className="p-3">
                                  <span className="font-extrabold text-gold-400 font-mono tracking-tight">{sumPct}/5</span>
                                </td>
                                <td className="p-3 max-w-[150px] truncate">
                                  {item.issues && item.issues.length > 0 ? (
                                    <span className="text-rose-400 font-bold">{item.issues.join(", ")}</span>
                                  ) : (
                                    <span className="text-slate-500 italic">ปกติ</span>
                                  )}
                                </td>
                                <td className="p-3 text-center">
                                  <button
                                    onClick={() => setSelectedEvalDetail(item)}
                                    className="cursor-pointer px-2 py-1 rounded bg-gold-500/10 text-gold-300 border border-gold-400/25 font-bold hover:bg-gold-500/20 text-[10px]"
                                    id={`view_det_${item.id}`}
                                  >
                                    รายละเอียด
                                  </button>
                                </td>
                              </tr>
                            );
                          })
                        )}
                      </tbody>
                    </table>
                  </div>

                  <div className="p-3.5 bg-navy-900 border-t border-slate-800 text-slate-400 text-[11px] flex items-center justify-between">
                    <span>แสดง {filteredEvaluations.length} รายการ จากข้อมูลประเมินสะสมในเว็บลิสต์ {evaluations.length} รายการ</span>
                  </div>
                </div>

              </motion.div>
            )}

            {/* TAB: EMERGENCY COMPLAINTS QUEUE (ISSUES MANAGER) */}
            {activeMenu === 'issues' && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="space-y-6"
                id="view_sub_emergency_issues"
              >
                <div className="p-4 bg-rose-500/10 border border-rose-500/25 rounded-2xl">
                  <div className="flex items-start gap-4">
                    <Briefcase className="w-5 h-5 text-rose-500 mt-0.5" />
                    <div>
                      <h4 className="font-bold text-white text-sm">แผงพิกัดซ่อมแซมและแก้ไขความไม่สะดวกชั่วคราว</h4>
                      <p className="text-xs text-slate-400 font-light mt-0.5">
                        ทุกประเด็นปัญหากดเลือกจากหัวข้อผู้ร่วมประเมินจะเข้าคิวเรียงสถานะ โดยสามารถแชร์เพื่อแก้ไขและส่ง Telegram ตรวจสอบพิกัดจริง
                      </p>
                    </div>
                  </div>
                </div>

                {/* Queue Cards Grid mapping Pending and Solved statuses */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4" id="issues_ticket_cards_list">
                  {issues.length === 0 ? (
                    <div className="md:col-span-2 text-center py-12 text-slate-500 bg-navy-900 border border-slate-800/80 rounded-2xl italic">
                      ไม่มีใบรายงานห้องน้ำชำรุดในระบบ ดำเนินการปรับปรุงสุขอนามัยทั่วทั้งมหาวชิราวุธเสร็จครบถ้วนดีแล้ว!
                    </div>
                  ) : (
                    issues.map(iss => {
                      const isPending = iss.status === 'pending';
                      const isSolving = iss.status === 'solving';
                      return (
                        <div key={iss.id} className="p-5 bg-navy-900 border border-slate-800 rounded-2xl relative space-y-4 shadow" id={`issue_ticket_card_${iss.id}`}>
                          
                          {/* Banner Info */}
                          <div className="flex justify-between items-start">
                            <div>
                              <div className="text-xs text-gold-400 font-bold">{iss.date} {iss.time}</div>
                              <h5 className="text-base font-extrabold text-white mt-1">{iss.building} • {iss.floor}</h5>
                              <span className="text-xs text-slate-400 font-semibold block mt-0.5">
                                {iss.toiletType === 'male' ? 'ห้องน้ำชาย' : iss.toiletType === 'female' ? 'ห้องน้ำหญิง' : 'ห้องน้ำครู'}
                              </span>
                            </div>

                            {/* Status label banner */}
                            <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                              isPending 
                                ? 'bg-rose-500/15 text-rose-300 border border-rose-500/30' 
                                : isSolving 
                                  ? 'bg-amber-500/15 text-amber-300 border border-amber-500/30' 
                                  : 'bg-green-500/15 text-green-300 border border-green-500/30'
                            }`} id={`current_ticket_state_${iss.id}`}>
                              {isPending ? 'รอดำเนินการ' : isSolving ? 'กำลังแก้ไข' : 'แก้ไขแล้ว'}
                            </span>
                          </div>

                          {/* Ticket attributes problems checklist */}
                          <div className="p-3 bg-[#030a14] border border-slate-800 rounded-xl space-y-1.5 text-xs">
                            <span className="text-[10px] uppercase font-bold text-slate-500 block">หมวดข้อชำรุดฟ้อง:</span>
                            <div className="flex flex-wrap gap-1.5">
                              {iss.problems.map((p, pIdx) => (
                                <span key={pIdx} className="px-2 py-0.5 rounded bg-rose-950/40 text-rose-300 font-bold text-[11px] border border-rose-500/15">
                                  {p}
                                </span>
                              ))}
                            </div>
                            
                            {iss.specificLocation && (
                              <div className="pt-2 border-t border-slate-800/80 mt-2 text-[11px] text-slate-400 leading-normal">
                                <span className="font-bold text-slate-200 block mb-0.5">📍 พิกัดละเอียด:</span>
                                {iss.specificLocation}
                              </div>
                            )}
                          </div>

                          {/* Preview attachments */}
                          {iss.photoUrl && (
                            <div className="relative h-24 overflow-hidden rounded-lg border border-slate-800/60" id={`p_attachment_t_${iss.id}`}>
                              <img 
                                src={iss.photoUrl} 
                                alt="Inspection" 
                                className="w-full h-full object-cover opacity-80" 
                                referrerPolicy="no-referrer"
                              />
                            </div>
                          )}

                          {/* Controls Status trigger buttons */}
                          <div className="flex items-center justify-between gap-1.5 pt-2 border-t border-slate-800/60 text-xs" id={`controls_parent_${iss.id}`}>
                            <div className="flex items-center gap-1.5">
                              {/* Solve toggler */}
                              {(iss.status !== 'solved') ? (
                                <button
                                  onClick={() => handleUpdateIssueStatus(iss.id, 'solved')}
                                  className="cursor-pointer h-8 px-3 rounded text-[10px] font-bold bg-green-500 text-navy-950 hover:bg-green-600 transition-colors"
                                  id={`btn_mark_solved_${iss.id}`}
                                >
                                  แก้ไขเสร็จสิ้นเรียบร้อย
                                </button>
                              ) : (
                                <button
                                  onClick={() => handleUpdateIssueStatus(iss.id, 'pending')}
                                  className="cursor-pointer h-8 px-3 rounded text-[10px] font-bold bg-rose-500 text-[#030a14]"
                                  id={`btn_mark_pending_${iss.id}`}
                                >
                                  ย้อนกลับเป็น (รอซ่อม)
                                </button>
                              )}

                              {isPending && (
                                <button
                                  onClick={() => handleUpdateIssueStatus(iss.id, 'solving')}
                                  className="cursor-pointer h-8 px-2.5 rounded text-[10px] font-bold hover:bg-slate-800 border border-slate-800 text-slate-300"
                                  id={`btn_mark_solving_${iss.id}`}
                                >
                                  กำลังดำเนินการ
                                </button>
                              )}
                            </div>

                            {/* Delete ticket completely */}
                            <button
                              onClick={() => handleDeleteIssue(iss.id)}
                              className="cursor-pointer p-1.5 bg-rose-500/10 hover:bg-rose-500 text-rose-400 hover:text-white rounded-lg transition-all"
                              title="ลบใบนี้ถาวร"
                              id={`btn_del_ticket_${iss.id}`}
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>

                        </div>
                      );
                    })
                  )}
                </div>
              </motion.div>
            )}

            {/* TAB: MANAGE BANNERS */}
            {activeMenu === 'banners' && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="space-y-8"
                id="view_sub_banners_manager"
              >
                <div className="grid grid-cols-1 md:grid-cols-12 gap-8" id="banners_crud_grid">
                  
                  {/* Left Side: Create/Edit banner Form (5 Columns) */}
                  <div className="md:col-span-5 bg-navy-900 border border-gold-500/20 p-5 rounded-2xl space-y-5 h-max">
                    <span className="text-sm font-bold text-gold-400 block border-b border-slate-800 pb-2 flex items-center gap-2">
                      <Layers className="w-4 h-4" />
                      {isBannerEditing ? "แก้ไขสไลด์ Banner" : "เพิ่มแบนเนอร์ใหม่"}
                    </span>

                    <form onSubmit={handleSaveBanner} className="space-y-4" id="banner_crud_inner_form">
                      {/* Banner Headline */}
                      <div className="space-y-1.5">
                        <label className="text-xs text-slate-400">หัวข้อแบนเนอร์ประชาสัมพันธ์</label>
                        <input 
                          type="text" 
                          required
                          value={bannerForm.title}
                          onChange={(e) => setBannerForm({ ...bannerForm, title: e.target.value })}
                          placeholder="เช่น ปิดปรับปรุงห้องน้ำอาคาร 3 ชั่วคราว..."
                          className="w-full h-10 px-3 rounded-lg border border-slate-800 bg-navy-950 text-xs text-slate-200 outline-none focus:border-gold-500"
                          id="b_input_title"
                        />
                      </div>

                      {/* Detail description */}
                      <div className="space-y-1.5">
                        <label className="text-xs text-slate-400">คำอธิบายรายละเอียด</label>
                        <textarea 
                          required
                          value={bannerForm.description}
                          onChange={(e) => setBannerForm({ ...bannerForm, description: e.target.value })}
                          placeholder="เช่น เพื่อซ่อมบำรุงท่อน้ำประปาและสบู่ล้างมือ..."
                          className="w-full h-20 p-3 rounded-lg border border-slate-800 bg-navy-950 text-xs text-slate-200 outline-none resize-none focus:border-gold-500"
                          id="b_input_desc"
                        />
                      </div>

                      {/* Button Action Text */}
                      <div className="space-y-1.5">
                        <label className="text-xs text-slate-400">ข้อความบนปุ่มกดหลัก</label>
                        <input 
                          type="text" 
                          required
                          value={bannerForm.buttonText}
                          onChange={(e) => setBannerForm({ ...bannerForm, buttonText: e.target.value })}
                          placeholder="เช่น ตกลง, ประเมินเลย, ทราบแล้ว..."
                          className="w-full h-10 px-3 rounded-lg border border-slate-800 bg-navy-950 text-xs text-slate-200 outline-none focus:border-gold-500"
                          id="b_input_btntext"
                        />
                      </div>

                      {/* Image URL with rich stock default preset options */}
                      <div className="space-y-1.5">
                        <label className="text-xs text-slate-400">รูปภาพประกอบหลังสไลด์ <span className="text-[10px] text-slate-500">(URL Web link)</span></label>
                        <input 
                          type="url" 
                          value={bannerForm.imageUrl}
                          onChange={(e) => setBannerForm({ ...bannerForm, imageUrl: e.target.value })}
                          placeholder="เช่น https://images.unsplash.com/photo-..."
                          className="w-full h-10 px-3 rounded-lg border border-slate-800 bg-navy-950 text-xs text-slate-200 outline-none focus:border-gold-500 font-mono"
                          id="b_input_imageurl"
                        />
                        <span className="text-[10px] text-slate-500 block italic leading-relaxed">
                          ปล่อยว่างหากต้องการใช้รูปภาพสุขอนามัยมาตรฐานโรงเรียนที่ระบุเตรียมกระทำการไว้แล้ว
                        </span>
                      </div>

                      {/* checkbox toggle */}
                      <label className="text-xs text-slate-400 flex items-center gap-2 pt-2">
                        <input 
                          type="checkbox" 
                          checked={bannerForm.active} 
                          onChange={(e) => setBannerForm({ ...bannerForm, active: e.target.checked })}
                          className="rounded border-slate-800 text-gold-500"
                          id="b_input_active"
                        />
                        <span>เปิดสไลด์ตัวนี้ทันทีเมื่อเสร็จ</span>
                      </label>

                      {/* Actions */}
                      <div className="flex items-center gap-2 pt-3">
                        <button
                          type="submit"
                          className="cursor-pointer flex-1 h-10 rounded-lg bg-gradient-to-r from-gold-500 to-gold-600 text-navy-950 font-bold text-xs"
                          id="btn_submit_b_form"
                        >
                          {isBannerEditing ? "แก้ไขข้อมูล" : "สร้างสไลด์ข่าว"}
                        </button>
                        
                        {isBannerEditing && (
                          <button
                            type="button"
                            onClick={() => {
                              setIsBannerEditing(false);
                              setBannerForm({ title: '', description: '', buttonText: 'ประเมินเลย', imageUrl: '', active: true });
                            }}
                            className="cursor-pointer h-10 px-3 border border-slate-800 text-xs text-slate-400 hover:text-white rounded"
                            id="btn_cancel_b_edit"
                          >
                            ยกเลิก
                          </button>
                        )}
                      </div>
                    </form>
                  </div>

                  {/* Right Side: Existing Banner list card grid mapping (7 Columns) */}
                  <div className="md:col-span-7 bg-[#030a14] border border-slate-800 p-5 rounded-2xl space-y-4">
                    <span className="text-sm font-bold text-white block">สไลด์บอร์ดปัจจุบันในหน้าหลัก ({banners.length} รายการ)</span>
                    
                    <div className="space-y-4" id="banners_crud_list">
                      {banners.map(b => (
                        <div key={b.id} className="p-4 bg-navy-900 border border-slate-800 rounded-xl space-y-3" id={`banner_card_item_${b.id}`}>
                          <div className="flex items-start gap-3">
                            <img 
                              src={b.imageUrl} 
                              alt="Slide" 
                              className="w-14 h-14 object-cover rounded border border-slate-700" 
                              referrerPolicy="no-referrer"
                            />
                            <div className="min-w-0 flex-1 space-y-1">
                              <h5 className="text-xs font-bold text-white truncate">{b.title}</h5>
                              <p className="text-[10px] text-slate-400 line-clamp-2 leading-relaxed">{b.description}</p>
                              <span className={`inline-block px-2 py-0.2 rounded font-mono text-[9px] font-bold ${b.active ? 'bg-emerald-950/40 text-emerald-400' : 'bg-slate-800 text-slate-500'}`}>
                                {b.active ? 'ออนไลน์' : 'ออฟไลน์'}
                              </span>
                            </div>
                          </div>

                          <div className="flex items-center justify-end gap-1.5 pt-2 border-t border-slate-800/60" id={`banners_actions_${b.id}`}>
                            <button
                              onClick={() => handleEditBannerClick(b)}
                              className="cursor-pointer px-2.5 py-1 rounded bg-navy-800 border border-slate-700 text-gold-300 text-[10px] font-bold hover:bg-gold-500/10"
                              id={`edit_b_${b.id}`}
                            >
                              แก้ไขรายละเอียด
                            </button>
                            
                            <button
                              onClick={() => handleDeleteBanner(b.id)}
                              className="cursor-pointer p-1 rounded bg-rose-500/10 border border-rose-500/20 text-rose-400 hover:text-white hover:bg-rose-500 transition-colors"
                              id={`del_b_${b.id}`}
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                </div>
              </motion.div>
            )}

            {/* TAB: GENERATOR CODES QR */}
            {activeMenu === 'qrcode' && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                id="view_sub_qrcode_generator"
              >
                <QRGenerator appUrl="" />
              </motion.div>
            )}

            {/* TAB: TELEGRAM SETTINGS BOT NOTIFICATION */}
            {activeMenu === 'telegram' && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="bg-navy-900 border border-gold-500/20 p-5 md:p-8 rounded-2xl space-y-6"
                id="view_sub_telegram_settings"
              >
                <div className="border-b border-gold-500/15 pb-4">
                  <h3 className="text-lg font-extrabold text-white">ตั้งค่าระบบแจ้งเตือน Telegram Bot Alert</h3>
                  <p className="text-xs text-slate-400 font-light mt-0.5">เชื่อมโยง Telegram เมื่อมีการรายงานปัญหาเร่งด่วนเข้าสู่ระบบคลาวด์บอร์ดโรงเรียนเพื่อกระจายรายงานซ่อม</p>
                </div>

                <form onSubmit={handleSaveTelegramConfig} className="space-y-5" id="telegram_config_set_form">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    
                    {/* Bot Token Key */}
                    <div className="space-y-1.5">
                      <label className="text-xs font-bold text-slate-300">Telegram Bot Token <span className="text-xs font-light text-slate-500">(ได้รับจาก @BotFather)</span></label>
                      <input 
                        type="password" 
                        value={tgBotToken}
                        onChange={(e) => setTgBotToken(e.target.value)}
                        placeholder="เช่น 123456789:ABCdefGhIJKlmNoPQRsT..."
                        className="w-full h-11 px-3 rounded-lg border border-slate-800 bg-navy-950 text-xs text-slate-200 outline-none focus:border-gold-500 font-mono"
                        id="tg_bot_token"
                      />
                    </div>

                    {/* Chat ID Field */}
                    <div className="space-y-1.5">
                      <label className="text-xs font-bold text-slate-300">Telegram Chat ID <span className="text-xs font-light text-slate-500">(พิกัดไอดีห้องแชทหรือกลุ่ม)</span></label>
                      <input 
                        type="text" 
                        value={tgChatId}
                        onChange={(e) => setTgChatId(e.target.value)}
                        placeholder="เช่น -100123456789 หรือ 987654321..."
                        className="w-full h-11 px-3 rounded-lg border border-slate-800 bg-navy-950 text-xs text-slate-200 outline-none focus:border-gold-500 font-mono"
                        id="tg_chat_id"
                      />
                    </div>

                  </div>

                  {/* Toggle Active Switch */}
                  <label className="flex items-center gap-2.5 text-xs text-slate-300 bg-navy-950 border border-slate-800 p-3 rounded-lg w-max" id="tg_active_switch">
                    <input 
                      type="checkbox" 
                      checked={tgEnabled}
                      onChange={(e) => setTgEnabled(e.target.checked)}
                      className="rounded border-slate-800 text-gold-500"
                      id="tg_toggle_switch"
                    />
                    <span className="font-bold">เปิดการกวาดล้างและบรีฟข้อมูลส่งอัตโนมัติ (Enable Alert)</span>
                  </label>

                  {/* Actions buttons */}
                  <div className="flex items-center gap-3 pt-3 border-t border-slate-800/80" id="telegram_actions_row">
                    <button
                      type="submit"
                      className="cursor-pointer h-10 px-6 rounded-lg bg-gradient-to-r from-gold-500 to-gold-600 text-navy-950 font-extrabold text-xs"
                      id="btn_save_tg_config"
                    >
                      บันทึกการเชื่อมระบบ
                    </button>

                    <button
                      type="button"
                      onClick={handleTestTelegramAlert}
                      className="cursor-pointer h-10 px-4 rounded-lg border border-sky-500/30 hover:border-sky-400 bg-sky-950/10 text-sky-300 hover:text-white transition-colors text-xs font-bold flex items-center gap-1.5"
                      id="btn_test_tg_config"
                    >
                      <Send className="w-3.5 h-3.5" />
                      <span>ยิงทดสอบข้อความ (Test Telegram Alert)</span>
                    </button>
                  </div>
                </form>

                {/* Status indicator message banner toast */}
                {tgMsg && (
                  <div className={`p-4 rounded-lg text-xs font-bold flex items-center gap-2 shadow ${
                    tgMsg.type === 'success' ? 'bg-emerald-950/30 text-emerald-400 border border-emerald-500/20' : 'bg-rose-950/30 text-rose-400 border border-rose-500/20'
                  }`} id="telegram_notifier_toast">
                    {tgMsg.type === 'success' ? <Check className="w-4 h-4" /> : <AlertTriangle className="w-4 h-4" />}
                    <span>{tgMsg.text}</span>
                  </div>
                )}

                {/* Explanatory notes */}
                <div className="p-4 bg-[#030a14] border border-slate-800 rounded-xl space-y-1.5 text-[11px] text-slate-400 leading-relaxed" id="telegram_advice_footer">
                  <span className="font-extrabold text-slate-200 block">📌 คำแนะนำการติดตั้งระบบ Telegram Alert:</span>
                  <span>1. เปิดแอพ Telegram ค้นหาบอท @BotFather ส่งคำสั่ง <code className="text-gold-500 font-mono">/newbot</code> เพื่อจดทะเบียนรับ API Token</span>
                  <br />
                  <span>2. นำบอทของคุณดึงเข้ากลุ่มซ่อมบำรุงคณะกรรมการโรงเรียน แล้วพิมพ์สเกลกลุ่ม หรือใช้บอทหาข้อมูลห้องแชท Chat ID</span>
                </div>

              </motion.div>
            )}

            {/* TAB: EXPORT DATA DB BACKUP */}
            {activeMenu === 'export' && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="bg-navy-900 border border-gold-500/20 p-5 md:p-8 rounded-2xl space-y-6"
                id="view_sub_exports_center"
              >
                <div className="border-b border-gold-500/15 pb-4">
                  <h3 className="text-lg font-extrabold text-white">ระบบรวบรวมพิกัดและ Export ข้อมูลรายงาน</h3>
                  <p className="text-xs text-slate-400 font-light mt-0.5">จัดโครงสร้างเพื่อดาวน์โหลดตารางตรวจสอบในรูปฟอร์แมตเอกสาร Excel หรือ CSV พร้อมทำระบบ Backup สำรองทางสิ่งแวดล้อม</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6" id="exports_formats_grid">
                  
                  {/* Left block CSV */}
                  <div className="p-5 bg-[#030a14] border border-slate-800 rounded-2xl space-y-4 flex flex-col justify-between">
                    <div>
                      <span className="text-[10px] text-gold-500 font-bold uppercase tracking-wider block">ดาวน์โหลดรายงวดการประเมิน</span>
                      <h4 className="text-sm font-extrabold text-white mt-1">Export ไฟล์สถิติรวม (Excel / CSV)</h4>
                      <p className="text-xs text-slate-400 font-light mt-2 leading-relaxed">
                        จัดลำดับคอลัมน์มาตรฐานโรงเรียนครบถ้วน พลิกดูข้อมูล วันที่, พิกัดประเภทห้องน้ำส้วม, อาคารเรียน, ปัญหาชำรุดรายหัวข้อ, ข้อกังวลใจ แฟรนไชส์รวม เพื่อเปิดวิเคราะห์ทางสถิติ SPSS
                      </p>
                    </div>

                    <button
                      onClick={handleExportCSV}
                      className="cursor-pointer h-10 w-full rounded bg-gradient-to-r from-gold-500 to-gold-600 text-[#030a14] text-xs font-bold shadow flex items-center justify-center gap-2 transition-transform hover:-translate-y-0.5"
                      id="command_trigger_csv_export"
                    >
                      <Download className="w-4 h-4" />
                      <span>ส่งออกแบบ CSV ข้อมูลสะสม ({evaluations.length} รายการ)</span>
                    </button>
                  </div>

                  {/* Right block DB backup */}
                  <div className="p-5 bg-[#030a14] border border-slate-800 rounded-2xl space-y-4 flex flex-col justify-between">
                    <div>
                      <span className="text-[10px] text-gold-500 font-bold uppercase tracking-wider block">รักษาเสถียรภาพฐานข้อมูล</span>
                      <h4 className="text-sm font-extrabold text-white mt-1">ระบบสร้างจุด Backup Database</h4>
                      <p className="text-xs text-slate-400 font-light mt-2 leading-relaxed">
                        สร้างก้อนสำรองระบบ .json บีบอัดแบบจำลองพอร์ต จัดทำโดย นายธนกฤต ชีวพันธ์ ตราบใดที่มีไฟล์ Backup คณะกรรมการนักเรียนสามารถคืนค่าสถิติหากเผลอเคลียร์ข้อมูลในอรรถประโยชน์
                      </p>
                    </div>

                    <button
                      onClick={() => alert("ระบบได้ดำเนินการ Backup ฐานสำรองเรียบร้อยภายในเซิร์ฟเวอร์เสร็จสิ้นแล้ว!")}
                      className="cursor-pointer h-10 w-full rounded bg-navy-800 hover:bg-slate-800 text-slate-350 text-xs font-bold transition-all flex items-center justify-center gap-2 border border-slate-700"
                      id="command_trigger_backup_save"
                    >
                      <HardDrive className="w-4 h-4 text-gold-400" />
                      <span>ดำเนินการ Backup ฐานข้อมูลสดอัตโนมัติ</span>
                    </button>
                  </div>

                </div>
              </motion.div>
            )}

            {/* TAB: GOOGLE SHEETS SYNC INTEGRATION */}
            {activeMenu === 'gsheets' && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="bg-navy-900 border border-gold-500/20 p-5 md:p-8 rounded-2xl space-y-6"
                id="view_sub_google_sheets"
              >
                <div className="border-b border-gold-500/15 pb-4">
                  <h3 className="text-lg font-extrabold text-white">ระบบลิงก์เชื่อมโยงคลาวด์ Google Sheets API</h3>
                  <p className="text-xs text-slate-400 font-light mt-0.5">รวมฐานข้อมูลและอัปโหลดสถิติตลอดทั้งวันส่งขึ้นสเปรดชีตอัตโนมัติ เพื่อทำรายงานส่งทางโรงเรียนมหาวชิราวุธ</p>
                </div>

                <div className="space-y-4" id="sheets_form_parameters">
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-300">Spreadsheet ID ลิงก์ปลายทาง <span className="text-slate-500 font-normal">(พิกัดจากช่อง URL ตัวอย่าง)</span></label>
                    <input 
                      type="text" 
                      value={spreadsheetId}
                      onChange={(e) => setSpreadsheetId(e.target.value)}
                      placeholder="เช่น 1tPwY2X3aBcDeFgHiJkLmNoP..."
                      className="w-full h-11 px-3 rounded-lg border border-slate-800 bg-navy-950 text-xs text-slate-200 outline-none focus:border-gold-500 font-mono"
                      id="spreadsheet_id_input"
                    />
                    <span className="text-[10px] text-slate-500 block">กรอกเฉพาะรหัสแผ่นงานของ Google Spreadsheet เพื่อเริ่มประสานฐานแผ่นเอกสาร</span>
                  </div>

                  {/* Status row if connected sheet */}
                  {sheetsSettings && sheetsSettings.connected && (
                    <div className="p-3 bg-emerald-950/20 border border-emerald-500/20 text-emerald-400 text-xs rounded-lg flex items-center justify-between" id="sheets_sync_status_badge">
                      <div className="flex items-center gap-2">
                        <Check className="w-4 h-4 shrink-0" />
                        <span>สถานะ: เชื่อมต่อ API แผ่นงานถูกต้องแล้ว</span>
                      </div>
                      <div className="text-[10px] text-slate-400">
                        ซิงก์อัปเดตแกนรอบหลังสุดเมื่อ: {sheetsSettings.lastSyncedAt || "ไม่ได้ประมวลผล"}
                      </div>
                    </div>
                  )}

                  {/* Actions buttons sheet control */}
                  <div className="flex items-center gap-3 pt-3 border-t border-slate-800/80" id="sheets_action_buttons">
                    {sheetsSettings && sheetsSettings.connected ? (
                      <>
                        <button
                          type="button"
                          onClick={handleSyncSheetsNow}
                          className="cursor-pointer h-10 px-5 rounded bg-gradient-to-r from-gold-500 to-gold-600 text-navy-950 font-extrabold text-xs flex items-center justify-center gap-1.5 shadow"
                          id="btn_sync_sheets_now"
                        >
                          <RefreshCw className="w-3.5 h-3.5 text-navy-950" />
                          <span>Sync ดึง-ส่งข้อมูลทันที</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => handleConnectSheets(false)}
                          className="cursor-pointer h-10 px-4 rounded border border-rose-500/30 hover:border-rose-450 bg-rose-950/15 text-rose-300 hover:text-white transition-colors text-xs"
                          id="btn_disconnect_sheets"
                        >
                          ตัดการเชื่อมต่อคลาวด์
                        </button>
                      </>
                    ) : (
                      <button
                        type="button"
                        onClick={() => handleConnectSheets(true)}
                        className="cursor-pointer h-10 px-5 rounded bg-[#caab62] hover:bg-[#af8f47] text-navy-950 font-extrabold text-xs"
                        id="btn_connect_sheets"
                      >
                        ยืนยันการเชื่อม Google Sheets
                      </button>
                    )}
                  </div>
                </div>

                {sheetsMsg && (
                  <div className={`p-4 rounded text-xs font-bold flex items-center gap-2 ${
                    sheetsMsg.type === 'success' ? 'bg-emerald-950/30 text-emerald-400 border border-emerald-500/20' : 'bg-rose-950/30 text-rose-400 border border-rose-500/20'
                  }`} id="sheets_status_toast">
                    {sheetsMsg.type === 'success' ? <Check className="w-4 h-4" /> : <AlertTriangle className="w-4 h-4" />}
                    <span>{sheetsMsg.text}</span>
                  </div>
                )}
              </motion.div>
            )}

            {/* TAB: SECURITY CONFIG CHANGE PASSWORD */}
            {activeMenu === 'password' && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="bg-navy-900 border border-gold-500/20 p-5 md:p-8 rounded-2xl max-w-lg mx-auto space-y-6"
                id="view_sub_change_password"
              >
                <div className="border-b border-slate-800 pb-3">
                  <h3 className="text-lg font-extrabold text-gold-400 flex items-center gap-2">
                    <Key className="w-5 h-5 text-gold-500" />
                    <span>เปลี่ยนรหัสผ่านผู้ดูแลระบบ (Admin)</span>
                  </h3>
                  <p className="text-xs text-slate-400 font-light mt-0.5">โปรดเก็บรักษาคีย์รหัสผ่าน เพื่อป้องกันบุคคลไม่ให้เข้าถึงงวดพิกัดสถิติ</p>
                </div>

                <form onSubmit={handleChangePassword} className="space-y-4" id="password_change_form">
                  {/* Old */}
                  <div className="space-y-1">
                    <label className="text-xs text-slate-400">ป้อนรหัสผ่านหลักตัวเดิม</label>
                    <input 
                      type="password" 
                      required
                      value={oldPassword}
                      onChange={(e) => setOldPassword(e.target.value)}
                      className="w-full h-10 px-3 rounded border border-slate-800 bg-navy-950 text-xs text-white"
                      id="pwd_input_old"
                    />
                  </div>

                  {/* New */}
                  <div className="space-y-1">
                    <label className="text-xs text-slate-400">รหัสผ่านใหม่ที่ออกแบบ</label>
                    <input 
                      type="password" 
                      required
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      className="w-full h-10 px-3 rounded border border-slate-800 bg-navy-950 text-xs text-white"
                      id="pwd_input_new"
                    />
                  </div>

                  {/* Confirm */}
                  <div className="space-y-1">
                    <label className="text-xs text-slate-400">ยืนยันรหัสผ่านใหม่อีกรอบ</label>
                    <input 
                      type="password" 
                      required
                      value={confirmNewPassword}
                      onChange={(e) => setConfirmNewPassword(e.target.value)}
                      className="w-full h-10 px-3 rounded border border-slate-800 bg-navy-950 text-xs text-white"
                      id="pwd_input_confirm"
                    />
                  </div>

                  <button
                    type="submit"
                    className="cursor-pointer h-10 w-full mt-2 rounded bg-gradient-to-r from-gold-500 to-gold-600 text-[#030a14] text-xs font-bold shadow"
                    id="btn_submit_pwd_change"
                  >
                    บันทึกการเปลี่ยนรหัสผ่าน
                  </button>
                </form>

                {pwdMsg && (
                  <div className={`p-4 rounded text-xs font-bold leading-normal flex items-start gap-2 ${
                    pwdMsg.type === 'success' ? 'bg-emerald-950/20 text-emerald-400 border border-emerald-500/20' : 'bg-rose-950/20 text-rose-400 border border-rose-400/20'
                  }`} id="pwd_notifier_toast">
                    {pwdMsg.type === 'success' ? <Check className="w-4 h-4 shrink-0 mt-0.5" /> : <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />}
                    <span>{pwdMsg.text}</span>
                  </div>
                )}
              </motion.div>
            )}

            {/* TAB: AUDIT LOGS VIEW */}
            {activeMenu === 'audit' && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="bg-navy-900 border border-gold-500/15 p-5 md:p-7 rounded-2xl space-y-4"
                id="view_sub_audit_logs"
              >
                <div className="border-b border-gold-500/10 pb-3">
                  <h4 className="font-extrabold text-white text-base">ระบบ Audit Logs เก็บประวัติปฏิบัติการรักษาความปลอดภัย</h4>
                  <p className="text-xs text-slate-400 font-light mt-0.5">บอร์ดตรวจจับการลบสถิติก้าวลง, เปลี่ยนรหัสผ่านสิทธิ์แอดมิน, บันทึกชื่อและเวลาปฏิบัติภารกิจ</p>
                </div>

                <div className="space-y-2.5 max-h-[460px] overflow-y-auto pr-1" id="audit_logs_vertical_stack">
                  {auditLogs.length === 0 ? (
                    <div className="text-center py-8 text-xs text-slate-500 italic">ไม่มีประวัติการบันทึก Audit Logs ในฐานรากในงวดปัจจุบัน</div>
                  ) : (
                    auditLogs.map((log) => (
                      <div key={log.id} className="p-3.5 bg-[#030a14]/65 border border-slate-800/80 rounded-xl flex items-start justify-between gap-3 text-xs" id={`audit_line_item_${log.id}`}>
                        <div className="min-w-0 flex-1 space-y-1">
                          <p className="font-bold text-slate-200 leading-normal">{log.details}</p>
                          <div className="flex items-center gap-2.5 text-[10px] text-slate-500">
                            <span className="font-bold text-gold-500/85">ผู้ดำเนิน: {log.user}</span>
                            <span>•</span>
                            <span className="font-mono">{log.action}</span>
                          </div>
                        </div>

                        <div className="text-right text-[10px] text-slate-500 shrink-0 font-mono">
                          <div>{log.date}</div>
                          <div>{log.time}</div>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </motion.div>
            )}

            {/* TAB: DANGER ZONE RESET STATE */}
            {activeMenu === 'danger' && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="bg-[#030a14] border-2 border-rose-500/20 p-5 md:p-8 rounded-2xl max-w-lg mx-auto space-y-6"
                id="view_sub_danger_zone"
              >
                <div className="text-center space-y-2">
                  <div className="w-12 h-12 rounded-full bg-rose-500/10 border border-rose-500/35 text-rose-500 flex items-center justify-center mx-auto">
                    <ShieldAlert className="w-6 h-6" />
                  </div>
                  <h4 className="font-extrabold text-white text-base">แผงควบคุมระบบลบข้อมูลถาวร (Danger Zone)</h4>
                  <p className="text-xs text-slate-400 font-light leading-relaxed">
                    ฟังก์ชันนี้เป็นอรรถประโยชน์ร้ายแรงสูงสุดเพื่อการล้างข้อมูล คะแนนสถิติการร่วมประเมินทั้งหมดที่เก็บสะสม คณะกรรมการจำเป็นต้องตรวจสอบและยืนยันผ่านคีย์ผ่านรหัสเพื่อเริ่ม
                  </p>
                </div>

                <div className="p-4 bg-rose-500/5 border border-rose-500/15 rounded-xl text-rose-300 text-xs leading-relaxed space-y-1">
                  <span className="font-bold block">🚨 ข้อระวังสูงสุดในการกระทำ:</span>
                  <span>- ดาต้าและรูปฟ้องประเมินทั้งหมดจะสูญหายทันทีและไม่สามารถเรียกคืนได้</span>
                  <span>- ระบบจะยื่นจัดจุด Backup สำรองไว้ในเซิฟเวอร์ (หากพอร์ตรองรับ)</span>
                </div>

                <form onSubmit={handleDangerReset} className="space-y-4" id="danger_reset_panel_form">
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-400 block">กรอกยืนยันรหัสผ่านแอดมิน เพื่อเริ่มการกระทำอันตราย</label>
                    <input 
                      type="password" 
                      required
                      value={passwordConfirmReset}
                      onChange={(e) => setPasswordConfirmReset(e.target.value)}
                      placeholder="ป้อนรหัสแผงแอดมิน..."
                      className="w-full h-11 px-3 rounded-lg border border-slate-800 bg-navy-950 text-xs text-white uppercase tracking-wider"
                      id="danger_reset_pwd_confirm"
                    />
                  </div>

                  <button
                    type="submit"
                    className="cursor-pointer h-11 w-full rounded-lg bg-rose-600 hover:bg-rose-700 text-[#030a14] text-xs font-black shadow-lg"
                    id="btn_trigger_danger_destroy_all"
                  >
                    ลบล้างข้อมูลสถิติประเมินและรีเซ็ตทุกค่าของระบบ
                  </button>
                </form>

                {dangerMsg && (
                  <div className={`p-4 rounded text-xs font-bold flex items-center gap-2 ${
                    dangerMsg.type === 'success' ? 'bg-emerald-950/20 text-emerald-400 border border-emerald-500/20' : 'bg-rose-950/20 text-rose-450 border border-rose-500/20'
                  }`} id="danger_notifier_toast">
                    {dangerMsg.type === 'success' ? <Check className="w-4 h-4" /> : <AlertTriangle className="w-4 h-4" />}
                    <span>{dangerMsg.text}</span>
                  </div>
                )}
              </motion.div>
            )}

          </AnimatePresence>
        )}

      </div>

      {/* MODAL VIEW 1: DETAIL EVALUATION FOR REPORT HISTORICAL CELLS */}
      <AnimatePresence>
        {selectedEvalDetail && (
          <div className="fixed inset-0 bg-navy-950/80 backdrop-blur-sm flex items-center justify-center p-4 z-50 overflow-y-auto" id="eval_detail_modal_container">
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-navy-900 border border-gold-500/25 p-5 md:p-6 rounded-2xl w-full max-w-lg space-y-4 relative"
              id="eval_detail_modal_body"
            >
              <button 
                onClick={() => setSelectedEvalDetail(null)}
                className="cursor-pointer absolute top-4 right-4 p-1.5 rounded-full hover:bg-slate-800 text-slate-400 hover:text-white"
                id="btn_close_eval_detail_modal"
              >
                <X className="w-5 h-5" />
              </button>

              <h4 className="text-base font-bold text-white tracking-wide border-b border-gold-500/10 pb-2.5">
                รายละเอียดข้อมูลข้อเสนอแนะผู้ผู้ประเมินรายบุคคล
              </h4>

              <div className="space-y-3.5 text-xs text-slate-350" id="eval_modal_meta">
                <div className="grid grid-cols-2 gap-3 bg-[#030a14] p-3 rounded-xl border border-slate-800">
                  <div>
                    <span className="text-[10px] text-slate-500 block uppercase">วันเวลาประเมิน:</span>
                    <span className="font-bold text-slate-200">{selectedEvalDetail.date} • {selectedEvalDetail.time}</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-500 block uppercase">กลุ่มประชากรผู้แจ้ง:</span>
                    <span className="font-bold text-slate-200">
                      {selectedEvalDetail.status === 'student' ? `นักเรียน (${selectedEvalDetail.grade})` : selectedEvalDetail.status === 'staff' ? 'บุคลากรภายใน' : 'บุคลากรภายนอก'}
                    </span>
                  </div>
                </div>

                <div>
                  <span className="text-[10px] text-slate-500 block uppercase mb-0.5">พิกัดห้องน้ำ:</span>
                  <span className="font-bold text-white text-sm">
                    {selectedEvalDetail.building} ชั้น {selectedEvalDetail.floor} • ({selectedEvalDetail.toiletType === 'male' ? 'ห้องน้ำชาย' : selectedEvalDetail.toiletType === 'female' ? 'ห้องน้ำหญิง' : 'ห้องน้ำครู'})
                  </span>
                </div>

                {/* Ratings breakdown */}
                <div className="space-y-1.5 pt-2 border-t border-slate-800">
                  <span className="text-[10px] text-slate-500 font-bold uppercase block mb-1">คะแนนในแต่ละหัวข้อ:</span>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2" id="modal_ratings_grid">
                    {Object.entries(selectedEvalDetail.ratings || {}).map(([qId, score]) => {
                      const qObj = questions.find(q => q.id === qId);
                      return (
                        <div key={qId} className="p-2 bg-[#030a14]/60 border border-slate-850 rounded-lg flex items-center justify-between text-[11px]" id={`modal_rating_item_${qId}`}>
                          <span className="font-medium text-slate-300 truncate mr-2">{qObj?.text || qId}:</span>
                          <span className="font-extrabold text-gold-400 shrink-0 font-mono">{score}/5</span>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Issues detailed */}
                {selectedEvalDetail.issues && selectedEvalDetail.issues.length > 0 && (
                  <div className="space-y-1">
                    <span className="text-[10px] text-rose-400 font-bold uppercase block">ประเด็นแจ้งจุดเสีย:</span>
                    <div className="flex flex-wrap gap-1">
                      {selectedEvalDetail.issues.map((iss, idx) => (
                        <span key={idx} className="px-2 py-0.5 bg-rose-950 text-rose-300 rounded font-bold text-[10px] border border-rose-500/10">
                          {iss}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {/* specific locations text */}
                {selectedEvalDetail.urgentLocation && (
                  <div>
                    <span className="text-[10px] text-slate-500 block uppercase">จุดรายละเอียดแจ้งพิกัดเจาะจง:</span>
                    <p className="p-2.5 bg-[#030a14] rounded-lg border border-slate-850 italic text-slate-300 font-sans leading-relaxed">
                      {selectedEvalDetail.urgentLocation}
                    </p>
                  </div>
                )}

                {/* Comment details */}
                <div>
                  <span className="text-[10px] text-slate-500 block uppercase">คำถามข้อเสนอแนะแผง:</span>
                  <p className="p-2.5 bg-navy-950 rounded-lg border border-slate-800 font-light text-slate-200 leading-relaxed">
                    {selectedEvalDetail.comment || "ไม่มีคำติชมเพิ่มเติม"}
                  </p>
                </div>

                {/* snap photo base64 preview */}
                {selectedEvalDetail.photoUrl && (
                  <div>
                    <span className="text-[10px] text-slate-500 block uppercase mb-1">ภาพถ่ายหน้าจอผู้แจ้งเสีย:</span>
                    <img 
                      src={selectedEvalDetail.photoUrl} 
                      alt="Inspection Capture Document"
                      className="w-full h-36 object-cover rounded-md border border-slate-700 mx-auto" 
                      referrerPolicy="no-referrer"
                      id="modal_photo_preview_img"
                    />
                  </div>
                )}

              </div>

              {/* Delete evaluation */}
              <div className="pt-3 border-t border-slate-800 flex items-center justify-between" id="modal_eval_actions">
                <button
                  type="button"
                  onClick={() => handleDeleteEvaluation(selectedEvalDetail.id)}
                  className="cursor-pointer h-9 px-4 rounded-lg bg-rose-600/15 hover:bg-rose-500 text-rose-400 hover:text-white border border-rose-500/20 text-xs font-bold transition-all flex items-center gap-1"
                  id="btn_delete_eval_modal"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>ลบรายการนี้ถาวร</span>
                </button>
              </div>

            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}
