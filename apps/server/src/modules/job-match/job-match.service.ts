import { ResumeAnalysis } from '../../database/models/resume-analysis.model.js';

import { JobMatch } from '../../database/models/job-match.model.js';

import { Resume } from '../../database/models/resume.model.js';

import { AppError } from '../../common/errors/app-error.js';

import { compareResumeWithJob } from '../../common/utils/gemini.util.js';

export class JobMatchService {
  static async matchResume(
    resumeId: string,
    jobDescription: string,
    userId: string,
  ) {
    if (!resumeId || !jobDescription?.trim()) {
      throw new AppError(
        'A resume and job description are required',
        400,
      );
    }

    const resume = await Resume.findOne({
      _id: resumeId,
      user: userId,
    });

    if (!resume) {
      throw new AppError('Resume not found', 404);
    }

    const analysis =
      await ResumeAnalysis.findOne({
        userId,
        $or: [
          { resume: resumeId },
          { resumeUrl: resume.filePath },
        ],
      });

    if (!analysis) {
      throw new AppError(
        'Resume analysis not found',
        404,
      );
    }

    const result = await compareResumeWithJob(analysis.extractedText, jobDescription);

    const jobMatch =
      await JobMatch.create({
        resume: resumeId,

        jobDescription: jobDescription.trim(),

        matchedSkills:
          result.matchedSkills,

        missingSkills:
          result.missingSkills,

        matchScore:
          result.matchScore,
      });

    return jobMatch;
  }
}
