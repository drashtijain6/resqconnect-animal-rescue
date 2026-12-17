import { User } from '../models/index.js';
import { createTokens, verifyAccessToken, verifyRefreshToken } from '../utils/tokenUtils.js';
import { sendVerificationEmail, sendPasswordResetEmail, sendTwoFactorCodeEmail } from '../utils/emailService.js';
import { Op } from 'sequelize';
import speakeasy from 'speakeasy';
import bcrypt from 'bcryptjs';

// Register a new user
export const register = async (req, res) => {
  const transaction = await sequelize.transaction();
  
  try {
    const { name, email, password } = req.body;

    // Check if user already exists
    const existingUser = await User.findOne({ where: { email } });
    if (existingUser) {
      await transaction.rollback();
      return res.status(400).json({ 
        status: 'error',
        message: 'Email already in use' 
      });
    }

    // Create new user
    const user = await User.create({
      name,
      email,
      password,
      isActive: false, // User needs to verify email first
      role: 'user' // Default role
    }, { transaction });

    // Generate email verification token
    const verificationToken = user.generateEmailVerificationToken();
    await user.save({ transaction });

    // Send verification email
    await sendVerificationEmail(user, verificationToken);

    // Generate tokens
    const { accessToken, refreshToken } = createTokens({
      id: user.id,
      email: user.email,
      role: user.role
    });

    // Set refresh token in HTTP-only cookie
    res.cookie('refreshToken', refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: 7 * 24 * 60 * 60 * 1000 // 7 days
    });

    await transaction.commit();
    
    res.status(201).json({
      status: 'success',
      data: {
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
          role: user.role,
          isEmailVerified: user.isEmailVerified,
          twoFactorEnabled: user.twoFactorEnabled
        },
        accessToken,
        expiresIn: 15 * 60 // 15 minutes in seconds
      },
      message: 'Registration successful. Please check your email to verify your account.'
    });
  } catch (error) {
    await transaction.rollback();
    console.error('Registration error:', error);
    res.status(500).json({
      status: 'error',
      message: 'An error occurred during registration'
    });
  }
};

// Login user
export const login = async (req, res) => {
  try {
    const { email, password, twoFactorCode } = req.body;

    // Find user by email
    const user = await User.findOne({ where: { email } });
    
    // Check if user exists and password is correct
    if (!user || !(await user.comparePassword(password))) {
      return res.status(401).json({
        status: 'error',
        message: 'Invalid email or password'
      });
    }

    // Check if account is locked
    if (user.isLocked()) {
      return res.status(403).json({
        status: 'error',
        message: 'Account is temporarily locked. Please try again later.'
      });
    }

    // Check if email is verified
    if (!user.isEmailVerified) {
      return res.status(403).json({
        status: 'error',
        message: 'Please verify your email address before logging in.'
      });
    }

    // Handle 2FA if enabled
    if (user.twoFactorEnabled) {
      if (!twoFactorCode) {
        // Generate and send 2FA code
        const twoFactorSecret = user.twoFactorSecret || speakeasy.generateSecret().base32;
        if (!user.twoFactorSecret) {
          user.twoFactorSecret = twoFactorSecret;
          await user.save();
        }
        
        const token = speakeasy.totp({
          secret: twoFactorSecret,
          encoding: 'base32'
        });
        
        await sendTwoFactorCodeEmail(user, token);
        
        return res.status(206).json({
          status: '2fa_required',
          message: 'Two-factor authentication code sent to your email'
        });
      } else {
        // Verify 2FA code
        const verified = speakeasy.totp.verify({
          secret: user.twoFactorSecret,
          encoding: 'base32',
          token: twoFactorCode,
          window: 1
        });
        
        if (!verified) {
          return res.status(401).json({
            status: 'error',
            message: 'Invalid two-factor authentication code'
          });
        }
      }
    }

    // Generate tokens
    const { accessToken, refreshToken } = createTokens({
      id: user.id,
      email: user.email,
      role: user.role
    });

    // Update last login
    user.lastLogin = new Date();
    await user.save();

    // Set refresh token in HTTP-only cookie
    res.cookie('refreshToken', refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: 7 * 24 * 60 * 60 * 1000 // 7 days
    });

    // Provide a frontend redirect URL based on role (volunteers get the volunteer dashboard)
    const redirectUrl = user.role === 'volunteer' ? '/dashboard/volunteer' : '/dashboard';

    res.json({
      status: 'success',
      data: {
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
          role: user.role,
          isEmailVerified: user.isEmailVerified,
          twoFactorEnabled: user.twoFactorEnabled
        },
        accessToken,
        expiresIn: 15 * 60, // 15 minutes in seconds
        redirectUrl
      }
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({
      status: 'error',
      message: 'An error occurred during login'
    });
  }
};

