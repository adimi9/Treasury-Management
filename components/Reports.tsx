
'use client';

import React from 'react';
import { FileText, Download } from 'lucide-react';

const Reports = () => {
    return (
        <div className="p-6">
            <h1 className="text-2xl font-bold text-gray-800 mb-4">Reports</h1>
            <p className="text-gray-600 mb-6">
                This section is under construction. Custom report generation and download functionalities will be available here soon.
            </p>
            <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
                <h2 className="text-lg font-semibold text-gray-700 mb-4">Coming Soon: Report Generator</h2>
                <div className="space-y-4">
                    <div className="flex items-center text-gray-500">
                        <FileText className="h-5 w-5 mr-3" />
                        <span>Monthly Performance Reports</span>
                    </div>
                    <div className="flex items-center text-gray-500">
                        <FileText className="h-5 w-5 mr-3" />
                        <span>Quarterly Board Summaries</span>
                    </div>
                    <div className="flex items-center text-gray-500">
                        <FileText className="h-5 w-5 mr-3" />
                        <span>Asset Allocation Breakdowns</span>
                    </div>
                    <div className="flex items-center text-gray-500">
                        <FileText className="h-5 w-5 mr-3" />
                        <span>Custom Date Range Analysis</span>
                    </div>
                    <button
                        disabled
                        className="mt-6 flex items-center bg-blue-300 text-white px-4 py-2 rounded-md cursor-not-allowed"
                    >
                        <Download className="h-4 w-4 mr-2" />
                        Generate & Download (Disabled)
                    </button>
                </div>
            </div>
        </div>
    );
};

export default Reports;
