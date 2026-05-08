import { Router, Request, Response } from 'express';
import { UserService } from './user.service';
import { loginBruteForceProtection } from '../../middleware/rateLimiter';
import { requireRole } from '../../middleware/auth';
import { z } from 'zod';

const router = Router();

// CREATE
router.post('/register', async (req: Request, res: Response) => {
  try {
    const newUser = await UserService.registerUser(req.body);
    res.status(201).json({ message: 'Registration successful', data: newUser });
  } catch (error: any) {
    if (error instanceof z.ZodError) {
      res.status(400).json({ message: 'Validation Error', errors: error.issues });
    } else {
      res.status(400).json({ message: error.message });
    }
  }
});

// Mock login to demonstrate exponential backoff
router.post('/login', loginBruteForceProtection, async (req: Request, res: Response) => {
  res.json({ message: 'Login flow (mock)' });
});

// READ All (Protected, requires ADMIN mock via middleware)
router.get('/', requireRole(['ADMIN']), async (req: Request, res: Response) => {
  const users = await UserService.getAllUsers();
  res.json({ data: users });
});

// READ One
router.get('/:id', async (req: Request, res: Response) => {
  try {
    const user = await UserService.getUserById(Number(req.params.id));
    res.json({ data: user });
  } catch (error: any) {
    res.status(404).json({ message: error.message });
  }
});

// UPDATE Role (Protected, requires ADMIN)
router.put('/:id/role', requireRole(['ADMIN']), async (req: Request, res: Response) => {
  try {
    const { role } = req.body;
    if (!role) {
      res.status(400).json({ message: 'Role is required' });
      return;
    }
    const updatedUser = await UserService.updateUserRole(Number(req.params.id), role);
    res.json({ message: 'Role updated successfully', data: updatedUser });
  } catch (error: any) {
    res.status(404).json({ message: error.message });
  }
});

// DELETE
router.delete('/:id', requireRole(['ADMIN']), async (req: Request, res: Response) => {
  try {
    const deletedUser = await UserService.deleteUser(Number(req.params.id));
    res.json({ message: 'User deleted successfully', data: deletedUser });
  } catch (error: any) {
    res.status(404).json({ message: error.message });
  }
});

export { router as userController };
