import type { PageMetadata } from "@wix/astro-pages";

/// <reference types="astro/client" />
/// <reference path="../.astro/types.d.ts" />

declare const Astro: Readonly<import("astro").AstroGlobal>;

declare global {
    interface SDKTypeMode {
        strict: true;
    }

    interface ImportMeta {
        readonly env: ImportMetaEnv;
    }

    interface ImportMetaEnv {
        readonly BASE_NAME: string;
        // Firebase configuration
        readonly PUBLIC_FIREBASE_API_KEY: string;
        readonly PUBLIC_FIREBASE_AUTH_DOMAIN: string;
        readonly PUBLIC_FIREBASE_PROJECT_ID: string;
        readonly PUBLIC_FIREBASE_STORAGE_BUCKET: string;
        readonly PUBLIC_FIREBASE_MESSAGING_SENDER_ID: string;
        readonly PUBLIC_FIREBASE_APP_ID: string;
        readonly PUBLIC_FIREBASE_DATABASE_URL: string;
        // Backend configuration
        readonly PUBLIC_BACKEND_API_URL: string;
        readonly PUBLIC_BACKEND_WS_URL: string;
    }
}

declare module "react-router-dom" {
    export interface IndexRouteObject {
        routeMetadata?: PageMetadata;
    }
    export interface NonIndexRouteObject {
        routeMetadata?: PageMetadata;
    }
}
