/**
 * Error Page Component
 * Displays when a route error occurs
 */

import { useRouteError, Link } from 'react-router-dom';
import { AlertTriangle, Home, RefreshCw } from 'lucide-react';

export default function ErrorPage() {
    const error = useRouteError() as { statusText?: string; message?: string };

    return (
        <div className="min-h-screen bg-background flex items-center justify-center px-4">
            <div className="text-center max-w-md">
                <div className="w-16 h-16 mx-auto mb-6 bg-red-500/20 rounded-full flex items-center justify-center">
                    <AlertTriangle className="w-8 h-8 text-red-400" />
                </div>
                <h1 className="text-3xl font-heading font-bold text-foreground mb-4">
                    Oops! Something went wrong
                </h1>
                <p className="text-foreground/60 mb-6">
                    {error?.statusText || error?.message || 'An unexpected error occurred.'}
                </p>
                <div className="flex items-center justify-center gap-4">
                    <button
                        onClick={() => window.location.reload()}
                        className="flex items-center gap-2 px-4 py-2 bg-glass-background border border-glass-border rounded-lg text-foreground hover:bg-accent-teal/20 transition-colors"
                    >
                        <RefreshCw className="w-4 h-4" />
                        Retry
                    </button>
                    <Link
                        to="/"
                        className="flex items-center gap-2 px-4 py-2 bg-accent-teal text-black font-semibold rounded-lg hover:bg-accent-teal/80 transition-colors"
                    >
                        <Home className="w-4 h-4" />
                        Go Home
                    </Link>
                </div>
            </div>
        </div>
    );
}
