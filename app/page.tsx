'use client'

import React, { useState } from 'react'; // FIX: Import React to resolve React.ReactNode
import { useRouter, usePathname } from 'next/navigation';
import Link from 'next/link';
import { Shield, User, LayoutDashboard, DatabaseZap, History, BarChart2, FileText, ChevronDown, ChevronRight } from 'lucide-react';
import type { NavItem } from '@/types';
import Dashboard from '@/components/Dashboard';
import DataIntegration from '@/components/DataIntegration';
import TWRAnalysis from '@/components/TWRAnalysis';
import Reports from '@/components/Reports';

const navItems: NavItem[] = [
    { name: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
    { name: 'Data Integration', href: '/data-integration', icon: DatabaseZap },
    { name: 'Historical Data', href: '/historical-data', icon: History },
    { name: 'TWR Analysis', href: '/twr-analysis', icon: BarChart2 },
    { name: 'Reports', href: '/reports', icon: FileText },
];

const MainLayout = ({ children }: { children: React.ReactNode }) => {
    const pathname = usePathname();

    return (
        <div className="flex h-screen bg-gray-50">
            {/* Sidebar Navigation */}
            <aside className="w-64 flex-shrink-0 bg-white border-r border-gray-200 flex flex-col">
                <div className="h-16 flex items-center justify-center px-4 border-b border-gray-200">
                    <Shield className="h-8 w-8 text-blue-600" />
                    <span className="ml-3 text-lg font-semibold text-gray-800">ABC Treasury</span>
                </div>
                <nav className="flex-1 px-2 py-4 space-y-1">
                    {navItems.map((item) => (
                        <Link
                            key={item.name}
                            href={item.href}
                            className={`flex items-center px-3 py-2 text-sm font-medium rounded-md transition-colors ${
                                pathname === item.href
                                    ? 'bg-blue-50 text-blue-700'
                                    : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
                            }`}
                        >
                            <item.icon className="h-5 w-5 mr-3" />
                            {item.name}
                        </Link>
                    ))}
                </nav>
                <div className="px-2 py-4 border-t border-gray-200">
                    <div className="flex items-center p-2 rounded-md hover:bg-gray-100">
                         <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center">
                            <User className="h-6 w-6 text-blue-600" />
                        </div>
                        <div className="ml-3">
                            <p className="text-sm font-medium text-gray-800">Treasury Manager</p>
                            <p className="text-xs text-gray-500">Online</p>
                        </div>
                    </div>
                </div>
            </aside>

            {/* Main Content */}
            <div className="flex-1 flex flex-col overflow-hidden">
                <header className="h-16 bg-white border-b border-gray-200 flex items-center justify-between px-6">
                    <div>
                        <h1 className="text-xl font-semibold text-gray-900">ABC Treasury Management System</h1>
                        <p className="text-sm text-gray-500">Enhanced Data Integration & Validation System</p>
                    </div>
                </header>
                <main className="flex-1 overflow-x-hidden overflow-y-auto bg-gray-50 p-6">
                    {children}
                </main>
            </div>
        </div>
    );
};

export default function HomePage() {
    const router = useRouter();
    const pathname = usePathname();

    // In a real app, you might have a landing page at '/', but for this system, we go straight to dashboard.
    // This is a common pattern for internal tools.
    if (typeof window !== 'undefined' && pathname === '/') {
        router.replace('/dashboard');
        return null;
    }

    // FIX: Refactor component rendering logic to handle all paths and avoid missing children prop on MainLayout.
    // The previous logic didn't render anything for the '/' path on the server, causing a props error.
    let ComponentToRender = Dashboard;
    if (pathname === '/data-integration') {
        ComponentToRender = DataIntegration;
    } else if (pathname === '/twr-analysis') {
        ComponentToRender = TWRAnalysis;
    } else if (pathname === '/reports' || pathname === '/historical-data') {
        ComponentToRender = Reports;
    }


    return (
        <MainLayout>
             <ComponentToRender />
        </MainLayout>
    );
}