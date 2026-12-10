"use client";

import React, { useState } from 'react';
import { Mail, MapPin, Phone, ArrowRight, MessageSquare, CheckCircle, RefreshCcw } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import SubHero from '../components/SubHero';
import { useContent } from '../context/ContentContext';


export default function ContactClient() {
  const { content } = useContent();
  if (!content || !content.contact) return null;
  const c = content.contact;
  const contactIcons = [<Mail size={24} />, <MapPin size={24} />, <Phone size={24} />];

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    subject: '',
    message: ''
  });
  const [status, setStatus] = useState<'idle' | 'submitting' | 'success' | 'error'>('idle');
  const [errorMessage, setErrorMessage] = useState('');

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setStatus('submitting');
    setErrorMessage('');
    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'same-origin',
        body: JSON.stringify({ ...formData, website: (e.currentTarget.elements.namedItem('website') as HTMLInputElement | null)?.value || '' }),
      });
      const result = await response.json();
      if (!response.ok || !result.success) throw new Error(result.message || 'Message could not be sent.');
      setStatus('success');
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : 'Message could not be sent. Please email connect@indiaeurasia.org.');
      setStatus('error');
    }
  };

  const resetForm = () => {
    setFormData({ name: '', email: '', subject: '', message: '' });
    setStatus('idle');
  };

  return (
    <div className="flex flex-col min-h-screen bg-[#F8FAFC]">
      
      <SubHero 
        title="Contact Us" 
        subtitle={c.subtitle}
        breadcrumb={[{ label: 'Contact' }]}
      />

      <section className="py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-16 items-start">
            
            {/* Contact Info Sidebar */}
            <div className="lg:col-span-5 space-y-8">
              <motion.div
                initial={{ opacity: 0, x: -30 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
              >
                <h2 className="text-[#E87722] font-black text-sm uppercase tracking-[0.3em] mb-4">Connect</h2>
                <h3 className="text-4xl font-black text-[#1B3B5F] mb-6 tracking-tight">{c.heading} <br />{c.subheading}</h3>
                <p className="text-gray-500 font-medium leading-relaxed mb-12">
                  {c.body}
                </p>
              </motion.div>

              <div className="grid grid-cols-1 gap-6">
                {c.info.map((info, idx) => (
                  <motion.a
                    key={idx}
                    href={info.href}
                    initial={{ opacity: 0, y: 10 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: idx * 0.1 }}
                    className="flex items-center p-8 transition-all group hover:bg-[#E87722]/5 border border-transparent hover:border-[#E87722]/10 rounded-3xl"
                  >
                    <div className="w-14 h-14 bg-white rounded-2xl flex items-center justify-center text-[#1B3B5F] group-hover:bg-[#E87722] group-hover:text-white transition-all mr-6 flex-shrink-0 shadow-sm group-hover:shadow-[0_0_15px_rgba(232,119,34,0.4)]">
                      {contactIcons[idx % contactIcons.length]}
                    </div>
                    <div>
                      <h4 className="text-sm font-black text-[#1B3B5F] uppercase tracking-widest mb-1 group-hover:text-[#E87722] transition-colors">{info.title}</h4>
                      <p className="text-[10px] text-gray-400 font-bold mb-1 uppercase tracking-tighter group-hover:text-gray-500">{info.desc}</p>
                      <p className="text-[#E87722] font-black">{info.value}</p>
                    </div>
                  </motion.a>
                ))}
              </div>
            </div>

            {/* Contact Form */}
            <motion.div
               initial={{ opacity: 0, y: 30 }}
               whileInView={{ opacity: 1, y: 0 }}
               viewport={{ once: true }}
               className="lg:col-span-7 p-10 md:p-16 relative overflow-hidden bg-white rounded-[3rem] shadow-2xl shadow-[#1B3B5F]/5 border border-gray-100"
             >
               <div className="absolute top-0 right-0 p-12 opacity-[0.03] pointer-events-none">
                  <MessageSquare size={200} />
               </div>

               <AnimatePresence mode="wait">
                 {status === 'success' ? (
                   <motion.div 
                     key="success"
                     initial={{ opacity: 0, scale: 0.9 }}
                     animate={{ opacity: 1, scale: 1 }}
                     exit={{ opacity: 0, scale: 0.9 }}
                     className="h-full flex flex-col items-center justify-center py-12 text-center"
                   >
                     <div className="w-24 h-24 bg-green-500 rounded-full flex items-center justify-center mb-8 shadow-xl shadow-green-500/20">
                       <CheckCircle size={48} className="text-white" />
                     </div>
                     <h3 className="text-4xl font-black text-[#1B3B5F] mb-4 tracking-tighter">Message Sent!</h3>
                     <p className="text-gray-500 font-medium mb-12 max-w-sm">
                       Thank you for reaching out. We have received your inquiry and will get back to you shortly.
                     </p>
                     <button 
                       onClick={resetForm}
                       className="group inline-flex items-center gap-3 px-8 py-4 bg-[#1B3B5F]/5 text-[#1B3B5F] rounded-2xl font-black text-[10px] uppercase tracking-[0.3em] hover:bg-[#E87722] hover:text-white transition-all shadow-sm"
                     >
                       <RefreshCcw size={16} className="group-hover:rotate-180 transition-transform duration-500" />
                       Send Another Message
                     </button>
                   </motion.div>
                 ) : (
                   <motion.div key="form" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                     <h3 className="text-4xl font-black text-[#1B3B5F] mb-12 tracking-tighter flex items-center">
                       Send a Message
                       <div className="ml-4 h-1 w-12 bg-[#E87722] rounded-full"></div>
                     </h3>
                     
                     <form className="space-y-8" onSubmit={handleSubmit}>
                       <input type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" />
                       {status === 'error' && <p role="alert" className="text-sm font-semibold text-red-600">{errorMessage}</p>}
                       <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                         <div className="space-y-3">
                           <label htmlFor="name" className="text-[10px] font-black text-[#1B3B5F]/40 uppercase tracking-[0.2em] ml-1">Full Name</label>
                           <input 
                             type="text" 
                             id="name" 
                             required
                             value={formData.name}
                             onChange={e => setFormData({ ...formData, name: e.target.value })}
                             className="w-full px-0 py-4 bg-transparent border-b-2 border-gray-100 focus:border-[#E87722] outline-none transition-all font-black text-[#1B3B5F] placeholder:text-gray-200 placeholder:font-medium disabled:opacity-50"
                             placeholder="Enter your name"
                             disabled={status === 'submitting'}
                           />
                         </div>
                         <div className="space-y-3">
                           <label htmlFor="email" className="text-[10px] font-black text-[#1B3B5F]/40 uppercase tracking-[0.2em] ml-1">Email Address</label>
                           <input 
                             type="email" 
                             id="email" 
                             required
                             value={formData.email}
                             onChange={e => setFormData({ ...formData, email: e.target.value })}
                             className="w-full px-0 py-4 bg-transparent border-b-2 border-gray-100 focus:border-[#E87722] outline-none transition-all font-black text-[#1B3B5F] placeholder:text-gray-200 placeholder:font-medium disabled:opacity-50"
                             placeholder="Enter your email"
                             disabled={status === 'submitting'}
                           />
                         </div>
                       </div>
                       
                       <div className="space-y-3">
                         <label htmlFor="subject" className="text-[10px] font-black text-[#1B3B5F]/40 uppercase tracking-[0.2em] ml-1">Subject</label>
                         <input 
                           type="text" 
                           id="subject" 
                           required
                           value={formData.subject}
                           onChange={e => setFormData({ ...formData, subject: e.target.value })}
                           className="w-full px-0 py-4 bg-transparent border-b-2 border-gray-100 focus:border-[#E87722] outline-none transition-all font-black text-[#1B3B5F] placeholder:text-gray-200 placeholder:font-medium disabled:opacity-50"
                           placeholder="Inquiry topic"
                           disabled={status === 'submitting'}
                         />
                       </div>
                       
                       <div className="space-y-3">
                         <label htmlFor="message" className="text-[10px] font-black text-[#1B3B5F]/40 uppercase tracking-[0.2em] ml-1">Your Message</label>
                         <textarea 
                           id="message" 
                           rows={4}
                           required
                           value={formData.message}
                           onChange={e => setFormData({ ...formData, message: e.target.value })}
                           className="w-full px-0 py-4 bg-transparent border-b-2 border-gray-100 focus:border-[#E87722] outline-none transition-all font-black text-[#1B3B5F] placeholder:text-gray-200 placeholder:font-medium resize-none disabled:opacity-50"
                           placeholder="How can we help you?"
                           disabled={status === 'submitting'}
                         ></textarea>
                       </div>
                       
                       <button 
                         type="submit" 
                         disabled={status === 'submitting'}
                         className="group inline-flex items-center gap-3 px-10 py-5 bg-[#1B3B5F] text-white rounded-2xl font-black text-[10px] uppercase tracking-[0.3em] shadow-xl hover:bg-[#E87722] transition-all hover:-translate-y-1 active:translate-y-0 disabled:opacity-50 disabled:hover:-translate-y-0"
                       >
                         {status === 'submitting' ? (
                           <>
                             Transmitting...
                             <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                           </>
                         ) : (
                           <>
                             Transmit Message
                             <ArrowRight size={18} className="group-hover:translate-x-2 transition-transform" />
                           </>
                         )}
                       </button>
                     </form>
                   </motion.div>
                 )}
               </AnimatePresence>
             </motion.div>

          </div>
        </div>
      </section>
    </div>
  );
}
