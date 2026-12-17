import { Server } from 'socket.io';
import jwt from 'jsonwebtoken';

class SocketService {
  constructor() {
    this.io = null;
  }

  initialize(server) {
    this.io = new Server(server, {
      cors: {
        origin: process.env.FRONTEND_URL || "http://localhost:3000",
        methods: ["GET", "POST"]
      }
    });

    // Authentication middleware for Socket.IO
    this.io.use(async (socket, next) => {
      try {
        const token = socket.handshake.auth.token;
        if (!token) {
          return next(new Error('Authentication error'));
        }

        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        socket.userId = decoded.id;
        socket.userRole = decoded.role;
        next();
      } catch (err) {
        next(new Error('Authentication error'));
      }
    });

    this.io.on('connection', (socket) => {

      // Join volunteer to their personal room for targeted updates
      if (socket.userRole === 'volunteer') {
        socket.join(`volunteer_${socket.userId}`);
        socket.join('all_volunteers');
      }

      // ── Join a rescue-specific room (citizen + volunteer both call this) ──
      socket.on('join_rescue_room', ({ rescueId }) => {
        if (rescueId) {
          socket.join(`rescue_${rescueId}`);
        }
      });

      socket.on('leave_rescue_room', ({ rescueId }) => {
        if (rescueId) {
          socket.leave(`rescue_${rescueId}`);
        }
      });

      // ── Volunteer broadcasts live GPS while en-route ──
      // Emits to the rescue room so citizen can see it in real time
      socket.on('volunteer_location_update', ({ rescueId, lat, lng }) => {
        if (socket.userRole === 'volunteer' && rescueId) {
          socket.to(`rescue_${rescueId}`).emit('volunteer_location', {
            volunteerId: socket.userId,
            lat,
            lng,
            timestamp: new Date()
          });
        }
      });

      // Handle availability toggle
      socket.on('toggle_availability', (data) => {
        if (socket.userRole === 'volunteer') {
          this.io.to('all_volunteers').emit('volunteer_availability_changed', {
            volunteerId: socket.userId,
            availability: data.available
          });
        }
      });

      // Handle disconnect
      socket.on('disconnect', () => {
        // Notify any rescue rooms this volunteer was in that they went offline
        if (socket.userRole === 'volunteer') {
          socket.rooms.forEach(room => {
            if (room.startsWith('rescue_')) {
              socket.to(room).emit('volunteer_offline', { volunteerId: socket.userId });
            }
          });
        }
      });
    });
  }

  // Emit new rescue case to nearby volunteers
  emitNewRescueCase(rescueData, nearbyVolunteerIds) {
    nearbyVolunteerIds.forEach(volunteerId => {
      this.io.to(`volunteer_${volunteerId}`).emit('new_rescue_case', rescueData);
    });
    console.log(`New rescue case emitted to ${nearbyVolunteerIds.length} volunteers`);
  }

  // Emit case status update
  emitCaseStatusUpdate(rescueId, status, volunteerId) {
    this.io.to(`volunteer_${volunteerId}`).emit('case_status_update', {
      rescueId,
      status,
      timestamp: new Date()
    });

    // Also emit to all volunteers for real-time awareness
    this.io.to('all_volunteers').emit('case_activity', {
      rescueId,
      status,
      volunteerId,
      timestamp: new Date()
    });
  }

  // Emit case assignment
  emitCaseAssignment(rescueId, volunteerId) {
    this.io.to(`volunteer_${volunteerId}`).emit('case_assigned', {
      rescueId,
      timestamp: new Date()
    });

    // Notify other volunteers that this case is taken
    this.io.to('all_volunteers').emit('case_taken', {
      rescueId,
      assignedTo: volunteerId,
      timestamp: new Date()
    });
  }

  // Emit general volunteer activity
  emitVolunteerActivity(activity) {
    this.io.to('all_volunteers').emit('volunteer_activity', {
      ...activity,
      timestamp: new Date()
    });
  }

  // Get IO instance for use in controllers
  getIO() {
    return this.io;
  }
}

export default new SocketService();
