import { trackPageView } from './metrika';

export interface PageMeta {
  title: string;
  description: string;
  path?: string;
  type?: 'website' | 'article';
  noindex?: boolean;
}

const SITE_NAME = 'Мафия онлайн';
export const SITE_TAB_TITLE = 'Мафия онлайн';
export const SITE_DEFAULT_DESCRIPTION =
  'Приглашаем в онлайн-игру «Мафия». Это отличное место для игры любого уровня от новичка до профи';

export function getSiteOrigin(): string {
  if (import.meta.env.VITE_SITE_URL) {
    return import.meta.env.VITE_SITE_URL.replace(/\/+$/, '');
  }
  if (typeof window !== 'undefined' && window.location.origin) {
    return window.location.origin;
  }
  return 'https://realmafia.online';
}

function upsertMeta(name: string, content: string, attr: 'name' | 'property' = 'name') {
  if (typeof document === 'undefined') return;
  let el = document.head.querySelector(`meta[${attr}="${name}"]`) as HTMLMetaElement | null;
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, name);
    document.head.appendChild(el);
  }
  el.content = content;
}

function upsertLink(rel: string, href: string) {
  if (typeof document === 'undefined') return;
  let el = document.head.querySelector(`link[rel="${rel}"]`) as HTMLLinkElement | null;
  if (!el) {
    el = document.createElement('link');
    el.rel = rel;
    document.head.appendChild(el);
  }
  el.href = href;
}

export function updatePageMeta(meta: PageMeta) {
  if (typeof document === 'undefined') return;

  const origin = getSiteOrigin();
  const path = meta.path ?? '/';
  const url = `${origin}${path.startsWith('/') ? path : `/${path}`}`;
  const fullTitle =
    meta.path === '/' && !meta.title.includes('|')
      ? meta.title
      : meta.title.includes(SITE_NAME)
        ? meta.title
        : `${meta.title} | ${SITE_NAME}`;

  document.title = fullTitle;
  upsertMeta('description', meta.description);
  upsertMeta('robots', meta.noindex ? 'noindex, nofollow' : 'index, follow');
  upsertMeta('og:title', fullTitle, 'property');
  upsertMeta('og:description', meta.description, 'property');
  upsertMeta('og:type', meta.type ?? 'website', 'property');
  upsertMeta('og:url', url, 'property');
  upsertMeta('og:site_name', SITE_NAME, 'property');
  upsertMeta('og:locale', 'ru_RU', 'property');
  upsertMeta('twitter:card', 'summary_large_image');
  upsertMeta('twitter:title', fullTitle);
  upsertMeta('twitter:description', meta.description);
  upsertMeta('og:image', `${origin}/og-image.png`, 'property');
  upsertMeta('og:image:width', '1200', 'property');
  upsertMeta('og:image:height', '630', 'property');
  upsertMeta('twitter:image', `${origin}/og-image.png`);
  upsertLink('canonical', url);
  trackPageView(path);
}

export const DEFAULT_PAGE_META: PageMeta = {
  title: SITE_TAB_TITLE,
  description: SITE_DEFAULT_DESCRIPTION,
  path: '/',
};

export const ONLINE_PAGE_META: PageMeta = {
  title: 'Кто в сети',
  description: 'Игроки, которые сейчас на сайте «Мафия онлайн».',
  path: '/online',
};

export const INFO_PAGE_META: Record<string, PageMeta> = {
  hub: {
    title: 'Информация об игре',
    description:
      'Правила игры «Мафия онлайн», история Мафии, описание ролей, кланы, игры с AI-агентами, правила чата и команда проекта. Всё для новичков и опытных игроков.',
    path: '/info',
  },
  about: {
    title: 'Об игре',
    description:
      'История игры «Мафия»: Дмитрий Давыдов, МГУ, 1986 год, прототипы, клубы и первые онлайн-партии. Как психологическая игра дошла до браузера.',
    path: '/info/about',
  },
  streets: {
    title: 'Улицы мафии — детектив',
    description:
      'Одиночный текстовый детектив в мафиозном квартале: расследуйте убийство казначея, собирайте улики и называйте виновного.',
    path: '/info/streets',
  },
  rules: {
    title: 'Правила игры',
    description:
      'Как играть в мафию онлайн: регистрация в комнате, фазы дня и ночи, голосование, победа мирных и мафии, начисление очков.',
    path: '/info/rules',
  },
  roles: {
    title: 'Игровые роли',
    description:
      'Описание ролей в онлайн-игре Мафия: мафия, адвокат, Катани, доктор, путана, бомж, маньяк, ведьма, клоун, горец, самурай и другие. Состав зависит от числа игроков.',
    path: '/info/roles',
  },
  aiAgents: {
    title: 'Игры с AI-агентами',
    description:
      'Как играть в мафию с AI-агентами: комнаты с меткой «AI», роли ботов, чат, голосование и ночные ходы по тем же правилам, что у людей.',
    path: '/info/ai',
  },
  chatRules: {
    title: 'Правила чата',
    description:
      'Правила общения в игре «Мафия онлайн»: чаты комнат, личные сообщения, честная игра, модерация и наказания.',
    path: '/info/chat',
  },
  clanRules: {
    title: 'Правила кланов',
    description:
      'Кланы в онлайн-игре «Мафия»: как создать клан, вступить, комната, новости, права главы и выход.',
    path: '/info/clans',
  },
  team: {
    title: 'Команда проекта',
    description: 'Администраторы и модераторы онлайн-игры «Мафия».',
    path: '/info/team',
  },
  rating: {
    title: 'Рейтинг игроков',
    description:
      'Топ игроков онлайн-игры «Мафия»: очки за партии, число игр и репутация.',
    path: '/info/rating',
  },
  faq: {
    title: 'Частые вопросы',
    description:
      'Ответы на частые вопросы об онлайн-игре «Мафия»: как начать, сколько игроков нужно, роли, AI-агенты и ведущий.',
    path: '/info/faq',
  },
  quizLeaders: {
    title: 'Самые умные',
    description: 'Топ-10 игроков по верным ответам в викторине на сайте.',
    path: '/info/quiz',
  },
  privacy: {
    title: 'Политика конфиденциальности',
    description:
      'Как онлайн-игра «Мафия» на realmafia.online обрабатывает персональные данные: аккаунт, чат, cookies и права игрока.',
    path: '/info/privacy',
  },
};

export const BLOG_PAGE_META: PageMeta = {
  title: 'Блог',
  description: 'Обновления и заметки онлайн-игры «Мафия».',
  path: '/blog',
};
