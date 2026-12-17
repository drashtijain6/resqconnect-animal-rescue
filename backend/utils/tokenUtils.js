import jwt from 'jsonwebtoken';
import { promisify } from 'util';
import crypto from 'crypto';

const sign = promisify(jwt.sign);
const verify = promisify(jwt.verify);

// Token types
export const TOKEN_TYPES = {
  ACCESS: 'access',
  REFRESH: 'refresh',
  PASSWORD_RESET: 'password_reset',
  EMAIL_VERIFICATION: 'email_verification',
  TWO_FACTOR: 'two_factor'
};

// Token expiration times (in seconds)
const TOKEN_EXPIRATION = {
  [TOKEN_TYPES.ACCESS]: 15 * 60, // 15 minutes
  [TOKEN_TYPES.REFRESH]: 7 * 24 * 60 * 60, // 7 days
  [TOKEN_TYPES.PASSWORD_RESET]: 10 * 60, // 10 minutes
  [TOKEN_TYPES.EMAIL_VERIFICATION]: 24 * 60 * 60, // 24 hours
  [TOKEN_TYPES.TWO_FACTOR]: 5 * 60 // 5 minutes
};

/**
 * Generate a token with the specified type and payload
 * @param {Object} payload - The payload to include in the token
 * @param {string} type - The type of token to generate
 * @param {Object} [options] - Additional options for token generation
 * @returns {string} The generated token
 */
export const generateToken = (payload, type, options = {}) => {
  const secret = getTokenSecret(type);
  const expiresIn = options.expiresIn || TOKEN_EXPIRATION[type];
  
  return jwt.sign(
    { 
      ...payload, 
      type,
      iat: Math.floor(Date.now() / 1000)
    },
    secret,
    { expiresIn }
  );
};

/**
 * Generate access and refresh tokens
 * @param {Object} payload - The payload to sign
 * @returns {Object} Object containing accessToken and refreshToken
 */
export const createTokens = (payload) => {
  const accessToken = generateToken(
    { ...payload, tokenVersion: payload.tokenVersion || 0 },
    TOKEN_TYPES.ACCESS
  );

  const refreshToken = generateToken(
    { 
      ...payload, 
      tokenVersion: payload.tokenVersion || 0,
      refreshTokenId: crypto.randomUUID()
    },
    TOKEN_TYPES.REFRESH
  );

  return { accessToken, refreshToken };
};

/**
 * Get the appropriate secret for a token type
 * @param {string} type - The type of token
 * @returns {string} The secret key
 */
const getTokenSecret = (type) => {
  const secrets = {
    [TOKEN_TYPES.ACCESS]: process.env.JWT_SECRET,
    [TOKEN_TYPES.REFRESH]: process.env.REFRESH_TOKEN_SECRET || process.env.JWT_SECRET + '_refresh',
    [TOKEN_TYPES.PASSWORD_RESET]: process.env.RESET_TOKEN_SECRET || process.env.JWT_SECRET + '_reset',
    [TOKEN_TYPES.EMAIL_VERIFICATION]: process.env.EMAIL_VERIFICATION_SECRET || process.env.JWT_SECRET + '_verify',
    [TOKEN_TYPES.TWO_FACTOR]: process.env.TWO_FACTOR_SECRET || process.env.JWT_SECRET + '_2fa'
  };

  if (!secrets[type]) {
    throw new Error(`Invalid token type: ${type}`);
  }

  return secrets[type];
};

/**
 * Verify a token with the specified type
 * @param {string} token - The JWT token to verify
 * @param {string} type - The expected token type
 * @returns {Promise<Object>} Decoded token payload
 */
export const verifyToken = async (token, type) => {
  try {
    if (!token) {
      throw new Error('No token provided');
    }

    const secret = getTokenSecret(type);
    const decoded = await verify(token, secret);
    
    if (decoded.type !== type) {
      throw new Error(`Invalid token type. Expected: ${type}, got: ${decoded.type}`);
    }

    // Check if token has expired
    const now = Math.floor(Date.now() / 1000);
    if (decoded.exp && decoded.exp < now) {
      throw new Error('Token has expired');
    }

    return decoded;
  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      throw new Error('Token has expired');
    } else if (error.name === 'JsonWebTokenError') {
      throw new Error('Invalid token');
    }
    throw error;
  }
};

/**
 * Verify access token
 * @param {string} token - The JWT token to verify
 * @returns {Promise<Object>} Decoded token payload
 */
export const verifyAccessToken = (token) => {
  return verifyToken(token, TOKEN_TYPES.ACCESS);
};

/**
 * Verify refresh token
 * @param {string} token - The refresh token to verify
 * @returns {Promise<Object>} Decoded token payload
 */
export const verifyRefreshToken = (token) => {
  return verifyToken(token, TOKEN_TYPES.REFRESH);
};

/**
 * Verify password reset token
 * @param {string} token - The password reset token to verify
 * @returns {Promise<Object>} Decoded token payload
 */
export const verifyPasswordResetToken = (token) => {
  return verifyToken(token, TOKEN_TYPES.PASSWORD_RESET);
};

/**
 * Generate a password reset token
 * @param {Object} payload - The payload to include in the token
 * @returns {string} The generated token
 */
export const generatePasswordResetToken = (payload) => {
  return generateToken(
    { ...payload, tokenVersion: payload.tokenVersion || 0 },
    TOKEN_TYPES.PASSWORD_RESET
  );
};

/**
 * Generate an email verification token
 * @param {Object} payload - The payload to include in the token
 * @returns {string} The generated token
 */
export const generateEmailVerificationToken = (payload) => {
  return generateToken(
    { ...payload, tokenVersion: payload.tokenVersion || 0 },
    TOKEN_TYPES.EMAIL_VERIFICATION
  );
};

/**
 * Generate a two-factor authentication token
 * @param {Object} payload - The payload to include in the token
 * @returns {string} The generated token
 */
export const generateTwoFactorToken = (payload) => {
  return generateToken(
    { ...payload, tokenVersion: payload.tokenVersion || 0 },
    TOKEN_TYPES.TWO_FACTOR
  );
};

/**
 * Generate new access token using refresh token
 * @param {string} refreshToken - The refresh token
 * @returns {Promise<{accessToken: string, refreshToken: string}>} New access and refresh tokens
 */
export const refreshAccessToken = async (refreshToken) => {
  try {
    const decoded = await verifyRefreshToken(refreshToken);
    
    // Create new tokens
    const tokens = createTokens({
      id: decoded.id,
      email: decoded.email,
      role: decoded.role,
      tokenVersion: decoded.tokenVersion || 0
    });

    return tokens;
  } catch (error) {
    throw new Error('Failed to refresh token: ' + error.message);
  }
};

/**
 * Invalidate all tokens for a user by incrementing their token version
 * @param {Object} user - The user object
 * @returns {Promise<void>}
 */
export const invalidateUserTokens = async (user) => {
  try {
    // Increment the token version to invalidate all existing tokens
    user.tokenVersion = (user.tokenVersion || 0) + 1;
    await user.save();
  } catch (error) {
    console.error('Error invalidating user tokens:', error);
    throw new Error('Failed to invalidate user tokens');
  }
};
