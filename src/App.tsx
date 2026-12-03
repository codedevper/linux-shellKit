import { Check, Search, X } from 'lucide-react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AddCommandModal } from './components/AddCommandModal';
import { CategorySidebar } from './components/CategorySidebar';
import { CommandCard } from './components/CommandCard';
import { CommandInspectorModal } from './components/CommandInspectorModal';
import { TopBar } from './components/TopBar';
import { BUILTIN_COMMANDS, CATEGORIES } from './data/commands';
import { CommandItem, CommandLevel, ViewMode } from './types/command';
import { matchesSearch } from './utils/commandHelpers';

const STORAGE_KEYS = {
  favorites: 'shellkit_favorites_v1',
  recent: 'shellkit_recent_v1',
  custom: 'shellkit_custom_commands_v1',
  theme: 'shellkit_theme_v1',
};

const QUICK_SEARCH_TERMS = [
  'grep',
  'tar',
  'chmod',
  'systemctl',
  'ss',
  'docker',
  'ดู log',
  'พื้นที่ดิสก์',
];

function readLocalStorage<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

async function copyToClipboard(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Fall through to execCommand fallback
  }

  try {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    textarea.style.left = '-9999px';
    document.body.appendChild(textarea);
    textarea.focus();
    textarea.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(textarea);
    return ok;
  } catch {
    return false;
  }
}

