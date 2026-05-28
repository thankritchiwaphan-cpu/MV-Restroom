/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Banner, EvaluationQuestion, Announcement } from './types.js';
import MahaLogo from './components/MahaLogo.js';
import BannerSlider from './components/BannerSlider.js';
import EvaluationForm from './components/EvaluationForm.js';
import AdminPanel from './components/AdminPanel.js';
import { 
  Lock, 
  Sparkles, 
  ClipboardList, 
  Settings, 
  HelpCircle, 
  Smile, 
  TrendingUp, 
  LogOut, 
  CheckCircle,
  AlertOctagon,
  ChevronRight,
  Menu,
  X,
  BellRing,
  RefreshCw
} from 'lucide-react';

export default function App() {
  // Public datasets fetched on mount
  const [banners, setBanners] = useState<Banner[]>([]);
  const [questions, setQuestions] = useState<EvaluationQuestion[]>([]);
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  
  // Navigation View modes: 'default' | 'thanks' | 'admin'
  const [viewMode, setViewMode] = useState<'default' | 'thanks' | 'admin'>('default');
  
  // QR Scan parameters parsed from the URL search query
  const [qrBuilding, setQrBuilding] = useState<string>('');
  const [qrFloor, setQrFloor] = useState<string>('');
  const [qrType, setQrType] = useState<'male' | 'female' | 'teacher' | undefined>(undefined);

  // Administration Auth state
  const [isLoggedIn, setIsLoggedIn] = useState<boolean>(false);
  const [adminUser, setAdminUser] = useState<{ role: string; name: string } | null>(null);
  const [adminUsername, setAdminUsername] = useState<string>('');
  const [adminPassword, setAdminPassword] = useState<string>('');
  const [loginError, setLoginError] = useState<string>('');
  const [authChecking, setAuthChecking] = useState<boolean>(false);

  // App initialization checking
  const [appInit, setAppInit] = useState<boolean>(true);

  // Fetch baseline config
  const fetchPublicSettings = async () => {
    try {
      const res = await fetch('/api/public-settings');
      if (res.ok) {
        const data = await res.json();
        setBanners(data.banners || []);
        setQuestions(data.questions || []);
        setAnnouncements(data.announcements || []);
      }
    } catch (err) {
      console.error("Public API is offline or server starting", err);
    } finally {
      setAppInit(false);
    }
  };

  useEffect(() => {
    fetchPublicSettings();

    // Parse URL Search Query for scanning pre-fills
    // Scan structure example: ?building=อาคาร 3&floor=ชั้น 2&type=female
    const params = new URLSearchParams(window.location.search);
    const buildingParam = params.get('building');
    const floorParam = params.get('floor');
    const typeParam = params.get('type');

    if (buildingParam) setQrBuilding(decodeURIComponent(buildingParam));
    if (floorParam) setQrFloor(decodeURIComponent(floorParam));
    if (typeParam === 'male' || typeParam === 'female' || typeParam === 'teacher') {
      setQrType(typeParam);
    }

    // Check if session or localStorage has login credentials
    const cachedAdmin = localStorage.getItem('mw_admin_user');
    if (cachedAdmin) {
      setAdminUser(JSON.parse(cachedAdmin));
      setIsLoggedIn(true);
    }
  }, []);

  // Handle Admin Log in trigger
  const handleAdminLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError('');
    setAuthChecking(true);

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: adminUsername, password: adminPassword })
      });

      const data = await res.json();
      if (res.ok && data.success) {
        setIsLoggedIn(true);
        setAdminUser(data.user);
        localStorage.setItem('mw_admin_user', JSON.stringify(data.user));
        setAdminUsername('');
        setAdminPassword('');
      } else {
        setLoginError(data.message || 'ชื่อผู้เข้าหรือรหัสผ่านผิดพลาด โปรดตรวจสอบใหม่');
      }
    } catch (err) {
      setLoginError('ปัญหาการเชื่อมต่อเซิร์ฟเวอร์หลัก');
    } finally {
      setAuthChecking(false);
    }
  };

  // Handle Log out
  const handleLogOut = () => {
    setIsLoggedIn(false);
    setAdminUser(null);
    localStorage.removeItem('mw_admin_user');
    setViewMode('default');
  };

  // Navigate back to core evaluations form
  const handleBackToEvaluation = () => {
    // Clear QR query strings when user manually selects to go back to home index
    window.history.pushState({}, document.title, window.location.pathname);
    setQrBuilding('');
    setQrFloor('');
    setQrType(undefined);
    setViewMode('default');
    fetchPublicSettings();
  };

  // Direct trigger scroll down from banner action
  const handleBannerAction = (actionType: 'evaluate' | 'report' | 'external') => {
    if (actionType === 'report' || actionType === 'evaluate') {
      const formSection = document.getElementById('evaluation_form_card_wrapper');
      formSection?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  if (appInit) {
    return (
      <div className="min-h-screen bg-[#030a14] text-white flex flex-col items-center justify-center space-y-4">
        <MahaLogo size={100} className="animate-spin-slow" />
        <span className="text-sm font-bold text-gold-500 tracking-wider">กำลังเปิดระบบประเมินห้องน้ำโรงเรียนมหาวชิราวุธ...</span>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#06101F] text-slate-100 flex flex-col justify-between relative overflow-x-hidden min-w-[320px]" id="app_root_layout">
      
      {/* Background Ornaments */}
      <div className="absolute top-0 left-0 w-full h-full pointer-events-none opacity-20 z-0 overflow-hidden">
        <div className="absolute top-[-10%] right-[-10%] sm:w-[500px] sm:h-[500px] w-[300px] h-[300px] rounded-full bg-[#C5A059] blur-[100px] sm:blur-[150px]"></div>
        <div className="absolute bottom-[-10%] left-[-10%] sm:w-[500px] sm:h-[500px] w-[300px] h-[300px] rounded-full bg-[#1E3A8A] blur-[100px] sm:blur-[150px]"></div>
      </div>

      {/* 1. Header Navigation elements */}
      <header className="sticky top-0 z-40 bg-[#06101F]/80 backdrop-blur-md border-b border-gold-500/20" id="global_header">
        <div className="max-w-6xl mx-auto px-4 py-3 md:py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <MahaLogo size={52} />
            <div>
              <h1 className="text-base md:text-lg font-black text-white leading-tight flex items-center gap-1.5 font-sans tracking-tight">
                <span>ระบบประเมินห้องน้ำโรงเรียนมหาวชิราวุธ</span>
                <span className="px-2 py-0.5 rounded bg-gold-500/10 text-gold-400 border border-gold-400/25 text-[10px] font-bold">คณะกรรมการนักเรียน</span>
              </h1>
            </div>
          </div>

          {/* Quick toggle to Admin back-office */}
          <div className="flex items-center gap-2">
            {viewMode === 'admin' ? (
              <button
                onClick={handleBackToEvaluation}
                className="cursor-pointer px-3.5 py-1.5 rounded-lg border border-gold-500/20 hover:border-gold-500 bg-gold-500/5 text-gold-400 font-bold hover:text-white transition-all text-xs"
                id="btn_view_evaluate_home"
              >
                หน้าหลักแบบประเมิน
              </button>
            ) : (
              <button
                onClick={() => setViewMode('admin')}
                className="cursor-pointer flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-navy-900 border border-gold-500/15 hover:border-gold-500/40 text-xs text-gold-300 font-bold transition-all"
                id="btn_enter_admin_office"
              >
                <Lock className="w-3.5 h-3.5 text-gold-500" />
                <span>แผงควบคุมแอดมิน</span>
              </button>
            )}
          </div>
        </div>
      </header>

      {/* 2. Main Container holding active routing views */}
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 py-8" id="layout_content_wrapper">
        <AnimatePresence mode="wait">
          
          {/* VIEW: VISITOR / EVALUATOR LANDING */}
          {viewMode === 'default' && (
            <motion.div
              key="landing_view"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.3 }}
              className="space-y-8"
              id="landing_flow_container"
            >
              
              {/* TOP: Announcement Banner Slider if any present */}
              {banners.length > 0 && (
                <BannerSlider banners={banners} onActionClick={handleBannerAction} />
              )}

              {/* ACTIVE BULLETINS ALERTS (Close down announce warnings) */}
              {announcements.length > 0 && (
                <div className="space-y-3" id="public_bulletins_stack">
                  {announcements.map((a) => (
                    <motion.div 
                      key={a.id}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className="p-4 rounded-xl bg-amber-500/10 border-l-4 border-amber-500 text-amber-200 text-xs flex items-start gap-3"
                      id={`public_announce_${a.id}`}
                    >
                      <BellRing className="w-4 h-4 text-amber-400 shrink-0 mt-0.5 animate-bounce" />
                      <div>
                        <span className="font-extrabold block text-white text-sm">{a.title}</span>
                        <p className="mt-1 font-light leading-relaxed text-slate-300">{a.description}</p>
                      </div>
                    </motion.div>
                  ))}
                </div>
              )}

              {/* CORE EVALUATION CONTAINER SHEET */}
              <div className="space-y-6" id="evaluation_form_card_wrapper">
                <div className="text-center max-w-lg mx-auto space-y-1.5">
                  <h2 className="text-2xl font-black text-white tracking-tight flex items-center justify-center gap-2">
                    <ClipboardList className="w-6 h-6 text-gold-400" />
                    <span>แบบประเมินความพึงพอใจสุขาภิบาล</span>
                  </h2>
                  <p className="text-xs text-slate-400 font-light leading-relaxed">
                    ร่วมเป็นส่วนหนึ่งในการพัฒนาโรงเรียนมหาวชิราวุธให้มีห้องน้ำที่สะอาด สะดวก สุขอนามัยครบถ้วน โดยไม่ต้องระบุชื่อหรือลงชื่อเข้าใช้งานใดๆ คะแนนประเมินของท่านถูกรวบรวมอย่างตรงไปตรงมา
                  </p>
                </div>

                <div className="luxury-glass p-1 rounded-3xl">
                  <div className="bg-navy-950/65 rounded-[22px] p-6 md:p-8 border border-gold-500/10 shadow-inner">
                    <EvaluationForm 
                      questions={questions}
                      prefilledBuilding={qrBuilding}
                      prefilledFloor={qrFloor}
                      prefilledType={qrType}
                      onSubmitSuccess={() => setViewMode('thanks')}
                    />
                  </div>
                </div>
              </div>

            </motion.div>
          )}

          {/* VIEW: THANKS AFTER EVALUATION SUBMIT */}
          {viewMode === 'thanks' && (
            <motion.div
              key="thanks_view"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="max-w-md mx-auto text-center space-y-6 py-12"
              id="sub_thanks_container"
            >
              <div className="p-1 border-2 border-double border-gold-500/40 rounded-full bg-gold-400/5 text-gold-400 inline-flex items-center justify-center p-6 shadow-2xl relative overflow-hidden ring-4 ring-gold-500/10">
                <CheckCircle className="w-16 h-16 animate-pulse" />
                <span className="absolute -inset-2 bg-gradient-to-r from-transparent via-gold-500/10 to-transparent translate-x-[-100%] animate-[shimmer_2s_infinite]" />
              </div>

              <div className="space-y-2">
                <h3 className="text-2xl font-black text-white tracking-tight">ส่งแบบประเมินสำเร็จเรียบร้อย!</h3>
                <p className="text-xs text-slate-400 font-light leading-relaxed">
                  ทางโครงการขอขอบคุณสำหรับข้อเสนอแนะและความคิดเห็นอันมีค่าของคุณ ข้อมูลพิกัดทั้งหมดรวมจะถูกนำส่งถึงคณะกรรมการนักเรียนเพื่อเร่งรายงานแก้ไขสิ่งแวดล้อมต่อไป
                </p>
              </div>

              <div className="flex flex-col sm:flex-row items-center gap-3 pt-4 justify-center" id="thanks_p_actions">
                <button
                  onClick={handleBackToEvaluation}
                  className="cursor-pointer h-11 w-full sm:w-auto px-6 rounded-lg bg-gradient-to-r from-gold-500 to-gold-600 text-[#030a14] text-xs font-bold shadow-md hover:shadow-gold-500/15"
                  id="btn_re_evaluate"
                >
                  ประเมินห้องน้ำจุดอื่นอีกครั้ง
                </button>
                
                <button
                  onClick={handleBackToEvaluation}
                  className="cursor-pointer h-11 w-full sm:w-auto px-6 rounded-lg border border-slate-800 hover:border-slate-650 bg-navy-950 text-xs text-slate-400 hover:text-white transition-all font-semibold"
                  id="btn_back_home"
                >
                  กลับหน้าหลัก
                </button>
              </div>
            </motion.div>
          )}

          {/* VIEW: CONTROL ADMINISTRATIVE BACK-OFFICE OR CONTROL LOGIN */}
          {viewMode === 'admin' && (
            <motion.div
              key="admin_view"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.3 }}
              id="admin_back_office_container"
            >
              {isLoggedIn && adminUser ? (
                // Full Back-Office view Dashboard
                <AdminPanel 
                  onLogout={handleLogOut} 
                  adminUser={adminUser}
                />
              ) : (
                // Locked Admin credentials login Form portal
                <div className="max-w-md mx-auto p-1.5 luxury-glass rounded-2xl" id="admin_login_card_wrapper">
                  <div className="bg-[#030a14]/90 p-6 md:p-8 rounded-[14px] border border-gold-500/10 space-y-6">
                    <div className="text-center space-y-2">
                      <div className="w-12 h-12 rounded-full bg-gold-400/10 text-gold-400 border border-gold-500/20 inline-flex items-center justify-center">
                        <Lock className="w-5 h-5 text-gold-500" />
                      </div>
                      <h3 className="text-lg font-black text-white tracking-wide">เข้าสู่ระบบแผงแอดมินคณะกรรมการ</h3>
                      <p className="text-xs text-slate-500 leading-normal">แผงควบคุมระบบตรวจสอบพิกัด, ซิงค์เอกสารคำถาม, และออกประเด็นห้องน้ำเสีย</p>
                    </div>

                    <form onSubmit={handleAdminLogin} className="space-y-4" id="admin_login_credentials_form">
                      {/* username */}
                      <div className="space-y-1.5">
                        <label className="text-xs text-slate-400 font-bold">ชื่อเข้าใช้งาน (Username)</label>
                        <input 
                          type="text" 
                          required
                          value={adminUsername}
                          onChange={(e) => setAdminUsername(e.target.value)}
                          placeholder="กรอกชื่อผู้ใช้..."
                          className="w-full h-11 px-3 rounded-lg border border-slate-800 bg-[#040c17] text-xs text-slate-200 outline-none focus:border-gold-500 focus:ring-1 focus:ring-gold-500/20 font-bold"
                          id="login_input_username"
                        />
                      </div>

                      {/* password */}
                      <div className="space-y-1.5">
                        <label className="text-xs text-slate-400 font-bold">รหัสผ่านระบบ (Password)</label>
                        <input 
                          type="password" 
                          required
                          value={adminPassword}
                          onChange={(e) => setAdminPassword(e.target.value)}
                          placeholder="กรอกรหัสผ่านหลัก..."
                          className="w-full h-11 px-3 rounded-lg border border-slate-800 bg-[#040c17] text-xs text-slate-200 outline-none focus:border-gold-500 focus:ring-1 focus:ring-gold-500/20 uppercase tracking-widest font-mono"
                          id="login_input_password"
                        />
                      </div>

                      <button
                        type="submit"
                        disabled={authChecking}
                        className="cursor-pointer cursor-allowed h-11 w-full rounded-lg bg-gradient-to-r from-gold-500 to-gold-600 text-navy-950 font-black text-xs shadow-lg flex items-center justify-center gap-2"
                        id="btn_admin_login_submit"
                      >
                        {authChecking ? (
                          <>
                            <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                            <span>โปรดรอสักครู่...</span>
                          </>
                        ) : "เข้าสู่ระบบหลังบ้าน"}
                      </button>
                    </form>

                    {/* Hint Credentials details helper */}
                    <div className="p-3 bg-gold-950/20 rounded border border-gold-500/10 text-[10px] text-gold-400 leading-normal" id="login_help_hint">
                      <div className="font-extrabold flex items-center gap-1 mb-1 text-white">
                        <HelpCircle className="w-3.5 h-3.5" />
                        <span>บัญชีแอดมินสาธิตทดลองใช้งานทั่วไป:</span>
                      </div>
                      • บัญชี Super Admin: <span className="font-mono text-white">admin</span> | รหัสผ่านเดิม: <span className="font-mono text-white">123456</span>
                      <br />
                      • บัญชีมีสิทธิ์จำกัด: <span className="font-mono text-white">staff</span> | รหัสผ่าน: <span className="font-mono text-white">staff123</span>
                    </div>

                    {loginError && (
                      <div className="p-3 bg-rose-500/15 border border-rose-500/25 rounded-md text-slate-105 text-[11px] font-bold text-rose-300 text-center" id="login_error_toast">
                        {loginError}
                      </div>
                    )}
                  </div>
                </div>
              )}
            </motion.div>
          )}

        </AnimatePresence>
      </main>

      {/* 3. Global Luxury Signature Footer */}
      <footer className="bg-navy-950 border-t border-gold-500/15 py-6 text-center text-xs text-slate-400" id="global_footer">
        <div className="max-w-6xl mx-auto px-4 space-y-2">
          <MahaLogo size={32} className="opacity-45" />
          <p className="font-extrabold text-[#caab62]">ระบบเว็บไซต์ประเมินห้องน้ำโรงเรียนมหาวชิราวุธ - คณะกรรมการนักเรียน</p>
          <div className="space-y-0.5 text-slate-500 font-light text-[11px]">
            <p>จัดทำโดย นายธนกฤต ชีวพันธ์ • โรงเรียนมหาวชิราวุธ จังหวัดสงขลา</p>
            <p>© 2026 Maha Vajiravudh School. Developed with Pure Luxury Aesthetic & Ultra-Protection Modules</p>
          </div>
        </div>
      </footer>

    </div>
  );
}
