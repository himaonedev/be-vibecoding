import { Request, Response, NextFunction } from 'express';

export type Role = 'ADMIN' | 'EDITOR' | 'USER' | 'GUEST';

// RBAC Matrix
const rbacMatrix: Record<Role, string[]> = {
  ADMIN: ['create:post', 'read:post', 'update:post', 'delete:post', 'create:comment', 'delete:comment'],
  EDITOR: ['create:post', 'read:post', 'update:post', 'create:comment'],
  USER: ['create:post', 'read:post', 'create:comment', 'delete:comment', 'update:post', 'delete:post'], // USER has general update/delete permissions, but Service limits it to their own posts
  GUEST: ['read:post'],
};

// Mock authentication middleware
export const mockAuth = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  // Normally: parse JWT from Authorization header
  (req as any).user = {
    id: 1, // Will be the ADMIN seeded user
    email: process.env.ADMIN_EMAIL || 'admin@vibecoding.local',
    role: 'ADMIN' as Role
  };
  
  next();
};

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

export const checkPermission = (action: string) => {
  return async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    const user = (req as any).user || { role: 'GUEST' as Role };
    const permissions = rbacMatrix[user.role as Role] || [];
    
    if (!permissions.includes(action)) {
      res.status(403).json({ message: `Forbidden: Missing permission ${action}` });
      return;
    }
    
    next();
  };
};