// Refresh access token
export const refreshToken = async (req, res) => {
  try {
    const { refreshToken } = req.cookies;
    
    if (!refreshToken) {
      return res.status(401).json({
        status: 'error',
        message: 'No refresh token provided'
      });
    }

    // Verify refresh token
    const decoded = await verifyRefreshToken(refreshToken);
    
    // Find user
    const user = await User.findByPk(decoded.id);
    if (!user) {
      return res.status(401).json({
        status: 'error',
        message: 'User not found'
      });
    }

    // Generate new access token
    const { accessToken, refreshToken: newRefreshToken } = createTokens({
      id: user.id,
      email: user.email,
      role: user.role
    });

    // Set new refresh token in HTTP-only cookie
    res.cookie('refreshToken', newRefreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: 7 * 24 * 60 * 60 * 1000 // 7 days
    });

    res.json({
      status: 'success',
      data: {
        accessToken,
        expiresIn: 15 * 60 // 15 minutes in seconds
      }
    });
  } catch (error) {
    console.error('Refresh token error:', error);
    res.clearCookie('refreshToken');
    res.status(401).json({
      status: 'error',
      message: 'Invalid or expired refresh token'
    });
  }
};

// Logout user
export const logout = (req, res) => {
  res.clearCookie('refreshToken');
  res.json({
    status: 'success',
    message: 'Successfully logged out'
  });
};

// Verify email
export const verifyEmail = async (req, res) => {
  const transaction = await sequelize.transaction();
  
  try {
    const { token } = req.params;
    
    // Find user by verification token
    const user = await User.findOne({
      where: {
        emailVerificationToken: crypto
          .createHash('sha256')
          .update(token)
          .digest('hex'),
        emailVerificationExpires: { [Op.gt]: Date.now() }
      },
      transaction
    });

    if (!user) {
      await transaction.rollback();
      return res.status(400).json({
        status: 'error',
        message: 'Invalid or expired verification token'
      });
    }

    // Update user
    user.isEmailVerified = true;
    user.emailVerificationToken = null;
    user.emailVerificationExpires = null;
    user.isActive = true;
    await user.save({ transaction });

    await transaction.commit();
    
    res.json({
      status: 'success',
      message: 'Email verified successfully. You can now log in.'
    });
  } catch (error) {
    await transaction.rollback();
    console.error('Email verification error:', error);
    res.status(500).json({
      status: 'error',
      message: 'An error occurred while verifying your email'
    });
  }
};

// Forgot password
export const forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;
    
    // Find user by email
    const user = await User.findOne({ where: { email } });
    
    if (!user) {
      // Don't reveal that the email doesn't exist
      return res.json({
        status: 'success',
        message: 'If an account with that email exists, a password reset link has been sent'
      });
    }

    // Generate password reset token
    const resetToken = user.generatePasswordResetToken();
    await user.save();

    // Send password reset email
    await sendPasswordResetEmail(user, resetToken);

    res.json({
      status: 'success',
      message: 'If an account with that email exists, a password reset link has been sent'
    });
  } catch (error) {
    console.error('Forgot password error:', error);
    res.status(500).json({
      status: 'error',
      message: 'An error occurred while processing your request'
    });
  }
};

// Reset password
export const resetPassword = async (req, res) => {
  const transaction = await sequelize.transaction();
  
  try {
    const { token } = req.params;
    const { password } = req.body;
    
    // Find user by reset token
    const user = await User.findOne({
      where: {
        passwordResetToken: crypto
          .createHash('sha256')
          .update(token)
          .digest('hex'),
        passwordResetExpires: { [Op.gt]: Date.now() }
      },
      transaction
    });

    if (!user) {
      await transaction.rollback();
      return res.status(400).json({
        status: 'error',
        message: 'Invalid or expired password reset token'
      });
    }

    // Update password
    user.password = password;
    user.passwordResetToken = null;
    user.passwordResetExpires = null;
    
    // Logout all sessions by updating the password changed timestamp
    user.passwordChangedAt = Date.now();
    
    await user.save({ transaction });
    await transaction.commit();
    
    // Clear refresh token cookie
    res.clearCookie('refreshToken');
    
    res.json({
      status: 'success',
      message: 'Password reset successful. You can now log in with your new password.'
    });
  } catch (error) {
    await transaction.rollback();
    console.error('Reset password error:', error);
    res.status(500).json({
      status: 'error',
      message: 'An error occurred while resetting your password'
    });
  }
};

