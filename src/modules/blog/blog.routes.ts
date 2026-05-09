import { Router } from 'express';
import { blogController } from './blog.controller';
import { checkPermission, requireRole } from '../../middleware/auth';
import { upload, processImage } from '../../middleware/upload';

const router = Router();

// Public route (Guests can read posts)
router.get('/', checkPermission('read:post'), blogController.getPosts);

// Protected routes
router.post('/', 
  checkPermission('create:post'), 
  upload.single('image'), 
  processImage, 
  blogController.createPost
);

router.put('/:id', 
  checkPermission('update:post'), 
  upload.single('image'), 
  processImage, 
  blogController.updatePost
);

router.delete('/:id', 
  checkPermission('delete:post'), 
  blogController.deletePost
);

// Likes
router.post('/:id/like',
  checkPermission('read:post'), // Anyone who can read can toggle like (Wait, guest cannot like. Let's use requireRole for authenticated users)
  requireRole(['ADMIN', 'EDITOR', 'USER']),
  blogController.toggleLike
);

// Comments
router.post('/comments',
  checkPermission('create:comment'),
  blogController.addComment
);

router.delete('/comments/:id',
  checkPermission('delete:comment'),
  blogController.deleteComment
);

export { router as blogRoutes };
