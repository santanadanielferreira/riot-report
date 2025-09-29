import { Request, Response, NextFunction } from 'express';

const logger = (req: Request, _res: Response, next: NextFunction): void => {
  const timestamp = new Date().toISOString();
  const method = req.method;
  const url = req.originalUrl;
  const ip = req.ip || req.connection.remoteAddress;

  // Log the request
  console.log(`[${timestamp}] ${method} ${url} - ${ip}`);

  // Continue to next middleware
  next();
};

export default logger;