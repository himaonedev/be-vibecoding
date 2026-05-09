import { db } from '../../db';
import { posts, comments, likes } from '../../db/schema';
import { eq, and } from 'drizzle-orm';
import { CreatePostInput, UpdatePostInput, CreateCommentInput } from './blog.schema';
import { Role } from '../../middleware/auth';

export class BlogService {
  // CREATE POST
  static async createPost(authorId: number, inputData: CreatePostInput) {
    const [newPost] = await db.insert(posts).values({
      title: inputData.title,
      content: inputData.content,
      imagePath: inputData.imagePath,
      authorId: authorId,
    }).returning();
    
    return newPost;
  }

  // READ ALL POSTS
  static async getPosts() {
    return await db.query.posts.findMany({
      with: {
        author: {
          columns: { id: true, email: true, role: true }
        },
        likes: true,
      },
      orderBy: (posts, { desc }) => [desc(posts.createdAt)]
    });
  }

  // UPDATE POST (With Ownership check)
  static async updatePost(id: number, userId: number, role: Role, inputData: UpdatePostInput) {
    // Check ownership if not ADMIN or EDITOR
    // EDITORs can update any post. ADMINs can update any post.
    if (role === 'USER') {
      const [existingPost] = await db.select().from(posts).where(eq(posts.id, id));
      if (!existingPost) throw new Error("Post not found");
      if (existingPost.authorId !== userId) {
        throw new Error("Forbidden: You do not own this post");
      }
    }

    const [updatedPost] = await db.update(posts)
      .set({
        ...inputData,
        updatedAt: new Date()
      })
      .where(eq(posts.id, id))
      .returning();
      
    if (!updatedPost) throw new Error("Post not found");
    return updatedPost;
  }

  // DELETE POST (With Ownership check)
  static async deletePost(id: number, userId: number, role: Role) {
    // Only ADMINs can delete any post. USERs can only delete their own. EDITORs cannot delete others.
    if (role !== 'ADMIN') {
      const [existingPost] = await db.select().from(posts).where(eq(posts.id, id));
      if (!existingPost) throw new Error("Post not found");
      if (existingPost.authorId !== userId) {
        throw new Error("Forbidden: You do not own this post");
      }
    }

    const [deletedPost] = await db.delete(posts).where(eq(posts.id, id)).returning({ id: posts.id });
    if (!deletedPost) throw new Error("Post not found");
    return deletedPost;
  }

  // TOGGLE LIKE
  static async toggleLike(userId: number, postId: number) {
    // Try to delete first
    const deleted = await db.delete(likes)
      .where(and(eq(likes.userId, userId), eq(likes.postId, postId)))
      .returning({ userId: likes.userId });
      
    if (deleted.length > 0) {
      return { status: 'unliked' };
    }

    // If it wasn't deleted, it didn't exist, so insert it
    try {
      await db.insert(likes).values({ userId, postId });
      return { status: 'liked' };
    } catch (e: any) {
      if (e.code === '23505') { // Unique constraint violation (race condition)
        return { status: 'liked' };
      }
      throw e;
    }
  }

  // ADD COMMENT
  static async addComment(authorId: number, inputData: CreateCommentInput) {
    // Ensure post exists
    const [existingPost] = await db.select().from(posts).where(eq(posts.id, inputData.postId));
    if (!existingPost) throw new Error("Post not found");

    const [newComment] = await db.insert(comments).values({
      content: inputData.content,
      authorId: authorId,
      postId: inputData.postId
    }).returning();

    return newComment;
  }

  // DELETE COMMENT
  static async deleteComment(id: number, userId: number, role: Role) {
    if (role !== 'ADMIN') {
      const [existingComment] = await db.select().from(comments).where(eq(comments.id, id));
      if (!existingComment) throw new Error("Comment not found");
      if (existingComment.authorId !== userId) {
        throw new Error("Forbidden: You do not own this comment");
      }
    }

    const [deletedComment] = await db.delete(comments).where(eq(comments.id, id)).returning({ id: comments.id });
    if (!deletedComment) throw new Error("Comment not found");
    return deletedComment;
  }
}
