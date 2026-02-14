// Simple authentication service using localStorage
export interface User {
  id: string;
  email: string;
  name: string;
  createdAt: string;
}

class AuthService {
  private storageKey = 'cognitive_timeline_user';
  private currentUser: User | null = null;

  // Register a new user
  register(email: string, password: string, name: string): Promise<User> {
    return new Promise((resolve, reject) => {
      // Check if user already exists
      const existingUsers = this.getAllUsers();
      if (existingUsers.find(u => u.email === email)) {
        reject(new Error('User with this email already exists'));
        return;
      }

      const user: User = {
        id: `user_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        email,
        name,
        createdAt: new Date().toISOString(),
      };

      // Store user (in a real app, you'd hash the password)
      const users = [...existingUsers, { ...user, password }];
      localStorage.setItem('cognitive_timeline_users', JSON.stringify(users));
      
      this.currentUser = user;
      localStorage.setItem(this.storageKey, JSON.stringify(user));
      
      resolve(user);
    });
  }

  // Login user
  login(email: string, password: string): Promise<User> {
    return new Promise((resolve, reject) => {
      const users = this.getAllUsers();
      const userData = users.find(u => u.email === email && u.password === password);
      
      if (!userData) {
        reject(new Error('Invalid email or password'));
        return;
      }

      const user: User = {
        id: userData.id,
        email: userData.email,
        name: userData.name,
        createdAt: userData.createdAt,
      };

      this.currentUser = user;
      localStorage.setItem(this.storageKey, JSON.stringify(user));
      
      resolve(user);
    });
  }

  // Logout user
  logout(): void {
    this.currentUser = null;
    localStorage.removeItem(this.storageKey);
  }

  // Get current user
  getCurrentUser(): User | null {
    if (this.currentUser) {
      return this.currentUser;
    }

    const stored = localStorage.getItem(this.storageKey);
    if (stored) {
      this.currentUser = JSON.parse(stored);
      return this.currentUser;
    }

    return null;
  }

  // Check if user is authenticated
  isAuthenticated(): boolean {
    return this.getCurrentUser() !== null;
  }

  // Get all users (for demo purposes)
  private getAllUsers(): Array<User & { password: string }> {
    const stored = localStorage.getItem('cognitive_timeline_users');
    return stored ? JSON.parse(stored) : [];
  }
}

export const authService = new AuthService();

