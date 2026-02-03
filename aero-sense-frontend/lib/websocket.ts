/**
 * WebSocket client for real-time mission data
 * Connects to FastAPI backend WebSocket endpoint
 */

type MessageHandler = (data: any) => void;
type ConnectionHandler = () => void;

interface WebSocketMessage {
    type: string;
    data?: any;
    timestamp?: string;
}

export class MissionWebSocket {
    private ws: WebSocket | null = null;
    private url: string;
    private reconnectAttempts = 0;
    private maxReconnectAttempts = 10;
    private reconnectDelay = 1000;
    private messageHandlers: Map<string, Set<MessageHandler>> = new Map();
    private connectHandlers: Set<ConnectionHandler> = new Set();
    private disconnectHandlers: Set<ConnectionHandler> = new Set();
    private isConnecting = false;
    private shouldReconnect = true;
    private pingInterval: number | ReturnType<typeof setInterval> | null = null;

    constructor(url?: string) {
        // Default to localhost backend in development
        const backendUrl = import.meta.env.PUBLIC_BACKEND_WS_URL || 'ws://localhost:8000';
        this.url = url || `${backendUrl}/ws/live`;
    }

    /**
     * Connect to WebSocket server
     */
    connect(): Promise<void> {
        return new Promise((resolve, reject) => {
            if (this.ws?.readyState === WebSocket.OPEN) {
                resolve();
                return;
            }

            if (this.isConnecting) {
                resolve();
                return;
            }

            this.isConnecting = true;
            this.shouldReconnect = true;

            try {
                this.ws = new WebSocket(this.url);

                this.ws.onopen = () => {
                    console.log('✅ WebSocket connected');
                    this.isConnecting = false;
                    this.reconnectAttempts = 0;
                    this.startPing();
                    this.connectHandlers.forEach(handler => handler());
                    resolve();
                };

                this.ws.onclose = (event) => {
                    console.log('WebSocket disconnected', event.code, event.reason);
                    this.isConnecting = false;
                    this.stopPing();
                    this.disconnectHandlers.forEach(handler => handler());

                    if (this.shouldReconnect) {
                        this.attemptReconnect();
                    }
                };

                this.ws.onerror = (error) => {
                    console.error('WebSocket error:', error);
                    this.isConnecting = false;
                    if (this.reconnectAttempts === 0) {
                        reject(error);
                    }
                };

                this.ws.onmessage = (event) => {
                    try {
                        const message: WebSocketMessage = JSON.parse(event.data);
                        this.handleMessage(message);
                    } catch (e) {
                        console.error('Failed to parse WebSocket message:', e);
                    }
                };

            } catch (error) {
                this.isConnecting = false;
                reject(error);
            }
        });
    }

    /**
     * Disconnect from WebSocket server
     */
    disconnect(): void {
        this.shouldReconnect = false;
        this.stopPing();

        if (this.ws) {
            this.ws.close(1000, 'Client disconnect');
            this.ws = null;
        }
    }

    /**
     * Subscribe to a specific message type
     */
    on(messageType: string, handler: MessageHandler): () => void {
        if (!this.messageHandlers.has(messageType)) {
            this.messageHandlers.set(messageType, new Set());
        }
        this.messageHandlers.get(messageType)!.add(handler);

        // Return unsubscribe function
        return () => {
            this.messageHandlers.get(messageType)?.delete(handler);
        };
    }

    /**
     * Subscribe to connection event
     */
    onConnect(handler: ConnectionHandler): () => void {
        this.connectHandlers.add(handler);
        return () => this.connectHandlers.delete(handler);
    }

    /**
     * Subscribe to disconnection event
     */
    onDisconnect(handler: ConnectionHandler): () => void {
        this.disconnectHandlers.add(handler);
        return () => this.disconnectHandlers.delete(handler);
    }

    /**
     * Send a message to the server
     */
    send(type: string, data?: any): void {
        if (this.ws?.readyState !== WebSocket.OPEN) {
            console.warn('WebSocket not connected, cannot send message');
            return;
        }

        const message: WebSocketMessage = {
            type,
            data,
            timestamp: new Date().toISOString()
        };

        this.ws.send(JSON.stringify(message));
    }

    /**
     * Check if connected
     */
    isConnected(): boolean {
        return this.ws?.readyState === WebSocket.OPEN;
    }

    private handleMessage(message: WebSocketMessage): void {
        const { type, data } = message;

        // Call handlers for this message type
        if (this.messageHandlers.has(type)) {
            this.messageHandlers.get(type)!.forEach(handler => {
                try {
                    handler(data);
                } catch (e) {
                    console.error(`Error in message handler for ${type}:`, e);
                }
            });
        }

        // Also emit to 'all' handlers
        if (this.messageHandlers.has('*')) {
            this.messageHandlers.get('*')!.forEach(handler => {
                try {
                    handler(message);
                } catch (e) {
                    console.error('Error in wildcard message handler:', e);
                }
            });
        }
    }

    private attemptReconnect(): void {
        if (this.reconnectAttempts >= this.maxReconnectAttempts) {
            console.error('Max reconnection attempts reached');
            return;
        }

        this.reconnectAttempts++;
        const delay = this.reconnectDelay * Math.pow(1.5, this.reconnectAttempts - 1);

        console.log(`Reconnecting in ${delay}ms (attempt ${this.reconnectAttempts})`);

        setTimeout(() => {
            if (this.shouldReconnect) {
                this.connect().catch(() => {
                    // Reconnection will be retried automatically
                });
            }
        }, delay);
    }

    private startPing(): void {
        this.pingInterval = setInterval(() => {
            if (this.isConnected()) {
                this.send('ping');
            }
        }, 30000); // Ping every 30 seconds
    }

    private stopPing(): void {
        if (this.pingInterval) {
            clearInterval(this.pingInterval);
            this.pingInterval = null;
        }
    }
}

// Singleton instance
let wsInstance: MissionWebSocket | null = null;

export function getWebSocket(): MissionWebSocket {
    if (!wsInstance) {
        wsInstance = new MissionWebSocket();
    }
    return wsInstance;
}

export function connectWebSocket(): Promise<void> {
    return getWebSocket().connect();
}

export function disconnectWebSocket(): void {
    if (wsInstance) {
        wsInstance.disconnect();
        wsInstance = null;
    }
}
