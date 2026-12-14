import type { User, StaffMember, ProfileStaffMeta, PrivateMessage, NewsPost, NewsPoll, NewsPollInput, NewsComment, BlogPost, MailConversation, RoomKind, ThemeId, ViolationLogEntry, ViolationType, UserSearchHit, UserPresence, FriendUser, LeaderboardEntry, QuizLeaderboardEntry, SiteBranding, LobbyAnnouncement, UserStatisticsResponse, UserNotification, PublicSiteStats, ClanDetail, ClanEligibility, ClanListItem, ClanNewsItem, ClanChatMessage, ClanJoinMode, SupportTicket, SupportTicketStatus, SupportTicketMessage } from './types';
import type { AdminPermission } from './adminPermissions';

const API_BASE =
  import.meta.env.VITE_API_URL ??
  (import.meta.env.DEV ? 'http://localhost:3001' : '');

export function avatarUrl(path: string | null | undefined): string | null {
  if (!path) return null;
  if (path.startsWith('http')) return path;
  if (path.startsWith('/avatars/')) {
    return `${API_BASE}/api/default-avatars/${path.slice('/avatars/'.length)}`;
  }
  return `${API_BASE}${path}`;
}

export async function apiRequest<T = unknown>(
  path: string,
  options: RequestInit = {}
): Promise<T> {
  const headers: Record<string, string> = {
    ...(options.headers as Record<string, string> | undefined),
  };
  if (!(options.body instanceof FormData)) {
    headers['Content-Type'] = headers['Content-Type'] || 'application/json';
  }
  const token = localStorage.getItem('mafia_token');
  if (token) headers.Authorization = `Bearer ${token}`;

  const res = await fetch(`${API_BASE}${path}`, { ...options, headers });
  const data = await res.json().catch(() => ({}));

  if (!res.ok) {
    const fallback = res.status ? `Ошибка запроса (${res.status})` : 'Ошибка запроса';
    throw new Error((data as { error?: string }).error || fallback);
  }
  return data as T;
}

const REMEMBER_LOGIN_KEY = 'mafia_remember_login';
const REMEMBER_PASSWORD_KEY = 'mafia_remember_password';
const REMEMBER_ME_KEY = 'mafia_remember_me';
const PLAYER_ID_KEY_PREFIX = 'mafia_player_id:';

export function loadStoredPlayerId(
  userId: number | null | undefined,
  roomId?: number | null
): number | null {
  if (!userId) return null;
  if (roomId != null) {
    const perRoom = localStorage.getItem(`${PLAYER_ID_KEY_PREFIX}${userId}:${roomId}`);
    if (perRoom) {
      const n = Number(perRoom);
      return Number.isFinite(n) ? n : null;
    }
  }
  const scoped = localStorage.getItem(`${PLAYER_ID_KEY_PREFIX}${userId}`);
  if (scoped) {
    const n = Number(scoped);
    return Number.isFinite(n) ? n : null;
  }
  const legacy = localStorage.getItem('mafia_player_id');
  if (!legacy) return null;
  try {
    const raw = localStorage.getItem('mafia_user');
    const parsed = raw ? (JSON.parse(raw) as { id?: number }) : null;
    if (parsed?.id === userId) {
      localStorage.setItem(`${PLAYER_ID_KEY_PREFIX}${userId}`, legacy);
      localStorage.removeItem('mafia_player_id');
      const n = Number(legacy);
      return Number.isFinite(n) ? n : null;
    }
  } catch {
    /* ignore */
  }
  return null;
}

export function saveStoredPlayerId(userId: number, playerId: number, roomId?: number | null): void {
  if (roomId != null) {
    localStorage.setItem(`${PLAYER_ID_KEY_PREFIX}${userId}:${roomId}`, String(playerId));
  }
  localStorage.setItem(`${PLAYER_ID_KEY_PREFIX}${userId}`, String(playerId));
  localStorage.removeItem('mafia_player_id');
}

export function clearStoredPlayerIds(): void {
  localStorage.removeItem('mafia_player_id');
  const keys: string[] = [];
  for (let i = 0; i < localStorage.length; i++) {
    const key = localStorage.key(i);
    if (key?.startsWith(PLAYER_ID_KEY_PREFIX)) keys.push(key);
  }
  for (const key of keys) localStorage.removeItem(key);
}

export function loadRememberedLogin(): {
  login: string;
  password: string;
  remember: boolean;
} {
  const remember = localStorage.getItem(REMEMBER_ME_KEY) !== '0';
  if (!remember) return { login: '', password: '', remember: false };
  const login = localStorage.getItem(REMEMBER_LOGIN_KEY) || '';
  let password = '';
  try {
    const raw = localStorage.getItem(REMEMBER_PASSWORD_KEY) || '';
    password = raw ? decodeURIComponent(escape(atob(raw))) : '';
  } catch {
    password = '';
  }
  return { login, password, remember };
}

export function saveRememberedLogin(
  login: string,
  remember: boolean,
  password?: string
): void {
  if (remember) {
    localStorage.setItem(REMEMBER_ME_KEY, '1');
    localStorage.setItem(REMEMBER_LOGIN_KEY, login);
    if (password != null && password !== '') {
      localStorage.setItem(
        REMEMBER_PASSWORD_KEY,
        btoa(unescape(encodeURIComponent(password)))
      );
    }
  } else {
    localStorage.setItem(REMEMBER_ME_KEY, '0');
    localStorage.removeItem(REMEMBER_LOGIN_KEY);
    localStorage.removeItem(REMEMBER_PASSWORD_KEY);
  }
}

