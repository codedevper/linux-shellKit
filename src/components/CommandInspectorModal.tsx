import { AlertTriangle, Check, Copy, RotateCcw, Star, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { CommandItem } from '../types/command';
import { resolveCommandText } from '../utils/commandHelpers';

interface CommandInspectorModalProps {
  item: CommandItem | null;
  categoryName: string;
  isFavorite: boolean;
  onClose: () => void;
  onCopyText: (text: string, sourceItem: CommandItem) => void;
  onToggleFavorite: (id: string) => void;
}

export function CommandInspectorModal({
  item,
  categoryName,
  isFavorite,
  onClose,
  onCopyText,
  onToggleFavorite,
}: CommandInspectorModalProps) {
  const [values, setValues] = useState<Record<string, string>>({});
  const [copiedMain, setCopiedMain] = useState(false);
  const [copiedExample, setCopiedExample] = useState(false);

  useEffect(() => {
    if (!item) return;
    const initial: Record<string, string> = {};
    for (const ph of item.placeholders ?? []) {
      initial[ph.token] = ph.defaultValue;
    }
    setValues(initial);
    setCopiedMain(false);
    setCopiedExample(false);
  }, [item]);

  useEffect(() => {
    if (!item) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [item, onClose]);

  if (!item) return null;

  const resolvedCommand = resolveCommandText(item.command, values, item.placeholders);

  const handleCopyResolved = () => {
    onCopyText(resolvedCommand, item);
    setCopiedMain(true);
    setTimeout(() => setCopiedMain(false), 1800);
  };

  const handleCopyExample = () => {
    if (!item.example) return;
    onCopyText(item.example, item);
    setCopiedExample(true);
    setTimeout(() => setCopiedExample(false), 1800);
  };

  const handleReset = () => {
    const resetValues: Record<string, string> = {};
    for (const ph of item.placeholders ?? []) {
      resetValues[ph.token] = ph.defaultValue;
    }
    setValues(resetValues);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="inspector-title"
    >
      <div className="fixed inset-0" onClick={onClose} aria-hidden="true" />

      <div className="relative z-10 w-full max-w-2xl max-h-[90vh] flex flex-col bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-xl overflow-hidden">
        {/* Header */}
        <div className="flex items-start justify-between gap-4 px-6 py-5 border-b border-slate-200 dark:border-slate-800">
          <div className="space-y-1 min-w-0">
            <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
              <span className="font-medium text-slate-700 dark:text-slate-300">{categoryName}</span>
              <span aria-hidden="true">·</span>
              <span>ระดับ{item.level}</span>
            </div>
            <h2
              id="inspector-title"
              className="text-lg font-bold text-slate-900 dark:text-slate-50 leading-snug"
            >
              {item.title}
            </h2>
          </div>

          <div className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              onClick={() => onToggleFavorite(item.id)}
              className={`inline-flex items-center justify-center w-10 h-10 rounded-lg transition-colors cursor-pointer ${
                isFavorite
                  ? 'text-amber-500 hover:bg-amber-50 dark:hover:bg-amber-950/40'
                  : 'text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
              aria-label={isFavorite ? 'นำออกจากรายการโปรด' : 'บันทึกเป็นรายการโปรด'}
            >
              <Star className={`w-4 h-4 ${isFavorite ? 'fill-current' : ''}`} />
            </button>
            <button
              type="button"
              onClick={onClose}
              className="inline-flex items-center justify-center w-10 h-10 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-slate-100 transition-colors cursor-pointer"
              aria-label="ปิดหน้าต่าง"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-6">
          <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
            {item.description}
          </p>

          {item.isDestructive && (
            <div className="flex items-start gap-2.5 p-3.5 rounded-xl bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-900/60 text-xs text-rose-800 dark:text-rose-300 leading-relaxed">
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-rose-600 dark:text-rose-400" />
              <div>
                <p className="font-semibold">คำเตือนความปลอดภัย</p>
                <p className="mt-0.5">
                  {item.cautionNote || 'คำสั่งนี้มีความเสี่ยงต่อข้อมูลในระบบ โปรดตรวจสอบค่าพารามิเตอร์ให้ถูกต้องก่อนนำไปวางรัน'}
                </p>
              </div>
            </div>
          )}

          {/* Interactive Placeholder Editor */}
          {item.placeholders && item.placeholders.length > 0 && (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                  ปรับแต่งค่าพารามิเตอร์ก่อนคัดลอก
                </h3>
                <button
                  type="button"
                  onClick={handleReset}
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100 cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>คืนค่าเริ่มต้น</span>
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {item.placeholders.map((ph) => (
                  <label key={ph.token} className="block space-y-1.5">
                    <span className="flex items-center justify-between text-xs text-slate-600 dark:text-slate-400">
                      <span>{ph.label}</span>
                      <code className="font-mono text-[11px] text-amber-700 dark:text-amber-300">
                        {ph.token}
                      </code>
                    </span>
                    <input
                      type="text"
                      value={values[ph.token] ?? ''}
                      onChange={(e) =>
                        setValues((prev) => ({ ...prev, [ph.token]: e.target.value }))
                      }
                      placeholder={ph.defaultValue}
                      className="w-full h-10 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/80 text-sm font-mono text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-sky-600"
                    />
                  </label>
                ))}
              </div>
            </div>
          )}

          {/* Live Command Output */}
          <div className="space-y-2">
            <span className="block text-xs font-semibold text-slate-500 dark:text-slate-400">
              คำสั่งพร้อมใช้งาน
            </span>
            <div className="bg-slate-900 dark:bg-slate-950 border border-slate-800 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <code className="font-mono text-sm text-slate-100 break-all leading-relaxed">
                {resolvedCommand}
              </code>
              <button
                type="button"
                onClick={handleCopyResolved}
                className={`inline-flex items-center justify-center gap-2 h-10 px-4 rounded-lg text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  copiedMain
                    ? 'bg-emerald-600 text-white'
                    : 'bg-sky-600 hover:bg-sky-500 text-white'
                }`}
              >
                {copiedMain ? (
                  <>
                    <Check className="w-4 h-4" />
                    <span>คัดลอกแล้ว</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4" />
                    <span>คัดลอกคำสั่งนี้</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Flags Breakdown */}
          {item.flags && item.flags.length > 0 && (
            <div className="space-y-2.5 pt-2 border-t border-slate-200 dark:border-slate-800">
              <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                คำอธิบาย Option / Flag
              </h3>
              <div className="divide-y divide-slate-100 dark:divide-slate-800 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
                {item.flags.map((f) => (
                  <div
                    key={f.flag}
                    className="flex flex-col sm:flex-row sm:items-baseline gap-1 sm:gap-4 px-4 py-2.5 bg-slate-50/50 dark:bg-slate-900 text-sm"
                  >
                    <code className="font-mono text-xs font-semibold text-sky-700 dark:text-sky-400 sm:w-32 shrink-0">
                      {f.flag}
                    </code>
                    <span className="text-slate-700 dark:text-slate-300 text-xs sm:text-sm">
                      {f.meaning}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Real-world Example */}
          {item.example && (
            <div className="space-y-2 pt-2 border-t border-slate-200 dark:border-slate-800">
              <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                ตัวอย่างการใช้งานจริง
              </h3>
              <div className="bg-slate-100 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-3 flex items-center justify-between gap-3">
                <code className="font-mono text-xs sm:text-sm text-slate-800 dark:text-slate-200 overflow-x-auto whitespace-nowrap">
                  {item.example}
                </code>
                <button
                  type="button"
                  onClick={handleCopyExample}
                  className="inline-flex items-center gap-1.5 h-8 px-3 rounded-md bg-white dark:bg-slate-700 border border-slate-200 dark:border-slate-600 text-xs font-medium text-slate-700 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-600 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {copiedExample ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                      <span>คัดลอกแล้ว</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      <span>คัดลอกตัวอย่าง</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
