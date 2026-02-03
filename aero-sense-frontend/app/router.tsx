import { MemberProvider } from '@/integrations';
import { createBrowserRouter, RouterProvider, Navigate, Outlet } from 'react-router-dom';
import { ScrollToTop } from '@/components/scroll-to-top';
import { useThemeStore } from '@/stores/themeStore';
import ErrorPage from '@/integrations/errorHandlers/ErrorPage';
import HomePage from '@/components/pages/HomePage';
import AboutPage from '@/components/pages/AboutPage';
import LiveMissionPage from '@/components/pages/LiveMissionPage';
import MissionsPage from '@/components/pages/MissionsPage';
import MissionDetailPage from '@/components/pages/MissionDetailPage';
import DashboardPage from '@/components/pages/DashboardPage';
import { useEffect } from 'react';

// Layout component that includes ScrollToTop
function Layout() {
    const { initializeTheme } = useThemeStore();

    useEffect(() => {
        // Initialize theme on app load
        initializeTheme();
    }, [initializeTheme]);

    return (
        <>
            <ScrollToTop />
            <Outlet />
        </>
    );
}

const router = createBrowserRouter([
    {
        path: "/",
        element: <Layout />,
        errorElement: <ErrorPage />,
        children: [
            {
                index: true,
                element: <HomePage />,
                routeMetadata: {
                    pageIdentifier: 'home',
                },
            },
            {
                path: "about",
                element: <AboutPage />,
                routeMetadata: {
                    pageIdentifier: 'about',
                },
            },
            {
                path: "mission",
                element: <LiveMissionPage />,
                routeMetadata: {
                    pageIdentifier: 'live-mission',
                },
            },
            {
                path: "missions",
                element: <MissionsPage />,
                routeMetadata: {
                    pageIdentifier: 'missions',
                },
            },
            {
                path: "missions/:id",
                element: <MissionDetailPage />,
                routeMetadata: {
                    pageIdentifier: 'mission-detail',
                },
            },
            {
                path: "dashboard",
                element: <DashboardPage />,
                routeMetadata: {
                    pageIdentifier: 'dashboard',
                },
            },
            {
                path: "*",
                element: <Navigate to="/" replace />,
            },
        ],
    },
], {
    basename: import.meta.env.BASE_NAME,
});

export default function AppRouter() {
    return (
        <MemberProvider>
            <RouterProvider router={router} />
        </MemberProvider>
    );
}
