export interface Author {
  id: string;
  name: string;
  slug: string;
  bio?: string;
  avatar_url?: string;
  role?: string;
  email?: string;
  twitter?: string;
  linkedin?: string;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  description?: string;
  color: string;
}

export interface Tag {
  id: string;
  name: string;
  slug: string;
}

export interface Post {
  id: string;
  title: string;
  slug: string;
  excerpt?: string;
  content: string;
  featured_image?: string;
  author?: Author;
  category?: Category;
  tags?: Tag[];
  status: 'draft' | 'published' | 'archived';
  published_at?: string;
  read_time?: number;
  views: number;
  seo_title?: string;
  seo_description?: string;
  created_at: string;
  updated_at: string;
}

export interface BlogCardProps {
  post: Post;
  featured?: boolean;
}

export interface PaginationProps {
  currentPage: number;
  totalPages: number;
  baseUrl: string;
}