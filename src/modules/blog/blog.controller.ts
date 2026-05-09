import { Router, Request, Response } from 'express';
import { BlogService } from './blog.service';
import { createPostSchema, updatePostSchema, createCommentSchema } from './blog.schema';
import { z } from 'zod';
import { Role } from '../../middleware/auth';

const router = Router();

// Wrap error responses
const handleError = (res: Response, error: any) => {
  if (error instanceof z.ZodError) {
    return res.status(400).json({ message: 'Validation Error', errors: error.issues });
  }
  if (error.message.includes('Forbidden')) {
    return res.status(403).json({ message: error.message });
  }
  if (error.message.includes('not found')) {
    return res.status(404).json({ message: error.message });
  }
  return res.status(400).json({ message: error.message });
};

export const blogController = {
  createPost: async (req: Request, res: Response) => {
    try {
      const user = (req as any).user;
      const validatedData = createPostSchema.parse(req.body);
      const newPost = await BlogService.createPost(user.id, validatedData);
      res.status(201).json({ message: 'Post created', data: newPost });
    } catch (error: any) {
      handleError(res, error);
    }
  },

  getPosts: async (req: Request, res: Response) => {
    try {
      const posts = await BlogService.getPosts();
      res.json({ data: posts });
    } catch (error: any) {
      handleError(res, error);
    }
  },

  updatePost: async (req: Request, res: Response) => {
    try {
      const user = (req as any).user;
      const validatedData = updatePostSchema.parse(req.body);
      const updatedPost = await BlogService.updatePost(Number(req.params.id), user.id, user.role as Role, validatedData);
      res.json({ message: 'Post updated', data: updatedPost });
    } catch (error: any) {
      handleError(res, error);
    }
  },

  deletePost: async (req: Request, res: Response) => {
    try {
      const user = (req as any).user;
      const deletedPost = await BlogService.deletePost(Number(req.params.id), user.id, user.role as Role);
      res.json({ message: 'Post deleted', data: deletedPost });
    } catch (error: any) {
      handleError(res, error);
    }
  },

  toggleLike: async (req: Request, res: Response) => {
    try {
      const user = (req as any).user;
      const result = await BlogService.toggleLike(user.id, Number(req.params.id));
      res.json({ message: `Successfully ${result.status}` });
    } catch (error: any) {
      handleError(res, error);
    }
  },

  addComment: async (req: Request, res: Response) => {
    try {
      const user = (req as any).user;
      const validatedData = createCommentSchema.parse(req.body);
      const newComment = await BlogService.addComment(user.id, validatedData);
      res.status(201).json({ message: 'Comment added', data: newComment });
    } catch (error: any) {
      handleError(res, error);
    }
  },

  deleteComment: async (req: Request, res: Response) => {
    try {
      const user = (req as any).user;
      const deletedComment = await BlogService.deleteComment(Number(req.params.id), user.id, user.role as Role);
      res.json({ message: 'Comment deleted', data: deletedComment });
    } catch (error: any) {
      handleError(res, error);
    }
  }
};
