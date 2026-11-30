import fs from 'node:fs';
import path from 'node:path';
import { load as loadYaml } from 'js-yaml';
import { marked } from 'marked';

export const site = {
  title: 'Yao (Marc) Wang 王尧',
  description: 'Personal homepage of Yao (Marc) Wang, postdoctoral researcher at the University of Stuttgart.',
  analytics: 'UA-83979019-1',
};

export type Lang = 'en' | 'zh';

const dataDir = path.resolve('src/data');

// Content lives in src/data/*.yml (data.yml = English, data_zh.yml = Chinese).
export function loadData(name: 'data' | 'data_zh' | 'pool'): any {
  return loadYaml(fs.readFileSync(path.join(dataDir, `${name}.yml`), 'utf8'));
}

export function dataFor(lang: Lang): any {
  return loadData(lang === 'zh' ? 'data_zh' : 'data');
}

export function markdown(text: string | undefined): string {
  return text ? (marked.parse(text) as string) : '';
}

// Data-file links like "Curriculum_Vitae_Yao_Wang.pdf" are site-root files.
export function rootUrl(href: string): string {
  return /^(https?:)?\/\//.test(href) || href.startsWith('/') ? href : `/${href}`;
}
