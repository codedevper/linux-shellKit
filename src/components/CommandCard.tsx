import { AlertTriangle, Check, Copy, SlidersHorizontal, Star, Trash2 } from 'lucide-react';
import { CommandItem } from '../types/command';
import { splitCommandTokens } from '../utils/commandHelpers';

interface CommandCardProps {
  item: CommandItem;
  categoryName: string;
  isFavorite: boolean;
  isCopied: boolean;
  onCopy: (item: CommandItem) => void;
  onToggleFavorite: (id: string) => void;
  onInspect: (item: CommandItem) => void;
  onDeleteCustom?: (id: string) => void;
}

export function CommandCard({
  item,
  categoryName,
  isFavorite,
  isCopied,
  onCopy,
  onToggleFavorite,
  onInspect,
  onDeleteCustom,
}: CommandCardProps) {
  const tokens = splitCommandTokens(item.command);
  const hasPlaceholders = Boolean(item.placeholders && item.placeholders.length > 0);
  const hasDetails = hasPlaceholders || Boolean(item.flags && item.flags.length > 0) || Boolean(item.example);

  return (
    <article className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 flex flex-col justify-between gap-4 transition-colors hover:border-slate-300 dark:hover:border-slate-700">
      <div className="space-y-2.5">
        {/* Top Row: Clean Unboxed Metadata + Action Icons */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-500 dark:text-slate-400">
            <span className="font-medium text-slate-700 dark:text-slate-300">{categoryName}</span>
            <span aria-hidden="true">·</span>
            <span>ระดับ{item.level}</span>
            {item.isCustom && (
              <>
                <span aria-hidden="true">·</span>
                <span className="text-sky-700 dark:text-sky-400 font-medium">คำสั่งส่วนตัว</span>
              </>
            )}
          </div>

          <div className="flex items-center gap-1 shrink-0 -mr-1.5 -mt-1.5">
            <button
              type="button"
              onClick={() => onToggleFavorite(item.id)}
              className={`inline-flex items-center justify-center w-9 h-9 rounded-lg transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-600 ${
                isFavorite
                  ? 'text-amber-500 hover:bg-amber-50 dark:hover:bg-amber-950/40'
                  : 'text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
              aria-label={isFavorite ? 'นำออกจากรายการโปรด' : 'บันทึกเป็นรายการโปรด'}
              title={isFavorite ? 'นำออกจากรายการโปรด' : 'บันทึกเป็นรายการโปรด'}
            >
              <Star className={`w-4 h-4 ${isFavorite ? 'fill-current' : ''}`} />
            </button>

            {item.isCustom && onDeleteCustom && (
              <button
                type="button"
                onClick={() => onDeleteCustom(item.id)}
                className="inline-flex items-center justify-center w-9 h-9 rounded-lg text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-600"
                aria-label="ลบคำสั่งส่วนตัว"
                title="ลบคำสั่งส่วนตัว"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>

        {/* Title & Description */}
        <div>
          <h3 className="text-base font-semibold text-slate-900 dark:text-slate-50 leading-snug">
            {item.title}
          </h3>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
            {item.description}
          </p>
        </div>

        {/* Destructive Warning Line (Icon + Text, No thick left border) */}
        {item.isDestructive && (
          <div className="flex items-start gap-2 text-xs text-rose-700 dark:text-rose-400 pt-0.5">
            <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>
              <strong className="font-semibold">คำสั่งควรระวัง:</strong>{' '}
              {item.cautionNote || 'มีผลเปลี่ยนแปลงหรือลบข้อมูลถาวร ตรวจสอบพารามิเตอร์ก่อนรัน'}
            </span>
          </div>
        )}
      </div>

      {/* Command Terminal Block + Instant Copy Bar */}
      <div className="space-y-3 pt-1">
        <div className="bg-slate-900 dark:bg-slate-950 rounded-lg px-3.5 py-3 flex items-center justify-between gap-3 border border-slate-800/80">
          <code className="font-mono text-[13px] leading-relaxed text-slate-100 overflow-x-auto whitespace-nowrap py-0.5 flex-1">
            {tokens.map((tok, index) =>
              tok.isPlaceholder ? (
                <span key={index} className="text-amber-300 font-medium">
                  {tok.text}
                </span>
              ) : (
                <span key={index}>{tok.text}</span>
              )
            )}
          </code>

          <button
            type="button"
            onClick={() => onCopy(item)}
            className={`inline-flex items-center gap-1.5 h-9 px-3 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 ${
              isCopied
                ? 'bg-emerald-600 text-white'
                : 'bg-sky-600 hover:bg-sky-500 text-white'
            }`}
          >
            {isCopied ? (
              <>
                <Check className="w-3.5 h-3.5 shrink-0" />
                <span>คัดลอกแล้ว</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5 shrink-0" />
                <span>คัดลอก</span>
              </>
            )}
          </button>
        </div>

        {/* Quiet Footer Action Bar */}
        {hasDetails && (
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 pt-0.5">
            <span>
              {hasPlaceholders
                ? `มี ${item.placeholders!.length} ค่าที่ปรับแต่งได้`
                : `${item.flags?.length ?? 0} ตัวเลือกอธิบายเพิ่มเติม`}
            </span>

            <button
              type="button"
              onClick={() => onInspect(item)}
              className="inline-flex items-center gap-1.5 py-1 px-2 -mr-2 rounded-md text-sky-700 dark:text-sky-400 hover:bg-sky-50 dark:hover:bg-sky-950/50 font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-600"
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
              <span>{hasPlaceholders ? 'ปรับค่าและดูรายละเอียด' : 'ดูรายละเอียด Flag'}</span>
            </button>
          </div>
        )}
      </div>
    </article>
  );
}