// Get current user
export const getMe = async (req, res) => {
  try {
    const user = await User.findByPk(req.user.id, {
      attributes: { exclude: ['password', 'twoFactorSecret'] }
    });
    
    if (!user) {
      return res.status(404).json({
        status: 'error',
        message: 'User not found'
      });
    }
    
    res.json({
      status: 'success',
      data: {
        user
      }
    });
  } catch (error) {
    console.error('Get me error:', error);
    res.status(500).json({
      status: 'error',
      message: 'An error occurred while fetching user data'
    });
  }
};

// Update password
export const updatePassword = async (req, res) => {
  const transaction = await sequelize.transaction();
  
  try {
    const { currentPassword, newPassword } = req.body;
    const user = await User.findByPk(req.user.id, { transaction });
    
    // Check if current password is correct
    if (!(await user.comparePassword(currentPassword))) {
      await transaction.rollback();
      return res.status(401).json({
        status: 'error',
        message: 'Current password is incorrect'
      });
    }
    
    // Update password
    user.password = newPassword;
    user.passwordChangedAt = Date.now();
    await user.save({ transaction });
    
    // Invalidate all refresh tokens by updating the password changed timestamp
    await transaction.commit();
    
    // Clear refresh token cookie
    res.clearCookie('refreshToken');
    
    res.json({
      status: 'success',
      message: 'Password updated successfully. Please log in again.'
    });
  } catch (error) {
    await transaction.rollback();
    console.error('Update password error:', error);
    res.status(500).json({
      status: 'error',
      message: 'An error occurred while updating your password'
    });
  }
};

// Toggle two-factor authentication
export const toggleTwoFactorAuth = async (req, res) => {
  const transaction = await sequelize.transaction();
  
  try {
    const { enable, twoFactorCode } = req.body;
    const user = await User.findByPk(req.user.id, { transaction });
    
    if (enable) {
      // Enable 2FA
      if (!user.twoFactorSecret) {
        // Generate new 2FA secret if not exists
        user.twoFactorSecret = speakeasy.generateSecret().base32;
        await user.save({ transaction });
      }
      
      // Verify 2FA code if provided
      if (twoFactorCode) {
        const verified = speakeasy.totp.verify({
          secret: user.twoFactorSecret,
          encoding: 'base32',
          token: twoFactorCode,
          window: 1
        });
        
        if (!verified) {
          await transaction.rollback();
          return res.status(400).json({
            status: 'error',
            message: 'Invalid two-factor authentication code'
          });
        }
        
        // Enable 2FA
        user.twoFactorEnabled = true;
        await user.save({ transaction });
      } else {
        // Return the 2FA setup data
        const otpauthUrl = speakeasy.otpauthURL({
          secret: user.twoFactorSecret,
          label: `NGO App:${user.email}`,
          issuer: 'NGO App'
        });
        
        await transaction.commit();
        
        return res.json({
          status: 'success',
          data: {
            twoFactorEnabled: user.twoFactorEnabled,
            twoFactorSetup: {
              secret: user.twoFactorSecret,
              otpauthUrl
            }
          },
          message: 'Scan the QR code with your authenticator app and submit the generated code to enable 2FA'
        });
      }
    } else {
      // Disable 2FA
      user.twoFactorEnabled = false;
      user.twoFactorSecret = null;
      await user.save({ transaction });
    }
    
    await transaction.commit();
    
    res.json({
      status: 'success',
      data: {
        twoFactorEnabled: user.twoFactorEnabled
      },
      message: `Two-factor authentication ${user.twoFactorEnabled ? 'enabled' : 'disabled'} successfully`
    });
  } catch (error) {
    await transaction.rollback();
    console.error('Toggle 2FA error:', error);
    res.status(500).json({
      status: 'error',
      message: 'An error occurred while updating two-factor authentication settings'
    });
  }
};