export default function App() {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedLevel, setSelectedLevel] = useState<CommandLevel | 'all'>('all');
  const [activeView, setActiveView] = useState<ViewMode>('all');

  const [favorites, setFavorites] = useState<string[]>(() =>
    readLocalStorage<string[]>(STORAGE_KEYS.favorites, [])
  );
  const [recentIds, setRecentIds] = useState<string[]>(() =>
    readLocalStorage<string[]>(STORAGE_KEYS.recent, [])
  );
  const [customCommands, setCustomCommands] = useState<CommandItem[]>(() =>
    readLocalStorage<CommandItem[]>(STORAGE_KEYS.custom, [])
  );
  const [isDark, setIsDark] = useState<boolean>(() => {
    const saved = readLocalStorage<string | null>(STORAGE_KEYS.theme, null);
    if (saved === 'dark') return true;
    if (saved === 'light') return false;
    return window.matchMedia?.('(prefers-color-scheme: dark)').matches ?? false;
  });

  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [toastText, setToastText] = useState<string | null>(null);
  const [inspectingItem, setInspectingItem] = useState<CommandItem | null>(null);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const searchInputRef = useRef<HTMLInputElement>(null);
  const toastTimerRef = useRef<number | null>(null);
  const copyTimerRef = useRef<number | null>(null);

  // Sync dark mode class on <html>
  useEffect(() => {
    document.documentElement.classList.toggle('dark', isDark);
    try {
      window.localStorage.setItem(STORAGE_KEYS.theme, JSON.stringify(isDark ? 'dark' : 'light'));
    } catch {
      // ignore storage errors
    }
  }, [isDark]);

  // Persist user data
  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.favorites, JSON.stringify(favorites));
    } catch {
      // ignore
    }
  }, [favorites]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.recent, JSON.stringify(recentIds));
    } catch {
      // ignore
    }
  }, [recentIds]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.custom, JSON.stringify(customCommands));
    } catch {
      // ignore
    }
  }, [customCommands]);

  // Global "/" shortcut to focus search immediately
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key !== '/' || e.metaKey || e.ctrlKey || e.altKey) return;
      const target = e.target as HTMLElement | null;
      const isTyping =
        target?.tagName === 'INPUT' ||
        target?.tagName === 'TEXTAREA' ||
        target?.tagName === 'SELECT' ||
        target?.isContentEditable;
      if (isTyping || inspectingItem || isAddModalOpen) return;

      e.preventDefault();
      searchInputRef.current?.focus();
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [inspectingItem, isAddModalOpen]);

  const categoryMap = useMemo(() => {
    const map: Record<string, string> = {};
    for (const cat of CATEGORIES) {
      map[cat.id] = cat.name;
    }
    return map;
  }, []);

  const allCommands = useMemo(
    () => [...customCommands, ...BUILTIN_COMMANDS],
    [customCommands]
  );

  // Filter by view mode, search query, and level (used to compute category counts dynamically)
  const viewAndSearchFiltered = useMemo(() => {
    const favoriteSet = new Set(favorites);
    const recentSet = new Set(recentIds);

    let base = allCommands.filter((item) => {
      if (activeView === 'favorites' && !favoriteSet.has(item.id)) return false;
      if (activeView === 'recent' && !recentSet.has(item.id)) return false;
      if (activeView === 'caution' && !item.isDestructive) return false;
      if (selectedLevel !== 'all' && item.level !== selectedLevel) return false;
      return matchesSearch(item, searchQuery, categoryMap[item.categoryId] ?? '');
    });

    if (activeView === 'recent') {
      const orderMap = new Map(recentIds.map((id, idx) => [id, idx]));
      base = [...base].sort((a, b) => (orderMap.get(a.id) ?? 999) - (orderMap.get(b.id) ?? 999));
    }

    return base;
  }, [allCommands, activeView, favorites, recentIds, selectedLevel, searchQuery, categoryMap]);

  // Dynamic category counts reflecting current view/search/level
  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const cat of CATEGORIES) {
      counts[cat.id] = 0;
    }
    for (const item of viewAndSearchFiltered) {
      counts[item.categoryId] = (counts[item.categoryId] ?? 0) + 1;
    }
    return counts;
  }, [viewAndSearchFiltered]);

  // Final list after category selection
  const visibleCommands = useMemo(() => {
    if (selectedCategory === 'all') return viewAndSearchFiltered;
    return viewAndSearchFiltered.filter((item) => item.categoryId === selectedCategory);
  }, [viewAndSearchFiltered, selectedCategory]);

  const showToast = useCallback((copiedText: string) => {
    setToastText(copiedText);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => {
      setToastText(null);
    }, 2200);
  }, []);

  const handleCopyText = useCallback(
    async (text: string, sourceItem: CommandItem) => {
      const ok = await copyToClipboard(text);
      if (!ok) return;

      setCopiedId(sourceItem.id);
      if (copyTimerRef.current) window.clearTimeout(copyTimerRef.current);
      copyTimerRef.current = window.setTimeout(() => {
        setCopiedId(null);
      }, 1800);

      setRecentIds((prev) => [sourceItem.id, ...prev.filter((id) => id !== sourceItem.id)].slice(0, 20));
      showToast(text);
    },
    [showToast]
  );

  const handleCopyCard = useCallback(
    (item: CommandItem) => {
      void handleCopyText(item.command, item);
    },
    [handleCopyText]
  );

  const handleToggleFavorite = useCallback((id: string) => {
    setFavorites((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [id, ...prev]
    );
  }, []);

  const handleAddCustomCommand = useCallback((newItem: CommandItem) => {
    setCustomCommands((prev) => [newItem, ...prev]);
    setActiveView('all');
    setSelectedCategory(newItem.categoryId);
    setSearchQuery('');
  }, []);

  const handleDeleteCustomCommand = useCallback((id: string) => {
    setCustomCommands((prev) => prev.filter((item) => item.id !== id));
    setFavorites((prev) => prev.filter((favId) => favId !== id));
    setRecentIds((prev) => prev.filter((recId) => recId !== id));
  }, []);

  const handleResetFilters = () => {
    setSearchQuery('');
    setSelectedCategory('all');
    setSelectedLevel('all');
    setActiveView('all');
  };

  const activeCategoryInfo = CATEGORIES.find((c) => c.id === selectedCategory);

  const viewTitle = useMemo(() => {
    if (activeView === 'favorites') return 'รายการโปรดที่บันทึกไว้';
    if (activeView === 'recent') return 'คำสั่งที่คัดลอกล่าสุด';
    if (activeView === 'caution') return 'คำสั่งที่ควรตรวจสอบก่อนรัน';
    return activeCategoryInfo ? activeCategoryInfo.name : 'รวมคำสั่ง Linux ทั้งหมด';
  }, [activeView, activeCategoryInfo]);

  const viewSubtitle = useMemo(() => {
    if (activeView === 'favorites') return 'คำสั่งที่คุณปักหมุดดาวไว้เพื่อหยิบมาใช้งานซ้ำได้ทันที';
    if (activeView === 'recent') return 'เรียงลำดับตามคำสั่งที่คุณเพิ่งคัดลอกไปใช้งานล่าสุด';
    if (activeView === 'caution') return 'คำสั่งที่มีผลลบข้อมูล เปลี่ยนสิทธิ์ระดับระบบ หรือเขียนทับไฟล์ทันที';
    return activeCategoryInfo
      ? activeCategoryInfo.description
      : 'ค้นหาคำสั่ง ปรับแต่งค่าพารามิเตอร์ และกดคัดลอกไปวางใน Terminal ได้ทันที';
  }, [activeView, activeCategoryInfo]);

  return (
    <div id="top" className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100">
      <TopBar
        activeView={activeView}
        onSelectView={(view) => {
          setActiveView(view);
          if (view !== 'all') setSelectedCategory('all');
        }}
        onOpenAddModal={() => setIsAddModalOpen(true)}
        onToggleMobileMenu={() => setMobileMenuOpen(true)}
        favoriteCount={favorites.length}
        recentCount={recentIds.length}
      />

      <div className="flex-1 flex max-w-[1600px] w-full mx-auto">
        <CategorySidebar
          categories={CATEGORIES}
          selectedCategory={selectedCategory}
          onSelectCategory={(catId) => {
            setSelectedCategory(catId);
          }}
          categoryCounts={categoryCounts}
          totalCount={viewAndSearchFiltered.length}
          selectedLevel={selectedLevel}
          onSelectLevel={setSelectedLevel}
          activeView={activeView}
          onSelectView={(view) => {
            setActiveView(view);
            if (view !== 'all') setSelectedCategory('all');
          }}
          favoriteCount={favorites.length}
          recentCount={recentIds.length}
          isDark={isDark}
          onToggleTheme={() => setIsDark((prev) => !prev)}
          mobileOpen={mobileMenuOpen}
          onCloseMobile={() => setMobileMenuOpen(false)}
        />

        <main className="flex-1 min-w-0 px-4 sm:px-8 py-6 sm:py-8">
          <div className="max-w-5xl mx-auto space-y-6">
            {/* Search Focal Anchor */}
            <section aria-label="ค้นหาคำสั่ง" className="space-y-3">
              <div className="relative">
                <Search
                  className="w-5 h-5 text-slate-400 dark:text-slate-500 absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  ref={searchInputRef}
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Escape') {
                      setSearchQuery('');
                    }
                  }}
                  placeholder="ค้นหาคำสั่ง Linux, Flag หรือสิ่งที่ต้องการทำ เช่น tar, grep, เช็กพอร์ต, ดู log..."
                  className="w-full h-12 sm:h-13 pl-12 pr-24 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-sm sm:text-base text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 shadow-xs focus:outline-none focus:ring-2 focus:ring-sky-600 focus:border-transparent transition-shadow"
                  aria-label="ค้นหาคำสั่ง Linux"
                />

                <div className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center gap-2">
                  {searchQuery ? (
                    <button
                      type="button"
                      onClick={() => {
                        setSearchQuery('');
                        searchInputRef.current?.focus();
                      }}
                      className="inline-flex items-center gap-1 h-8 px-2.5 rounded-lg text-xs font-medium text-slate-600 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" />
                      <span>ล้าง</span>
                    </button>
                  ) : (
                    <kbd className="hidden sm:inline-flex items-center px-2 py-1 rounded border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 font-mono text-xs text-slate-400 dark:text-slate-500">
                      /
                    </kbd>
                  )}
                </div>
              </div>

              {/* Quick Search Shortcuts */}
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs text-slate-500 dark:text-slate-400">
                <span>คำค้นหายอดนิยม:</span>
                <div className="flex flex-wrap items-center gap-1.5">
                  {QUICK_SEARCH_TERMS.map((term) => (
                    <button
                      key={term}
                      type="button"
                      onClick={() => setSearchQuery(term)}
                      className="px-2.5 py-1 rounded-md bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-sky-400 dark:hover:border-sky-600 hover:text-sky-700 dark:hover:text-sky-300 text-slate-700 dark:text-slate-300 font-medium transition-colors whitespace-nowrap cursor-pointer"
                    >
                      {term}
                    </button>
                  ))}
                </div>
              </div>
            </section>

            {/* Section Heading & Count */}
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 pb-4 border-b border-slate-200 dark:border-slate-800">
              <div className="space-y-1">
                <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-50 [text-wrap:balance]">
                  {viewTitle}
                </h1>
                <p className="text-sm text-slate-600 dark:text-slate-400">
                  {viewSubtitle}
                </p>
              </div>

              <div className="flex items-center gap-3 text-xs text-slate-500 dark:text-slate-400 shrink-0">
                <span className="tabular-nums font-medium">
                  แสดง {visibleCommands.length} จาก {allCommands.length} คำสั่ง
                </span>
                {(searchQuery || selectedCategory !== 'all' || selectedLevel !== 'all' || activeView !== 'all') && (
                  <>
                    <span aria-hidden="true">·</span>
                    <button
                      type="button"
                      onClick={handleResetFilters}
                      className="text-sky-700 dark:text-sky-400 hover:underline font-medium whitespace-nowrap cursor-pointer"
                    >
                      ล้างตัวกรอง
                    </button>
                  </>
                )}
              </div>
            </div>

            {/* Command Grid or Empty State */}
            {visibleCommands.length > 0 ? (
              <section
                aria-label="รายการคำสั่ง Linux"
                className="grid grid-cols-1 xl:grid-cols-2 gap-4"
              >
                {visibleCommands.map((item) => (
                  <CommandCard
                    key={item.id}
                    item={item}
                    categoryName={categoryMap[item.categoryId] ?? 'อื่นๆ'}
                    isFavorite={favorites.includes(item.id)}
                    isCopied={copiedId === item.id}
                    onCopy={handleCopyCard}
                    onToggleFavorite={handleToggleFavorite}
                    onInspect={setInspectingItem}
                    onDeleteCustom={item.isCustom ? handleDeleteCustomCommand : undefined}
                  />
                ))}
              </section>
            ) : (
              <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl px-6 py-14 text-center space-y-3">
                <p className="text-base font-semibold text-slate-900 dark:text-slate-100">
                  ไม่พบคำสั่งที่ตรงกับเงื่อนไข
                </p>
                <p className="text-sm text-slate-600 dark:text-slate-400 max-w-md mx-auto">
                  {activeView === 'favorites' && favorites.length === 0
                    ? 'คุณยังไม่ได้บันทึกคำสั่งไว้ในรายการโปรด กดไอคอนรูปดาวบนการ์ดคำสั่งเพื่อเก็บไว้ใช้งานภายหลัง'
                    : activeView === 'recent' && recentIds.length === 0
                      ? 'ยังไม่มีประวัติการคัดลอกในเซสชันนี้ เมื่อคุณกดคัดลอกคำสั่ง รายการจะมาแสดงที่นี่'
                      : 'ลองเปลี่ยนคำค้นหา เลือกหมวดหมู่เป็นทุกหมวดหมู่ หรือล้างตัวกรองระดับการใช้งาน'}
                </p>
                <div className="pt-2">
                  <button
                    type="button"
                    onClick={handleResetFilters}
                    className="inline-flex items-center justify-center h-10 px-4 rounded-lg bg-slate-900 dark:bg-sky-600 text-white text-sm font-medium hover:bg-slate-800 dark:hover:bg-sky-500 transition-colors cursor-pointer"
                  >
                    แสดงคำสั่งทั้งหมด
                  </button>
                </div>
              </div>
            )}
          </div>
        </main>
      </div>

      {/* Inspector Modal for Placeholder Editing & Flag Explanations */}
      <CommandInspectorModal
        item={inspectingItem}
        categoryName={inspectingItem ? categoryMap[inspectingItem.categoryId] ?? 'อื่นๆ' : ''}
        isFavorite={inspectingItem ? favorites.includes(inspectingItem.id) : false}
        onClose={() => setInspectingItem(null)}
        onCopyText={handleCopyText}
        onToggleFavorite={handleToggleFavorite}
      />

      {/* Add Custom Command Modal */}
      <AddCommandModal
        isOpen={isAddModalOpen}
        categories={CATEGORIES}
        onClose={() => setIsAddModalOpen(false)}
        onAdd={handleAddCustomCommand}
      />

      {/* Copy Toast Feedback */}
      {toastText && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 right-5 z-50 max-w-sm bg-slate-900 dark:bg-slate-800 text-white border border-slate-700 rounded-xl px-4 py-3 shadow-lg flex items-center gap-3"
        >
          <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-emerald-600 text-white shrink-0">
            <Check className="w-3.5 h-3.5" />
          </span>
          <div className="min-w-0">
            <p className="text-xs font-semibold text-slate-100">คัดลอกคำสั่งเรียบร้อยแล้ว</p>
            <p className="text-xs font-mono text-slate-300 truncate">{toastText}</p>
          </div>
        </div>
      )}
    </div>
  );
}
