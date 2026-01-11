import { ObjectId } from 'mongodb';

export interface AdminUser {
  _id?: string | ObjectId;
  email: string;
  name?: string;
  role: 'admin' | 'moderator' | 'curator';
  permissions?: string[];
  createdAt: Date;
  updatedAt: Date;
  isActive: boolean;
  lastLoginAt?: Date;
  createdBy?: string;
}

export interface AdminUserUpdate {
  role?: 'admin' | 'moderator' | 'curator';
  permissions?: string[];
  isActive?: boolean;
}
