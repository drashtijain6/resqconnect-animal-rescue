import { verifyAccessToken, refreshAccessToken } from '../utils/tokenUtils.js';
import { User } from '../models/index.js';

/**
 * Middleware to authenticate and authorize users
 * @param {Array} allowedRoles - Array of allowed roles for the route
 * @returns {Function} Express middleware function
 */
export const authenticate = (allowedRoles = []) => {
  return async (req, res, next) => {
    try {
      // 1. Get token from header or cookies
      let token = req.cookies.accessToken || req.header('Authorization')?.replace('Bearer ', '');
      
      // 2. Check if token exists
      if (!token) {
        return res.status(401).json({
          status: 'error',
          message: 'Authentication required. Please log in.'
        });
      }

      let user;
      
      try {
        // 3. Verify access token
        const decoded = await verifyAccessToken(token);
        user = await User.findByPk(decoded.id);
      } catch (error) {
        // If access token is expired, try to refresh it
        if (error.message.includes('expired')) {
          const refreshToken = req.cookies.refreshToken;
          if (!refreshToken) {
            return res.status(401).json({
              status: 'error',
              message: 'Session expired. Please log in again.'
            });
          }

          try {
            const newAccessToken = await refreshAccessToken(refreshToken);
            
            // Set new access token in cookies
            res.cookie('accessToken', newAccessToken, {
              httpOnly: true,
              secure: process.env.NODE_ENV === 'production',
              sameSite: 'strict',
              maxAge: 15 * 60 * 1000 // 15 minutes
            });
            
            // Continue with the new token
            const decoded = await verifyAccessToken(newAccessToken);
            user = await User.findByPk(decoded.id);
          } catch (refreshError) {
            return res.status(401).json({
              status: 'error',
              message: 'Session expired. Please log in again.'
            });
          }
        } else {
          throw error;
        }
      }

      // 4. Check if user exists
      if (!user) {
        return res.status(401).json({
          status: 'error',
          message: 'User not found. Please log in again.'
        });
      }

      // 5. Check if user is active
      if (!user.isActive) {
        return res.status(403).json({
          status: 'error',
          message: 'Account deactivated. Please contact support.'
        });
      }

      // 6. Check user role if route has role restrictions
      if (allowedRoles.length > 0 && !allowedRoles.includes(user.role)) {
        return res.status(403).json({
          status: 'error',
          message: 'You do not have permission to access this resource.'
        });
      }

      // 7. Attach user to request object
      req.user = {
        id: user.id,
        email: user.email,
        role: user.role,
        name: user.name
      };

      // 8. Continue to the next middleware/route handler
      next();
    } catch (error) {
      console.error('Authentication error:', error);
      return res.status(401).json({
        status: 'error',
        message: 'Authentication failed. Please log in again.'
      });
    }
  };
};

/**
 * Middleware to check if user is logged in (for optional authentication)
 */
export const optionalAuth = async (req, res, next) => {
  try {
    const token = req.cookies.accessToken || req.header('Authorization')?.replace('Bearer ', '');
    
    if (token) {
      try {
        const decoded = await verifyAccessToken(token);
        const user = await User.findByPk(decoded.id);
        
        if (user && user.isActive) {
          req.user = {
            id: user.id,
            email: user.email,
            role: user.role,
            name: user.name
          };
        }
      } catch (error) {
        // Ignore token errors for optional auth
      }
    }
    
    next();
  } catch (error) {
    console.error('Optional auth error:', error);
    next();
  }
};
