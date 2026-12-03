import { X } from 'lucide-react';
import { FormEvent, useEffect, useState } from 'react';
import { CategoryInfo, CommandItem, CommandLevel } from '../types/command';

interface AddCommandModalProps {
  isOpen: boolean;
  categories: CategoryInfo[];
  onClose: () => void;
  onAdd: (newCommand: CommandItem) => void;
}

export function AddCommandModal({
  isOpen,
  categories,
  onClose,
  onAdd,
}: AddCommandModalProps) {
  const [command, setCommand] = useState('');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [categoryId, setCategoryId] = useState(categories[0]?.id ?? 'files');
  const [level, setLevel] = useState<CommandLevel>('พื้นฐาน');
  const [isDestructive, setIsDestructive] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmedCmd = command.trim();
    const trimmedTitle = title.trim();

    if (!trimmedCmd || !trimmedTitle) {
      setError('กรุณาระบุคำสั่ง Linux และชื่ออธิบายการใช้งาน');
      return;
    }

    // Automatically detect any <placeholder> tokens inside the custom command
    const matches = Array.from(new Set(trimmedCmd.match(/<[^>]+>/g) ?? []));
    const placeholders = matches.map((token) => ({
      token,
      label: `ค่าสำหรับ ${token.replace(/[<>]/g, '')}`,
      defaultValue: token.replace(/[<>]/g, ''),
    }));

    const newItem: CommandItem = {
      id: `custom-${Date.now()}`,
      categoryId,
      command: trimmedCmd,
      title: trimmedTitle,
      description: description.trim() || 'คำสั่งที่บันทึกไว้ใช้งานส่วนตัว',
      level,
      placeholders: placeholders.length > 0 ? placeholders : undefined,
      keywords: [trimmedCmd, trimmedTitle, 'custom', 'ส่วนตัว'],
      isDestructive,
      cautionNote: isDestructive ? 'คำสั่งนี้ถูกทำเครื่องหมายว่าควรระวังก่อนรัน' : undefined,
      isCustom: true,
    };

    onAdd(newItem);
    setCommand('');
    setTitle('');
    setDescription('');
    setIsDestructive(false);
    setError('');
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="add-command-title"
    >
      <div className="fixed inset-0" onClick={onClose} aria-hidden="true" />

      <div className="relative z-10 w-full max-w-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-xl overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 dark:border-slate-800">
          <h2
            id="add-command-title"
            className="text-base font-bold text-slate-900 dark:text-slate-50"
          >
            เพิ่มคำสั่งส่วนตัว
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex items-center justify-center w-9 h-9 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
            aria-label="ปิดหน้าต่าง"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {error && (
            <p className="text-xs font-medium text-rose-600 dark:text-rose-400 bg-rose-50 dark:bg-rose-950/40 px-3 py-2 rounded-lg border border-rose-200 dark:border-rose-900">
              {error}
            </p>
          )}

          <label className="block space-y-1.5">
            <span className="text-sm font-medium text-slate-700 dark:text-slate-200">
              คำสั่ง Linux <span className="text-rose-500">*</span>
            </span>
            <input
              type="text"
              value={command}
              onChange={(e) => {
                setCommand(e.target.value);
                if (error) setError('');
              }}
              placeholder="เช่น pm2 logs <app_name> --lines 100"
              className="w-full h-10 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 font-mono text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-sky-600"
            />
            <span className="block text-xs text-slate-500 dark:text-slate-400">
              รองรับตัวแปรในเครื่องหมาย &lt;...&gt; เพื่อปรับแต่งค่าก่อนคัดลอกได้ทันที
            </span>
          </label>

          <label className="block space-y-1.5">
            <span className="text-sm font-medium text-slate-700 dark:text-slate-200">
              ชื่อเรียก / หน้าที่ของคำสั่ง <span className="text-rose-500">*</span>
            </span>
            <input
              type="text"
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                if (error) setError('');
              }}
              placeholder="เช่น ดู Log ย้อนหลังของโปรเจกต์ PM2"
              className="w-full h-10 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-sky-600"
            />
          </label>

          <label className="block space-y-1.5">
            <span className="text-sm font-medium text-slate-700 dark:text-slate-200">
              คำอธิบายเพิ่มเติม
            </span>
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="อธิบายสั้นๆ ว่าใช้ในสถานการณ์ไหน"
              className="w-full p-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-sky-600 resize-none"
            />
          </label>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <label className="block space-y-1.5">
              <span className="text-sm font-medium text-slate-700 dark:text-slate-200">
                หมวดหมู่
              </span>
              <select
                value={categoryId}
                onChange={(e) => setCategoryId(e.target.value)}
                className="w-full h-10 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-sky-600"
              >
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.name}
                  </option>
                ))}
              </select>
            </label>

            <label className="block space-y-1.5">
              <span className="text-sm font-medium text-slate-700 dark:text-slate-200">
                ระดับการใช้งาน
              </span>
              <select
                value={level}
                onChange={(e) => setLevel(e.target.value as CommandLevel)}
                className="w-full h-10 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-sky-600"
              >
                <option value="พื้นฐาน">พื้นฐาน</option>
                <option value="กลาง">กลาง</option>
                <option value="ขั้นสูง">ขั้นสูง</option>
              </select>
            </label>
          </div>

          <label className="flex items-center gap-2.5 pt-1 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={isDestructive}
              onChange={(e) => setIsDestructive(e.target.checked)}
              className="w-4 h-4 rounded border-slate-300 text-rose-600 focus:ring-rose-600"
            />
            <span className="text-sm text-slate-700 dark:text-slate-300">
              ทำเครื่องหมายว่าเป็นคำสั่งที่ควรระมัดระวังก่อนรัน
            </span>
          </label>

          <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-slate-200 dark:border-slate-800">
            <button
              type="button"
              onClick={onClose}
              className="h-10 px-4 rounded-lg border border-slate-200 dark:border-slate-700 text-sm font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer"
            >
              ยกเลิก
            </button>
            <button
              type="submit"
              className="h-10 px-4 rounded-lg bg-sky-600 hover:bg-sky-500 text-white text-sm font-medium transition-colors cursor-pointer"
            >
              บันทึกคำสั่ง
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
