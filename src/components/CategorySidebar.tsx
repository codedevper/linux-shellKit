import {
  Archive,
  Cpu,
  FileText,
  FolderOpen,
  Globe,
  HardDrive,
  Layers,
  Moon,
  Shield,
  Sun,
  Terminal,
  Users,
  X,
} from 'lucide-react';
import { CategoryInfo, CommandLevel, ViewMode } from '../types/command';

interface CategorySidebarProps {
  categories: CategoryInfo[];
  selectedCategory: string;
  onSelectCategory: (categoryId: string) => void;
  categoryCounts: Record<string, number>;
  totalCount: number;
  selectedLevel: CommandLevel | 'all';
  onSelectLevel: (level: CommandLevel | 'all') => void;
  activeView: ViewMode;
  onSelectView: (view: ViewMode) => void;
  favoriteCount: number;
  recentCount: number;
  isDark: boolean;
  onToggleTheme: () => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

const CATEGORY_ICONS: Record<string, typeof FolderOpen> = {
  files: FolderOpen,
  permissions: Shield,
  text: FileText,
  archive: Archive,
  process: Cpu,
  disk: HardDrive,
  network: Globe,
  users: Users,
  devops: Terminal,
};

const LEVELS: Array<{ id: CommandLevel | 'all'; label: string }> = [
  { id: 'all', label: 'ทุกระดับ' },
  { id: 'พื้นฐาน', label: 'พื้นฐาน' },
  { id: 'กลาง', label: 'กลาง' },
  { id: 'ขั้นสูง', label: 'ขั้นสูง' },
];

export function CategorySidebar({
  categories,
  selectedCategory,
  onSelectCategory,
  categoryCounts,
  totalCount,
  selectedLevel,
  onSelectLevel,
  activeView,
  onSelectView,
  favoriteCount,
  recentCount,
  isDark,
  onToggleTheme,
  mobileOpen,
  onCloseMobile,
}: CategorySidebarProps) {
  const sidebarContent = (
    <div className="flex flex-col h-full bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800">
      {/* Mobile Header inside drawer */}
      <div className="flex items-center justify-between px-4 py-3.5 border-b border-slate-200 dark:border-slate-800 lg:hidden">
        <span className="text-sm font-semibold text-slate-900 dark:text-slate-100">
          หมวดหมู่และตัวกรอง
        </span>
        <button
          type="button"
          onClick={onCloseMobile}
          className="inline-flex items-center justify-center w-9 h-9 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
          aria-label="ปิดเมนู"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto px-3 py-5 space-y-6">
        {/* Mobile Quick View Switcher */}
        <div className="md:hidden space-y-1">
          <p className="px-3 text-xs font-semibold text-slate-500 dark:text-slate-400">
            มุมมอง
          </p>
          <div className="space-y-0.5">
            {(
              [
                { id: 'all', label: 'ทั้งหมด' },
                { id: 'favorites', label: `รายการโปรด (${favoriteCount})` },
                { id: 'recent', label: `คัดลอกล่าสุด (${recentCount})` },
                { id: 'caution', label: 'คำสั่งควรระวัง' },
              ] as Array<{ id: ViewMode; label: string }>
            ).map((view) => (
              <button
                key={view.id}
                type="button"
                onClick={() => {
                  onSelectView(view.id);
                  onCloseMobile();
                }}
                className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-sm font-medium transition-colors text-left ${
                  activeView === view.id
                    ? 'bg-sky-50 dark:bg-sky-950/60 text-sky-700 dark:text-sky-300'
                    : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/70'
                }`}
              >
                <span className="truncate">{view.label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Category Navigation */}
        <div>
          <p className="px-3 mb-2 text-xs font-semibold text-slate-500 dark:text-slate-400">
            หมวดหมู่คำสั่ง
          </p>
          <ul className="space-y-0.5">
            <li>
              <button
                type="button"
                onClick={() => {
                  onSelectCategory('all');
                  onCloseMobile();
                }}
                className={`w-full flex items-center justify-between gap-2 px-3 py-2.5 rounded-lg text-sm transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-600 ${
                  selectedCategory === 'all'
                    ? 'bg-sky-50 dark:bg-sky-950/60 text-sky-700 dark:text-sky-300 font-semibold'
                    : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/70 font-medium'
                }`}
              >
                <span className="flex items-center gap-2.5 min-w-0">
                  <Layers className="w-4 h-4 shrink-0 opacity-80" />
                  <span className="truncate">ทุกหมวดหมู่</span>
                </span>
                <span className="text-xs tabular-nums text-slate-500 dark:text-slate-400 shrink-0">
                  {totalCount}
                </span>
              </button>
            </li>

            {categories.map((cat) => {
              const Icon = CATEGORY_ICONS[cat.id] ?? Terminal;
              const isSelected = selectedCategory === cat.id;
              const count = categoryCounts[cat.id] ?? 0;
              return (
                <li key={cat.id}>
                  <button
                    type="button"
                    onClick={() => {
                      onSelectCategory(cat.id);
                      onCloseMobile();
                    }}
                    className={`w-full flex items-center justify-between gap-2 px-3 py-2.5 rounded-lg text-sm transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-600 ${
                      isSelected
                        ? 'bg-sky-50 dark:bg-sky-950/60 text-sky-700 dark:text-sky-300 font-semibold'
                        : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/70 font-medium'
                    }`}
                  >
                    <span className="flex items-center gap-2.5 min-w-0">
                      <Icon className="w-4 h-4 shrink-0 opacity-80" />
                      <span className="truncate">{cat.name}</span>
                    </span>
                    <span className="text-xs tabular-nums text-slate-500 dark:text-slate-400 shrink-0">
                      {count}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>

        {/* Difficulty / Level Filter */}
        <div className="pt-4 border-t border-slate-200 dark:border-slate-800">
          <p className="px-3 mb-2 text-xs font-semibold text-slate-500 dark:text-slate-400">
            ระดับการใช้งาน
          </p>
          <div className="grid grid-cols-2 gap-1.5 px-1">
            {LEVELS.map((lvl) => {
              const isActive = selectedLevel === lvl.id;
              return (
                <button
                  key={lvl.id}
                  type="button"
                  onClick={() => onSelectLevel(lvl.id)}
                  className={`h-9 px-2.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-600 ${
                    isActive
                      ? 'bg-slate-900 dark:bg-sky-600 text-white'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                  }`}
                >
                  {lvl.label}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Footer Theme Toggle & Keyboard Hint */}
      <div className="p-3 border-t border-slate-200 dark:border-slate-800 space-y-2.5">
        <button
          type="button"
          onClick={onToggleTheme}
          className="w-full h-10 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 text-xs font-medium flex items-center justify-between transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-600"
        >
          <span className="flex items-center gap-2">
            {isDark ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-slate-600" />}
            <span>{isDark ? 'สลับเป็นโหมดสว่าง' : 'สลับเป็นโหมดมืด'}</span>
          </span>
          <span className="text-slate-400 dark:text-slate-500">ธีม</span>
        </button>

        <div className="px-1 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
          <span>โฟกัสช่องค้นหา</span>
          <kbd className="px-1.5 py-0.5 rounded border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 font-mono text-[11px] text-slate-600 dark:text-slate-300">
            /
          </kbd>
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-68 shrink-0 sticky top-16 h-[calc(100vh-4rem)]">
        {sidebarContent}
      </aside>

      {/* Mobile Drawer Backdrop & Panel */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-950/50 backdrop-blur-xs"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside className="relative w-72 max-w-[85vw] h-full z-10 shadow-xl">
            {sidebarContent}
          </aside>
        </div>
      )}
    </>
  );
}
