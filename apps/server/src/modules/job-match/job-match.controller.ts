import { Response } from 'express';

import { AuthRequest } from '../../common/middlewares/auth.middleware.js';

import { JobMatchService } from './job-match.service.js';

export class JobMatchController {
  static async matchResume(
    req: AuthRequest,
    res: Response,
  ) {
    const {
      resumeId,
      jobDescription,
    } = req.body;

    const result =
      await JobMatchService.matchResume(
        resumeId,
        jobDescription,
        req.user!.userId,
      );

    return res.status(200).json({
      success: true,
      message:
        'Job match analysis completed',

      data: result,
    });
  }
}
