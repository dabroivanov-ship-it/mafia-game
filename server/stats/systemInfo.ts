import os from 'os';

export interface SystemInfo {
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

export function getSystemInfo(): SystemInfo {
  const total = os.totalmem();
  const free = os.freemem();
  const used = total - free;
  const [load1, load5, load15] = os.loadavg();
  return {
    platform: os.platform(),
    arch: os.arch(),
    hostname: os.hostname(),
    nodeVersion: process.version,
    uptimeSec: Math.round(os.uptime()),
    cpus: os.cpus().length,
    loadAvg: [load1, load5, load15],
    memTotal: total,
    memFree: free,
    memUsed: used,
    memUsedPercent: total > 0 ? Math.round((used / total) * 1000) / 10 : 0,
    rss: process.memoryUsage().rss,
  };
}