export function saveSession(token: string, user: User): void {
  localStorage.setItem('mafia_token', token);
  localStorage.setItem('mafia_user', JSON.stringify(user));
}

export function clearSession(): void {
  localStorage.removeItem('mafia_token');
  localStorage.removeItem('mafia_user');
  clearStoredPlayerIds();
}

export async function register(payload: {
  username: string;
  email: string;
  password: string;
  displayName: string;
  gender: 'male' | 'female';
  invitedByUserId?: number | null;
}): Promise<{ token: string; user: User }> {
  return apiRequest('/api/auth/register', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function completeOauthLogin(ticket: string): Promise<{ token: string; user: User }> {
  return apiRequest('/api/auth/oauth/complete', {
    method: 'POST',
    body: JSON.stringify({ ticket }),
  });
}

export async function login(payload: {
  login: string;
  password: string;
  remember?: boolean;
}): Promise<{ token: string; user: User }> {
  return apiRequest('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export interface TelegramAuthPayload {
  id: number | string;
  first_name?: string;
  last_name?: string;
  username?: string;
  photo_url?: string;
  auth_date: number | string;
  hash: string;
}

export async function telegramLogin(payload: {
  telegram: TelegramAuthPayload;
  remember?: boolean;
}): Promise<{ token: string; user: User }> {
  return apiRequest('/api/auth/telegram', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function telegramWebAppLogin(
  initData: string,
  remember = true
): Promise<{ token: string; user: User }> {
  return apiRequest('/api/auth/telegram', {
    method: 'POST',
    body: JSON.stringify({ initData, remember }),
  });
}

export async function fetchMe(): Promise<{ user: User }> {
  return apiRequest('/api/auth/me');
}

export interface UserSanctionEntry {
  id: number;
  sanctionType: 'ban' | 'silence';
  reason: string;
  moderatorId: number | null;
  moderatorName: string;
  roomId: number | null;
  roomName: string | null;
  untilAt: string | null;
  liftedAt: string | null;
  createdAt: string;
}

export async function fetchMySanctions(): Promise<{ sanctions: UserSanctionEntry[] }> {
  return apiRequest('/api/auth/sanctions');
}

export async function fetchThemeSettings(): Promise<{
  defaultTheme: ThemeId;
  themes: { id: ThemeId; name: string }[];
  branding: SiteBranding;
  lobbyAnnouncement: LobbyAnnouncement;
}> {
  return apiRequest('/api/settings/theme');
}

export async function fetchSiteBranding(): Promise<SiteBranding> {
  const { branding } = await fetchThemeSettings();
  return branding;
}

export type StreetsGameId = 'streets' | 'granit' | 'maniac' | 'catani' | 'blackvil';

export interface StreetsSettings {
  enabled: boolean;
  paidEnabled: boolean;
  games: Record<StreetsGameId, boolean>;
  paid: Record<StreetsGameId, boolean>;
}

export async function fetchStreetsSettings(): Promise<StreetsSettings> {
  const { streets } = await apiRequest<{ streets: StreetsSettings }>('/api/settings/streets');
  return streets;
}

const VISITOR_ID_KEY = 'mafia_visitor_id';

function getOrCreateVisitorId(): string {
  let id = localStorage.getItem(VISITOR_ID_KEY);
  if (!id) {
    const rnd =
      typeof crypto !== 'undefined' && 'randomUUID' in crypto
        ? crypto.randomUUID()
        : `${Math.random().toString(36).slice(2)}${Date.now().toString(36)}`;
    id = rnd.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 64);
    localStorage.setItem(VISITOR_ID_KEY, id);
  }
  return id;
}

export async function recordStreetsPlay(gameId: string): Promise<void> {
  await apiRequest('/api/settings/streets/play', {
    method: 'POST',
    body: JSON.stringify({ gameId, visitorId: getOrCreateVisitorId() }),
  });
}

export async function telegramOidcLogin(
  idToken: string,
  remember = true
): Promise<{ token: string; user: User }> {
  return apiRequest('/api/auth/telegram', {
    method: 'POST',
    body: JSON.stringify({ id_token: idToken, remember }),
  });
}

export async function fetchTelegramSettings(): Promise<{
  botUsername: string | null;
  webAppUrl: string | null;
  oidcClientId: string | null;
  oidcRedirectUri: string | null;
  loginReady: boolean;
}> {
  return apiRequest('/api/settings/telegram');
}

export async function fetchVkSettings(): Promise<{
  clientId: string | null;
  redirectUri: string | null;
  loginReady: boolean;
}> {
  return apiRequest('/api/settings/vk');
}

export async function completeVkUsernameSetup(payload: {
  setupToken: string;
  username: string;
}): Promise<{ token: string; user: User }> {
  return apiRequest('/api/auth/vk/complete', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function fetchMetrikaSettings(): Promise<{ metrikaId: number | null }> {
  return apiRequest('/api/settings/metrika');
}

export async function adminSetMetrikaSettings(payload: {
  metrikaId: number | null;
}): Promise<{ metrikaId: number | null }> {
  return apiRequest('/api/settings/metrika', {
    method: 'PUT',
    body: JSON.stringify(payload),
  });
}

export interface DeepSeekSettings {
  enabled: boolean;
  model: string;
  baseUrl: string;
  apiKeyConfigured: boolean;
  apiKeyPreview: string | null;
}

export async function fetchDeepSeekSettings(): Promise<DeepSeekSettings> {
  return apiRequest('/api/settings/deepseek');
}

export async function adminSetDeepSeekSettings(payload: {
  enabled?: boolean;
  model?: string;
  baseUrl?: string;
  apiKey?: string | null;
}): Promise<DeepSeekSettings> {
  return apiRequest('/api/settings/deepseek', {
    method: 'PUT',
    body: JSON.stringify(payload),
  });
}

export async function adminTestDeepSeekConnection(payload: {
  model?: string;
  baseUrl?: string;
  apiKey?: string;
} = {}): Promise<{ ok: boolean; model?: string }> {
  return apiRequest('/api/settings/deepseek/test', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function adminSetLobbyAnnouncement(payload: LobbyAnnouncement): Promise<{
  lobbyAnnouncement: LobbyAnnouncement;
}> {
  return apiRequest('/api/settings/lobby-announcement', {
    method: 'PUT',
    body: JSON.stringify(payload),
  });
}

export async function fetchAdminStreetsSettings(): Promise<StreetsSettings> {
  const { settings } = await apiRequest<{ settings: StreetsSettings }>('/api/admin/streets-settings');
  return settings;
}

export async function updateAdminStreetsSettings(
  payload: Partial<StreetsSettings>
): Promise<StreetsSettings> {
  const { settings } = await apiRequest<{ settings: StreetsSettings }>('/api/admin/streets-settings', {
    method: 'PUT',
    body: JSON.stringify(payload),
  });
  return settings;
}

export async function adminSetTelegramSettings(payload: {
  botUsername: string;
  webAppUrl: string;
}): Promise<{ botUsername: string; webAppUrl: string }> {
  return apiRequest('/api/settings/telegram', {
    method: 'PUT',
    body: JSON.stringify(payload),
  });
}

export interface BotPhraseEntry {
  key: string;
  group: string;
  label: string;
  hint?: string;
  type: 'text' | 'lines';
  placeholders?: string[];
  value: string;
  defaultValue: string;
}

export async function fetchAdminBotPhrases(): Promise<{ phrases: BotPhraseEntry[] }> {
  return apiRequest('/api/admin/bot-phrases');
}

export async function adminSaveBotPhrases(
  phrases: Record<string, string>
): Promise<{ phrases: BotPhraseEntry[]; updated: number }> {
  return apiRequest('/api/admin/bot-phrases', {
    method: 'PUT',
    body: JSON.stringify({ phrases }),
  });
}

export async function adminSetDefaultTheme(theme: ThemeId): Promise<{ defaultTheme: ThemeId }> {
  return apiRequest('/api/settings/theme', {
    method: 'PUT',
    body: JSON.stringify({ theme }),
  });
}

export async function adminSetSiteBranding(payload: {
  logoText: string;
  logoMark: string;
  footerText: string;
}): Promise<{ branding: SiteBranding }> {
  return apiRequest('/api/settings/branding', {
    method: 'PUT',
    body: JSON.stringify(payload),
  });
}

export async function adminUploadSiteLogo(file: File): Promise<{ branding: SiteBranding }> {
  const form = new FormData();
  form.append('logo', file);
  return apiRequest('/api/settings/branding/logo', {
    method: 'POST',
    body: form,
  });
}

export async function adminRemoveSiteLogo(): Promise<{ branding: SiteBranding }> {
  return apiRequest('/api/settings/branding/logo', { method: 'DELETE' });
}

export async function updateProfile(payload: {
  displayName: string;
  gender?: 'male' | 'female' | '';
  city: string;
  bio: string;
  chatLimit: number;
  theme?: string | null;
}): Promise<{ user: User }> {
  return apiRequest('/api/profile', {
    method: 'PUT',
    body: JSON.stringify(payload),
  });
}

export async function selectDefaultAvatar(
  avatar: 'male' | 'female'
): Promise<{ user: User }> {
  return apiRequest('/api/profile/default-avatar', {
    method: 'PUT',
    body: JSON.stringify({ avatar }),
  });
}

export async function fetchUnreadMailCount(): Promise<{ count: number }> {
  return apiRequest('/api/messages/unread-count');
}

export async function fetchNotifications(): Promise<{
  notifications: UserNotification[];
  unreadCount: number;
}> {
  return apiRequest('/api/notifications');
}

export async function markNotificationRead(id: number): Promise<{ unreadCount: number }> {
  return apiRequest(`/api/notifications/${id}/read`, { method: 'POST' });
}

export async function markAllNotificationsRead(): Promise<{ unreadCount: number }> {
  return apiRequest('/api/notifications/read-all', { method: 'POST' });
}

export async function fetchInbox(): Promise<{ messages: PrivateMessage[] }> {
  return apiRequest('/api/messages/inbox');
}

export async function fetchOutbox(): Promise<{ messages: PrivateMessage[] }> {
  return apiRequest('/api/messages/outbox');
}

export async function fetchMailConversations(): Promise<{ conversations: MailConversation[] }> {
  return apiRequest('/api/messages/conversations');
}

export async function fetchMailHistory(): Promise<{ messages: PrivateMessage[] }> {
  return apiRequest('/api/messages/history');
}

export async function fetchMailThread(
  otherUserId: number,
  options?: { limit?: number; beforeId?: number }
): Promise<{ messages: PrivateMessage[]; hasMore: boolean; total: number; unreadCount: number }> {
  const params = new URLSearchParams();
  if (options?.limit) params.set('limit', String(options.limit));
  if (options?.beforeId) params.set('beforeId', String(options.beforeId));
  const qs = params.toString();
  return apiRequest(`/api/messages/thread/${otherUserId}${qs ? `?${qs}` : ''}`);
}

export async function sendPrivateMessage(
  to: number | string,
  text: string
): Promise<{ message: PrivateMessage }> {
  const body =
    typeof to === 'number' || /^\d+$/.test(String(to).trim())
      ? { toUserId: Number(to), text }
      : { toUsername: String(to).trim().replace(/^@/, ''), text };
  return apiRequest('/api/messages', {
    method: 'POST',
    body: JSON.stringify(body),
  });
}

export async function sendSupportMessage(text: string, photo?: File): Promise<{
  ok: true;
  ticket: SupportTicket;
  messages: SupportTicketMessage[];
}> {
  const fd = new FormData();
  fd.append('text', text);
  if (photo) fd.append('photo', photo);
  return apiRequest('/api/support', { method: 'POST', body: fd });
}

export async function fetchMySupportTickets(): Promise<{ tickets: SupportTicket[] }> {
  return apiRequest('/api/support/mine');
}

export async function fetchSupportTicket(
  id: number
): Promise<{ ticket: SupportTicket; messages: SupportTicketMessage[] }> {
  return apiRequest(`/api/support/tickets/${id}`);
}

export async function sendSupportTicketReply(
  id: number,
  text: string,
  photo?: File
): Promise<{ ticket: SupportTicket; messages: SupportTicketMessage[]; openCount?: number }> {
  const fd = new FormData();
  fd.append('text', text);
  if (photo) fd.append('photo', photo);
  return apiRequest(`/api/support/tickets/${id}/messages`, { method: 'POST', body: fd });
}

export async function fetchAdminSupportTickets(
  status: SupportTicketStatus | 'all' = 'all'
): Promise<{ tickets: SupportTicket[]; openCount: number }> {
  const q = status === 'all' ? '' : `?status=${encodeURIComponent(status)}`;
  return apiRequest(`/api/support/tickets${q}`);
}

export async function adminSetSupportTicketStatus(
  id: number,
  status: SupportTicketStatus
): Promise<{ ticket: SupportTicket; openCount: number }> {
  return apiRequest(`/api/support/tickets/${id}`, {
    method: 'PATCH',
    body: JSON.stringify({ status }),
  });
}

export async function markMessageRead(messageId: number): Promise<{ unreadCount: number }> {
  return apiRequest(`/api/messages/${messageId}/read`, { method: 'POST' });
}

export async function reportPrivateMessage(
  messageId: number,
  violationType: ViolationType
): Promise<{ ok: boolean }> {
  return apiRequest(`/api/messages/${messageId}/report`, {
    method: 'POST',
    body: JSON.stringify({ violationType }),
  });
}

export async function fetchStaffList(): Promise<{ staff: StaffMember[] }> {
  return apiRequest('/api/profile/staff/list');
}

export async function fetchQuizLeaderboard(
  limit = 10
): Promise<{ players: QuizLeaderboardEntry[] }> {
  const params = new URLSearchParams({ limit: String(limit) });
  return apiRequest(`/api/profile/quiz-leaderboard?${params}`);
}

export async function fetchLeaderboard(
  limit = 100,
  offset = 0
): Promise<{ players: LeaderboardEntry[]; total: number }> {
  const params = new URLSearchParams({
    limit: String(limit),
    offset: String(offset),
  });
  return apiRequest(`/api/profile/leaderboard?${params}`);
}

export async function fetchUnreadNewsCount(): Promise<{ count: number }> {
  return apiRequest('/api/news/unread-count');
}

export async function markNewsRead(): Promise<{ count: number }> {
  return apiRequest('/api/news/mark-read', { method: 'POST' });
}

export async function voteNewsPoll(newsId: number, optionId: number): Promise<{ poll: NewsPoll }> {
  return apiRequest(`/api/news/${newsId}/poll/vote`, {
    method: 'POST',
    body: JSON.stringify({ optionId }),
  });
}

export async function fetchNews(): Promise<{ news: NewsPost[] }> {
  return apiRequest('/api/news');
}

export async function fetchNewsComments(newsId: number): Promise<{ comments: NewsComment[] }> {
  return apiRequest(`/api/news/${newsId}/comments`);
}

export async function postNewsComment(
  newsId: number,
  body: string,
  parentId?: number | null
): Promise<{ comment: NewsComment }> {
  return apiRequest(`/api/news/${newsId}/comments`, {
    method: 'POST',
    body: JSON.stringify({ body, parentId: parentId ?? null }),
  });
}

export async function deleteNewsComment(commentId: number): Promise<void> {
  await apiRequest(`/api/news/comments/${commentId}`, { method: 'DELETE' });
}

export async function linkTelegramEmail(payload: {
  email: string;
  password: string;
  confirm: string;
}): Promise<{ user: User }> {
  return apiRequest('/api/profile/link-email', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function changePassword(payload: {
  currentPassword: string;
  password: string;
  confirm: string;
}): Promise<{ user: User }> {
  return apiRequest('/api/profile/change-password', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function fetchAdminNews(): Promise<{ news: NewsPost[] }> {
  return apiRequest('/api/admin/news');
}

export async function adminCreateNews(payload: {
  title: string;
  body: string;
  coverImage?: string | null;
  isPublished?: boolean;
  isFeatured?: boolean;
  poll?: NewsPollInput;
}): Promise<{ news: NewsPost }> {
  return apiRequest('/api/admin/news', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function adminUpdateNews(
  id: number,
  payload: {
    title?: string;
    body?: string;
    coverImage?: string | null;
    isPublished?: boolean;
    isFeatured?: boolean;
    poll?: NewsPollInput;
  }
): Promise<{ news: NewsPost }> {
  return apiRequest(`/api/admin/news/${id}`, {
    method: 'PUT',
    body: JSON.stringify(payload),
  });
}

export async function adminDeleteNews(id: number): Promise<void> {
  await apiRequest(`/api/admin/news/${id}`, { method: 'DELETE' });
}

export async function adminUploadNewsImage(file: File): Promise<{ url: string }> {
  const form = new FormData();
  form.append('image', file);
  return apiRequest('/api/admin/news/upload-image', { method: 'POST', body: form });
}

export async function fetchBlog(): Promise<{ posts: BlogPost[] }> {
  return apiRequest('/api/blog');
}

export async function fetchBlogPost(id: number): Promise<{ post: BlogPost }> {
  return apiRequest(`/api/blog/${id}`);
}

export async function fetchAdminBlog(): Promise<{ posts: BlogPost[] }> {
  return apiRequest('/api/admin/blog');
}

export async function adminCreateBlog(payload: {
  title: string;
  body: string;
  coverImage?: string | null;
  isPublished?: boolean;
}): Promise<{ post: BlogPost }> {
  return apiRequest('/api/admin/blog', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function adminUpdateBlog(
  id: number,
  payload: {
    title?: string;
    body?: string;
    coverImage?: string | null;
    isPublished?: boolean;
  }
): Promise<{ post: BlogPost }> {
  return apiRequest(`/api/admin/blog/${id}`, {
    method: 'PUT',
    body: JSON.stringify(payload),
  });
}

export async function adminDeleteBlog(id: number): Promise<void> {
  await apiRequest(`/api/admin/blog/${id}`, { method: 'DELETE' });
}

export async function fetchViolationLog(
  type?: ViolationType
): Promise<{ violations: ViolationLogEntry[] }> {
  const q = type ? `?type=${encodeURIComponent(type)}` : '';
  return apiRequest(`/api/admin/violations${q}`);
}

export async function adminClearViolationLog(
  type?: ViolationType
): Promise<{ cleared: number }> {
  const q = type ? `?type=${encodeURIComponent(type)}` : '';
  return apiRequest(`/api/admin/violations${q}`, { method: 'DELETE' });
}

export async function fetchUserProfile(userId: number): Promise<{
  user: User & { messageCount?: number; gamesPlayed?: number; reputation?: number };
  clan?: { id: number; name: string } | null;
  presence: UserPresence;
  isSelf?: boolean;
  isFriend?: boolean;
  reputationVote?: -1 | 1 | null;
  canVoteReputation?: boolean;
  reputationMinGames?: number;
  viewerGamesPlayed?: number;
  canAdmin: boolean;
  canModerate: boolean;
  canSilence: boolean;
  staffMeta?: ProfileStaffMeta;
}> {
  return apiRequest(`/api/profile/${userId}`);
}

export async function fetchUserStatistics(userId: number): Promise<UserStatisticsResponse> {
  return apiRequest(`/api/profile/${userId}/statistics`);
}

export async function fetchFriends(): Promise<{ friends: FriendUser[] }> {
  return apiRequest('/api/friends');
}

export async function fetchFriendStatus(userId: number): Promise<{ isFriend: boolean; isSelf: boolean }> {
  return apiRequest(`/api/friends/status/${userId}`);
}

export async function addFriend(userId: number): Promise<{ isFriend: boolean }> {
  return apiRequest(`/api/friends/${userId}`, { method: 'POST' });
}

export async function removeFriend(userId: number): Promise<{ isFriend: boolean }> {
  return apiRequest(`/api/friends/${userId}`, { method: 'DELETE' });
}

export async function voteReputation(
  userId: number,
  value: -1 | 1
): Promise<{ reputation: number }> {
  return apiRequest(`/api/reputation/${userId}`, {
    method: 'POST',
    body: JSON.stringify({ value }),
  });
}

export async function adminSetUserReputation(
  userId: number,
  reputation: number
): Promise<{ reputation: number }> {
  return apiRequest(`/api/admin/users/${userId}/reputation`, {
    method: 'PUT',
    body: JSON.stringify({ reputation }),
  });
}

export async function fetchOnlineCount(): Promise<{ onlineCount: number }> {
  return apiRequest('/api/profile/online-count');
}

export async function fetchSiteStats(): Promise<PublicSiteStats> {
  return apiRequest('/api/profile/site-stats');
}

export async function fetchOnlineUsers(): Promise<{ users: UserSearchHit[]; onlineCount: number }> {
  return apiRequest('/api/profile/online-users');
}

export async function searchUsers(query: string): Promise<{ users: UserSearchHit[] }> {
  const q = encodeURIComponent(query.trim());
  return apiRequest(`/api/profile/search?q=${q}`);
}

export async function fetchAdminOverview(): Promise<{
  users: User[];
  messages: AdminMessage[];
  gameEvents: AdminGameEvent[];
  rooms: AdminRoom[];
  usersRegisteredToday: number;
  supportOpenCount?: number;
}> {
  return apiRequest('/api/admin/overview');
}

export interface AdminMessage {
  id: string | number;
  roomId: number;
  roomName: string;
  channel: string;
  playerName: string;
  text: string;
  time: string;
  deleted?: boolean;
}

export interface AdminGameEvent {
  id: number;
  roomId: number;
  eventType: string;
  time: string;
  payload?: {
    playerCount?: number;
    winnerTeam?: string;
  };
}

export interface AdminRoom {
  id: number;
  name: string;
  kind?: RoomKind;
  playerCount: number;
  maxPlayers: number;
  phase: string;
  aiEnabled?: boolean;
  aiCount?: number;
}

export async function fetchAdminUsers(): Promise<{ users: User[] }> {
  return apiRequest('/api/admin/users');
}

export interface AdminNewUserPreview {
  id: number;
  username: string;
  displayName: string;
  createdAt: string;
  authProviders?: Array<'telegram' | 'vk' | 'email'>;
}

export interface AdminStatsDayPoint {
  date: string;
  label: string;
  registered: number;
  active: number;
}

export interface AdminSystemInfo {
  platform: string;
  arch: string;
  hostname: string;
  nodeVersion: string;
  uptimeSec: number;
  cpus: number;
  loadAvg: [number, number, number];
  memTotal: number;
  memFree: number;
  memUsed: number;
  memUsedPercent: number;
  rss: number;
}

export interface AdminSiteStats {
  usersTotal: number;
  usersOnline: number;
  usersBanned: number;
  usersModerators: number;
  usersAdmins: number;
  usersActiveToday: number;
  usersActiveWeek: number;
  usersRegisteredToday: number;
  usersRegisteredWeek: number;
  usersNewLast24h: AdminNewUserPreview[];
  usersActiveLast24h: AdminNewUserPreview[];
  gamesPlayedTotal: number;
  gamesFinishedTotal: number;
  newsPublished: number;
  violationsTotal: number;
  visitsTotal: number;
  visitsToday: number;
  seriesLast7Days: AdminStatsDayPoint[];
  authProviders: { telegram: number; vk: number; email: number };
  gamesByWinner: { mafia: number; town: number; draw: number };
  streetsPlayersTotal?: number;
  streetsPlaysTotal?: number;
  streetsPlayersByGame?: Record<string, number>;
  system?: AdminSystemInfo;
}

export async function fetchAdminStats(): Promise<AdminSiteStats> {
  return apiRequest('/api/admin/stats');
}

export async function modBan(
  userId: number,
  reason: string,
  minutes: number | null
): Promise<void> {
  return apiRequest('/api/moderation/ban', {
    method: 'POST',
    body: JSON.stringify({ userId, reason, minutes }),
  });
}

export async function modUnban(userId: number): Promise<void> {
  return apiRequest('/api/moderation/unban', {
    method: 'POST',
    body: JSON.stringify({ userId }),
  });
}

export async function fetchAdminPermissions(): Promise<{
  role: string;
  permissions: AdminPermission[];
}> {
  return apiRequest('/api/admin/permissions');
}

export async function adminSetUserRole(
  userId: number,
  role: 'user' | 'watcher' | 'moderator'
): Promise<{ user: User }> {
  return apiRequest(`/api/admin/users/${userId}/role`, {
    method: 'POST',
    body: JSON.stringify({ role }),
  });
}

export async function adminBan(
  userId: number,
  reason: string,
  minutes: number | null
): Promise<void> {
  return apiRequest('/api/admin/ban', {
    method: 'POST',
    body: JSON.stringify({ userId, reason, minutes }),
  });
}

export async function adminUnban(userId: number): Promise<void> {
  return apiRequest('/api/admin/unban', {
    method: 'POST',
    body: JSON.stringify({ userId }),
  });
}

export async function adminDeleteUser(userId: number): Promise<void> {
  return apiRequest(`/api/admin/users/${userId}`, { method: 'DELETE' });
}

export async function adminDeleteMessage(
  roomId: number,
  messageId: string | number,
  channel: string
): Promise<void> {
  return apiRequest('/api/admin/messages', {
    method: 'DELETE',
    body: JSON.stringify({ roomId, messageId, channel }),
  });
}

export async function adminClearRoomMessages(roomId: number): Promise<{ cleared: number }> {
  return apiRequest(`/api/admin/rooms/${roomId}/messages`, { method: 'DELETE' });
}

export async function adminRenameRoom(
  roomId: number,
  name: string
): Promise<{ room: AdminRoom }> {
  return apiRequest(`/api/admin/rooms/${roomId}`, {
    method: 'PUT',
    body: JSON.stringify({ name }),
  });
}

export async function adminReorderRooms(
  kind: RoomKind,
  roomIds: number[]
): Promise<{ ok: boolean }> {
  return apiRequest('/api/admin/rooms/reorder', {
    method: 'PUT',
    body: JSON.stringify({ kind, roomIds }),
  });
}

export async function adminCreateChatRoom(name: string): Promise<void> {
  return apiRequest('/api/admin/chat-rooms', {
    method: 'POST',
    body: JSON.stringify({ name }),
  });
}

export async function adminCreateGameRoom(
  name: string,
  options: { aiEnabled?: boolean; aiCount?: number } = {}
): Promise<void> {
  return apiRequest('/api/admin/game-rooms', {
    method: 'POST',
    body: JSON.stringify({ name, ...options }),
  });
}

export async function adminUpdateGameRoomAi(
  roomId: number,
  payload: { aiEnabled: boolean; aiCount: number }
): Promise<void> {
  return apiRequest(`/api/admin/game-rooms/${roomId}`, {
    method: 'PUT',
    body: JSON.stringify(payload),
  });
}

export async function adminStopGameRoom(roomId: number): Promise<{ ok: boolean }> {
  return apiRequest(`/api/admin/game-rooms/${roomId}/stop`, { method: 'POST' });
}

export interface SilencedPlayerEntry {
  userId: number;
  username: string;
  displayName: string;
  roomId: number;
  roomName: string;
  roomKind: RoomKind;
  silencedUntil: number | null;
  silenceReason: string | null;
  permanent: boolean;
}

export async function fetchAdminBanList(): Promise<{
  banned: User[];
  silenced: SilencedPlayerEntry[];
}> {
  return apiRequest('/api/admin/ban-list');
}

export async function adminUnsilenceUser(userId: number): Promise<{ cleared: number }> {
  return apiRequest(`/api/admin/users/${userId}/unsilence`, { method: 'POST' });
}

export async function adminDeleteChatRoom(roomId: number): Promise<void> {
  return apiRequest(`/api/admin/chat-rooms/${roomId}`, { method: 'DELETE' });
}

export async function adminDeleteGameRoom(roomId: number): Promise<void> {
  return apiRequest(`/api/admin/game-rooms/${roomId}`, { method: 'DELETE' });
}

/** @deprecated Use adminCreateChatRoom */
export async function adminCreateRoom(name: string): Promise<void> {
  return adminCreateChatRoom(name);
}

/** @deprecated Use adminDeleteChatRoom */
export async function adminDeleteRoom(roomId: number): Promise<void> {
  return adminDeleteChatRoom(roomId);
}

export async function adminUpdateUser(
  userId: number,
  payload: { displayName: string; gender?: 'male' | 'female' | ''; city: string; bio: string; username?: string }
): Promise<void> {
  return apiRequest(`/api/admin/users/${userId}`, {
    method: 'PUT',
    body: JSON.stringify(payload),
  });
}

export interface AdminBackupInfo {
  id: string;
  createdAt: string;
  sizeBytes: number;
  includeUploads: boolean;
  sizeLabel?: string;
}

export interface BackupScheduleSettings {
  enabled: boolean;
  time: string;
  includeUploads: boolean;
  keepCount: number;
  sendToTelegram: boolean;
  lastRunAt: string | null;
}

export interface TelegramBackupSettings {
  chatId: string | null;
  botConfigured: boolean;
  ready: boolean;
}

export async function fetchAdminBackups(): Promise<{ backups: AdminBackupInfo[] }> {
  return apiRequest('/api/admin/backups');
}

export async function fetchBackupSchedule(): Promise<{ schedule: BackupScheduleSettings }> {
  return apiRequest('/api/admin/backups/schedule');
}

export async function adminSaveBackupSchedule(
  schedule: Partial<
    Pick<
      BackupScheduleSettings,
      'enabled' | 'time' | 'includeUploads' | 'keepCount' | 'sendToTelegram'
    >
  >
): Promise<{ schedule: BackupScheduleSettings }> {
  return apiRequest('/api/admin/backups/schedule', {
    method: 'PUT',
    body: JSON.stringify(schedule),
  });
}

export async function adminCreateBackup(includeUploads = true): Promise<{ backup: AdminBackupInfo }> {
  return apiRequest('/api/admin/backups', {
    method: 'POST',
    body: JSON.stringify({ includeUploads }),
  });
}

export async function adminRestoreBackup(id: string): Promise<void> {
  return apiRequest(`/api/admin/backups/${encodeURIComponent(id)}/restore`, { method: 'POST' });
}

export async function adminDeleteBackup(id: string): Promise<void> {
  return apiRequest(`/api/admin/backups/${encodeURIComponent(id)}`, { method: 'DELETE' });
}

export async function fetchTelegramBackupSettings(): Promise<{ settings: TelegramBackupSettings }> {
  return apiRequest('/api/admin/backups/telegram-settings');
}

export async function adminSaveTelegramBackupSettings(
  chatId: string
): Promise<{ settings: TelegramBackupSettings }> {
  return apiRequest('/api/admin/backups/telegram-settings', {
    method: 'PUT',
    body: JSON.stringify({ chatId }),
  });
}

export async function adminSendBackupToTelegram(id: string): Promise<void> {
  return apiRequest(`/api/admin/backups/${encodeURIComponent(id)}/send-telegram`, { method: 'POST' });
}

export async function adminUploadUserAvatar(userId: number, file: File): Promise<void> {
  const form = new FormData();
  form.append('avatar', file);
  const token = localStorage.getItem('mafia_token');
  const res = await fetch(`${API_BASE}/api/admin/users/${userId}/avatar`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}` },
    body: form,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error((data as { error?: string }).error || 'Ошибка загрузки');
}

export async function adminRemoveUserAvatar(userId: number): Promise<void> {
  return apiRequest(`/api/admin/users/${userId}/avatar`, { method: 'DELETE' });
}

export async function fetchClans(): Promise<{
  clans: ClanListItem[];
  eligibility: ClanEligibility;
  createMinPosts: number;
  createMinGames: number;
}> {
  return apiRequest('/api/clans');
}

export async function fetchClan(clanId: number): Promise<{ clan: ClanDetail }> {
  return apiRequest(`/api/clans/${clanId}`);
}

export async function createClan(input: {
  name: string;
  description?: string;
  joinMode: ClanJoinMode;
}): Promise<{ clan: ClanListItem }> {
  return apiRequest('/api/clans', { method: 'POST', body: JSON.stringify(input) });
}

export async function updateClan(
  clanId: number,
  input: { description?: string; joinMode?: ClanJoinMode }
): Promise<{ clan: ClanDetail }> {
  return apiRequest(`/api/clans/${clanId}`, { method: 'PATCH', body: JSON.stringify(input) });
}

export async function uploadClanLogo(clanId: number, file: File): Promise<{ clan: ClanDetail }> {
  const form = new FormData();
  form.append('logo', file);
  return apiRequest(`/api/clans/${clanId}/logo`, { method: 'POST', body: form });
}

export async function removeClanLogo(clanId: number): Promise<{ clan: ClanDetail }> {
  return apiRequest(`/api/clans/${clanId}/logo`, { method: 'DELETE' });
}

export async function applyToClan(
  clanId: number
): Promise<{ joined: boolean; pending: boolean; clan: ClanDetail }> {
  return apiRequest(`/api/clans/${clanId}/apply`, { method: 'POST', body: '{}' });
}

export async function decideClanApplication(
  clanId: number,
  applicationId: number,
  decision: 'approve' | 'reject' | 'ban'
): Promise<{ clan: ClanDetail }> {
  return apiRequest(`/api/clans/${clanId}/applications/${applicationId}/decide`, {
    method: 'POST',
    body: JSON.stringify({ decision }),
  });
}

export async function leaveClan(clanId: number): Promise<{ ok: boolean; dissolved?: boolean }> {
  return apiRequest(`/api/clans/${clanId}/leave`, { method: 'POST', body: '{}' });
}

export async function kickClanMember(
  clanId: number,
  userId: number
): Promise<{ clan: ClanDetail }> {
  return apiRequest(`/api/clans/${clanId}/kick`, {
    method: 'POST',
    body: JSON.stringify({ userId }),
  });
}

export async function blacklistClanMember(
  clanId: number,
  userId: number
): Promise<{ clan: ClanDetail }> {
  return apiRequest(`/api/clans/${clanId}/blacklist`, {
    method: 'POST',
    body: JSON.stringify({ userId }),
  });
}

export async function removeClanBlacklistMember(
  clanId: number,
  userId: number
): Promise<{ clan: ClanDetail }> {
  return apiRequest(`/api/clans/${clanId}/blacklist/${userId}`, { method: 'DELETE' });
}

export async function clearClanChat(clanId: number): Promise<{ ok: boolean; clan: ClanDetail }> {
  return apiRequest(`/api/clans/${clanId}/clear-chat`, { method: 'POST', body: '{}' });
}

export async function transferClanLeadership(
  clanId: number,
  userId: number
): Promise<{ clan: ClanDetail }> {
  return apiRequest(`/api/clans/${clanId}/transfer`, {
    method: 'POST',
    body: JSON.stringify({ userId }),
  });
}

export async function dissolveClan(clanId: number): Promise<{ ok: boolean }> {
  return apiRequest(`/api/clans/${clanId}/dissolve`, { method: 'POST', body: '{}' });
}

export async function fetchClanChat(clanId: number): Promise<{ messages: ClanChatMessage[] }> {
  return apiRequest(`/api/clans/${clanId}/chat`);
}

export async function sendClanChat(
  clanId: number,
  text: string
): Promise<{ message: ClanChatMessage }> {
  return apiRequest(`/api/clans/${clanId}/chat`, {
    method: 'POST',
    body: JSON.stringify({ text }),
  });
}

export async function fetchClanNews(clanId: number): Promise<{ news: ClanNewsItem[] }> {
  return apiRequest(`/api/clans/${clanId}/news`);
}

export async function createClanNews(
  clanId: number,
  input: { title: string; body: string }
): Promise<{ news: ClanNewsItem }> {
  return apiRequest(`/api/clans/${clanId}/news`, {
    method: 'POST',
    body: JSON.stringify(input),
  });
}

export async function deleteClanNews(clanId: number, newsId: number): Promise<{ ok: boolean }> {
  return apiRequest(`/api/clans/${clanId}/news/${newsId}`, { method: 'DELETE' });
}
