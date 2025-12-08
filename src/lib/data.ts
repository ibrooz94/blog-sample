import { supabase } from './supabase';
import type { Post, Category, Author, Tag } from '@/types/blog';

// Cache to avoid multiple fetches during build
let postsCache: Post[] | null = null;
let categoriesCache: Category[] | null = null;
let authorsCache: Author[] | null = null;

// In development, refresh cache occasionally
const isDev = import.meta.env.DEV;
const cacheTime = isDev ? 30000 : Infinity; // 30s in dev, forever in prod
let lastFetch = { posts: 0, categories: 0, authors: 0 };

export async function getAllPosts(): Promise<Post[]> {
  const now = Date.now();
  if (postsCache && (now - lastFetch.posts < cacheTime)) {
    return postsCache;
  }

  console.log('Fetching posts from Supabase...');
  const { data: posts } = await supabase
    .from('posts')
    .select(`
      *,
      authors (*),
      categories (*),
      post_tags (
        tags (*)
      )
    `)
    .eq('status', 'published')
    .order('published_at', { ascending: false });

  postsCache = (posts || []).map(post => ({
    ...post,
    author: post.authors,
    category: post.categories,
    tags: post.post_tags?.map((pt: any) => pt.tags) || []
  }));

  lastFetch.posts = now;
  return postsCache;
}

export async function getPostBySlug(slug: string): Promise<Post | null> {
  const posts = await getAllPosts();
  return posts.find(p => p.slug === slug) || null;
}

export async function getPostsByCategory(categoryId: string): Promise<Post[]> {
  const posts = await getAllPosts();
  return posts.filter(p => p.category?.id === categoryId);
}

export async function getRelatedPosts(postId: string, categoryId: string, limit = 3): Promise<Post[]> {
  const posts = await getAllPosts();
  return posts
    .filter(p => p.id !== postId && p.category?.id === categoryId)
    .slice(0, limit);
}

export async function getAllCategories(): Promise<Category[]> {
  const now = Date.now();
  if (categoriesCache && (now - lastFetch.categories < cacheTime)) {
    return categoriesCache;
  }

  console.log('Fetching categories from Supabase...');
  const { data: categories } = await supabase
    .from('categories')
    .select('*')
    .order('name');

  categoriesCache = categories || [];
  lastFetch.categories = now;
  
  return categoriesCache;
}

export async function getCategoryBySlug(slug: string): Promise<Category | null> {
  const categories = await getAllCategories();
  return categories.find(c => c.slug === slug) || null;
}

export async function getAllAuthors(): Promise<Author[]> {
  const now = Date.now();
  if (authorsCache && (now - lastFetch.authors < cacheTime)) {
    return authorsCache;
  }

  console.log('Fetching authors from Supabase...');
  const { data: authors } = await supabase
    .from('authors')
    .select('*');

  authorsCache = authors || [];
  lastFetch.authors = now;
  return authorsCache;
}

// Get post count per category (from cached data)
export async function getCategoryPostCount(categoryId: string): Promise<number> {
  const posts = await getAllPosts();
  return posts.filter(p => p.category?.id === categoryId).length;
}