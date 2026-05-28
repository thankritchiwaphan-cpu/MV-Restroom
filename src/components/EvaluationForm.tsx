/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { EvaluationQuestion } from '../types.js';
import { 
  Building, 
  Layers, 
  Users, 
  Trash2, 
  Camera, 
  Upload, 
  Smile, 
  AlertTriangle, 
  CheckCircle, 
  RefreshCw, 
  Sparkles,
  Award,
  ChevronDown,
  Info
} from 'lucide-react';

interface EvaluationFormProps {
  questions: EvaluationQuestion[];
  prefilledBuilding?: string;
  prefilledFloor?: string;
  prefilledType?: 'male' | 'female' | 'teacher';
  onSubmitSuccess: () => void;
  onBackToHome?: () => void;
}

const BUILDINGS = Array.from({ length: 9 }, (_, i) => `อาคาร ${i + 1}`);
const FLOORS = Array.from({ length: 6 }, (_, i) => `ชั้น ${i + 1}`);
const TOILET_TYPES = [
  { value: 'male', label: 'ห้องน้ำชาย' },
  { value: 'female', label: 'ห้องน้ำหญิง' },
  { value: 'teacher', label: 'ห้องน้ำครู' }
] as const;

const GRADES = ['ม.1', 'ม.2', 'ม.3', 'ม.4', 'ม.5', 'ม.6'];

const ISSUES_LIST = [
  "น้ำไม่ไหล",
  "สบู่หมด",
  "กระดาษหมด",
  "ชักโครกเสีย",
  "ไฟเสีย",
  "กลอนประตูเสีย",
  "พื้นเปียก",
  "น้ำท่วม",
  "มีกลิ่นแรง",
  "อื่นๆ"
];

const RATING_DESC = [
  { rating: 1, label: "แย่มาก", color: "text-rose-400 bg-rose-950/20" },
  { rating: 2, label: "ไม่ดี", color: "text-orange-400 bg-orange-950/20" },
  { rating: 3, label: "ปานกลาง", color: "text-amber-400 bg-amber-950/20" },
  { rating: 4, label: "ดี", color: "text-emerald-400 bg-emerald-950/20" },
  { rating: 5, label: "ดีมาก", color: "text-yellow-400 bg-yellow-950/30" }
];

