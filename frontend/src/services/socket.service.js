import io from 'socket.io-client';

class SocketService {
  constructor() {
    this.socket = null;
    this.listeners = new Map();
  }

  connect(token) {
    if (this.socket && this.socket.connected) {
      return Promise.resolve(this.socket);
    }

    const backendUrl = process.env.REACT_APP_BACKEND_URL || 'http://localhost:8001';
    
    this.socket = io(backendUrl, {
      auth: {
        token: token
      }
    });

    return new Promise((resolve, reject) => {
      this.socket.on('connect', () => {
        console.log('Connected to Socket.IO server');
        resolve(this.socket);
      });

      this.socket.on('connect_error', (error) => {
        console.error('Socket.IO connection error:', error);
        reject(error);
      });

      this.socket.on('disconnect', () => {
        console.log('Disconnected from Socket.IO server');
      });

      // Set up event listeners
      this.setupEventListeners();
    });
  }

  setupEventListeners() {
    if (!this.socket) return;

    // New rescue case
    this.socket.on('new_rescue_case', (data) => {
      this.emitToListeners('new_rescue_case', data);
    });

    // Case status update
    this.socket.on('case_status_update', (data) => {
      this.emitToListeners('case_status_update', data);
    });

    // Case assigned
    this.socket.on('case_assigned', (data) => {
      this.emitToListeners('case_assigned', data);
    });

    // Case taken by another volunteer
    this.socket.on('case_taken', (data) => {
      this.emitToListeners('case_taken', data);
    });

    // Volunteer activity
    this.socket.on('volunteer_activity', (data) => {
      this.emitToListeners('volunteer_activity', data);
    });

    // General case activity
    this.socket.on('case_activity', (data) => {
      this.emitToListeners('case_activity', data);
    });

    // ── Live tracking events ──
    // Volunteer's live GPS position (received by citizen watching the rescue)
    this.socket.on('volunteer_location', (data) => {
      this.emitToListeners('volunteer_location', data);
    });

    // Volunteer went offline / disconnected
    this.socket.on('volunteer_offline', (data) => {
      this.emitToListeners('volunteer_offline', data);
    });
  }

  emitToListeners(event, data) {
    const listeners = this.listeners.get(event);
    if (listeners) {
      listeners.forEach(callback => {
        try {
          callback(data);
        } catch (error) {
          console.error('Error in socket event listener:', error);
        }
      });
    }
  }

  on(event, callback) {
    if (!this.listeners.has(event)) {
      this.listeners.set(event, new Set());
    }
    this.listeners.get(event).add(callback);

    // Return unsubscribe function
    return () => {
      const listeners = this.listeners.get(event);
      if (listeners) {
        listeners.delete(callback);
        if (listeners.size === 0) {
          this.listeners.delete(event);
        }
      }
    };
  }

  emit(event, data) {
    if (this.socket && this.socket.connected) {
      this.socket.emit(event, data);
    }
  }

  disconnect() {
    if (this.socket) {
      this.socket.disconnect();
      this.socket = null;
    }
    this.listeners.clear();
  }

  // Volunteer-specific events
  updateLocation(location) {
    this.emit('update_location', location);
  }

  toggleAvailability(available) {
    this.emit('toggle_availability', { available });
  }

  // ── Live rescue room tracking ──

  /** Join the socket room for a specific rescue (call on page mount) */
  joinRescueRoom(rescueId) {
    this.emit('join_rescue_room', { rescueId });
  }

  /** Leave the rescue room (call on page unmount) */
  leaveRescueRoom(rescueId) {
    this.emit('leave_rescue_room', { rescueId });
  }

  /**
   * Volunteer calls this every N seconds to broadcast their live GPS.
   * The backend re-emits it to everyone else in rescue_<rescueId>.
   */
  broadcastVolunteerLocation(rescueId, lat, lng) {
    this.emit('volunteer_location_update', { rescueId, lat, lng });
  }

  isConnected() {
    return this.socket && this.socket.connected;
  }
}

export default new SocketService();
