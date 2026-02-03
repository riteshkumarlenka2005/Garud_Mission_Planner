/**
 * REST API client for backend communication
 * Wrapper around fetch with configuration for the FastAPI backend
 */

// API base URL - defaults to localhost in development
const API_BASE_URL = import.meta.env.PUBLIC_BACKEND_API_URL || 'http://localhost:8000';

interface ApiResponse<T> {
    success: boolean;
    data?: T;
    error?: string;
    message?: string;
}

interface RequestOptions extends RequestInit {
    params?: Record<string, string | number | boolean>;
}

/**
 * Make a GET request
 */
export async function get<T>(endpoint: string, options: RequestOptions = {}): Promise<ApiResponse<T>> {
    return request<T>('GET', endpoint, options);
}

/**
 * Make a POST request
 */
export async function post<T>(endpoint: string, body?: any, options: RequestOptions = {}): Promise<ApiResponse<T>> {
    return request<T>('POST', endpoint, {
        ...options,
        body: body ? JSON.stringify(body) : undefined,
        headers: {
            'Content-Type': 'application/json',
            ...options.headers,
        }
    });
}

/**
 * Upload a file
 */
export async function uploadFile<T>(
    endpoint: string,
    file: File,
    additionalData?: Record<string, string>
): Promise<ApiResponse<T>> {
    const formData = new FormData();
    formData.append('file', file);

    if (additionalData) {
        Object.entries(additionalData).forEach(([key, value]) => {
            formData.append(key, value);
        });
    }

    return request<T>('POST', endpoint, {
        body: formData,
        // Don't set Content-Type, let browser set it with boundary for FormData
    });
}

/**
 * Core request function
 */
async function request<T>(
    method: string,
    endpoint: string,
    options: RequestOptions = {}
): Promise<ApiResponse<T>> {
    try {
        // Build URL with query params
        let url = `${API_BASE_URL}${endpoint}`;

        if (options.params) {
            const searchParams = new URLSearchParams();
            Object.entries(options.params).forEach(([key, value]) => {
                searchParams.append(key, String(value));
            });
            url += `?${searchParams.toString()}`;
        }

        const { params, ...fetchOptions } = options;

        const response = await fetch(url, {
            method,
            ...fetchOptions,
        });

        // Handle non-JSON responses
        const contentType = response.headers.get('content-type');
        if (!contentType?.includes('application/json')) {
            if (!response.ok) {
                return {
                    success: false,
                    error: `HTTP ${response.status}: ${response.statusText}`
                };
            }
            return {
                success: true,
                data: await response.text() as any
            };
        }

        const data = await response.json();

        if (!response.ok) {
            return {
                success: false,
                error: data.detail || data.message || `HTTP ${response.status}`,
                data
            };
        }

        return {
            success: true,
            data,
            message: data.message
        };

    } catch (error) {
        console.error(`API request failed: ${method} ${endpoint}`, error);
        return {
            success: false,
            error: error instanceof Error ? error.message : 'Network error'
        };
    }
}

// ============ API Endpoints ============

/**
 * Telemetry API
 */
export const telemetryApi = {
    getLatest: () => get('/telemetry/latest'),
    getHistory: (limit = 100) => get('/telemetry/history', { params: { limit } }),
    update: (data: any) => post('/telemetry/update', data),
};

/**
 * Events API
 */
export const eventsApi = {
    getRecent: (limit = 20) => get('/events/recent', { params: { limit } }),
    getAlerts: () => get('/events/alerts'),
    push: (event: any) => post('/events/push', event),
};

/**
 * Mission API
 */
export const missionApi = {
    getState: () => get('/mission/state'),
    updateState: (state: any) => post('/mission/state', state),
    start: (missionId?: string, missionName?: string) =>
        post('/mission/start', { missionId, missionName }),
    stop: () => post('/mission/stop'),
    getStages: () => get('/mission/stages'),
};

/**
 * Media API
 */
export const mediaApi = {
    getImages: (limit = 20) => get('/media/images', { params: { limit } }),
    getVideos: (limit = 20) => get('/media/videos', { params: { limit } }),
    uploadImage: (file: File, missionId?: string) =>
        uploadFile('/media/image', file, missionId ? { missionId } : undefined),
    uploadVideo: (file: File, missionId?: string) =>
        uploadFile('/media/video', file, missionId ? { missionId } : undefined),
};

/**
 * Health check
 */
export const healthApi = {
    check: () => get('/health'),
    ping: () => get('/'),
};

export default {
    get,
    post,
    uploadFile,
    telemetry: telemetryApi,
    events: eventsApi,
    mission: missionApi,
    media: mediaApi,
    health: healthApi,
};
