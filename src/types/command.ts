export type CommandLevel = 'พื้นฐาน' | 'กลาง' | 'ขั้นสูง';

export type ViewMode = 'all' | 'favorites' | 'recent' | 'caution';

export interface CommandFlag {
  flag: string;
  meaning: string;
}

export interface CommandPlaceholder {
  token: string;
  label: string;
  defaultValue: string;
}

export interface CategoryInfo {
  id: string;
  name: string;
  description: string;
}

export interface CommandItem {
  id: string;
  categoryId: string;
  command: string;
  title: string;
  description: string;
  level: CommandLevel;
  flags?: CommandFlag[];
  placeholders?: CommandPlaceholder[];
  example?: string;
  keywords: string[];
  isDestructive?: boolean;
  cautionNote?: string;
  isCustom?: boolean;
}
