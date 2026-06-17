import React from 'react';
import { NavLink } from 'react-router-dom';
import { ArrowLeft, Bell, BellOff, CheckCircle2, Target, Smile, Clock } from 'lucide-react';

// Placeholder notifications — swap for live data once the backend feed exists.
const notifications = [
  {
    id: 1,
    icon: Target,
    accent: 'text-[#8ea73e]',
    bg: 'bg-[#f0f8e3]',
    title: 'Weekly goals review',
    body: 'You have 3 goals due this week. Check in on your progress.',
    time: '2h ago',
    unread: true,
  },
  {
    id: 2,
    icon: Smile,
    accent: 'text-amber-500',
    bg: 'bg-amber-50',
    title: "Don't forget to log your mood",
    body: 'Capturing how you feel daily keeps your insights accurate.',
    time: 'Yesterday',
    unread: true,
  },
  {
    id: 3,
    icon: Clock,
    accent: 'text-blue-500',
    bg: 'bg-blue-50',
    title: 'Focus session complete',
    body: 'Great work — you logged 50 minutes of distraction-free focus.',
    time: '2 days ago',
    unread: false,
  },
];

export default function Notifications() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-[#f8fafc] via-[#f0f8e3] to-[#e4f1cd] font-sans text-slate-800 pb-20 relative overflow-hidden">

      <div className="absolute top-0 left-0 w-full h-96 bg-gradient-to-b from-white/60 to-transparent pointer-events-none z-0"></div>
      <div className="absolute -top-40 -right-40 w-96 h-96 bg-[#BED773]/20 rounded-full blur-[100px] pointer-events-none z-0"></div>

      <div className="w-full max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 mt-10 md:mt-16 relative z-10">

        <div className="mb-10 flex items-center justify-between">
          <NavLink to="/dashboard" className="w-12 h-12 bg-white/60 backdrop-blur-md rounded-2xl flex items-center justify-center shadow-sm border border-white/60 text-[#a4cc49] hover:bg-[#a4cc49] hover:text-white transition-all">
            <ArrowLeft strokeWidth={2.5} size={24} />
          </NavLink>
        </div>

        <div className="bg-white/40 backdrop-blur-xl border border-white/60 rounded-[32px] sm:rounded-[40px] shadow-[0_8px_30px_rgba(0,0,0,0.04)] overflow-hidden">

          <div className="bg-gradient-to-br from-[#c5df8b] to-[#a4cc49] px-8 py-12 sm:px-12 sm:py-14 text-center relative overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-full bg-[url('https://www.transparenttextures.com/patterns/always-grey.png')] opacity-10"></div>
            <Bell size={56} className="text-white mx-auto mb-5 opacity-90 drop-shadow-sm" />
            <h1 className="text-3xl sm:text-4xl font-black text-white drop-shadow-sm mb-2">Notifications</h1>
            <p className="text-white/80 font-bold tracking-widest uppercase text-sm">Stay on top of your day</p>
          </div>

          <div className="p-6 sm:p-8">
            {notifications.length === 0 ? (
              <div className="flex flex-col items-center text-center py-16">
                <div className="w-16 h-16 bg-[#e2eccf] rounded-full flex items-center justify-center mb-5 text-[#3d5a0f]">
                  <BellOff size={28} />
                </div>
                <h3 className="text-xl font-extrabold text-slate-800 mb-2">You're all caught up</h3>
                <p className="text-slate-500 font-medium">No new notifications right now.</p>
              </div>
            ) : (
              <div className="space-y-3">
                {notifications.map((n) => {
                  const Icon = n.icon;
                  return (
                    <div
                      key={n.id}
                      className={`flex items-start gap-4 rounded-2xl p-5 border shadow-sm transition-colors ${
                        n.unread
                          ? 'bg-white/80 border-white hover:bg-white'
                          : 'bg-white/40 border-white/60 hover:bg-white/60'
                      }`}
                    >
                      <div className={`w-11 h-11 rounded-2xl ${n.bg} ${n.accent} flex items-center justify-center shrink-0`}>
                        <Icon size={20} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-3">
                          <h3 className="font-bold text-slate-800 truncate">{n.title}</h3>
                          {n.unread && <span className="w-2.5 h-2.5 rounded-full bg-[#a4cc49] shrink-0"></span>}
                        </div>
                        <p className="text-slate-500 font-medium text-sm mt-1">{n.body}</p>
                        <span className="text-slate-400 font-semibold text-xs mt-2 inline-block uppercase tracking-wide">{n.time}</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