export default function EvaluationForm({ 
  questions, 
  prefilledBuilding, 
  prefilledFloor, 
  prefilledType,
  onSubmitSuccess,
  onBackToHome 
}: EvaluationFormProps) {
  
  // Evaluator Status
  const [status, setStatus] = useState<'student' | 'staff' | 'visitor'>('student');
  const [grade, setGrade] = useState<string>('ม.1');

  // Location Primary
  const [building, setBuilding] = useState<string>('อาคาร 1');
  const [floor, setFloor] = useState<string>('ชั้น 1');
  const [toiletType, setToiletType] = useState<'male' | 'female' | 'teacher'>('male');

  // Ratings Answers: Record<questionId, ratingScore>
  const [ratings, setRatings] = useState<Record<string, number>>({});
  
  // Issues (Checlist)
  const [selectedIssues, setSelectedIssues] = useState<string[]>([]);
  
  // Urgent Location and details (if problem detected)
  const [urgentLocation, setUrgentLocation] = useState<string>('');
  const [photoPayload, setPhotoPayload] = useState<string>('');
  
  // Comments
  const [comment, setComment] = useState<string>('');

  // Status/Validation states
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [formError, setFormError] = useState<string>('');
  const [spamGuardTimer, setSpamGuardTimer] = useState<number>(0);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Apply Prefills from QR scan trigger
  useEffect(() => {
    if (prefilledBuilding) setBuilding(prefilledBuilding);
    if (prefilledFloor) setFloor(prefilledFloor);
    if (prefilledType) setToiletType(prefilledType);
  }, [prefilledBuilding, prefilledFloor, prefilledType]);

  // Anti-Spam protection helper
  useEffect(() => {
    let interval: any;
    if (spamGuardTimer > 0) {
      interval = setInterval(() => {
        setSpamGuardTimer((prev) => prev - 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [spamGuardTimer]);

  // Handle score click
  const handleRatingSelect = (questionId: string, rating: number) => {
    setRatings(prev => ({
      ...prev,
      [questionId]: rating
    }));
  };

  // Toggle problem select
  const handleIssueToggle = (issue: string) => {
    setSelectedIssues(prev => 
      prev.includes(issue) 
        ? prev.filter(i => i !== issue) 
        : [...prev, issue]
    );
  };

  // Capture Image files converting directly to base64
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (!['image/jpeg', 'image/png'].includes(file.type) && !file.name.toLowerCase().endsWith('.heic')) {
        setFormError("ระบบรองรับรูปภาพฟอร์แมต JPG, PNG และ HEIC เท่านั้น");
        return;
      }
      
      const reader = new FileReader();
      reader.onload = () => {
        setPhotoPayload(reader.result as string);
        setFormError("");
      };
      reader.onerror = () => {
        setFormError("เกิดความผิดพลาดในการอ่านไฟล์รูปภาพ");
      };
      reader.readAsDataURL(file);
    }
  };

  const triggerUploadClick = () => {
    fileInputRef.current?.click();
  };

  const removePhoto = () => {
    setPhotoPayload("");
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  // Reset form complete
  const handleReset = () => {
    setRatings({});
    setSelectedIssues([]);
    setUrgentLocation("");
    setPhotoPayload("");
    setComment("");
    setStatus("student");
    setGrade("ม.1");
    // Only reset location if not pre-populated
    if (!prefilledBuilding) setBuilding("อาคาร 1");
    if (!prefilledFloor) setFloor("ชั้น 1");
    if (!prefilledType) setToiletType("male");
    setFormError("");
  };

  // Submit Handler
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (spamGuardTimer > 0) {
      setFormError(`ระบบป้องกันสแปม: โปรดรออีก ${spamGuardTimer} วินาทีก่อนส่งแบบคัดกรองถัดไป`);
      return;
    }

    // Validation
    const activeQuestions = questions.filter(q => q.active);
    for (const q of activeQuestions) {
      if (q.required && !ratings[q.id]) {
        setFormError(`กรุณาตอบคำถาม "หัวข้อ: ${q.text}" ให้ครบถ้วน`);
        
        // Scan/scroll to missing question
        const qElem = document.getElementById(`q_wrapper_${q.id}`);
        qElem?.scrollIntoView({ behavior: 'smooth', block: 'center' });
        return;
      }
    }

    setIsSubmitting(true);
    setFormError("");

    try {
      const response = await fetch('/api/evaluations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          status,
          grade: status === 'student' ? grade : undefined,
          building,
          floor,
          toiletType,
          ratings,
          issues: selectedIssues,
          comment,
          photoUrl: photoPayload,
          urgentLocation: selectedIssues.length > 0 ? urgentLocation : ""
        })
      });

      const resData = await response.json();
      if (resData.success) {
        setSpamGuardTimer(10); // 10s cooldown
        handleReset();
        onSubmitSuccess();
      } else {
        setFormError(resData.message || "เกิดความผิดพลาดในการส่งข้อมูลประเมิน");
      }
    } catch (err) {
      console.error(err);
      setFormError("ปัญหาการเชื่อมต่อกับเซิร์ฟเวอร์ โปรดลองใหม่อีกครั้ง");
    } finally {
      setIsSubmitting(false);
    }
  };

  const isQRCodePrepopulated = !!(prefilledBuilding || prefilledFloor || prefilledType);

  return (
    <form onSubmit={handleSubmit} className="space-y-8" id="evaluation_main_form">
      
      {/* 1. Header Information Alert if scanned via QR Code */}
      {isQRCodePrepopulated && (
        <motion.div 
          initial={{ opacity: 0, y: -10 }} 
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center gap-3.5 p-4 rounded-xl bg-gold-950/40 border border-gold-500/40 text-gold-100 shadow-lg"
          id="qr_scanned_notice"
        >
          <div className="p-2 bg-gold-500/10 text-gold-400 rounded-lg shrink-0">
            <Sparkles className="w-5 h-5 animate-pulse" />
          </div>
          <div>
            <div className="text-[11px] uppercase tracking-widest text-gold-400 font-bold">ระบุพิกัดอัตโนมัติจากรหัส QR Code</div>
            <div className="font-extrabold text-white text-base">
              {building} • {floor} • {TOILET_TYPES.find(t => t.value === toiletType)?.label}
            </div>
          </div>
        </motion.div>
      )}

      {/* 2. Section: Evaluator Information */}
      <div className="luxury-glass p-6 md:p-8 rounded-2xl space-y-6" id="evaluator_info_section">
        <div className="flex items-center gap-3 border-b border-gold-500/20 pb-4">
          <Users className="w-5 h-5 text-gold-400" />
          <div>
            <h3 className="text-lg font-bold text-white tracking-wide">ส่วนที่ 1: ข้อมูลผู้ส่งประเมิน</h3>
            <p className="text-xs text-gray-400 font-light">กรอกสถานะของคุณเพื่อรวบรวมข้อมูลปรับปรุงระบบอย่างถูกต้อง</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Status Selection */}
          <div className="space-y-2">
            <label className="text-sm font-semibold text-gold-200">สถานะผู้ใช้งาน <span className="text-rose-500">*</span></label>
            <div className="grid grid-cols-3 gap-2">
              {(['student', 'staff', 'visitor'] as const).map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setStatus(s)}
                  className={`cursor-pointer px-3 py-2.5 rounded-lg border text-xs font-semibold text-center transition-all ${
                    status === s 
                      ? 'border-gold-500 bg-gold-500/15 text-gold-100 shadow-[0_0_12px_rgba(202,171,98,0.15)]' 
                      : 'border-slate-800 bg-navy-950/40 text-slate-400 hover:border-slate-700 hover:text-slate-200'
                  }`}
                  id={`status_tab_${s}`}
                >
                  {s === 'student' ? 'นักเรียน' : s === 'staff' ? 'บุคลากรภายใน' : 'บุคลากรภายนอก'}
                </button>
              ))}
            </div>
          </div>

          {/* Level selection (displayed only when 'student' status is selected) */}
          <AnimatePresence mode="popLayout">
            {status === 'student' && (
              <motion.div 
                initial={{ opacity: 0, x: 15 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 15 }}
                transition={{ duration: 0.2 }}
                className="space-y-2"
                id="grade_selection_container"
              >
                <label className="text-sm font-semibold text-gold-200">ระดับชั้นเรียน <span className="text-rose-500">*</span></label>
                <div className="grid grid-cols-6 gap-1.5">
                  {GRADES.map((g) => (
                    <button
                      key={g}
                      type="button"
                      onClick={() => setGrade(g)}
                      className={`cursor-pointer py-2.5 rounded-lg border text-xs font-bold transition-all ${
                        grade === g
                          ? 'border-gold-500 bg-gold-500/20 text-gold-100 shadow-md'
                          : 'border-slate-800 bg-navy-950/40 text-slate-400 hover:border-slate-700 hover:text-slate-200'
                      }`}
                      id={`grade_btn_${g.replace('.', '_')}`}
                    >
                      {g}
                    </button>
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* 3. Section: Location Selector */}
      <div className="luxury-glass p-6 md:p-8 rounded-2xl space-y-6" id="location_selection_section">
        <div className="flex items-center gap-3 border-b border-gold-500/20 pb-4">
          <Building className="w-5 h-5 text-gold-400" />
          <div>
            <h3 className="text-lg font-bold text-white tracking-wide">ส่วนที่ 2: ระบุพิกัดห้องน้ำ</h3>
            <p className="text-xs text-gray-400 font-light">สามารถระบุอาคารและชั้นห้องน้ำที่ต้องการเข้าทำประเมิน</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {/* Building Selection */}
          <div className="space-y-2">
            <label className="text-sm font-semibold text-gold-200">อาคาร / สถานที่ <span className="text-rose-500">*</span></label>
            <div className="relative">
              <select
                value={building}
                disabled={isQRCodePrepopulated}
                onChange={(e) => setBuilding(e.target.value)}
                className="w-full h-11 px-3 appearance-none rounded-lg border border-slate-800 bg-[#040c17]/90 text-sm text-slate-200 focus:border-gold-500 focus:ring-1 focus:ring-gold-500/30 disabled:border-gold-500/30 disabled:text-gold-300 disabled:bg-gold-950/10 cursor-pointer outline-none"
                id="select_building"
              >
                {BUILDINGS.map(b => (
                  <option key={b} value={b} className="bg-navy-950 text-slate-100">{b}</option>
                ))}
              </select>
              <div className="absolute inset-y-0 right-3 flex items-center pointer-events-none text-slate-500">
                <ChevronDown className="w-4 h-4" />
              </div>
            </div>
          </div>

          {/* Floor Selection */}
          <div className="space-y-2">
            <label className="text-sm font-semibold text-gold-200">ชั้น <span className="text-rose-500">*</span></label>
            <div className="relative">
              <select
                value={floor}
                disabled={isQRCodePrepopulated}
                onChange={(e) => setFloor(e.target.value)}
                className="w-full h-11 px-3 appearance-none rounded-lg border border-slate-800 bg-[#040c17]/90 text-sm text-slate-200 focus:border-gold-500 focus:ring-1 focus:ring-gold-500/30 disabled:border-gold-500/30 disabled:text-gold-300 disabled:bg-gold-950/10 cursor-pointer outline-none"
                id="select_floor"
              >
                {FLOORS.map(f => (
                  <option key={f} value={f} className="bg-navy-950 text-slate-100">{f}</option>
                ))}
              </select>
              <div className="absolute inset-y-0 right-3 flex items-center pointer-events-none text-slate-500">
                <ChevronDown className="w-4 h-4" />
              </div>
            </div>
          </div>

          {/* Toilet Type */}
          <div className="space-y-2">
            <label className="text-sm font-semibold text-gold-200">ประเภทห้องน้ำ <span className="text-rose-500">*</span></label>
            <div className="grid grid-cols-3 gap-1.5 h-11">
              {TOILET_TYPES.map((t) => (
                <button
                  key={t.value}
                  type="button"
                  disabled={isQRCodePrepopulated}
                  onClick={() => setToiletType(t.value)}
                  className={`h-full cursor-pointer rounded-lg border text-xs font-bold transition-all flex items-center justify-center ${
                    toiletType === t.value
                      ? 'border-gold-500 bg-gold-500/20 text-gold-200 shadow-sm'
                      : 'border-slate-800 bg-navy-950/40 text-slate-400 hover:border-slate-700 hover:text-slate-200'
                  } disabled:opacity-80 disabled:border-gold-500/30 disabled:text-gold-200`}
                  id={`toilet_type_btn_${t.value}`}
                >
                  {t.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* 4. Section: Satisfaction Ratings */}
      <div className="luxury-glass p-6 md:p-8 rounded-2xl space-y-6" id="satisfaction_ratings_section">
        <div className="flex items-center gap-3 border-b border-gold-500/20 pb-4">
          <Smile className="w-5 h-5 text-gold-400" />
          <div>
            <h3 className="text-lg font-bold text-white tracking-wide">ส่วนที่ 3: ระดับความพึงพอใจการใช้บริการ</h3>
            <p className="text-xs text-gray-400 font-light">กรุณากดเลือกคะแนนจาก 1 (แย่มาก) ถึง 5 (ดีมาก)</p>
          </div>
        </div>

        <div className="divide-y divide-slate-800/60" id="questions_ratings_stack">
          {questions.map((q) => {
            const currentObj = RATING_DESC.find(o => o.rating === ratings[q.id]);
            return (
              <div key={q.id} className="py-5 first:pt-0 last:pb-0 space-y-3.5" id={`q_wrapper_${q.id}`}>
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-1.5">
                  <div className="flex items-start gap-2">
                    <span className="text-gold-400 select-none">•</span>
                    <span className="text-sm font-bold text-white leading-relaxed">
                      {q.text} {q.required && <span className="text-rose-500">*</span>}
                    </span>
                  </div>
                  {/* Rating Badge Display */}
                  <AnimatePresence mode="wait">
                    {ratings[q.id] && (
                      <motion.div 
                        key={ratings[q.id]}
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.9 }}
                        className={`px-3 py-0.5 rounded-full text-xs font-bold w-max self-start md:self-auto ${currentObj?.color}`}
                        id={`stars_badge_${q.id}`}
                      >
                        {ratings[q.id]} - {currentObj?.label}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>

                {/* Rating Button Row */}
                <div className="flex items-center gap-2 max-w-lg" id={`buttons_row_${q.id}`}>
                  {Array.from({ length: 5 }, (_, i) => i + 1).map((num) => {
                    const isSelected = ratings[q.id] === num;
                    return (
                      <button
                        key={num}
                        type="button"
                        onClick={() => handleRatingSelect(q.id, num)}
                        className={`cursor-pointer flex-1 h-11 rounded-lg border font-bold text-sm transition-all relative overflow-hidden ${
                          isSelected
                            ? 'border-gold-500 bg-gradient-to-b from-gold-500/25 to-gold-600/10 text-gold-100 shadow-[0_0_15px_rgba(202,171,98,0.25)]'
                            : 'border-slate-800/80 bg-navy-950/40 text-slate-400 hover:border-slate-700 hover:text-slate-200'
                        }`}
                        id={`q_${q.id}_score_${num}`}
                      >
                        {/* Glow dot indicator */}
                        {isSelected && (
                          <span className="absolute top-1 right-1 w-1.5 h-1.5 rounded-full bg-gold-400 animate-ping"></span>
                        )}
                        <span>{num}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* 5. Section: Urgent Issue Alerts (Conditional Section) */}
      <div className="luxury-glass p-6 md:p-8 rounded-2xl space-y-6" id="urgent_issues_report_section">
        <div className="flex items-center gap-3 border-b border-gold-500/20 pb-4">
          <AlertTriangle className="w-5 h-5 text-rose-500 animate-pulse" />
          <div>
            <h3 className="text-lg font-bold text-white tracking-wide">แจ้งปัญหาห้องน้ำเร่งด่วน</h3>
            <p className="text-xs text-gray-400 font-light">พบปัญหาที่ชำรุดหรือสุขภัณฑ์ขัดข้อง สามารถเลือกตามความจริงเพื่อส่งผู้ช่วยเข้าไปรับทราบและแก้ไขได้ทันที</p>
          </div>
        </div>

        {/* Issue Checkboxes Tag Layout */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5" id="issues_choices_tags">
          {ISSUES_LIST.map((issue) => {
            const hasIssue = selectedIssues.includes(issue);
            return (
              <button
                key={issue}
                type="button"
                onClick={() => handleIssueToggle(issue)}
                className={`cursor-pointer px-3 py-3 rounded-xl border text-xs font-bold flex items-center gap-2 transition-all ${
                  hasIssue
                    ? 'border-rose-500 bg-rose-500/15 text-rose-200 shadow-[0_0_12px_rgba(239,68,68,0.15)]'
                    : 'border-slate-800 bg-navy-950/20 text-slate-400 hover:border-slate-700 hover:text-slate-200'
                }`}
                id={`issue_pill_${issue.replace(/\s+/g, '_')}`}
              >
                <div className={`w-3.5 h-3.5 rounded border flex items-center justify-center shrink-0 ${
                  hasIssue ? 'border-rose-400 bg-rose-500 text-white' : 'border-slate-600'
                }`}>
                  {hasIssue && <CheckCircle className="w-3.5 h-3.5" />}
                </div>
                <span className="truncate">{issue}</span>
              </button>
            );
          })}
        </div>

        {/* Responsive Drawer if Issue is selected */}
        <AnimatePresence>
          {selectedIssues.length > 0 && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.3 }}
              className="overflow-hidden space-y-6 pt-4 border-t border-slate-800/80"
              id="urgent_issue_detail_card"
            >
              <div className="p-4 bg-rose-500/10 border border-rose-500/20 rounded-xl flex items-start gap-3 text-rose-100 text-xs">
                <Info className="w-4 h-4 shrink-0 text-rose-400 mt-0.5" />
                <p className="leading-relaxed">
                  เนื่องจากคุณได้แจ้งปัญหาห้องน้ำเร่งด่วน ระบบจะส่งข้อมูลรายละเอียดพิกัดและโทรเลข (Telegram) แจ้งเจ้าหน้าที่คณะกรรมการนักเรียนและภารโรงทันที โปรดป้อนตำแหน่งห้องน้ำให้ชัดเจนยิ่งขึ้นและแนบไฟล์รูปถ่ายหลักฐานด้านล่าง
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                
                {/* Specific Location Description */}
                <div className="space-y-2">
                  <label className="text-sm font-semibold text-gold-200">ระบุตำแหน่งเพิ่มเติมภายในบริเวณห้องน้ำ</label>
                  <textarea
                    value={urgentLocation}
                    onChange={(e) => setUrgentLocation(e.target.value)}
                    placeholder="เช่น ห้องด้านในสุด ใกล้บันได ข้างโรงอาหาร ฝั่งซ้าย หรือหน้าห้องประชุม..."
                    className="w-full h-[110px] p-3 rounded-lg border border-slate-800 bg-[#040c17]/90 text-xs text-slate-200 focus:border-gold-500 focus:ring-1 focus:ring-gold-500/30 font-light resize-none outline-none"
                    id="urgent_location_textarea"
                  />
                  <span className="text-[10px] text-slate-500 block">ระบุกระชับเพื่อช่วยให้การแก้ไขทำได้รวดเร็วยิ่งขึ้น (ไม่บังคับ)</span>
                </div>

                {/* Snap Photo / Base64 upload file manager */}
                <div className="space-y-2">
                  <label className="text-sm font-semibold text-gold-200">แนบรูปถ่ายปัญหาหน้างาน <span className="text-xs text-slate-500">(ถ้ามี)</span></label>
                  <div className="flex flex-col gap-3">
                    
                    <input 
                      type="file" 
                      ref={fileInputRef} 
                      onChange={handleFileChange} 
                      accept="image/png, image/jpeg, image/jpg" 
                      className="hidden" 
                      id="photo_file_selector"
                    />

                    {photoPayload ? (
                      <div className="relative rounded-lg border border-gold-500/20 bg-navy-950/60 p-2 flex items-center gap-3" id="photo_preview_container">
                        <img 
                          src={photoPayload} 
                          alt="Evidence Capture" 
                          className="w-16 h-16 object-cover rounded-md border border-slate-700" 
                          referrerPolicy="no-referrer"
                        />
                        <div className="flex-1 min-w-0">
                          <p className="text-xs font-semibold text-emerald-400 truncate">แนบรูปหลักฐานแล้ว</p>
                          <p className="text-[10px] text-slate-400">ขนาดภาพพร้อมส่งเข้าระบบแล้ว</p>
                        </div>
                        <button
                          type="button"
                          onClick={removePhoto}
                          className="cursor-pointer p-2 rounded-lg bg-rose-500 hover:bg-rose-600 text-white transition-colors"
                          title="ลบรูปถ่าย"
                          id="delete_photo_btn"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    ) : (
                      <div className="grid grid-cols-2 gap-3" id="photo_upload_actions">
                        <button
                          type="button"
                          onClick={triggerUploadClick}
                          className="cursor-pointer flex flex-col items-center justify-center gap-1.5 h-20 rounded-lg border border-dashed border-slate-800 bg-navy-950/50 hover:border-gold-500 hover:bg-gold-500/5 text-slate-400 hover:text-gold-200 transition-all"
                          id="camera_snap_btn"
                        >
                          <Camera className="w-5 h-5 text-gold-500" />
                          <span className="text-[11px] font-bold">ถ่ายภาพด่วน</span>
                        </button>

                        <button
                          type="button"
                          onClick={triggerUploadClick}
                          className="cursor-pointer flex flex-col items-center justify-center gap-1.5 h-20 rounded-lg border border-dashed border-slate-800 bg-navy-950/50 hover:border-gold-500 hover:bg-gold-500/5 text-slate-400 hover:text-gold-200 transition-all"
                          id="album_select_btn"
                        >
                          <Upload className="w-5 h-5 text-sky-400" />
                          <span className="text-[11px] font-bold">เลือกคลังรูปภาพ</span>
                        </button>
                      </div>
                    )}
                    
                  </div>
                </div>

              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* 6. Section: Suggestions & Feedback text field */}
      <div className="luxury-glass p-6 md:p-8 rounded-2xl space-y-4" id="suggestions_section">
        <label className="text-sm font-bold text-white block">ข้อเสนอแนะเพิ่มเติมเพื่อการปรับปรุงพัฒนา</label>
        <textarea
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          placeholder="คุณกังวลใจเรื่องอะไรเกี่ยวกับห้องน้ำ หรือมีคำชมอยากส่งผ่านคณะกรรมการนักเรียน สามารถพิมพ์บอกเราได้ที่นี่..."
          className="w-full h-24 p-3 rounded-lg border border-slate-800 bg-[#040c17]/90 text-sm text-slate-200 focus:border-gold-500 focus:ring-1 focus:ring-gold-500/30 font-light resize-none outline-none"
          id="general_feedback_textarea"
        />
      </div>

      {/* 7. Action Button Panel */}
      <div className="flex flex-col sm:flex-row items-center gap-3 pt-2" id="action_buttons_panel">
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          type="submit"
          disabled={isSubmitting}
          className="cursor-pointer w-full sm:flex-1 h-12 rounded-xl bg-gradient-to-r from-gold-500 via-gold-500 to-gold-600 text-navy-950 font-bold text-sm tracking-wide shadow-lg hover:shadow-gold-500/10 border border-gold-400 flex items-center justify-center gap-2.5 disabled:opacity-50 disabled:cursor-not-allowed"
          id="submit_evaluation_form_btn"
        >
          {isSubmitting ? (
            <>
              <RefreshCw className="w-4 h-4 animate-spin text-navy-950" />
              <span>กำลังส่งพิกัดข้อมูล...</span>
            </>
          ) : (
            <>
              <CheckCircle className="w-4 h-4 text-navy-950" />
              <span>ส่งแบบประเมินผู้ใช้</span>
            </>
          )}
        </motion.button>

        <button
          type="button"
          onClick={handleReset}
          className="cursor-pointer w-full sm:w-auto px-6 h-12 rounded-xl border border-rose-500/30 hover:border-rose-500 bg-rose-500/5 text-rose-300 hover:text-white hover:bg-rose-500/10 transition-all font-semibold text-xs leading-relaxed"
          id="clear_form_fields_btn"
        >
          ล้างข้อมูล
        </button>

        {onBackToHome && (
          <button
            type="button"
            onClick={onBackToHome}
            className="cursor-pointer w-full sm:w-auto px-6 h-12 rounded-xl border border-slate-800 hover:border-slate-600 bg-slate-950/40 text-slate-400 hover:text-slate-200 transition-all font-semibold text-xs"
            id="back_to_homepage_btn"
          >
            กลับหน้าแรก
          </button>
        )}
      </div>

      {/* 8. Toast Error message display if any */}
      <AnimatePresence>
        {formError && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
            className="p-4 bg-rose-500/15 border border-rose-500/30 text-rose-300 rounded-xl text-xs flex items-center gap-2.5 shadow-md justify-center"
            id="error_validation_prompt"
          >
            <AlertTriangle className="w-4 h-4 shrink-0 text-rose-500" />
            <span>{formError}</span>
          </motion.div>
        )}
      </AnimatePresence>

    </form>
  );
}
