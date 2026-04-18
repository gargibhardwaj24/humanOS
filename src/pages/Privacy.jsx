import React from 'react';
import { NavLink } from 'react-router-dom';
import { ArrowLeft, ShieldCheck, Mail, Lock, Eye, CheckCircle2, ChevronRight, Server } from 'lucide-react';

export default function Privacy() {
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
             <ShieldCheck size={64} className="text-white mx-auto mb-6 opacity-90 drop-shadow-sm" />
             <h1 className="text-3xl sm:text-5xl font-black text-white drop-shadow-sm mb-4">Privacy Policy for humanOS</h1>
             <p className="text-white/80 font-bold tracking-widest uppercase text-sm">Last updated: 13 April 2026</p>
          </div>

          <div className="p-8 sm:p-12 space-y-12">
            <p className="text-lg text-slate-600 font-medium leading-relaxed">
              <strong>humanOS</strong> (“we”, “our”, “us”) values your privacy. This Privacy Policy explains how we collect, use, and protect your personal information when you use our application.
            </p>

            <section className="space-y-6">
              <h2 className="text-2xl font-bold flex items-center gap-3 text-slate-800">
                <span className="w-10 h-10 rounded-2xl bg-[#f0f8e3] text-[#8ea73e] flex items-center justify-center shrink-0">
                  <Eye size={20} />
                </span>
                1. Information We Collect
              </h2>
              <div className="grid sm:grid-cols-2 gap-4">
                 <div className="bg-white/60 rounded-2xl p-6 border border-white/80 shadow-sm">
                   <h3 className="font-bold text-slate-700 mb-2 flex items-center gap-2">Account Information</h3>
                   <ul className="text-slate-500 font-medium text-sm space-y-2">
                     <li className="flex items-center gap-2"><CheckCircle2 size={14} className="text-[#a4cc49]"/> Email address</li>
                     <li className="flex items-center gap-2"><CheckCircle2 size={14} className="text-[#a4cc49]"/> Authentication tokens</li>
                   </ul>
                 </div>
                 <div className="bg-white/60 rounded-2xl p-6 border border-white/80 shadow-sm">
                   <h3 className="font-bold text-slate-700 mb-2 flex items-center gap-2">User Data</h3>
                   <ul className="text-slate-500 font-medium text-sm space-y-2">
                     <li className="flex items-center gap-2"><CheckCircle2 size={14} className="text-[#a4cc49]"/> Personal goals</li>
                     <li className="flex items-center gap-2"><CheckCircle2 size={14} className="text-[#a4cc49]"/> Mood entries</li>
                     <li className="flex items-center gap-2"><CheckCircle2 size={14} className="text-[#a4cc49]"/> Journal notes</li>
                     <li className="flex items-center gap-2"><CheckCircle2 size={14} className="text-[#a4cc49]"/> Focus sessions</li>
                   </ul>
                 </div>
                 <div className="bg-white/60 rounded-2xl p-6 border border-white/80 shadow-sm sm:col-span-2">
                   <h3 className="font-bold text-slate-700 mb-2 flex items-center gap-2">Technical Data</h3>
                   <ul className="text-slate-500 font-medium text-sm space-y-2 grid sm:grid-cols-2">
                     <li className="flex items-center gap-2"><CheckCircle2 size={14} className="text-[#a4cc49]"/> Browser type & version</li>
                     <li className="flex items-center gap-2"><CheckCircle2 size={14} className="text-[#a4cc49]"/> Usage data (to improve experience)</li>
                   </ul>
                 </div>
              </div>
            </section>

            <section className="space-y-6">
              <h2 className="text-2xl font-bold flex items-center gap-3 text-slate-800">
                <span className="w-10 h-10 rounded-2xl bg-[#f0f8e3] text-[#8ea73e] flex items-center justify-center shrink-0">
                  <CheckCircle2 size={20} />
                </span>
                2. How We Use Your Information
              </h2>
              <div className="bg-emerald-50/50 rounded-3xl p-6 sm:p-8 border border-emerald-100">
                <p className="text-slate-600 font-medium mb-4">We use your data to:</p>
                <ul className="grid sm:grid-cols-2 gap-4">
                  <li className="flex gap-3 text-slate-600">
                    <ChevronRight className="text-[#a4cc49] shrink-0" size={20}/> Provide and maintain the app
                  </li>
                  <li className="flex gap-3 text-slate-600">
                    <ChevronRight className="text-[#a4cc49] shrink-0" size={20}/> Enable authentication and security
                  </li>
                  <li className="flex gap-3 text-slate-600">
                    <ChevronRight className="text-[#a4cc49] shrink-0" size={20}/> Store your goals, moods, and journals
                  </li>
                  <li className="flex gap-3 text-slate-600">
                    <ChevronRight className="text-[#a4cc49] shrink-0" size={20}/> Improve user experience
                  </li>
                </ul>
                <div className="mt-8 inline-block bg-white/80 px-6 py-3 rounded-xl border border-emerald-100 shadow-sm">
                  <span className="font-bold text-emerald-700 flex items-center gap-2">
                    <ShieldCheck size={18}/> We will NEVER sell your personal data.
                  </span>
                </div>
              </div>
            </section>

            <section className="space-y-6">
              <h2 className="text-2xl font-bold flex items-center gap-3 text-slate-800">
                <span className="w-10 h-10 rounded-2xl bg-[#f0f8e3] text-[#8ea73e] flex items-center justify-center shrink-0">
                  <Lock size={20} />
                </span>
                3. Data Storage & Security
              </h2>
              <p className="text-slate-600 font-medium leading-relaxed">
                Your data is stored securely in our database. We use authentication (JWT / OAuth) to protect access to your account and take reasonable steps to prevent unauthorized access.
              </p>
            </section>

            <section className="space-y-6">
              <h2 className="text-2xl font-bold flex items-center gap-3 text-slate-800">
                <span className="w-10 h-10 rounded-2xl bg-[#f0f8e3] text-[#8ea73e] flex items-center justify-center shrink-0">
                  <Server size={20} />
                </span>
                4. Third-Party Services
              </h2>
              <p className="text-slate-600 font-medium leading-relaxed">
                We may use third-party services like Google Authentication (OAuth) and secure Database services (e.g., MongoDB). These services may collect limited data according to their own privacy policies.
              </p>
            </section>

            <section className="space-y-6">
              <h2 className="text-2xl font-bold flex items-center gap-3 text-slate-800">
                <span className="w-10 h-10 rounded-2xl bg-[#f0f8e3] text-[#8ea73e] flex items-center justify-center shrink-0">
                  <ShieldCheck size={20} />
                </span>
                5. Your Rights & Retention
              </h2>
              <p className="text-slate-600 font-medium leading-relaxed">
                We store your data as long as your account is active or needed for app functionality.
              </p>
              <p className="text-slate-600 font-medium leading-relaxed mt-2 mb-6">
                You reserve the right to:
              </p>
              <ul className="flex flex-col sm:flex-row gap-4">
                <li className="flex-1 bg-white/60 p-4 rounded-xl shadow-sm text-center font-bold text-slate-600 border border-transparent hover:border-[#c5df8b] transition-colors">Access your data</li>
                <li className="flex-1 bg-white/60 p-4 rounded-xl shadow-sm text-center font-bold text-slate-600 border border-transparent hover:border-[#c5df8b] transition-colors">Request data removal</li>
                <li className="flex-1 bg-white/60 p-4 rounded-xl shadow-sm text-center font-bold text-red-500 border border-transparent hover:border-red-200 transition-colors">Delete your account</li>
              </ul>
            </section>

            <section className="space-y-6">
              <h2 className="text-2xl font-bold flex items-center gap-3 text-slate-800">
                <span className="w-10 h-10 rounded-2xl bg-[#f0f8e3] text-[#8ea73e] flex items-center justify-center shrink-0">
                  <Eye size={20} />
                </span>
                6. Changes to This Policy
              </h2>
              <p className="text-slate-600 font-medium leading-relaxed">
                We may update this policy. Changes will be reflected with a new "Last updated" date.
              </p>
            </section>

            <section className="border-t border-slate-200 mt-12 pt-12 text-center pb-8">
              <div className="w-16 h-16 bg-[#e2eccf] rounded-full flex items-center justify-center mx-auto mb-6 text-[#3d5a0f]">
                <Mail size={28} />
              </div>
              <h3 className="text-2xl font-extrabold text-slate-800 mb-2">Have Questions?</h3>
              <p className="text-slate-500 font-medium mb-6">Reach out to us anytime for privacy-related inquiries.</p>
              <a href="mailto:gargibhardwaj2430@gmail.com" className="inline-flex items-center gap-2 bg-slate-800 text-white px-8 py-4 rounded-2xl font-bold tracking-wide hover:bg-slate-700 transition-colors shadow-md">
                gargibhardwaj2430@gmail.com
              </a>
            </section>

          </div>
        </div>
      </div>
    </div>
  );
}
