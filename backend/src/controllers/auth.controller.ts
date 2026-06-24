import { Request, Response } from 'express';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { prisma } from '../config/db';
import { ResendService } from '../services/resend.service';

const Role = {
  STUDENT: 'STUDENT',
  PARENT: 'PARENT',
  CAMPUS_ADMIN: 'CAMPUS_ADMIN',
  SUPER_ADMIN: 'SUPER_ADMIN'
};

const JWT_SECRET = process.env.JWT_SECRET || 'cms_store_secret_jwt_key_2026';
const JWT_REFRESH_SECRET = process.env.JWT_REFRESH_SECRET || 'cms_store_refresh_secret_jwt_key_2026';

export class AuthController {
  /**
   * Registers a new student or parent user
   */
  static async register(req: Request, res: Response) {
    try {
      const { name, email, phone, password, role, campus } = req.body;

      if (!name || !email || !password) {
        return res.status(400).json({ message: 'Name, email, and password are required' });
      }

      const existingUser = await prisma.user.findUnique({ where: { email } });
      if (existingUser) {
        return res.status(400).json({ message: 'User with this email already exists' });
      }

      const passwordHash = await bcrypt.hash(password, 10);

      const targetRole = role === 'PARENT' ? Role.PARENT : Role.STUDENT;

      const newUser = await prisma.user.create({
        data: {
          name,
          email,
          phone,
          passwordHash,
          role: targetRole,
          campus: campus || null
        }
      });

      // Send welcome email asynchronously
      ResendService.sendWelcomeEmail(email, name).catch(console.error);

      // Create empty wishlist for new user
      await prisma.wishlist.create({
        data: { userId: newUser.id, productIds: "" }
      }).catch(console.error);

      return res.status(201).json({
        message: 'User registered successfully',
        user: {
          id: newUser.id,
          name: newUser.name,
          email: newUser.email,
          role: newUser.role,
          campus: newUser.campus
        }
      });
    } catch (error: any) {
      console.error('Registration error:', error);
      return res.status(500).json({ message: 'Registration failed', error: error.message });
    }
  }

  /**
   * Logs in a user, returning JWT and Refresh Token
   */
  static async login(req: Request, res: Response) {
    try {
      const { email, password } = req.body;

      if (!email || !password) {
        return res.status(400).json({ message: 'Email and password are required' });
      }

      const user = await prisma.user.findUnique({ where: { email } });
      if (!user) {
        return res.status(401).json({ message: 'Invalid credentials' });
      }

      const isMatch = await bcrypt.compare(password, user.passwordHash);
      if (!isMatch) {
        return res.status(401).json({ message: 'Invalid credentials' });
      }

      // Generate Access and Refresh tokens
      const accessToken = jwt.sign(
        { id: user.id, email: user.email, role: user.role, campus: user.campus },
        JWT_SECRET,
        { expiresIn: '7d' }
      );

      const refreshToken = jwt.sign(
        { id: user.id, email: user.email },
        JWT_REFRESH_SECRET,
        { expiresIn: '7d' }
      );

      // Log login event in audit logs
      await prisma.auditLog.create({
        data: {
          userId: user.id,
          action: 'USER_LOGIN',
          details: `User logged in with role: ${user.role}`,
          ipAddress: req.ip
        }
      }).catch(console.error);

      return res.status(200).json({
        message: 'Login successful',
        accessToken,
        refreshToken,
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
          role: user.role,
          campus: user.campus
        }
      });
    } catch (error: any) {
      console.error('Login error:', error);
      return res.status(500).json({ message: 'Login failed', error: error.message });
    }
  }

  /**
   * Generates new Access Token using valid Refresh Token
   */
  static async refresh(req: Request, res: Response) {
    try {
      const { refreshToken } = req.body;

      if (!refreshToken) {
        return res.status(400).json({ message: 'Refresh token is required' });
      }

      jwt.verify(refreshToken, JWT_REFRESH_SECRET, async (err: any, decoded: any) => {
        if (err) {
          return res.status(403).json({ message: 'Invalid or expired refresh token' });
        }

        const user = await prisma.user.findUnique({ where: { id: decoded.id } });
        if (!user) {
          return res.status(404).json({ message: 'User not found' });
        }

        const newAccessToken = jwt.sign(
          { id: user.id, email: user.email, role: user.role, campus: user.campus },
          JWT_SECRET,
          { expiresIn: '7d' }
        );

        return res.status(200).json({
          accessToken: newAccessToken
        });
      });
    } catch (error: any) {
      console.error('Refresh token error:', error);
      return res.status(500).json({ message: 'Refresh failed', error: error.message });
    }
  }

  /**
   * Fetch current authenticated user's profile and linked student profiles
   */
  static async getProfile(req: any, res: Response) {
    try {
      const userId = req.user.id;

      const user = await prisma.user.findUnique({
        where: { id: userId },
        include: {
          students: true,
          wishlist: true
        }
      });

      if (!user) {
        return res.status(404).json({ message: 'User not found' });
      }

      const { passwordHash, ...profileData } = user;
      return res.status(200).json({
        user: profileData
      });
    } catch (error: any) {
      console.error('Fetch profile error:', error);
      return res.status(500).json({ message: 'Failed to fetch profile', error: error.message });
    }
  }

  /**
   * Add linked student profiles for parent accounts
   */
  static async addStudentProfile(req: any, res: Response) {
    try {
      const parentId = req.user.id;
      const { name, rollNo, class: className, campus } = req.body;

      if (!name || !className || !campus) {
        return res.status(400).json({ message: 'Name, class, and campus are required' });
      }

      const parent = await prisma.user.findUnique({ where: { id: parentId } });
      if (!parent || parent.role !== Role.PARENT) {
        return res.status(403).json({ message: 'Only parent accounts can link student profiles' });
      }

      const student = await prisma.studentProfile.create({
        data: {
          parentId,
          name,
          rollNo,
          class: className,
          campus
        }
      });

      return res.status(201).json({
        message: 'Student profile linked successfully',
        student
      });
    } catch (error: any) {
      console.error('Add student profile error:', error);
      return res.status(500).json({ message: 'Failed to add student profile', error: error.message });
    }
  }
}
