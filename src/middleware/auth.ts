import { Request, Response, NextFunction } from 'express';

// Mock authentication middleware
export const mockAuth = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  // Normally: parse JWT from Authorization header
  (req as any).user = {
    id: 1,
    email: 'test@example.com',
    role: 'USER' // change to ADMIN to test admin routes if needed
  };
  
  next();
};

// RBAC Middleware
export const requireRole = (allowedRoles: string[]) => {
  return async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    const user = (req as any).user; 
    
    if (!user || !allowedRoles.includes(user.role)) {
      res.status(403).json({ message: 'Forbidden: Insufficient privileges' });
      return;
    }
    
    next();
  };
};
