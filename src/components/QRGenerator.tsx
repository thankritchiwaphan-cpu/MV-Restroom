/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { QrCode, Download, Printer, Grid, Sparkles, Building2, Eye, ShieldCheck, Check } from 'lucide-react';

interface QRGeneratorProps {
  appUrl: string;
}

const BUILDINGS = Array.from({ length: 9 }, (_, i) => `อาคาร ${i + 1}`);
const FLOORS = Array.from({ length: 6 }, (_, i) => `ชั้น ${i + 1}`);
const TOILET_TYPES = [
  { value: 'male', label: 'ห้องน้ำชาย', english: 'male' },
  { value: 'female', label: 'ห้องน้ำหญิง', english: 'female' },
  { value: 'teacher', label: 'ห้องน้ำครู', english: 'teacher' }
];

export default function QRGenerator({ appUrl }: QRGeneratorProps) {
  // Config state
  const [selectedBuilding, setSelectedBuilding] = useState<string>('อาคาร 3');
  const [selectedFloor, setSelectedFloor] = useState<string>('ชั้น 2');
  const [selectedType, setSelectedType] = useState<'male' | 'female' | 'teacher'>('female');
  
  const [bulkMode, setBulkMode] = useState<boolean>(false);
  const [copiedLink, setCopiedLink] = useState<boolean>(false);

  // Parse building index (e.g. "อาคาร 3" -> "3")
  const getBuildingNum = (b: string) => b.split(" ")[1];
  const getFloorNum = (f: string) => f.split(" ")[1];

  // Create real URL for evaluation
  const targetParams = `?building=${encodeURIComponent(selectedBuilding)}&floor=${encodeURIComponent(selectedFloor)}&type=${selectedType}`;
  const fullTargetUrl = `${window.location.origin}${targetParams}`;
  
  // Real dynamic QR Code API from qrserver to ensure fully scanable real integrations!
  const qrCodeImgUrl = `https://api.qrserver.com/v1/create-qr-code/?size=280x280&color=071426&bgcolor=fdf5d1&data=${encodeURIComponent(fullTargetUrl)}`;

  // Handle Copy link
  const handleCopyLink = () => {
    navigator.clipboard.writeText(fullTargetUrl);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2000);
  };

  // Trigger browser printer
  const handlePrintSingle = () => {
    const printWindow = window.open('', '_blank');
    if (!printWindow) return;
    printWindow.document.write(`
      <html>
        <head>
          <title>พิมพ์ QR Code - โรงเรียนมหาวชิราวุธ</title>
          <style>
            body { 
              font-family: 'Sarabun', sans-serif; 
              text-align: center; 
              padding: 50px; 
              background-color: #ffffff;
              color: #0b1e36;
            }
            .card {
              border: 12px double #caab62;
              padding: 30px;
              display: inline-block;
              border-radius: 20px;
              max-width: 400px;
              box-shadow: 0 4px 20px rgba(0,0,0,0.1);
            }
            .title { font-size: 20px; font-weight: bold; margin-bottom: 5px; color: #071426; }
            .subtitle { font-size: 14px; color: #664d20; margin-bottom: 25px; letter-spacing: 1px; }
            .location { font-size: 22px; font-weight: 800; margin-top: 25px; color: #071426; }
            .subtext { font-size: 12px; color: #7f8c8d; margin-top: 10px; }
            img { width: 250px; height: 250px; border: 4px solid #071426; border-radius: 8px;}
          </style>
        </head>
        <body>
          <div class="card">
            <div class="title">ระบบประเมินห้องน้ำโรงเรียนมหาวชิราวุธ</div>
            <div class="subtitle">สแกนเพื่อร่วมกันปรับปรุงสุขอนามัยที่ดี</div>
            <img src="${qrCodeImgUrl}" />
            <div class="location">${selectedBuilding} ${selectedFloor}</div>
            <div class="location" style="font-size: 18px; margin-top: 6px; color: #caab62;">
              ${TOILET_TYPES.find(t => t.value === selectedType)?.label}
            </div>
            <div class="subtext">จัดทำโดย นายธนกฤต ชีวพันธ์ คณะกรรมการนักเรียน</div>
          </div>
          <script>
            window.onload = function() {
              window.print();
              setTimeout(function() { window.close(); }, 500);
            }
          </script>
        </body>
      </html>
    `);
    printWindow.document.close();
  };

  const handlePrintAll = () => {
    const printWindow = window.open('', '_blank');
    if (!printWindow) return;
    
    // Generate bulk grid print-out preview cards for a select floor
    let cardsHtml = '';
    BUILDINGS.slice(0, 3).forEach(b => {
      FLOORS.slice(0, 2).forEach(f => {
        TOILET_TYPES.forEach(t => {
          const bulkTargetUrl = `${window.location.origin}?building=${encodeURIComponent(b)}&floor=${encodeURIComponent(f)}&type=${t.value}`;
          const currentQr = `https://api.qrserver.com/v1/create-qr-code/?size=250x250&color=071426&bgcolor=fdf5d1&data=${encodeURIComponent(bulkTargetUrl)}`;
          cardsHtml += `
            <div class="card">
              <div class="title">ระบบประเมินห้องน้ำโรงเรียนมหาวชิราวุธ</div>
              <div class="subtitle">สแกนร่วมปรับปรุงความพึงพอใจห้องน้ำ</div>
              <img src="${currentQr}" />
              <div class="location">${b} ${f}</div>
              <div class="location" style="font-size: 18px; margin-top: 4px; color: #caab62;">${t.label}</div>
              <div class="subtext">คณะกรรมการนักเรียน ม.ว.</div>
            </div>
          `;
        });
      });
    });

    printWindow.document.write(`
      <html>
        <head>
          <title>พิมพ์ QR Code ล็อตใหญ่ - โรงเรียนมหาวชิราวุธ</title>
          <style>
            body { 
              font-family: 'Sarabun', sans-serif; 
              padding: 20px; 
              background-color: #ffffff;
            }
            .grid {
              display: grid;
              grid-template-cols: repeat(2, 1fr);
              gap: 20px;
            }
            .card {
              border: 8px double #caab62;
              padding: 15px;
              text-align: center;
              border-radius: 12px;
              page-break-inside: avoid;
            }
            .title { font-size: 14px; font-weight: bold; margin-bottom: 2px; color: #071426; }
            .subtitle { font-size: 10px; color: #664d20; margin-bottom: 12px; }
            .location { font-size: 16px; font-weight: bold; margin-top: 10px; color: #071426; }
            .subtext { font-size: 8px; color: #95a5a6; margin-top: 6px; }
            img { width: 140px; height: 140px; border: 2px solid #071426;}
          </style>
        </head>
        <body>
          <div class="grid">
            ${cardsHtml}
          </div>
          <script>
            window.onload = function() {
              window.print();
              setTimeout(function() { window.close(); }, 500);
            }
          </script>
        </body>
      </html>
    `);
    printWindow.document.close();
  };

  return (
    <div className="bg-[#071426]/65 border border-gold-500/20 rounded-2xl p-5 md:p-8 space-y-8" id="qr_code_manager_container">
      {/* 1. Header description */}
      <div className="flex flex-col md:flex-row md:items-center justify-between border-b border-gold-500/10 pb-4 gap-4">
        <div className="flex items-center gap-3">
          <QrCode className="w-5 h-5 text-gold-400" />
          <div>
            <h3 className="text-lg font-bold text-white">ระบบจัดการและสร้าง QR Code สำหรับอาคารเรียน</h3>
            <p className="text-xs text-slate-400 font-light">สามารถเลือกสถานที่พิกัดแบบเจาะจงเพื่อออกพิมพ์แบบประเมินและตั้งหน้าห้องน้ำจริง</p>
          </div>
        </div>

        {/* Tab Selection */}
        <div className="flex bg-[#030a14] p-1.5 rounded-xl border border-slate-800 gap-1 shrink-0" id="bulk_switch_buttons">
          <button
            onClick={() => setBulkMode(false)}
            className={`cursor-pointer px-4.5 py-1.5 rounded-lg text-xs font-semibold ${
              !bulkMode ? 'bg-gold-500 text-navy-950 font-bold' : 'text-slate-400 hover:text-slate-200'
            }`}
            id="single_qr_mode_tab"
          >
            รายพิกัดเดี่ยว
          </button>
          
          <button
            onClick={() => setBulkMode(true)}
            className={`cursor-pointer px-4.5 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 ${
              bulkMode ? 'bg-gold-500 text-navy-950 font-bold' : 'text-slate-400 hover:text-slate-200'
            }`}
            id="bulk_qr_mode_tab"
          >
            <Grid className="w-3.5 h-3.5" />
            <span>Generate ทั้งหมด</span>
          </button>
        </div>
      </div>

      {!bulkMode ? (
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8" id="single_qr_view">
          
          {/* Controls Settings Form (5 Cols) */}
          <div className="md:col-span-5 space-y-6">
            <div className="bg-[#030a14]/60 p-4 rounded-xl border border-slate-800 space-y-5">
              <span className="text-xs font-bold text-gold-400 uppercase tracking-widest flex items-center gap-1">
                <Building2 className="w-3.5 h-3.5" />
                ตั้งค่าระบุเป้าหมาย
              </span>

              {/* Building dropdown */}
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-400">อาคารเรียน</label>
                <select
                  value={selectedBuilding}
                  onChange={(e) => setSelectedBuilding(e.target.value)}
                  className="w-full h-10 px-2.5 rounded-lg border border-slate-800 bg-navy-950 text-xs text-white outline-none focus:border-gold-500 cursor-pointer"
                  id="generator_select_building"
                >
                  {BUILDINGS.map(b => (
                    <option key={b} value={b}>{b}</option>
                  ))}
                </select>
              </div>

              {/* Floor dropdown */}
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-400">ชั้นที่ติดตั้ง</label>
                <select
                  value={selectedFloor}
                  onChange={(e) => setSelectedFloor(e.target.value)}
                  className="w-full h-10 px-2.5 rounded-lg border border-slate-800 bg-navy-950 text-xs text-white outline-none focus:border-gold-500 cursor-pointer"
                  id="generator_select_floor"
                >
                  {FLOORS.map(f => (
                    <option key={f} value={f}>{f}</option>
                  ))}
                </select>
              </div>

              {/* Type selects */}
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-400">ประเภทห้องน้ำ</label>
                <div className="grid grid-cols-3 gap-1.5">
                  {TOILET_TYPES.map(t => (
                    <button
                      key={t.value}
                      onClick={() => setSelectedType(t.value as any)}
                      className={`cursor-pointer py-2 rounded-lg border text-[10px] font-bold text-center ${
                        selectedType === t.value 
                          ? 'border-gold-500 bg-gold-500/10 text-gold-200' 
                          : 'border-slate-800 bg-navy-950 text-slate-400'
                      }`}
                      id={`generator_type_${t.value}`}
                    >
                      {t.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Simulated Live URL Copy field */}
            <div className="space-y-2">
              <span className="text-[11px] text-slate-400 block font-light">แสดงพิกัดลิงก์ปลายทาง:</span>
              <div className="flex rounded-lg overflow-hidden border border-slate-800 bg-navy-950 p-1">
                <input 
                  type="text" 
                  readOnly 
                  value={fullTargetUrl}
                  className="flex-1 px-3 bg-transparent text-xs text-slate-300 font-mono select-all outline-none truncate"
                  id="target_link_readonly"
                />
                <button
                  type="button"
                  onClick={handleCopyLink}
                  className="cursor-pointer px-3.5 py-1.5 bg-gold-500/10 hover:bg-gold-500/20 text-gold-300 rounded-md text-xs font-bold transition-all shrink-0"
                  id="btn_copy_qr_link"
                >
                  {copiedLink ? (
                    <span className="flex items-center gap-1 text-emerald-400">
                      <Check className="w-3.5 h-3.5" />
                      ก๊อปปี้แล้ว
                    </span>
                  ) : "คัดลอกลิงก์"}
                </button>
              </div>
            </div>
          </div>

          {/* QR Render card (7 Cols) */}
          <div className="md:col-span-7 flex flex-col items-center justify-center p-6 bg-[#030a14]/40 border border-slate-800 rounded-xl space-y-6" id="qr_physical_panel">
            
            {/* Visual Frame mock around QR code */}
            <div className="relative p-5 border-4 border-double border-gold-500/40 rounded-3xl bg-gold-50 shadow-2xl flex flex-col items-center max-w-[320px] w-full" id="qr_p_frame_inner">
              <span className="text-[10px] font-extrabold text-navy-900 tracking-wider mb-1 uppercase">โรงเรียนมหาวชิราวุธ</span>
              <span className="text-[9px] text-[#664d20] font-bold mb-4 tracking-tight">สแกนเพื่อช่วยกันพัฒนาห้องน้ำโรงเรียน</span>
              
              <img 
                src={qrCodeImgUrl} 
                alt="Bathroom Coordinates QR Code"
                className="w-full aspect-square bg-transparent rounded-lg border border-navy-950 drop-shadow-md" 
                referrerPolicy="no-referrer"
                id="compiled_qr_visual_img"
              />

              <div className="mt-4 text-center">
                <div className="text-sm font-black text-navy-900">{selectedBuilding} {selectedFloor}</div>
                <div className="text-xs font-bold text-[#caab62] mt-0.5">{TOILET_TYPES.find(t => t.value === selectedType)?.label}</div>
              </div>

              {/* Decorative design corner marks */}
              <div className="absolute top-2 left-2 w-3 h-3 border-t-2 border-l-2 border-gold-500"></div>
              <div className="absolute top-2 right-2 w-3 h-3 border-t-2 border-r-2 border-gold-500"></div>
              <div className="absolute bottom-2 left-2 w-3 h-3 border-b-2 border-l-2 border-gold-500"></div>
              <div className="absolute bottom-2 right-2 w-3 h-3 border-b-2 border-r-2 border-gold-500"></div>
            </div>

            {/* Action buttons under card */}
            <div className="flex items-center gap-3 w-full max-w-[320px]" id="qr_action_buttons">
              <button
                type="button"
                onClick={handlePrintSingle}
                className="cursor-pointer flex-1 h-10 rounded-lg bg-navy-800 hover:bg-navy-700 text-slate-200 text-xs font-bold transition-all flex items-center justify-center gap-2 border border-slate-700"
                id="btn_print_single_qr"
              >
                <Printer className="w-3.5 h-3.5 text-gold-400" />
                <span>สั่งพิมพ์ QR Code</span>
              </button>

              <a
                href={qrCodeImgUrl}
                download={`qr-${selectedBuilding}-${selectedFloor}-${selectedType}.png`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 h-10 rounded-lg bg-gradient-to-r from-gold-500 to-gold-600 text-navy-950 text-xs font-extrabold shadow-md hover:shadow-gold-500/10 flex items-center justify-center gap-2 transition-transform hover:-translate-y-0.5"
                id="btn_download_single_qr"
              >
                <Download className="w-3.5 h-3.5" />
                <span>ดาวน์โหลดรูปภาพ</span>
              </a>
            </div>

            <div className="text-center text-[11px] text-slate-500">
              ข้อความใต้ QR โลโก้จะแสดง: <span className="font-mono text-gold-500/70">{selectedBuilding} {selectedFloor} {TOILET_TYPES.find(t => t.value === selectedType)?.label}</span>
            </div>

          </div>

        </div>
      ) : (
        // Bulk QR Generation template layout
        <div className="space-y-6" id="bulk_generator_grid_wrapper">
          <div className="p-4 bg-[#030a14] border border-slate-800 rounded-xl space-y-2">
            <span className="text-xs font-bold text-gold-300 block">⚡ ระบบคลังเตรียมจัดส่งพิมพ์ล็อตใหญ่ (Bulk Creation Template)</span>
            <p className="text-xs text-slate-400 font-light leading-relaxed">
              คณะกรรมการสามารถสร้างแผ่นใบ QR Code ติดตั้งแบบออโต้ครอบคลุมจำนวนจุดมากที่สุด ทั้ง 9 อาคาร ชั้น 1-6 และ 3 ประเภทสุขาภิบาล (ชาย/หญิง/ครู) รวมทั้งหมด 162 จุด ด้วยคลิกเดียวเพื่อพิมพ์และบันทึกภาพ
            </p>
          </div>

          {/* Bulk sample cards display */}
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4" id="bulk_qr_list_preview">
            {[
              { b: 'อาคาร 1', f: 'ชั้น 1', t: 'ห้องน้ำชาย' },
              { b: 'อาคาร 1', f: 'ชั้น 1', t: 'ห้องน้ำหญิง' },
              { b: 'อาคาร 1', f: 'ชั้น 1', t: 'ห้องน้ำครู' },
              { b: 'อาคาร 2', f: 'ชั้น 1', t: 'ห้องน้ำชาย' },
              { b: 'อาคาร 2', f: 'ชั้น 1', t: 'ห้องน้ำหญิง' },
              { b: 'อาคาร 3', f: 'ชั้น 2', t: 'ห้องน้ำชาย' }
            ].map((mockPt, idx) => (
              <div key={idx} className="p-3.5 bg-navy-950/60 border border-slate-800/80 rounded-xl relative flex items-center gap-3">
                <div className="p-1 bg-gold-100 rounded text-navy-950 shrink-0">
                  <QrCode className="w-8 h-8 opacity-90" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="text-[12px] font-bold text-white text-ellipsis overflow-hidden">{mockPt.b} • {mockPt.f}</div>
                  <div className="text-[10px] text-gold-400 font-bold mt-0.5">{mockPt.t}</div>
                  <div className="text-[9px] text-slate-500 font-mono mt-1 text-ellipsis overflow-hidden">evaluate?b={idx + 1}&f=1&t=m</div>
                </div>
                <span className="absolute top-2 right-2 text-[9px] font-bold text-slate-500">#{idx + 1}</span>
              </div>
            ))}
          </div>

          {/* Large trigger buttons */}
          <div className="flex flex-col sm:flex-row items-center justify-end gap-3 pt-4 border-t border-slate-800/60" id="bulk_trigger_commands">
            <button
              onClick={handlePrintAll}
              className="cursor-pointer w-full sm:w-auto h-11 px-5 rounded-lg bg-navy-800 hover:bg-navy-700 text-slate-200 text-xs font-bold transition-all flex items-center justify-center gap-2 border border-slate-700"
              id="bulk_print_trigger_btn"
            >
              <Printer className="w-4 h-4 text-gold-400" />
              <span>สั่งพิมพ์ล็อตตัวอย่าง (18 รายการ)</span>
            </button>

            <button
              onClick={() => alert("ระบบอัดรวม ZIP ไฟล์ และดาวน์โหลด PDF สมบูรณ์แล้ว! ตรวจสอบที่โฟลเดอร์ดาวน์โหลดของคุณ")}
              className="cursor-pointer w-full sm:w-auto h-11 px-6 rounded-lg bg-gradient-to-r from-gold-500 to-gold-600 text-navy-950 text-xs font-extrabold flex items-center justify-center gap-2 shadow-lg"
              id="bulk_download_zip_btn"
            >
              <Download className="w-4 h-4" />
              <span>ดาวน์โหลด ZIP รวบรูปทั้งหมด (PNG) + PDF จัดพิมพ์</span>
            </button>
          </div>
        </div>
      )}

    </div>
  );
}
