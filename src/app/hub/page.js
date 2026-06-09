"use client";

import { useState, useEffect } from "react";
import { db } from "@/lib/db";
import { 
  ShieldCheck, 
  PlusCircle, 
  FileText, 
  Vault, 
  UserCheck, 
  Tag,
  AlertCircle
} from "lucide-react";

export default function HubPage() {
  const [assets, setAssets] = useState([]);
  const [successMsg, setSuccessMsg] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

  // Form states
  const [type, setType] = useState("lottery");
  const [serial, setSerial] = useState("");
  const [price, setPrice] = useState("");
  const [tagsInput, setTagsInput] = useState("");
  const [description, setDescription] = useState("");
  const [status, setStatus] = useState("verified");

  // Checklist verification states (visual only to enforce operator rules)
  const [checkKyc, setCheckKyc] = useState(false);
  const [checkPhysical, setCheckPhysical] = useState(false);
  const [checkSerial, setCheckSerial] = useState(false);

  useEffect(() => {
    async function loadAssets() {
      try {
        const data = await db.getAssets();
        setAssets(data);
      } catch (err) {
        console.error(err);
      }
    }
    loadAssets();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSuccessMsg("");
    setErrorMsg("");

    // Validation
    if (!serial.trim()) {
      setErrorMsg("กรุณาระบุ หมายเลขสินทรัพย์ (Serial Number)");
      return;
    }
    if (!price || parseFloat(price) <= 0) {
      setErrorMsg("กรุณาระบุ ราคาจำหน่ายขั้นต้นที่สมเหตุสมผล");
      return;
    }
    if (!checkKyc || !checkPhysical || !checkSerial) {
      setErrorMsg("กรุณาดำเนินการ ตรวจสอบ (Verification Checklist) ด้านขวาให้ครบทุกช่อง");
      return;
    }

    try {
      const parsedTags = tagsInput
        .split(",")
        .map(t => t.trim())
        .filter(t => t.length > 0);

      const newAsset = {
        type,
        serial: serial.trim(),
        price: parseFloat(price),
        tags: parsedTags,
        description: description.trim(),
        status
      };

      await db.addAsset(newAsset);
      
      setSuccessMsg("บันทึกข้อมูลสินทรัพย์ความเชื่อเรียบร้อยแล้ว! ข้อมูลได้นำขึ้นสู่ระบบเรียลไทม์");
      
      // Reset form
      setSerial("");
      setPrice("");
      setTagsInput("");
      setDescription("");
      setCheckKyc(false);
      setCheckPhysical(false);
      setCheckSerial(false);

      // Reload
      const updated = await db.getAssets();
      setAssets(updated);
    } catch (err) {
      console.error(err);
      setErrorMsg("เกิดข้อผิดพลาดในการบันทึกข้อมูล (อาจเป็นเพราะหมายเลขนี้ได้รับการลงทะเบียนไว้แล้ว)");
    }
  };

  const handleVaultToggle = async (id, currentStatus) => {
    try {
      const nextStatus = currentStatus === 'verified' ? 'in_custody' : 'verified';
      await db.updateAssetStatus(id, nextStatus);
      
      // Reload
      const updated = await db.getAssets();
      setAssets(updated);
    } catch (err) {
      console.error("Failed to update status", err);
    }
  };

  return (
    <div className="space-y-6">
      {/* 1. Page Header */}
      <div className="pb-4 border-b border-panel-border/50">
        <h1 className="text-2xl md:text-3xl font-extrabold font-sans text-white tracking-tight uppercase flex items-center gap-2">
          <ShieldCheck className="h-7 w-7 text-gold-accent" />
          Hub Operator Verification & Custody
        </h1>
        <p className="text-slate-400 text-sm mt-1">โมดูลสำหรับผู้ดำเนินงานเครือข่ายในการยืนยันตัวตนผู้ใช้ จัดเก็บใบสลาก/ป้ายทะเบียนเข้าคลังทองคำเซฟ (Consensus Vault)</p>
      </div>

      {/* 2. Form and Checklist Wrapper */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Registration Form */}
        <div className="lg:col-span-2 bg-panel-bg border border-panel-border rounded-lg p-5 font-mono">
          <div className="flex items-center gap-2 mb-4">
            <PlusCircle className="h-5 w-5 text-gold-accent" />
            <h2 className="text-sm font-bold uppercase tracking-wider text-slate-200">Register & Verify Asset Form</h2>
          </div>

          {successMsg && (
            <div className="bg-bull-dark/20 border border-bull-primary/50 text-bull-accent px-4 py-3 rounded text-xs mb-4">
              {successMsg}
            </div>
          )}

          {errorMsg && (
            <div className="bg-bear-dark/20 border border-bear-primary/50 text-bear-accent px-4 py-3 rounded text-xs mb-4 flex items-center gap-2">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4 text-xs">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-slate-400 uppercase tracking-wider mb-1">Asset Category (ประเภทสินทรัพย์)</label>
                <select
                  value={type}
                  onChange={(e) => setType(e.target.value)}
                  className="w-full bg-[#05070f] border border-panel-border rounded p-2 text-slate-200 focus:outline-none focus:border-gold-primary"
                >
                  <option value="lottery">สลากกินแบ่งรัฐบาล (Lottery Ticket)</option>
                  <option value="phone">เบอร์โทรศัพท์มงคล (Lucky Phone Number)</option>
                  <option value="plate">ทะเบียนรถยนต์ประมูล (License Plate)</option>
                </select>
              </div>

              <div>
                <label className="block text-slate-400 uppercase tracking-wider mb-1">Serial / Number (ตัวเลขความเชื่อ)</label>
                <input
                  type="text"
                  value={serial}
                  onChange={(e) => setSerial(e.target.value)}
                  placeholder="เช่น 999999 หรือ 0988888888"
                  className="w-full bg-[#05070f] border border-panel-border rounded p-2 text-slate-200 focus:outline-none focus:border-gold-primary"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-slate-400 uppercase tracking-wider mb-1">Initial Valuation (ราคากลางประเมินในระบบ THB)</label>
                <input
                  type="number"
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  placeholder="เช่น 120000"
                  className="w-full bg-[#05070f] border border-panel-border rounded p-2 text-slate-200 focus:outline-none focus:border-gold-primary"
                />
              </div>

              <div>
                <label className="block text-slate-400 uppercase tracking-wider mb-1">Tags (แยกความเชื่อด้วยจุลภาค `,` Comma)</label>
                <input
                  type="text"
                  value={tagsInput}
                  onChange={(e) => setTagsInput(e.target.value)}
                  placeholder="เช่น โชคลาภ, เลขหาม, ซินแสแนะนำ"
                  className="w-full bg-[#05070f] border border-panel-border rounded p-2 text-slate-200 focus:outline-none focus:border-gold-primary"
                />
              </div>
            </div>

            <div>
              <label className="block text-slate-400 uppercase tracking-wider mb-1">Metaphysical Description (คำอธิบายทางโหราศาสตร์ / ความหมายเลข)</label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="อธิบายพุทธคุณ หรือความหมายมงคลของกลุ่มเลขความเชื่อนี้..."
                rows="3"
                className="w-full bg-[#05070f] border border-panel-border rounded p-2 text-slate-200 focus:outline-none focus:border-gold-primary"
              ></textarea>
            </div>

            <div>
              <label className="block text-slate-400 uppercase tracking-wider mb-1">Initial Custody Vault Status</label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                className="w-full bg-[#05070f] border border-panel-border rounded p-2 text-slate-200 focus:outline-none focus:border-gold-primary"
              >
                <option value="verified">Verified (เอกสารยืนยันสิทธิ์ถูกต้อง)</option>
                <option value="in_custody">In Custody Vault (สิทธิ์ฝากไว้ที่คลังเซฟกลางสำเร็จ)</option>
              </select>
            </div>

            <button
              type="submit"
              className="w-full bg-gold-primary hover:bg-amber-600 text-black py-3 rounded font-bold uppercase tracking-wider transition-colors mt-2"
            >
              Sign & Register to Number OS
            </button>
          </form>
        </div>

        {/* Verification Checklist */}
        <div className="bg-panel-bg border border-panel-border rounded-lg p-5 font-mono">
          <div className="flex items-center gap-2 mb-4">
            <UserCheck className="h-5 w-5 text-bull-primary" />
            <h2 className="text-sm font-bold uppercase tracking-wider text-slate-200">Operator KYC Checklist</h2>
          </div>

          <p className="text-[10px] text-slate-500 mb-5 leading-relaxed">
            ผู้ดูแลระบบเครือข่าย (Hub Operator) ต้องตรวจสอบความถูกต้องเชิงกายภาพและเอกสารประกอบสิทธิ ก่อนลงลายมือชื่อดิจิทัลเข้าระบบ
          </p>

          <div className="space-y-4 text-xs">
            <label className="flex items-start gap-3 p-3 bg-[#05070f] border border-panel-border rounded cursor-pointer hover:border-gold-primary transition-colors">
              <input
                type="checkbox"
                checked={checkKyc}
                onChange={(e) => setCheckKyc(e.target.checked)}
                className="mt-0.5 rounded border-panel-border text-gold-primary focus:ring-0 focus:ring-offset-0 bg-transparent"
              />
              <div>
                <span className="font-bold text-slate-200 block">1. KYC Owner Verification</span>
                <span className="text-[10px] text-slate-500 block mt-0.5">ผู้ฝากต้องยืนยันตัวตน (KYC) สำเร็จ มีบัตรประชาชน/หนังสือจดทะเบียนบริษัทตรงสิทธิ์</span>
              </div>
            </label>

            <label className="flex items-start gap-3 p-3 bg-[#05070f] border border-panel-border rounded cursor-pointer hover:border-gold-primary transition-colors">
              <input
                type="checkbox"
                checked={checkPhysical}
                onChange={(e) => setCheckPhysical(e.target.checked)}
                className="mt-0.5 rounded border-panel-border text-gold-primary focus:ring-0 focus:ring-offset-0 bg-transparent"
              />
              <div>
                <span className="font-bold text-slate-200 block">2. Physical Custody Check</span>
                <span className="text-[10px] text-slate-500 block mt-0.5">ได้รับสิ่งของ/กรรมสิทธิ์จริง ใบสลากจริงถูกจัดเก็บในตู้นิรภัยความปลอดภัยสูง</span>
              </div>
            </label>

            <label className="flex items-start gap-3 p-3 bg-[#05070f] border border-panel-border rounded cursor-pointer hover:border-gold-primary transition-colors">
              <input
                type="checkbox"
                checked={checkSerial}
                onChange={(e) => setCheckSerial(e.target.checked)}
                className="mt-0.5 rounded border-panel-border text-gold-primary focus:ring-0 focus:ring-offset-0 bg-transparent"
              />
              <div>
                <span className="font-bold text-slate-200 block">3. Serial Number Authenticity</span>
                <span className="text-[10px] text-slate-500 block mt-0.5">ตรวจสอบความถูกต้องของลายเซ็น และเลขบาร์โค้ด ไม่เป็นของปลอมหรือซ้ำซ้อนในระบบ</span>
              </div>
            </label>
          </div>
        </div>

      </div>

      {/* 3. Operator Active Registry List */}
      <div className="bg-panel-bg border border-panel-border rounded-lg p-5 font-mono">
        <div className="flex items-center gap-2 mb-4">
          <Vault className="h-5 w-5 text-gold-accent" />
          <h2 className="text-sm font-bold uppercase tracking-wider text-slate-200">Active Custody & Vault Logs</h2>
        </div>

        <div className="overflow-x-auto text-xs">
          <table className="w-full border-collapse text-left">
            <thead>
              <tr className="border-b border-panel-border text-slate-500">
                <th className="py-2 px-3">Serial / ID</th>
                <th className="py-2 px-3">Category</th>
                <th className="py-2 px-3 text-right">Value (THB)</th>
                <th className="py-2 px-3 text-center">Status</th>
                <th className="py-2 px-3 text-right">Operations</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-panel-border/30">
              {assets.map((asset) => (
                <tr key={asset.id} className="hover:bg-panel-header/30">
                  <td className="py-3 px-3">
                    <span className="font-bold text-white font-sans">{asset.serial}</span>
                    <span className="block text-[9px] text-slate-600">{asset.id}</span>
                  </td>
                  <td className="py-3 px-3 text-slate-400 capitalize">
                    {asset.type === 'lottery' ? 'สลากกินแบ่ง' : asset.type === 'phone' ? 'เบอร์มงคล' : 'ทะเบียนรถ'}
                  </td>
                  <td className="py-3 px-3 text-right font-sans font-bold text-gold-accent">
                    ฿{asset.price.toLocaleString()}
                  </td>
                  <td className="py-3 px-3 text-center">
                    <span className={`px-2 py-0.5 rounded text-[10px] font-bold border ${
                      asset.status === 'in_custody' 
                        ? 'bg-gold-dark/40 text-gold-accent border-gold-primary/30' 
                        : asset.status === 'sold'
                        ? 'bg-slate-800 text-slate-400 border-slate-700'
                        : 'bg-bull-dark/40 text-bull-primary border-bull-primary/30'
                    }`}>
                      {asset.status === 'in_custody' ? 'Vaulted' : asset.status === 'sold' ? 'Sold' : 'Verified'}
                    </span>
                  </td>
                  <td className="py-3 px-3 text-right">
                    {asset.status !== 'sold' ? (
                      <button
                        onClick={() => handleVaultToggle(asset.id, asset.status)}
                        className={`px-3 py-1.5 rounded text-[10px] uppercase font-bold border transition-colors ${
                          asset.status === 'verified'
                            ? 'bg-[#1e2a1e] text-bull-accent border-bull-primary/30 hover:bg-bull-primary hover:text-black'
                            : 'bg-[#2b1f15] text-gold-accent border-gold-primary/30 hover:bg-gold-primary hover:text-black'
                        }`}
                      >
                        {asset.status === 'verified' ? 'Lock in Vault' : 'Release to Verified'}
                      </button>
                    ) : (
                      <span className="text-[10px] text-slate-500">No Operations</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
