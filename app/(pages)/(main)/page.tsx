'use client';

import { Button } from '@/components/ui/button';
import { motion, useScroll, useTransform } from 'framer-motion';
import {
  ArrowRight,
  Cpu,
  Crown,
  Globe,
  Music,
  Play,
  Trophy,
  Users,
  Zap,
} from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';

interface CommunityStats {
  totalUsers: number;
  totalSongs: number;
  totalResults: number;
  todayStats: {
    games: number;
    sRanks: number;
    avgAccuracy: number;
    activeNow: number;
  };
}

export default function Home() {
  const containerRef = useRef<HTMLDivElement>(null);
  const { scrollY } = useScroll();
  const [stats, setStats] = useState<CommunityStats | null>(null);
  const [featuredSongs, setFeaturedSongs] = useState<any[]>([]);

  // Parallax effects
  const heroOpacity = useTransform(scrollY, [0, 400], [1, 0]);
  const heroScale = useTransform(scrollY, [0, 400], [1, 0.9]);
  const heroY = useTransform(scrollY, [0, 400], [0, 100]);

  const bgTranslate = useTransform(scrollY, [0, 1000], [0, 200]);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const response = await fetch('/api/community-stats');
        const { data } = await response.json();
        setStats(data);
      } catch (e) {
        console.error('Failed to fetch stats', e);
      }
    };

    const fetchSongs = async () => {
      try {
        const response = await fetch('/api/musics?limit=3');
        const { data } = await response.json();
        setFeaturedSongs(data);
      } catch (e) {
        console.error('Failed to fetch songs', e);
      }
    };

    fetchStats();
    fetchSongs();
  }, []);

  const formatNumber = (num: number) => {
    if (num >= 1000000) return `${(num / 1000000).toFixed(1)}M`;
    if (num >= 1000) return `${(num / 1000).toFixed(1)}K`;
    return num.toString();
  };

  return (
    <div
      ref={containerRef}
      className='relative min-h-screen text-white selection:bg-primary/30'
    >
      {/* Dynamic Animated Background */}
      <div className='fixed inset-0 overflow-hidden pointer-events-none z-0'>
        <motion.div
          style={{ y: bgTranslate }}
          className='absolute inset-0 opacity-30'
        >
          {/* Main Orbs */}
          <div className='absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-primary/40 blur-[150px] rounded-full animate-[pulse_8s_infinite]' />
          <div
            className='absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-accent/30 blur-[150px] rounded-full animate-[pulse_10s_infinite]'
            style={{ animationDelay: '-2s' }}
          />
          <div
            className='absolute top-[30%] right-[15%] w-[35%] h-[35%] bg-purple-600/20 blur-[120px] rounded-full animate-float'
            style={{ animationDelay: '-4s' }}
          />

          {/* Subtle Grid Pattern Overlay */}
          <div className="absolute inset-0 bg-[url('/grid.svg')] bg-repeat opacity-[0.03]" />
          <div className="absolute inset-0 bg-gradient-to-b from-transparent via-slate-950/50 to-slate-950" />
        </motion.div>
      </div>

      <main className='relative z-10 flex flex-col items-center pt-24 pb-40 px-4'>
        {/* Hero Section */}
        <motion.section
          style={{ opacity: heroOpacity, scale: heroScale, y: heroY }}
          className='min-h-[70vh] flex flex-col items-center justify-center text-center space-y-12 mb-20'
        >
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: "easeOut" }}
            className='space-y-8'
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: 0.2 }}
              className='inline-flex items-center gap-2.5 px-4 py-1.5 rounded-full bg-white/[0.03] border border-white/10 text-[11px] uppercase tracking-[0.3em] font-black text-primary backdrop-blur-md shadow-2xl shadow-primary/10'
            >
              <Zap size={14} className="animate-pulse fill-current" />
              THE FUTURE OF RHYTHM
            </motion.div>

            <h1 className='text-7xl md:text-[10rem] font-black leading-[0.85] tracking-[-0.04em] perspective-1000'>
              <span className="block text-white/90 drop-shadow-[0_0_30px_rgba(255,255,255,0.1)]">RHYTHM</span>
              <span className='bg-gradient-to-r from-primary via-white to-accent bg-clip-text text-transparent bg-[length:200%_auto] animate-gradient-xl drop-shadow-[0_0_50px_rgba(168,85,247,0.3)]'>
                REDEFINED
              </span>
            </h1>

            <p className='text-lg md:text-2xl text-white/40 max-w-2xl mx-auto font-medium leading-relaxed tracking-tight'>
              A transcendent fusion of precise audio analysis and <br className="hidden md:block" />
              stunning visual geometry. Pure. Immersive. Kinetic.
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5, duration: 0.8 }}
            className='flex flex-col sm:flex-row items-center justify-center gap-6 w-full max-w-md mx-auto'
          >
            <Link href='/songs' className="w-full sm:w-auto">
              <Button
                size='lg'
                className='w-full sm:w-auto h-16 px-12 rounded-2xl bg-white text-black hover:bg-white/90 text-lg font-black tracking-tight group transition-all hover:scale-105 active:scale-95 shadow-[0_20px_50px_rgba(255,255,255,0.15)]'
              >
                PLAY NOW
                <Play size={20} className='ml-3 fill-current transition-transform group-hover:scale-125 group-hover:rotate-12' />
              </Button>
            </Link>
            <Link href='/studio' className="w-full sm:w-auto">
              <Button
                size='lg'
                variant='outline'
                className='w-full sm:w-auto h-16 px-12 rounded-2xl border-white/10 bg-white/[0.02] hover:bg-white/10 text-lg font-black tracking-tight backdrop-blur-xl transition-all hover:scale-105 active:scale-95 group'
              >
                STUDIO
                <Cpu className='ml-3 text-primary transition-transform group-hover:rotate-90' />
              </Button>
            </Link>
          </motion.div>
        </motion.section>

        {/* Live System Pulse */}
        <section className='w-full max-w-6xl px-4 mb-48'>
          <motion.div
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            className='flex items-center justify-between mb-10 px-4'
          >
            <div className='flex items-center gap-3'>
              <div className='relative'>
                <div className='absolute inset-0 bg-green-500 blur-sm rounded-full animate-ping opacity-40' />
                <div className='w-2.5 h-2.5 rounded-full bg-green-500 relative z-10' />
              </div>
              <span className='text-[11px] uppercase font-black tracking-[0.4em] text-white/40'>
                Live Pulse Analytics
              </span>
            </div>
            <Link
              href='/community'
              className='group flex items-center gap-2 text-[11px] uppercase font-black tracking-[0.3em] text-white/30 hover:text-white transition-all'
            >
              Full Meta <ArrowRight size={14} className="group-hover:translate-x-1 transition-transform" />
            </Link>
          </motion.div>

          <div className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5'>
            {[
              {
                label: 'Active Now',
                value: stats?.todayStats.activeNow || 0,
                icon: Users,
                color: 'text-green-400',
                meta: 'Synchronized rhythmists',
              },
              {
                label: 'Global Beats',
                value: formatNumber(stats?.totalResults || 15000),
                icon: Zap,
                color: 'text-yellow-400',
                meta: 'Peak performance notes',
              },
              {
                label: 'Library',
                value: stats?.totalSongs || 450,
                icon: Music,
                color: 'text-blue-400',
                meta: 'Analyzed frequencies',
              },
              {
                label: 'Mastery',
                value: `${stats?.todayStats.avgAccuracy || 96}%`,
                icon: Trophy,
                color: 'text-primary',
                meta: 'Average global precision',
              },
            ].map((stat, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-50px" }}
                transition={{ delay: i * 0.1, duration: 0.6 }}
                whileHover={{ y: -8 }}
                className='relative group bg-white/[0.01] hover:bg-white/[0.04] border border-white/[0.05] p-8 rounded-[2.5rem] overflow-hidden transition-all duration-500 backdrop-blur-sm'
              >
                <div className='absolute -top-4 -right-4 p-8 opacity-5 group-hover:opacity-20 transition-all duration-700 group-hover:scale-150 group-hover:-rotate-12'>
                  <stat.icon size={80} className={stat.color} />
                </div>
                <div className='relative space-y-4'>
                  <div className={`w-10 h-10 rounded-2xl bg-white/[0.03] border border-white/5 flex items-center justify-center ${stat.color} group-hover:scale-110 transition-transform duration-500`}>
                    <stat.icon size={18} />
                  </div>
                  <div className="space-y-1">
                    <p className='text-[10px] uppercase font-black tracking-[0.2em] text-white/30'>
                      {stat.label}
                    </p>
                    <div className='text-4xl font-black leading-none tracking-tighter'>
                      {stat.value}
                    </div>
                  </div>
                  <p className='text-[10px] font-bold text-white/10 group-hover:text-white/30 transition-colors uppercase tracking-widest'>
                    {stat.meta}
                  </p>
                </div>
              </motion.div>
            ))}
          </div>
        </section>

        {/* Featured Music */}
        <section className='w-full max-w-7xl px-4 mb-48'>
          <div className='flex flex-col md:flex-row items-end justify-between mb-16 px-4 gap-6'>
            <div className='space-y-4 max-w-xl'>
              <div className='inline-block px-3 py-1 rounded-lg bg-primary/10 border border-primary/20 text-[10px] font-black tracking-[0.3em] text-primary uppercase'>
                Sonic Selection
              </div>
              <h2 className='text-5xl md:text-6xl font-black tracking-tight leading-none'>THE HOT LIST</h2>
              <p className='text-white/40 text-lg font-medium tracking-tight'>
                Hand-picked frequencies dominating the community right now. <br className="hidden md:block" />
                Pure kinetic energy, curated for precision.
              </p>
            </div>
            <Link href="/songs">
              <Button variant="ghost" className="rounded-full px-8 py-6 border border-white/5 hover:bg-white/5 text-white/40 hover:text-white font-black tracking-[0.2em] text-[11px] uppercase">
                Explore All tracks <ArrowRight size={14} className="ml-2" />
              </Button>
            </Link>
          </div>

          <div className='grid grid-cols-1 md:grid-cols-3 gap-10'>
            {featuredSongs.length > 0
              ? featuredSongs.map((song, i) => (
                <motion.div
                  key={song._id}
                  initial={{ opacity: 0, scale: 0.9 }}
                  whileInView={{ opacity: 1, scale: 1 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.15 }}
                  whileHover={{ y: -15 }}
                  className='group relative aspect-[3/4] rounded-[3rem] overflow-hidden bg-slate-900 border border-white/5 shadow-2xl transition-all duration-700'
                >
                  <div className="absolute inset-0 bg-gradient-to-br from-primary/20 via-transparent to-accent/20 opacity-0 group-hover:opacity-100 transition-opacity duration-1000" />

                  {song.coverArt ? (
                    <Image
                      src={song.coverArt}
                      alt={song.title}
                      fill
                      className='object-cover opacity-60 transition-all duration-1000 group-hover:scale-125 group-hover:opacity-90 group-hover:rotate-3'
                    />
                  ) : (
                    <div className='absolute inset-0 bg-gradient-to-br from-slate-800 to-slate-950' />
                  )}

                  <div className='absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/20 to-transparent opacity-90' />

                  <div className='absolute inset-x-0 bottom-0 p-10 space-y-6 translate-y-4 group-hover:translate-y-0 transition-transform duration-500'>
                    <div className='space-y-3'>
                      <div className='flex items-center gap-3'>
                        <span className='px-3 py-1 rounded-full bg-white/10 backdrop-blur-xl text-[9px] font-black tracking-[0.2em] text-white border border-white/10 uppercase'>
                          {song.difficulty}
                        </span>
                        <div className="w-1 h-1 rounded-full bg-white/20" />
                        <span className='text-[10px] font-black text-white/40 uppercase tracking-widest'>
                          {song.bpm} BPM
                        </span>
                      </div>
                      <div>
                        <h3 className='text-3xl font-black leading-tight tracking-tight text-white group-hover:text-primary transition-colors duration-500'>
                          {song.title}
                        </h3>
                        <p className='text-base text-white/50 font-bold uppercase tracking-widest mt-1'>
                          {song.artist}
                        </p>
                      </div>
                    </div>

                    <Link href={`/game/${song.songId}`} className="block">
                      <Button className='w-full rounded-2xl bg-white text-black hover:bg-primary hover:text-white font-black h-14 backdrop-blur-xl border border-white/10 transition-all duration-500 text-sm tracking-[0.1em]'>
                        INITIALIZE SESSION
                      </Button>
                    </Link>
                  </div>

                  {/* Top Badge Overlay */}
                  <div className="absolute top-6 right-6 px-3 py-1 rounded-full bg-black/40 backdrop-blur-xl border border-white/5 text-[9px] font-black tracking-widest text-primary uppercase opacity-0 group-hover:opacity-100 transition-all duration-500 translate-y-[-10px] group-hover:translate-y-0">
                    Trending Frequency
                  </div>
                </motion.div>
              ))
              : Array.from({ length: 3 }).map((_, i) => (
                <div
                  key={i}
                  className='aspect-[3/4] rounded-[3rem] bg-white/[0.02] border border-white/5 animate-pulse'
                />
              ))}
          </div>
        </section>

        {/* Premium CTA */}
        <section className='w-full max-w-6xl mb-40 relative px-4'>
          <motion.div
            initial={{ opacity: 0, y: 50 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className='relative overflow-hidden rounded-[4rem] bg-slate-950 border border-white/5 p-16 md:p-32 text-center'
          >
            {/* Animated Glow Backdrops */}
            <div className='absolute top-[-50%] left-[-20%] w-[100%] h-[150%] bg-primary/10 blur-[150px] -z-10 animate-pulse' />
            <div className='absolute bottom-[-50%] right-[-20%] w-[100%] h-[150%] bg-accent/10 blur-[150px] -z-10 animate-pulse' style={{ animationDelay: '1s' }} />

            <div className='space-y-12 max-w-3xl mx-auto'>
              <motion.div
                animate={{ rotate: [0, 10, -10, 0] }}
                transition={{ repeat: Infinity, duration: 8, ease: "easeInOut" }}
                className="relative inline-block"
              >
                <div className="absolute inset-0 bg-yellow-500/20 blur-2xl rounded-full" />
                <Crown
                  className='relative z-10 mx-auto text-yellow-500 drop-shadow-[0_0_20px_rgba(234,179,8,0.6)]'
                  size={72}
                />
              </motion.div>

              <div className='space-y-6'>
                <h2 className='text-5xl md:text-7xl font-black tracking-tighter leading-[0.9] perspective-1000'>
                  EXPAND YOUR <br />
                  <span className="bg-gradient-to-r from-yellow-400 via-white to-yellow-600 bg-clip-text text-transparent bg-[length:200%_auto] animate-gradient-x">RESONANCE</span>
                </h2>
                <p className='text-white/40 text-xl font-medium tracking-tight max-w-xl mx-auto'>
                  Unlock limitless uploads, artisan workstation tools, and <br className="hidden md:block" />
                  exclusive ultra-high fidelity audio tracks.
                </p>
              </div>

              <div className='flex flex-col sm:flex-row items-center justify-center gap-6'>
                <Link href='/store' className="w-full sm:w-auto">
                  <Button
                    size='lg'
                    className='w-full sm:w-auto h-16 px-16 rounded-2xl bg-white text-black hover:bg-yellow-500 hover:text-white font-black transition-all duration-500 shadow-2xl shadow-white/5 hover:scale-105'
                  >
                    GO PREMIUM
                  </Button>
                </Link>
                <Link href='/community' className="w-full sm:w-auto">
                  <Button
                    size='lg'
                    variant='ghost'
                    className='w-full sm:w-auto h-16 px-12 rounded-2xl border border-white/5 hover:bg-white/5 font-black uppercase tracking-[0.2em] text-[11px] text-white/50 hover:text-white transition-all'
                  >
                    Community Stats
                  </Button>
                </Link>
              </div>
            </div>

            {/* Subtle floating particles/decoration */}
            <div className="absolute bottom-12 left-12 w-32 h-32 border border-white/5 rounded-full opacity-20 animate-float" />
            <div className="absolute top-12 right-12 w-48 h-48 border border-white/5 rounded-full opacity-10 animate-float" style={{ animationDelay: '-3s' }} />
          </motion.div>
        </section>
      </main>

      {/* Modern Footer */}
      <footer className='relative z-10 border-t border-white/[0.03] bg-slate-950/20 backdrop-blur-xl py-20 px-8'>
        <div className='max-w-7xl mx-auto'>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-16 mb-20">
            <div className="col-span-1 md:col-span-2 space-y-8">
              <div className='flex items-center gap-4 group'>
                <div className="relative">
                  <div className="absolute inset-0 bg-primary/20 blur-md rounded-full opacity-0 group-hover:opacity-100 transition-opacity" />
                  <Image
                    src='/Rhyffy.png'
                    alt='Logo'
                    width={48}
                    height={48}
                    className='relative group-hover:scale-110 group-hover:rotate-12 transition-all duration-700'
                  />
                </div>
                <span className='text-3xl font-black tracking-[-0.05em] text-white'>RHYFFY</span>
              </div>
              <p className="text-white/30 text-lg font-medium tracking-tight max-w-sm">
                The intersection of precise engineering and rhythmic kinetic art.
                Building the next dimension of interactive audio.
              </p>
            </div>

            <div className="space-y-6">
              <h4 className="text-[11px] font-black uppercase tracking-[0.4em] text-white/20">Protocol</h4>
              <ul className="space-y-4">
                {['Songs', 'Studio', 'Community', 'Store'].map(item => (
                  <li key={item}>
                    <Link href={`/${item.toLowerCase()}`} className="text-white/40 hover:text-primary font-bold uppercase tracking-widest text-[11px] transition-colors">
                      {item}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div className="space-y-6">
              <h4 className="text-[11px] font-black uppercase tracking-[0.4em] text-white/20">Connect</h4>
              <div className='flex items-center gap-6'>
                <div className='w-12 h-12 rounded-2xl bg-white/[0.02] border border-white/5 flex items-center justify-center text-white/30 hover:bg-primary hover:text-white transition-all cursor-pointer group'>
                  <Globe size={20} className="group-hover:rotate-12 transition-transform" />
                </div>
                <div className='w-12 h-12 rounded-2xl bg-white/[0.02] border border-white/5 flex items-center justify-center text-white/30 hover:bg-accent hover:text-white transition-all cursor-pointer group'>
                  <Users size={20} className="group-hover:scale-110 transition-transform" />
                </div>
              </div>
            </div>
          </div>

          <div className="flex flex-col md:flex-row items-center justify-between pt-10 border-t border-white/[0.02] gap-6">
            <span className='text-[10px] font-black tracking-[0.4em] text-white/10 uppercase'>
              Rhyffy Interactive System &copy; 2026 / All Vectors Converged.
            </span>
            <div className='flex flex-wrap items-center justify-center md:justify-end gap-x-12 gap-y-4'>
              <Link href="/about" className="text-[10px] font-black uppercase tracking-[0.4em] text-white/10 hover:text-white transition-colors">
                About
              </Link>
              <Link href="/privacy" className="text-[10px] font-black uppercase tracking-[0.4em] text-white/10 hover:text-white transition-colors">
                Privacy
              </Link>
              <Link href="/legal" className="text-[10px] font-black uppercase tracking-[0.4em] text-white/10 hover:text-white transition-colors">
                Legal
              </Link>
              <Link href="/donate" className="text-[10px] font-black uppercase tracking-[0.4em] text-white/10 hover:text-white transition-colors">
                Donate
              </Link>
              <Link href="/contact" className="text-[10px] font-black uppercase tracking-[0.4em] text-white/10 hover:text-white transition-colors">
                Contact
              </Link>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
