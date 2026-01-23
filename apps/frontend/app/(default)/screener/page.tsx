'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { ResumeUploadDialog } from '@/components/dashboard/resume-upload-dialog';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { fetchResume, fetchResumeList, uploadJobDescriptions } from '@/lib/api/resume';
import { calculateMatchStats, extractKeywords } from '@/lib/utils/keyword-matcher';

export default function ResumeScreenerPage() {
  const cardBaseClass = 'bg-[#F0F0E8] p-6 md:p-8 aspect-square h-full relative flex flex-col';
  const interactiveCardClass = `${cardBaseClass} transition-all duration-200 ease-in-out hover:-translate-y-1 hover:-translate-x-1 hover:shadow-[6px_6px_0px_0px_#000000] cursor-pointer group hover:bg-blue-700 hover:text-[#F0F0E8]`;
  const [isJobDialogOpen, setIsJobDialogOpen] = useState(false);
  const [jobDescription, setJobDescription] = useState('');
  const [keywordsInput, setKeywordsInput] = useState('');
  const [jobFeedback, setJobFeedback] = useState<string | null>(null);
  const [isSubmittingJob, setIsSubmittingJob] = useState(false);
  const [isScreening, setIsScreening] = useState(false);
  const [screeningError, setScreeningError] = useState<string | null>(null);
  const [screeningResults, setScreeningResults] = useState<
    Array<{
      resumeId: string;
      filename: string;
      matchPercentage: number;
      matchedKeywords: number;
      totalKeywords: number;
    }>
  >([]);

  const screeningKeywords = useMemo(() => {
    const combined = [jobDescription, keywordsInput].filter(Boolean).join(' ');
    return extractKeywords(combined);
  }, [jobDescription, keywordsInput]);

  useEffect(() => {
    const savedJob = localStorage.getItem('screener_job_description') || '';
    const savedKeywords = localStorage.getItem('screener_keywords') || '';
    if (savedJob) setJobDescription(savedJob);
    if (savedKeywords) setKeywordsInput(savedKeywords);
  }, []);

  useEffect(() => {
    localStorage.setItem('screener_job_description', jobDescription);
  }, [jobDescription]);

  useEffect(() => {
    localStorage.setItem('screener_keywords', keywordsInput);
  }, [keywordsInput]);

  const handleJobSubmit = async () => {
    if (!jobDescription.trim()) {
      setJobFeedback('Please add a job description before uploading.');
      return;
    }

    setIsSubmittingJob(true);
    setJobFeedback(null);
    try {
      await uploadJobDescriptions([jobDescription.trim()], '');
      setJobFeedback('Job description saved.');
      setTimeout(() => {
        setIsJobDialogOpen(false);
        setJobFeedback(null);
      }, 900);
    } catch (error) {
      console.error('Failed to upload job description:', error);
      setJobFeedback('Upload failed. Please try again.');
    } finally {
      setIsSubmittingJob(false);
    }
  };

  const buildResumeText = (resume: Awaited<ReturnType<typeof fetchResume>>) => {
    const parts: string[] = [];

    if (resume.processed_resume) {
      const data = resume.processed_resume;
      if (data.summary) parts.push(data.summary);
      data.workExperience?.forEach((exp) => {
        if (exp.title) parts.push(exp.title);
        if (exp.company) parts.push(exp.company);
        exp.description?.forEach((d) => parts.push(d));
      });
      data.education?.forEach((edu) => {
        if (edu.degree) parts.push(edu.degree);
        if (edu.institution) parts.push(edu.institution);
      });
      data.personalProjects?.forEach((proj) => {
        if (proj.name) parts.push(proj.name);
        if (proj.role) parts.push(proj.role);
        proj.description?.forEach((d) => parts.push(d));
      });
      if (data.additional) {
        data.additional.technicalSkills?.forEach((s) => parts.push(s));
        data.additional.languages?.forEach((l) => parts.push(l));
        data.additional.certificationsTraining?.forEach((c) => parts.push(c));
        data.additional.awards?.forEach((a) => parts.push(a));
      }
    } else if (resume.raw_resume?.content) {
      parts.push(resume.raw_resume.content);
    }

    return parts.join(' ');
  };

  const runScreening = async () => {
    if (!jobDescription.trim() && !keywordsInput.trim()) {
      setScreeningError('Add a job description or keywords before screening.');
      return;
    }

    setIsScreening(true);
    setScreeningError(null);
    try {
      const resumes = await fetchResumeList(true);
      if (!resumes.length) {
        setScreeningResults([]);
        setScreeningError('No resumes found. Upload resumes to start screening.');
        return;
      }

      const results = await Promise.all(
        resumes.map(async (resume) => {
          const data = await fetchResume(resume.resume_id);
          const resumeText = buildResumeText(data);
          const stats = calculateMatchStats(resumeText, screeningKeywords);
          return {
            resumeId: resume.resume_id,
            filename: resume.filename || 'Untitled Resume',
            matchPercentage: stats.matchPercentage,
            matchedKeywords: stats.matchCount,
            totalKeywords: stats.totalKeywords,
          };
        })
      );

      results.sort((a, b) => b.matchPercentage - a.matchPercentage);
      setScreeningResults(results);
    } catch (error) {
      console.error('Screening failed:', error);
      setScreeningError('Screening failed. Please try again.');
    } finally {
      setIsScreening(false);
    }
  };

  return (
    <div
      className="min-h-screen w-full bg-[#F0F0E8] flex justify-center items-start py-12 px-4 md:px-8"
      style={{
        backgroundImage:
          'linear-gradient(rgba(29, 78, 216, 0.1) 1px, transparent 1px), linear-gradient(90deg, rgba(29, 78, 216, 0.1) 1px, transparent 1px)',
        backgroundSize: '40px 40px',
      }}
    >
      <div className="w-full max-w-[86rem] border border-black bg-[#F0F0E8] shadow-[8px_8px_0px_0px_rgba(0,0,0,0.1)]">
        <div className="border-b border-black p-8 md:p-12">
          <h1 className="font-serif text-5xl md:text-7xl text-black tracking-tight leading-[0.95]">
            RESUME SCREENER
          </h1>
          <p className="mt-6 text-sm font-mono text-blue-700 uppercase tracking-wide max-w-md font-bold">
            {'// SELECT MODULE'}
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 bg-black gap-[1px] border-b border-black">
          <ResumeUploadDialog
            multiple
            maxFiles={50}
            title="Upload Resumes"
            onUploadComplete={() => {}}
            trigger={
              <div className={interactiveCardClass}>
                <div className="flex-1 flex flex-col justify-between pointer-events-none">
                  <div className="w-14 h-14 border-2 border-current flex items-center justify-center mb-4">
                    <span className="text-2xl leading-none relative top-[-2px]">+</span>
                  </div>
                  <div>
                    <h3 className="font-mono text-xl font-bold uppercase">Upload Resumes</h3>
                    <p className="font-mono text-xs mt-2 opacity-60 group-hover:opacity-100">
                      {'// Initialize Sequence'}
                    </p>
                  </div>
                </div>
              </div>
            }
          />

          <Dialog open={isJobDialogOpen} onOpenChange={setIsJobDialogOpen}>
            <DialogTrigger asChild>
              <div className={interactiveCardClass}>
                <div className="flex-1 flex flex-col justify-between pointer-events-none">
                  <div className="w-14 h-14 border-2 border-current flex items-center justify-center mb-4">
                    <span className="text-2xl leading-none relative top-[-2px]">+</span>
                  </div>
                  <div>
                    <h3 className="font-mono text-xl font-bold uppercase">
                      Upload Job Description and Keywords
                    </h3>
                    <p className="font-mono text-xs mt-2 opacity-60 group-hover:opacity-100">
                      {'// Initialize Sequence'}
                    </p>
                  </div>
                </div>
              </div>
            </DialogTrigger>
            <DialogContent className="p-0 gap-0">
              <DialogHeader className="p-6 pb-4">
                <DialogTitle className="font-serif text-xl font-bold uppercase tracking-tight">
                  Upload Job Description
                </DialogTitle>
                <DialogDescription className="font-mono text-xs text-gray-600 mt-2">
                  Paste a job description to start screening resumes.
                </DialogDescription>
              </DialogHeader>
              <div className="px-6 pb-6">
                <label className="block font-mono text-xs uppercase tracking-wide text-gray-700 mb-2">
                  Job Description
                </label>
                <textarea
                  value={jobDescription}
                  onChange={(event) => setJobDescription(event.target.value)}
                  className="w-full min-h-[160px] border border-black bg-white p-3 font-mono text-sm outline-none focus:ring-2 focus:ring-blue-700"
                  placeholder="Paste job description here..."
                />
                <label className="block font-mono text-xs uppercase tracking-wide text-gray-700 mt-4 mb-2">
                  Keywords (optional)
                </label>
                <input
                  value={keywordsInput}
                  onChange={(event) => setKeywordsInput(event.target.value)}
                  className="w-full border border-black bg-white p-3 font-mono text-sm outline-none focus:ring-2 focus:ring-blue-700"
                  placeholder="e.g., React, TypeScript, SQL"
                />
                {jobFeedback && (
                  <p className="mt-3 font-mono text-xs text-red-600">{jobFeedback}</p>
                )}
              </div>
              <DialogFooter className="p-4 bg-[#E5E5E0] border-t border-black flex-row justify-end gap-3">
                <Button
                  variant="outline"
                  onClick={() => setIsJobDialogOpen(false)}
                  className="rounded-none border-black"
                >
                  Cancel
                </Button>
                <Button
                  onClick={handleJobSubmit}
                  className="rounded-none"
                  disabled={isSubmittingJob}
                >
                  {isSubmittingJob ? 'Uploading...' : 'Upload'}
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>

          <div className={cardBaseClass}>
            <div className="flex-1 flex items-center justify-center text-blue-700">
              <div className="w-20 h-20 border-2 border-black bg-blue-700 text-white flex items-center justify-center">
                <span className="text-2xl">+</span>
              </div>
            </div>
          </div>

          {Array.from({ length: 2 }).map((_, index) => (
            <div
              key={`screener-filler-${index}`}
              className="hidden lg:block bg-[#E5E5E0] aspect-square h-full opacity-70 pointer-events-none"
            ></div>
          ))}
        </div>

        <div className="border-b border-black bg-[#F0F0E8] p-6 md:p-8">
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div>
              <h2 className="font-serif text-2xl md:text-3xl text-black tracking-tight">
                Screening Results
              </h2>
              <p className="mt-2 text-xs font-mono text-blue-700 uppercase tracking-wide font-bold">
                {'// Match resumes to job description keywords'}
              </p>
            </div>
            <Button
              onClick={runScreening}
              className="rounded-none border-2 border-black bg-blue-700 text-white shadow-[4px_4px_0px_0px_#000000] hover:bg-blue-800 hover:translate-y-[2px] hover:translate-x-[2px] hover:shadow-none transition-all"
              disabled={isScreening}
            >
              {isScreening ? 'Screening...' : 'Run Screening'}
            </Button>
          </div>

          {screeningError && (
            <div className="mt-4 border border-red-300 bg-red-50 px-4 py-3 font-mono text-xs text-red-700">
              {screeningError}
            </div>
          )}

          <div className="mt-6 overflow-hidden border border-black">
            <div className="grid grid-cols-4 gap-px bg-black text-xs font-mono uppercase tracking-wide">
              {['Rank', 'Resume', 'Match', 'Matched Keywords'].map((label) => (
                <div key={label} className="bg-[#E5E5E0] px-3 py-2 text-blue-700 font-bold">
                  {label}
                </div>
              ))}
            </div>
            {screeningResults.length === 0 ? (
              <div className="px-4 py-6 text-xs font-mono text-gray-600 bg-white">
                No screening results yet. Upload resumes and run screening.
              </div>
            ) : (
              screeningResults.map((result, index) => (
                <div
                  key={result.resumeId}
                  className="grid grid-cols-4 gap-px bg-black text-sm"
                >
                  <div className="bg-white px-3 py-3 font-mono text-xs">{index + 1}</div>
                  <div className="bg-white px-3 py-3 font-mono text-xs uppercase">
                    {result.filename}
                  </div>
                  <div className="bg-white px-3 py-3 font-mono text-xs">
                    {result.matchPercentage}%
                  </div>
                  <div className="bg-white px-3 py-3 font-mono text-xs">
                    {result.matchedKeywords}/{result.totalKeywords}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="p-4 bg-[#F0F0E8] flex justify-between items-center font-mono text-xs text-blue-700 border-t border-black">
          <div className="flex items-center gap-2">
            <img src="/logo.svg" alt="Resume Matcher and Screener" className="w-5 h-5" />
            <span className="uppercase font-bold">Resume Matcher and Screener</span>
          </div>
          <div className="flex items-center gap-4">
            <Link
              href="/dashboard"
              className="border border-black px-4 py-2 uppercase font-bold tracking-wide shadow-[2px_2px_0px_0px_#000000] hover:translate-y-[1px] hover:translate-x-[1px] hover:shadow-none transition-all min-w-[120px] text-center"
            >
              Dashboard
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
