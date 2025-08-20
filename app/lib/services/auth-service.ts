import { User } from '../types/collections';
import { getUsersCollection } from '../database/collections';
import { v4 as uuidv4 } from 'uuid';

export class AuthService {
  static async createUser(
    userData: Omit<User, 'id' | 'createdAt' | 'updatedAt'>
  ): Promise<User> {
    const usersCollection = await getUsersCollection();

    const user: User = {
      id: uuidv4(),
      ...userData,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    await usersCollection.insertOne(user);
    return user;
  }

  static async getUserByEmail(email: string): Promise<User | null> {
    const usersCollection = await getUsersCollection();
    const user = await usersCollection.findOne({ email });
    return user as User | null;
  }

  static async getUserById(id: string): Promise<User | null> {
    const usersCollection = await getUsersCollection();
    const user = await usersCollection.findOne({ id });
    return user as User | null;
  }

  static async updateUser(
    email: string,
    updates: Partial<User>
  ): Promise<void> {
    const usersCollection = await getUsersCollection();
    await usersCollection.updateOne(
      { email },
      { $set: { ...updates, updatedAt: new Date() } }
    );
  }
}
