import React from 'react';
import { NavLink } from 'react-router-dom';
import { ArrowLeft, Scale, Mail, ShieldAlert, FileText, CheckCircle2, AlertTriangle, XOctagon } from 'lucide-react';

export default function Terms() {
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
             <Scale size={64} className="text-white mx-auto mb-6 opacity-90 drop-shadow-sm" />
             <h1 className="text-3xl sm:text-5xl font-black text-white drop-shadow-sm mb-4">Terms & Conditions</h1>
             <p className="text-white/80 font-bold tracking-widest uppercase text-sm">Last updated: 13 April 2026</p>
          </div>

          <div className="p-8 sm:p-12 space-y-12">
            <p className="text-lg text-slate-600 font-medium leading-relaxed">
              Welcome to <strong>humanOS</strong>. By accessing or using our application, you legally agree to be bound by these Terms and Conditions.
            </p>

            <section className="space-y-6">
              <h2 className="text-2xl font-bold flex items-center gap-3 text-slate-800">
                <span className="w-10 h-10 rounded-2xl bg-[#f0f8e3] text-[#8ea73e] flex items-center justify-center shrink-0">
                  <CheckCircle2 size={20} />
                </span>
                1. Use of the App
              </h2>
              <div className="bg-white/60 rounded-2xl p-6 border border-white/80 shadow-sm">
                <p className="text-slate-600 font-medium leading-relaxed">
                  You agree to use humanOS only for lawful purposes. You must not misuse the platform or attempt to access unauthorized data.
                </p>
              </div>
            </section>

            <section className="space-y-6">
              <h2 className="text-2xl font-bold flex items-center gap-3 text-slate-800">
                <span className="w-10 h-10 rounded-2xl bg-[#f0f8e3] text-[#8ea73e] flex items-center justify-center shrink-0">
                  <ShieldAlert size={20} />
                </span>
                2. User Accounts
              </h2>
              <ul className="grid sm:grid-cols-2 gap-4">
                <li className="bg-white/60 rounded-2xl p-6 border border-white/80 shadow-sm flex items-start gap-3">
                  <CheckCircle2 size={20} className="text-[#a4cc49] shrink-0 mt-0.5" />
                  <span className="text-slate-600 font-medium">You are responsible for maintaining the confidentiality of your account.</span>
                </li>
                <li className="bg-white/60 rounded-2xl p-6 border border-white/80 shadow-sm flex items-start gap-3">
                  <CheckCircle2 size={20} className="text-[#a4cc49] shrink-0 mt-0.5" />
                  <span className="text-slate-600 font-medium">You are liable for all activities performed under your account.</span>
                </li>
                <li className="bg-white/60 rounded-2xl p-6 border border-white/80 shadow-sm flex items-start gap-3 sm:col-span-2">
                  <CheckCircle2 size={20} className="text-[#a4cc49] shrink-0 mt-0.5" />
                  <span className="text-slate-600 font-medium">You must provide accurate and lawful information when registering.</span>
                </li>
              </ul>
            </section>

            <section className="space-y-6">
              <h2 className="text-2xl font-bold flex items-center gap-3 text-slate-800">
                <span className="w-10 h-10 rounded-2xl bg-[#f0f8e3] text-[#8ea73e] flex items-center justify-center shrink-0">
                  <FileText size={20} />
                </span>
                3. Intellectual Property
              </h2>
              <div className="bg-emerald-50/50 rounded-3xl p-6 sm:p-8 border border-emerald-100">
                <p className="text-slate-600 font-medium leading-relaxed">
                  All content, design, and functionality of humanOS are exclusively owned by us unless otherwise stated. <strong>You may not copy, modify, distribute, or reverse-engineer</strong> any segment of this software without explicit permission.
                </p>
              </div>
            </section>

            <section className="space-y-6">
              <h2 className="text-2xl font-bold flex items-center gap-3 text-slate-800">
                <span className="w-10 h-10 rounded-2xl bg-[#f0f8e3] text-[#8ea73e] flex items-center justify-center shrink-0">
                  <AlertTriangle size={20} />
                </span>
                4. Data Ownership & Liability
              </h2>
              <div className="grid sm:grid-cols-2 gap-4">
                 <div className="bg-white/60 rounded-2xl p-6 border border-white/80 shadow-sm">
                   <h3 className="font-bold text-slate-700 mb-2">User Data</h3>
                   <p className="text-slate-500 font-medium text-sm mb-3">You retain full ownership of your personal data. By using the app, you grant us permission to store and process your data solely to provide the intended service.</p>
                 </div>
                 <div className="bg-white/60 rounded-2xl p-6 border border-white/80 shadow-sm">
                   <h3 className="font-bold text-slate-700 mb-2">Limitation of Liability</h3>
                   <p className="text-slate-500 font-medium text-sm">humanOS is provided "as is". We are not legally responsible for data loss, service downtime, or any indirect damages resulting from app utilization.</p>
                 </div>
              </div>
            </section>

            <section className="space-y-6">
              <h2 className="text-2xl font-bold flex items-center gap-3 text-slate-800">
                <span className="w-10 h-10 rounded-2xl bg-[#f0f8e3] text-[#ed6249] flex items-center justify-center shrink-0">
                  <XOctagon size={20} className="text-[#e07460]"/>
                </span>
                5. Termination & Policy Changes
              </h2>
              <p className="text-slate-600 font-medium leading-relaxed mb-4">
                We reserve the absolute right to unconditionally suspend or terminate your account if you violate any stipulations within these terms.
              </p>
              <p className="text-slate-600 font-medium leading-relaxed">
                We may continuously update these terms at our discretion. Continued use of the humanOS platform implies you explicitly accept the modified terms.
              </p>
            </section>

            <section className="border-t border-slate-200 mt-12 pt-12 text-center pb-8">
              <div className="w-16 h-16 bg-[#e2eccf] rounded-full flex items-center justify-center mx-auto mb-6 text-[#3d5a0f]">
                <Mail size={28} />
              </div>
              <h3 className="text-2xl font-extrabold text-slate-800 mb-2">Legal Support</h3>
              <p className="text-slate-500 font-medium mb-6">Contact our team for term clarifications.</p>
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
