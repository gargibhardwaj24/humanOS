import React from 'react';
import { NavLink } from 'react-router-dom';
import { ArrowLeft, LifeBuoy, Mail, Zap, HelpCircle, Star, Target, CheckCircle2, Navigation } from 'lucide-react';

export default function Support() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-[#f8fafc] via-[#f0f8e3] to-[#e4f1cd] font-sans text-slate-800 pb-20 relative overflow-hidden">
      
      <div className="absolute top-0 left-0 w-full h-96 bg-gradient-to-b from-white/60 to-transparent pointer-events-none z-0"></div>
      <div className="absolute -top-40 -right-40 w-96 h-96 bg-[#BED773]/20 rounded-full blur-[100px] pointer-events-none z-0"></div>

      <div className="w-full max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 mt-10 md:mt-16 relative z-10">
        
        <div className="mb-10 flex items-center justify-between">
          <NavLink to="/dashboard" className="w-12 h-12 bg-white/60 backdrop-blur-md rounded-2xl flex items-center justify-center shadow-sm border border-white/60 text-[#a4cc49] hover:bg-[#a4cc49] hover:text-white transition-all">
            <ArrowLeft strokeWidth={2.5} size={24} />
          </NavLink>
        </div>

        <div className="bg-white/40 backdrop-blur-xl border border-white/60 rounded-[32px] sm:rounded-[40px] shadow-[0_8px_30px_rgba(0,0,0,0.04)] overflow-hidden">
          
          <div className="bg-gradient-to-br from-[#c5df8b] to-[#a4cc49] px-8 py-12 sm:px-12 sm:py-16 text-center relative overflow-hidden">
             <div className="absolute top-0 left-0 w-full h-full bg-[url('https://www.transparenttextures.com/patterns/always-grey.png')] opacity-10"></div>
             <LifeBuoy size={64} className="text-white mx-auto mb-6 opacity-90 drop-shadow-sm" />
             <h1 className="text-3xl sm:text-5xl font-black text-white drop-shadow-sm mb-4">Support & FAQ</h1>
             <p className="text-white/80 font-bold tracking-widest uppercase text-sm">Last updated: 13 April 2026</p>
          </div>

          <div className="p-8 sm:p-12 space-y-12">
            <p className="text-lg text-slate-600 font-medium leading-relaxed text-center max-w-2xl mx-auto">
              Welcome to <strong>humanOS Support</strong>. We're here to help you navigate issues, answer your questions, and receive feedback on your experience.
            </p>

            <section className="space-y-6">
              <h2 className="text-2xl font-bold flex items-center gap-3 text-slate-800">
                <span className="w-10 h-10 rounded-2xl bg-[#f0f8e3] text-[#8ea73e] flex items-center justify-center shrink-0">
                  <Navigation size={20} />
                </span>
                1. Getting Started
              </h2>
              <ul className="grid sm:grid-cols-3 gap-4">
                <li className="bg-white/60 rounded-2xl p-6 border border-white/80 shadow-sm flex flex-col items-center text-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-emerald-50 text-[#8ea73e] flex items-center justify-center"><CheckCircle2 size={20}/></div>
                  <span className="text-slate-600 font-medium text-sm">Sign up securely using your email or Google Auth.</span>
                </li>
                <li className="bg-white/60 rounded-2xl p-6 border border-white/80 shadow-sm flex flex-col items-center text-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-emerald-50 text-[#8ea73e] flex items-center justify-center"><CheckCircle2 size={20}/></div>
                  <span className="text-slate-600 font-medium text-sm">Navigate smoothly through the dynamic Dashboard.</span>
                </li>
                <li className="bg-white/60 rounded-2xl p-6 border border-white/80 shadow-sm flex flex-col items-center text-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-emerald-50 text-[#8ea73e] flex items-center justify-center"><CheckCircle2 size={20}/></div>
                  <span className="text-slate-600 font-medium text-sm">Access your Goals, Moods, and Focus interfaces easily.</span>
                </li>
              </ul>
            </section>

            <section className="space-y-6">
              <h2 className="text-2xl font-bold flex items-center gap-3 text-slate-800">
                <span className="w-10 h-10 rounded-2xl bg-amber-50 text-amber-500 flex items-center justify-center shrink-0">
                  <HelpCircle size={20} />
                </span>
                2. Common Issues
              </h2>
              <div className="space-y-4">
                <div className="bg-white/80 rounded-2xl p-6 border border-white shadow-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                  <div>
                     <h3 className="font-bold text-slate-800 text-lg mb-1">Login Issues</h3>
                     <p className="text-slate-500 font-medium text-sm">Ensure your email/password combo is exactly correct or authenticate via Google if previously linked.</p>
                  </div>
                </div>
                <div className="bg-white/80 rounded-2xl p-6 border border-white shadow-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                  <div>
                     <h3 className="font-bold text-slate-800 text-lg mb-1">App Not Loading</h3>
                     <p className="text-slate-500 font-medium text-sm">Refresh your browser. Ensure your internet connection is stable and DNS isn't restricted.</p>
                  </div>
                </div>
                <div className="bg-white/80 rounded-2xl p-6 border border-white shadow-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                  <div>
                     <h3 className="font-bold text-slate-800 text-lg mb-1">Data Not Saving</h3>
                     <p className="text-slate-500 font-medium text-sm">Make sure you haven't been forcefully logged out. Refresh the application to remount your session tokens.</p>
                  </div>
                </div>
              </div>
            </section>

            <section className="space-y-6">
              <h2 className="text-2xl font-bold flex items-center gap-3 text-slate-800">
                <span className="w-10 h-10 rounded-2xl bg-blue-50 text-blue-500 flex items-center justify-center shrink-0">
                  <Zap size={20} />
                </span>
                3. Feature Documentation
              </h2>
              <div className="grid sm:grid-cols-2 gap-4">
                 <div className="bg-white/60 rounded-2xl p-6 border border-white/80 shadow-sm relative overflow-hidden group hover:bg-white transition-colors">
                   <Target size={40} className="text-[#c5df8b] absolute top-4 right-4 opacity-50 group-hover:scale-110 transition-transform" />
                   <h3 className="font-bold text-slate-700 text-lg mb-2 relative z-10">Goals Setup</h3>
                   <p className="text-slate-500 font-medium text-sm relative z-10">Create hierarchical yearly, monthly, and weekly goals. Visually track map progress consistently over time.</p>
                 </div>
                 <div className="bg-white/60 rounded-2xl p-6 border border-white/80 shadow-sm relative overflow-hidden group hover:bg-white transition-colors">
                   <Zap size={40} className="text-[#c5df8b] absolute top-4 right-4 opacity-50 group-hover:scale-110 transition-transform" />
                   <h3 className="font-bold text-slate-700 text-lg mb-2 relative z-10">Focus Time</h3>
                   <p className="text-slate-500 font-medium text-sm relative z-10">Utilize the embedded deep-work timer to block off precise increments to log distraction-free output.</p>
                 </div>
                 <div className="bg-white/60 rounded-2xl p-6 border border-white/80 shadow-sm relative overflow-hidden group hover:bg-white transition-colors sm:col-span-2">
                   <Star size={40} className="text-[#c5df8b] absolute top-4 right-4 opacity-50 group-hover:scale-110 transition-transform" />
                   <h3 className="font-bold text-slate-700 text-lg mb-2 relative z-10">Mood & Journal / Vision</h3>
                   <p className="text-slate-500 font-medium text-sm relative z-10">Capture emotional metrics accurately daily and store long-term ideological aspirations effortlessly within Vision.</p>
                 </div>
              </div>
            </section>

            <section className="bg-emerald-50/50 rounded-3xl p-6 sm:p-8 border border-emerald-100 flex flex-col sm:flex-row items-center justify-between gap-6 text-center sm:text-left">
              <div>
                <h3 className="text-xl font-bold text-slate-800 mb-2">Feedback & SLAs</h3>
                <p className="text-slate-600 font-medium text-sm max-w-lg">
                  We absolutely welcome your feedback to hone humanOS! Most inquiries, bugs, or account-action requests receive a tailored response within <strong>24–48 hours</strong>.
                </p>
              </div>
            </section>

            <section className="border-t border-slate-200 mt-12 pt-12 text-center pb-8">
              <div className="w-16 h-16 bg-[#e2eccf] rounded-full flex items-center justify-center mx-auto mb-6 text-[#3d5a0f]">
                <Mail size={28} />
              </div>
              <h3 className="text-2xl font-extrabold text-slate-800 mb-2">Still Stuck?</h3>
              <p className="text-slate-500 font-medium mb-6">Contact us immediately to resolve the block.</p>
              <a href="mailto:gargibhardwaj2430@gmail.com" className="inline-flex items-center gap-2 bg-[#a4cc49] text-white px-8 py-4 rounded-2xl font-bold tracking-wide hover:bg-[#8ea73e] transition-colors shadow-md shadow-[#a4cc49]/20">
                gargibhardwaj2430@gmail.com
              </a>
            </section>

          </div>
        </div>
      </div>
    </div>
  );
}
