"use client";

import Link from 'next/link';
import Image from 'next/image';
import { motion, useScroll, useSpring } from 'motion/react';
import { useState } from 'react';
import { Calendar, User, ArrowLeft, Download, Share2, Printer, Clock, BookOpen, ExternalLink } from 'lucide-react';
import type { PublicationData } from '../data/siteContent';
import type { PublicationSummary } from '../data/publicationList';


type Props = {
  publication: PublicationData;
  summary?: string;
  authorPath?: string;
  citation: string;
  related: PublicationSummary[];
};

export default function PublicationDetailClient({ publication, summary, authorPath, citation, related }: Props) {
  // Shown on the page instead of a pop-up, which would block assistive tools and browser agents.
  const [notice, setNotice] = useState('');
  const copy = (text: string, done: string) =>
    navigator.clipboard.writeText(text).then(() => setNotice(done), () => setNotice('Could not copy'));
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 100,
    damping: 30,
    restDelta: 0.001
  });

  const bio = publication.authorBio;
  const authorImg = publication.authorImage;
  const hasPdf = !!publication.pdf;
  // Average 200 words a minute.
  const readingTime = Math.max(1, Math.ceil(publication.content.replace(/<[^>]*>?/gm, ' ').split(/\s+/).filter(Boolean).length / 200));

  return (
    <div className="flex flex-col min-h-screen bg-[#F4F6F8]">
      
      {/* Reading Progress Bar */}
      <motion.div
        className="fixed top-0 left-0 right-0 h-1.5 bg-[#E87722] z-[100] origin-left"
        style={{ scaleX }}
      />

      {/* Detail Header */}
      <section className="bg-[#1B3B5F] pt-20 md:pt-28 pb-10 md:pb-16 text-white relative overflow-hidden">
        <div className="absolute inset-0 opacity-10 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')]"></div>
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 relative z-50">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="mb-8 drop-shadow-lg"
          >
            <Link href="/research" className="inline-flex items-center bg-black/25 backdrop-blur-md px-4 py-2 rounded-full text-white hover:bg-black/40 transition-colors font-bold text-sm tracking-wide group border border-white/10 shadow-lg">
              <ArrowLeft size={16} className="mr-2 group-hover:-translate-x-1 transition-transform" /> BACK TO PUBLICATIONS
            </Link>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="drop-shadow-2xl"
          >
            <div className="flex items-center gap-4 mb-4">
              <span className="inline-block bg-[#E87722] text-white text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wider shadow-lg">
                {publication.type}
              </span>
              {!hasPdf && (
                <span className="flex items-center gap-1.5 text-white/60 text-[10px] font-black uppercase tracking-widest">
                  <Clock size={12} className="text-[#E87722]" /> {readingTime} min read
                </span>
              )}
            </div>
            <h1 className="text-2xl md:text-5xl lg:text-6xl font-black mb-8 md:mb-10 leading-tight text-white drop-shadow-2xl" style={{ fontFamily: 'var(--font-display)' }}>
              {publication.title}
            </h1>

            <div className="flex flex-wrap items-center gap-6 text-gray-200 text-sm font-semibold drop-shadow-md">
              <div className="flex items-center">
                <User size={16} className="mr-2 text-[#E87722]" />
                {authorPath ? (
                  <Link href={authorPath} rel="author" className="font-bold text-white underline underline-offset-4 hover:text-[#E87722]">{publication.author}</Link>
                ) : (
                  <span className="font-bold text-white">{publication.author}</span>
                )}
              </div>
              <div className="flex items-center">
                <Calendar size={16} className="mr-2 text-[#E87722]" />
                {publication.date}
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Article Content */}
      <section className="py-16 relative z-40">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-white rounded-3xl shadow-2xl overflow-hidden border border-gray-100">
            
            {/* Featured Image — use object-contain for logos/emblems, object-cover for photos */}
            <div className={`w-full relative ${hasPdf ? 'bg-white py-8 md:py-12' : 'h-64 md:h-96'}`}>
              {hasPdf ? (
                <div className="flex justify-center items-center px-8">
                  <div className="relative w-64 h-64 md:w-80 md:h-80">
                    <Image 
                      src={publication.image} 
                      alt={publication.title}
                      fill
                      priority
                      className="object-contain drop-shadow-lg"
                    />
                  </div>
                </div>
              ) : (
                <>
                  <Image 
                    src={publication.image} 
                    alt={publication.title}
                    fill
                    priority
                    className="object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent"></div>
                </>
              )}
            </div>
            
            {publication.imageRef && (
              <div className="px-8 pt-4 pb-0 flex flex-col items-end">
                <p className="text-[10px] text-gray-400 font-medium italic">
                  {publication.imageRef.startsWith('http') ? (
                    <a href={publication.imageRef} target="_blank" rel="noopener noreferrer" className="hover:text-[#E87722] transition-all underline decoration-gray-200">
                      View Image Source
                    </a>
                  ) : (
                    publication.imageRef
                  )}
                </p>
                {publication.imageFootnote && (
                  <p className="text-[10px] text-gray-500 font-bold mt-1 uppercase tracking-wider">
                    {publication.imageFootnote}
                  </p>
                )}
              </div>
            )}

            <div className="p-6 md:p-12">
              {/* Share & Actions */}
              <div className="flex justify-end gap-3 mb-10 pb-6 border-b border-gray-100">
                <span role="status" className="self-center mr-auto text-sm font-semibold text-[#1B3B5F]">{notice}</span>
                <button
                  type="button"
                  onClick={() => {
                    if (navigator.share) {
                      navigator.share({ title: publication.title, url: window.location.href }).catch(() => {});
                    } else {
                      copy(window.location.href, 'Link copied');
                    }
                  }}
                  className="p-2.5 rounded-full bg-gray-50 text-gray-500 hover:bg-[#1B3B5F] hover:text-white transition-all shadow-sm" title="Share article" aria-label="Share article"
                >
                  <Share2 size={18} />
                </button>
                <button onClick={() => window.print()} className="p-2.5 rounded-full bg-gray-50 text-gray-500 hover:bg-[#1B3B5F] hover:text-white transition-all shadow-sm" title="Print" aria-label="Print article">
                  <Printer size={18} />
                </button>
                {publication.pdf ? (
                  <a href={publication.pdf} download className="flex items-center space-x-2 px-5 py-2.5 rounded-full bg-[#1B3B5F] text-white hover:bg-[#E87722] transition-colors shadow-md font-bold text-sm">
                    <Download size={18} /> <span>PDF</span>
                  </a>
                ) : (
                  <button onClick={() => window.print()} className="flex items-center space-x-2 px-5 py-2.5 rounded-full bg-[#1B3B5F] text-white hover:bg-[#E87722] transition-colors shadow-md font-bold text-sm">
                    <Download size={18} /> <span>PDF</span>
                  </button>
                )}
              </div>

              {summary && (
                <p className="mb-10 text-lg md:text-xl text-[#1B3B5F] font-medium leading-relaxed border-l-4 border-[#E87722] pl-5">{summary}</p>
              )}

              {/* Main Text Content */}
              <div 
                className="article-body prose prose-lg prose-slate max-w-none text-gray-800 leading-relaxed"
                dangerouslySetInnerHTML={{ __html: publication.content }}
              />

              {/* PDF Viewer Section — for publications with a PDF */}
              {hasPdf && (
                <div className="mt-12">
                  {/* PDF Viewer Header */}
                  <div className="flex items-center justify-between bg-gradient-to-r from-[#1B3B5F] to-[#2a5a8f] rounded-t-2xl px-6 py-4">
                    <div className="flex items-center gap-3 text-white">
                      <BookOpen size={22} className="text-[#E87722]" />
                      <div>
                        <p className="font-bold text-sm">Read the Full Report</p>
                        <p className="text-[11px] text-white/60 font-medium">Scroll through the complete publication below</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <a 
                        href={publication.pdf} 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="flex items-center gap-1.5 px-4 py-2 bg-white/10 hover:bg-white/20 border border-white/20 rounded-lg text-white text-xs font-bold transition-all"
                      >
                        <ExternalLink size={14} /> Open in New Tab
                      </a>
                      <a 
                        href={publication.pdf} 
                        download 
                        className="flex items-center gap-1.5 px-4 py-2 bg-[#E87722] hover:bg-[#d06a1a] rounded-lg text-white text-xs font-bold transition-all shadow-md"
                      >
                        <Download size={14} /> Download PDF
                      </a>
                    </div>
                  </div>
                  
                  {/* PDF Embed */}
                  <div className="border-2 border-t-0 border-gray-200 rounded-b-2xl overflow-hidden bg-gray-100">
                    <iframe 
                      src={publication.pdf} 
                      width="100%" 
                      height="1100px"
                      style={{ border: 'none' }}
                      title={`${publication.title} — Full Report PDF`}
                    />
                  </div>
                </div>
              )}

              {/* Author Bio Section */}
              {(bio || authorImg) && (
                <div className="mt-20 pt-12 border-t border-gray-100 flex flex-col items-center md:items-start gap-8">
                   <div className="w-full">
                      <h2 className="text-[10px] font-black text-gray-400 uppercase tracking-[0.3em] mb-8 flex items-center">
                         <span className="w-8 h-[1px] bg-gray-200 mr-4"></span>
                         About the Author
                      </h2>
                   </div>
                   <div className="flex flex-col md:flex-row items-center md:items-start gap-8 w-full justify-start">
                   {authorImg && (
                     <div className="w-24 h-24 rounded-full bg-gray-200 overflow-hidden flex-shrink-0 border-4 border-white shadow-lg relative">
                        <Image 
                          src={authorImg} 
                          alt={publication.author} 
                          fill
                          className="object-cover" 
                        />
                     </div>
                   )}
                   <div className="text-center md:text-left flex-1">
                      <h3 className="text-lg font-bold text-[#1B3B5F] mb-2">
                        {authorPath ? <Link href={authorPath} className="hover:text-[#E87722]">{publication.author}</Link> : publication.author}
                      </h3>
                      {bio && (
                        <div
                          className="text-gray-600 text-sm italic leading-relaxed text-left"
                          dangerouslySetInnerHTML={{ __html: bio }}
                        />
                      )}
                   </div>
                   </div>
                </div>
              )}
            </div>
          </div>

          <aside aria-labelledby="cite-heading" className="mt-10 bg-white rounded-2xl border border-gray-100 p-6">
            <h2 id="cite-heading" className="text-sm font-bold uppercase tracking-widest text-[#1B3B5F] mb-3">Cite this article</h2>
            <p className="text-sm text-gray-700 break-words">{citation}</p>
            <button type="button" onClick={() => copy(citation, 'Citation copied')} className="mt-3 text-sm font-bold text-[#E87722] underline">
              Copy citation
            </button>
          </aside>

          {related.length > 0 && (
            <nav aria-labelledby="related-heading" className="mt-12">
              <h2 id="related-heading" className="text-2xl font-bold text-[#1B3B5F] mb-6">Related reading</h2>
              <ul className="grid gap-6 md:grid-cols-3">
                {related.map((item) => (
                  <li key={item.id}>
                    <Link href={`/research/${item.id}`} className="block h-full bg-white rounded-2xl border border-gray-100 p-6 hover:border-[#E87722] transition-colors">
                      <span className="block text-xs font-bold uppercase tracking-wider text-[#E87722]">{item.type}</span>
                      <span className="block mt-2 font-bold text-[#1B3B5F]">{item.title}</span>
                      <span className="block mt-2 text-xs text-gray-500">{item.author} · {item.date}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          )}

          {/* Bottom Navigation */}
          <div className="mt-12 text-center">
            <Link href="/research" className="inline-flex items-center justify-center px-8 py-4 bg-white text-[#1B3B5F] font-bold rounded-xl border-2 border-[#1B3B5F] hover:bg-[#1B3B5F] hover:text-white transition-all shadow-sm">
              <ArrowLeft size={18} className="mr-2" /> SEE ALL PUBLICATIONS
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}

