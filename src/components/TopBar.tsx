import { Menu, Plus } from 'lucide-react';
import { ViewMode } from '../types/command';

interface TopBarProps {
  activeView: ViewMode;
  onSelectView: (view: ViewMode) => void;
  onOpenAddModal: () => void;
  onToggleMobileMenu: () => void;
  favoriteCount: number;
  recentCount: number;
}

export function TopBar({
  activeView,
  onSelectView,
  onOpenAddModal,
  onToggleMobileMenu,
  favoriteCount,
  recentCount,
}: TopBarProps) {
  const navItems: Array<{ id: ViewMode; label: string; count?: number }> = [
    { id: 'all', label: 'ทั้งหมด' },
    { id: 'favorites', label: 'รายการโปรด', count: favoriteCount },
    { id: 'recent', label: 'คัดลอกล่าสุด', count: recentCount },
    { id: 'caution', label: 'คำสั่งควรระวัง' },
  ];

  return (
    <header className="sticky top-0 z-30 h-16 bg-white/95 dark:bg-slate-900/95 backdrop-blur border-b border-slate-200 dark:border-slate-800 px-4 sm:px-6 flex items-center justify-between gap-4 md:gap-8">
      {/* Zone 1: Brand Title (single text element) + mobile menu trigger */}
      <div className="flex items-center gap-3 shrink-0">
        <button
          type="button"
          onClick={onToggleMobileMenu}
          className="lg:hidden inline-flex items-center justify-center w-10 h-10 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-600"
          aria-label="เปิดเมนูหมวดหมู่"
        >
          <Menu className="w-5 h-5" />
        </button>
        <a
          href="#top"
          onClick={(e) => {
            e.preventDefault();
            onSelectView('all');
          }}
          className="text-lg font-bold tracking-tight text-slate-900 dark:text-slate-50 whitespace-nowrap shrink-0"
        >
          ShellKit Linux
        </a>
      </div>

      {/* Zone 2: Clean single-line navigation links */}
      <nav
        aria-label="มุมมองคำสั่ง"
        className="hidden md:flex items-center gap-6 text-sm font-medium"
      >
        {navItems.map((item) => {
          const isActive = activeView === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectView(item.id)}
              className={`relative py-5 whitespace-nowrap shrink-0 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-600 rounded-sm ${
                isActive
                  ? 'text-sky-700 dark:text-sky-400 font-semibold'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
              }`}
            >
              <span>{item.label}</span>
              {typeof item.count === 'number' && item.count > 0 && (
                <span className="ml-1.5 text-xs tabular-nums text-slate-400 dark:text-slate-500">
                  ({item.count})
                </span>
              )}
              {isActive && (
                <span
                  aria-hidden="true"
                  className="absolute inset-x-0 bottom-0 h-0.5 bg-sky-600 dark:bg-sky-400"
                />
              )}
            </button>
          );
        })}
      </nav>

      {/* Zone 3: 1 Primary Action */}
      <div className="flex items-center shrink-0">
        <button
          type="button"
          onClick={onOpenAddModal}
          className="inline-flex items-center gap-2 h-10 px-4 rounded-lg bg-slate-900 dark:bg-sky-600 text-white text-sm font-medium hover:bg-slate-800 dark:hover:bg-sky-500 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-600 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-slate-900"
        >
          <Plus className="w-4 h-4 shrink-0" />
          <span>เพิ่มคำสั่งส่วนตัว</span>
        </button>
      </div>
    </header>
  );
}
