import { WebSocket, WebSocketServer } from 'ws';
import { IncomingMessage } from 'http';
import { parse } from 'url';

interface AuthenticatedWebSocket extends WebSocket {
  isAdmin?: boolean;
  userId?: number;
  sessionId?: string;
}

interface NotificationMessage {
  type: 'notification' | 'ping' | 'auth';
  data: any;
  timestamp: number;
}

class NotificationWebSocketServer {
  private wss: WebSocketServer | null = null;
  private clients: Set<AuthenticatedWebSocket> = new Set();

  constructor() {
    // Temporarily disable WebSocket server initialization
    console.log('WebSocket server disabled - using polling for notifications');

    // TODO: Re-enable when ready
    // if (typeof window === 'undefined') {
    //   this.initializeServer();
    // }
  }

  private initializeServer() {
    try {
      // Create WebSocket server on port 8080
      this.wss = new WebSocketServer({ 
        port: 8080,
        verifyClient: this.verifyClient.bind(this)
      });

      this.wss.on('connection', this.handleConnection.bind(this));
      this.wss.on('error', this.handleError.bind(this));

      console.log('Notification WebSocket server started on port 8080');
    } catch (error) {
      console.error('Failed to start WebSocket server:', error);
    }
  }

  private verifyClient(info: { origin: string; secure: boolean; req: IncomingMessage }) {
    // Basic verification - in production, you'd want more robust auth
    const { query } = parse(info.req.url || '', true);
    const token = query.token as string;
    
    // For now, allow all connections with a token
    // In production, verify the token against your auth system
    return !!token;
  }

  private handleConnection(ws: AuthenticatedWebSocket, request: IncomingMessage) {
    console.log('New WebSocket connection established');
    
    // Parse connection parameters
    const { query } = parse(request.url || '', true);
    const token = query.token as string;
    const isAdmin = query.admin === 'true';

    // Set connection properties
    ws.isAdmin = isAdmin;
    ws.sessionId = token;

    // Add to clients set
    this.clients.add(ws);

    // Send welcome message
    this.sendMessage(ws, {
      type: 'auth',
      data: { 
        status: 'connected',
        isAdmin: ws.isAdmin,
        timestamp: Date.now()
      },
      timestamp: Date.now()
    });

    // Handle incoming messages
    ws.on('message', (data) => {
      try {
        const message = JSON.parse(data.toString());
        this.handleMessage(ws, message);
      } catch (error) {
        console.error('Failed to parse WebSocket message:', error);
      }
    });

    // Handle connection close
    ws.on('close', () => {
      console.log('WebSocket connection closed');
      this.clients.delete(ws);
    });

    // Handle errors
    ws.on('error', (error) => {
      console.error('WebSocket error:', error);
      this.clients.delete(ws);
    });

    // Set up ping/pong for connection health
    const pingInterval = setInterval(() => {
      if (ws.readyState === WebSocket.OPEN) {
        ws.ping();
      } else {
        clearInterval(pingInterval);
      }
    }, 30000); // Ping every 30 seconds
  }

  private handleMessage(ws: AuthenticatedWebSocket, message: any) {
    switch (message.type) {
      case 'ping':
        this.sendMessage(ws, {
          type: 'ping',
          data: { pong: true },
          timestamp: Date.now()
        });
        break;
      
      case 'subscribe':
        // Handle subscription to specific notification types
        console.log('Client subscribed to notifications:', message.data);
        break;
      
      default:
        console.log('Unknown message type:', message.type);
    }
  }

  private handleError(error: Error) {
    console.error('WebSocket server error:', error);
  }

  private sendMessage(ws: AuthenticatedWebSocket, message: NotificationMessage) {
    if (ws.readyState === WebSocket.OPEN) {
      try {
        ws.send(JSON.stringify(message));
      } catch (error) {
        console.error('Failed to send WebSocket message:', error);
      }
    }
  }

  // Public method to broadcast notifications to admin clients
  public broadcastToAdmins(notification: any) {
    const message: NotificationMessage = {
      type: 'notification',
      data: notification,
      timestamp: Date.now()
    };

    let sentCount = 0;
    this.clients.forEach(client => {
      if (client.isAdmin && client.readyState === WebSocket.OPEN) {
        this.sendMessage(client, message);
        sentCount++;
      }
    });

    console.log(`Broadcast notification to ${sentCount} admin clients`);
    return sentCount;
  }

  // Public method to broadcast to all clients
  public broadcastToAll(notification: any) {
    const message: NotificationMessage = {
      type: 'notification',
      data: notification,
      timestamp: Date.now()
    };

    let sentCount = 0;
    this.clients.forEach(client => {
      if (client.readyState === WebSocket.OPEN) {
        this.sendMessage(client, message);
        sentCount++;
      }
    });

    console.log(`Broadcast notification to ${sentCount} clients`);
    return sentCount;
  }

  // Get connection stats
  public getStats() {
    const totalClients = this.clients.size;
    const adminClients = Array.from(this.clients).filter(client => client.isAdmin).length;
    
    return {
      totalClients,
      adminClients,
      regularClients: totalClients - adminClients
    };
  }

  // Graceful shutdown
  public shutdown() {
    if (this.wss) {
      console.log('Shutting down WebSocket server...');
      this.clients.forEach(client => {
        if (client.readyState === WebSocket.OPEN) {
          client.close(1000, 'Server shutting down');
        }
      });
      this.wss.close();
    }
  }
}

// Create singleton instance
const notificationWebSocketServer = new NotificationWebSocketServer();

export default notificationWebSocketServer;
