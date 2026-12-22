import React, { useEffect, useState } from 'react';
import { Download, Star, GitFork, Tag, AlertCircle, RefreshCw } from 'lucide-react';
import { LibraryStats } from '../types';

const fetchJson = async (url: string) => {
  try {
    // a source that does not answer must not hold back the other one (older browsers have no "AbortSignal.timeout()")
    const response = await fetch(url, { signal: AbortSignal.timeout?.(10000) });

    return response.ok ? await response.json() : null;
  } catch (e) {
    console.warn(`Could not load ${url}`, e);

    return null;
  }
};

export default function StatsGrid() {
  const [stats, setStats] = useState<LibraryStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  const fetchStats = async () => {
    setLoading(true);
    setError(false);
    // each source on its own: if one is not available, the numbers of the other one are still shown
    const [packagist, github] = await Promise.all([
      fetchJson('https://packagist.org/packages/voku/portable-utf8.json'),
      fetchJson('https://api.github.com/repos/voku/portable-utf8')
    ]);
    const versions = Object.keys(packagist?.package?.versions ?? {});

    setStats({
      downloads: packagist?.package?.downloads?.total ?? null,
      version: versions.find(v => /^[\d.]+$/.test(v)) ?? null,
      stars: github?.stargazers_count ?? null,
      forks: github?.forks_count ?? null,
      watchers: github?.subscribers_count ?? null,
      openIssues: github?.open_issues_count ?? null
    });
    setError(packagist === null || github === null);
    setLoading(false);
  };

  useEffect(() => {
    fetchStats();
  }, []);

  const formatNumber = (num: number | null | undefined) => {
    if (num === null || num === undefined) {
      return '–';
    }
    if (num >= 1000000) {
      return (num / 1000000).toFixed(1) + 'M';
    }
    if (num >= 1000) {
      return (num / 1000).toFixed(1) + 'k';
    }
    return num.toLocaleString();
  };

  return (
    <div className="w-full">
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <div>
          <h3 className="text-xl font-display font-semibold text-slate-900">Live Package Metrics</h3>
          <p className="text-sm text-slate-600">Real-time stats synced directly with GitHub and Packagist.</p>
        </div>
        <button 
          onClick={fetchStats}
          disabled={loading}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-mono rounded-lg bg-white border border-slate-300 hover:border-sky-500 text-slate-700 hover:text-sky-600 transition-all disabled:opacity-50 shadow-sm"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          {loading ? 'Syncing...' : 'Sync Now'}
        </button>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
        {/* Downloads */}
        <div className="relative group overflow-hidden bg-white border border-slate-200 rounded-2xl p-4 transition-all hover:border-slate-300 hover:shadow-md">
          <div className="absolute top-0 left-0 w-full h-[3px] bg-gradient-to-r from-sky-400 to-indigo-500" />
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-[10px] font-bold font-mono uppercase tracking-wider">Downloads</span>
            <Download className="w-4 h-4 text-sky-500" />
          </div>
          <div className="text-2xl font-bold font-display text-slate-900 tracking-tight">
            {loading ? (
              <span className="inline-block w-20 h-6 bg-slate-100 animate-pulse rounded" />
            ) : (
              formatNumber(stats?.downloads)
            )}
          </div>
          <p className="text-[10px] text-slate-400 mt-1">Total Packagist pulls</p>
        </div>

        {/* Stars */}
        <div className="relative group overflow-hidden bg-white border border-slate-200 rounded-2xl p-4 transition-all hover:border-slate-300 hover:shadow-md">
          <div className="absolute top-0 left-0 w-full h-[3px] bg-gradient-to-r from-amber-400 to-orange-500" />
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-[10px] font-bold font-mono uppercase tracking-wider">Stars</span>
            <Star className="w-4 h-4 text-amber-500 fill-amber-500/10" />
          </div>
          <div className="text-2xl font-bold font-display text-slate-900 tracking-tight">
            {loading ? (
              <span className="inline-block w-12 h-6 bg-slate-100 animate-pulse rounded" />
            ) : (
              formatNumber(stats?.stars)
            )}
          </div>
          <p className="text-[10px] text-slate-400 mt-1">Stargazers on GitHub</p>
        </div>

        {/* Current Version */}
        <div className="relative group overflow-hidden bg-white border border-slate-200 rounded-2xl p-4 transition-all hover:border-slate-300 hover:shadow-md">
          <div className="absolute top-0 left-0 w-full h-[3px] bg-gradient-to-r from-emerald-400 to-teal-500" />
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-[10px] font-bold font-mono uppercase tracking-wider">Stable</span>
            <Tag className="w-4 h-4 text-emerald-500" />
          </div>
          <div className="text-2xl font-mono font-bold text-emerald-600 tracking-tight">
            {loading ? (
              <span className="inline-block w-16 h-6 bg-slate-100 animate-pulse rounded" />
            ) : (
              stats?.version ?? '–'
            )}
          </div>
          <p className="text-[10px] text-slate-400 mt-1">Latest Composer release</p>
        </div>

        {/* Forks */}
        <div className="relative group overflow-hidden bg-white border border-slate-200 rounded-2xl p-4 transition-all hover:border-slate-300 hover:shadow-md">
          <div className="absolute top-0 left-0 w-full h-[3px] bg-gradient-to-r from-indigo-400 to-violet-500" />
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-[10px] font-bold font-mono uppercase tracking-wider">Forks</span>
            <GitFork className="w-4 h-4 text-indigo-500" />
          </div>
          <div className="text-2xl font-bold font-display text-slate-900 tracking-tight">
            {loading ? (
              <span className="inline-block w-10 h-6 bg-slate-100 animate-pulse rounded" />
            ) : (
              formatNumber(stats?.forks)
            )}
          </div>
          <p className="text-[10px] text-slate-400 mt-1">Repositories forked</p>
        </div>

        {/* Watchers */}
        <div className="relative group overflow-hidden bg-white border border-slate-200 rounded-2xl p-4 transition-all hover:border-slate-300 hover:shadow-md">
          <div className="absolute top-0 left-0 w-full h-[3px] bg-gradient-to-r from-purple-400 to-pink-500" />
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-[10px] font-bold font-mono uppercase tracking-wider">Watchers</span>
            <span className="text-xs font-mono text-purple-500">👁️</span>
          </div>
          <div className="text-2xl font-bold font-display text-slate-900 tracking-tight">
            {loading ? (
              <span className="inline-block w-10 h-6 bg-slate-100 animate-pulse rounded" />
            ) : (
              formatNumber(stats?.watchers)
            )}
          </div>
          <p className="text-[10px] text-slate-400 mt-1">People watching repo</p>
        </div>

        {/* Issues */}
        <div className="relative group overflow-hidden bg-white border border-slate-200 rounded-2xl p-4 transition-all hover:border-slate-300 hover:shadow-md">
          <div className="absolute top-0 left-0 w-full h-[3px] bg-gradient-to-r from-rose-400 to-red-500" />
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-[10px] font-bold font-mono uppercase tracking-wider">Issues</span>
            <AlertCircle className="w-4 h-4 text-rose-500" />
          </div>
          <div className="text-2xl font-bold font-display text-slate-900 tracking-tight">
            {loading ? (
              <span className="inline-block w-10 h-6 bg-slate-100 animate-pulse rounded" />
            ) : (
              formatNumber(stats?.openIssues)
            )}
          </div>
          <p className="text-[10px] text-slate-400 mt-1">Open issues on GitHub</p>
        </div>
      </div>
      
      {error && (
        <div className="mt-3 flex items-center gap-2 text-xs text-amber-800 bg-amber-50 border border-amber-200 px-3 py-2 rounded-xl">
          <span>⚠️</span>
          <span>GitHub or Packagist could not be reached (or limits the requests), so some numbers are missing.</span>
        </div>
      )}
    </div>
  );
}
