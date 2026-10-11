import { core } from './parts/core';
import { metro } from './parts/metro';
import { settings } from './parts/settings';
import { practice } from './parts/practice';
import { diag } from './parts/diag';
import { songs } from './parts/songs';

export type Entry = [ru: string, en: string];
export const DICT: Record<string, Entry> = { ...core, ...metro, ...settings, ...practice, ...diag, ...songs };
