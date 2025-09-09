
'use client';

import React, { useState, useMemo } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { FileText, Database, BarChart2, Download } from 'lucide-react';
import { TWR_DATA } from '@/constants';

type AssetFocus = 'portfolio' | 'cash' | 'bonds' | 'funds';
type RollingPeriod = 3 | 6 | 12 | 24 | 36;

const TWRAnalysis = () => {
    const [rollingPeriod, setRollingPeriod] = useState<RollingPeriod>(12);
    const [assetFocus, setAssetFocus] = useState<AssetFocus>('portfolio');

    const chartData = useMemo(() => {
        // In a real scenario, you'd filter/calculate data based on rollingPeriod.
        // For this mock, we'll just use the full dataset and pretend it changes.
        return TWR_DATA.rolling.slice(-rollingPeriod);
    }, [rollingPeriod]);
    
    const handleExport = (type: 'txt' | 'csv' | 'json') => {
        let content = '';
        let filename = '';
        let mimeType = '';

        if (type === 'txt') {
            filename = 'twr_analysis_report.txt';
            mimeType = 'text/plain';
            content = `TWR Analysis Report\nData Source: MockDatabase Jan 2017 to Jul 2025.xlsx\n\n`;
            content += `Summary Metrics:\n`;
            Object.entries(TWR_DATA.summary).forEach(([asset, metrics]) => {
                content += `\n${asset.toUpperCase()}:\n`;
                Object.entries(metrics).forEach(([period, value]) => {
                    content += `  - ${period}: ${value}%\n`;
                });
            });
        } else if (type === 'csv') {
            filename = 'twr_rolling_data.csv';
            mimeType = 'text/csv';
            const headers = ['date', 'portfolio', 'cash', 'bonds', 'funds'];
            content += headers.join(',') + '\n';
            TWR_DATA.rolling.forEach(row => {
                content += headers.map(h => row[h as keyof typeof row]).join(',') + '\n';
            });
        } else if (type === 'json') {
            filename = 'twr_chart_data.json';
            mimeType = 'application/json';
            content = JSON.stringify(chartData, null, 2);
        }

        const blob = new Blob([content], { type: mimeType });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    };


    const renderSummaryTable = () => {
        const data = TWR_DATA.summary;
        return (
            <div className="overflow-x-auto">
                <table className="w-full text-sm text-left text-gray-500">
                    <thead className="text-xs text-gray-700 uppercase bg-gray-100">
                        <tr>
                            <th scope="col" className="px-6 py-3">Asset Class</th>
                            <th scope="col" className="px-6 py-3 text-right">Since Inception</th>
                            <th scope="col" className="px-6 py-3 text-right">1Y</th>
                            <th scope="col" className="px-6 py-3 text-right">3Y</th>
                        </tr>
                    </thead>
                    <tbody>
                        {Object.entries(data).map(([key, values]) => (
                            <tr key={key} className={`border-b ${key === assetFocus ? 'bg-blue-50' : 'bg-white hover:bg-gray-50'}`}>
                                <th scope="row" className={`px-6 py-4 font-medium whitespace-nowrap ${key === assetFocus ? 'text-blue-700' : 'text-gray-900'}`}>
                                    {key.charAt(0).toUpperCase() + key.slice(1)}
                                </th>
                                <td className="px-6 py-4 text-right">{values['Since Inception']}%</td>
                                <td className="px-6 py-4 text-right">{values['1Y']}%</td>
                                <td className="px-6 py-4 text-right">{values['3Y']}%</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        );
    };

    const assetOptions: { value: AssetFocus, label: string }[] = [
        { value: 'portfolio', label: 'Total Portfolio' },
        { value: 'cash', label: 'Cash' },
        { value: 'bonds', label: 'Bonds' },
        { value: 'funds', label: 'Funds' },
    ];
    
    const periodOptions: { value: RollingPeriod, label: string }[] = [
        { value: 3, label: '3M' },
        { value: 6, label: '6M' },
        { value: 12, label: '12M' },
        { value: 24, label: '24M' },
        { value: 36, label: '36M' },
    ];


    return (
        <div className="space-y-6">
            <div className="bg-white p-4 rounded-lg shadow-sm flex justify-between items-center">
                <h2 className="text-xl font-bold text-gray-800">Time-Weighted Return (TWR) Analysis</h2>
                <div className="text-right">
                    <p className="font-semibold text-sm">Data Source</p>
                    <p className="text-gray-600 text-sm">MockDatabase Jan 2017 to Jul 2025.xlsx</p>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2 bg-white p-6 rounded-lg shadow-sm">
                    <div className="flex flex-wrap justify-between items-center mb-4 gap-4">
                        <h3 className="text-lg font-semibold text-gray-800">Rolling Period Analysis</h3>
                        <div className="flex items-center space-x-4">
                             <div>
                                <label htmlFor="asset-focus" className="text-sm font-medium text-gray-700 mr-2">Asset Focus:</label>
                                <select id="asset-focus" value={assetFocus} onChange={(e) => setAssetFocus(e.target.value as AssetFocus)} className="rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 text-sm">
                                    {assetOptions.map(opt => <option key={opt.value} value={opt.value}>{opt.label}</option>)}
                                </select>
                            </div>
                            <div>
                                <label htmlFor="rolling-period" className="text-sm font-medium text-gray-700 mr-2">Rolling Period:</label>
                                <select id="rolling-period" value={rollingPeriod} onChange={(e) => setRollingPeriod(Number(e.target.value) as RollingPeriod)} className="rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 text-sm">
                                    {periodOptions.map(opt => <option key={opt.value} value={opt.value}>{opt.label}</option>)}
                                </select>
                            </div>
                        </div>
                    </div>
                    <div style={{ width: '100%', height: 400 }}>
                        <ResponsiveContainer>
                            <LineChart data={chartData} margin={{ top: 5, right: 20, left: -10, bottom: 5 }}>
                                <CartesianGrid strokeDasharray="3 3" />
                                <XAxis dataKey="date" />
                                <YAxis tickFormatter={(tick) => `${tick}%`} />
                                <Tooltip formatter={(value: number) => [`${value.toFixed(2)}%`, 'Return']}/>
                                <Legend />
                                <Line type="monotone" dataKey={assetFocus} stroke="#2563EB" strokeWidth={2} name={assetOptions.find(o => o.value === assetFocus)?.label} />
                            </LineChart>
                        </ResponsiveContainer>
                    </div>
                </div>
                <div className="space-y-6">
                    <div className="bg-white p-6 rounded-lg shadow-sm">
                        <h3 className="text-lg font-semibold text-gray-800 mb-4">Export Functions</h3>
                        <div className="space-y-3">
                            <button onClick={() => handleExport('txt')} className="w-full flex items-center justify-center text-sm bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 transition"><FileText className="h-4 w-4 mr-2" />Export Full Report (.txt)</button>
                            <button onClick={() => handleExport('csv')} className="w-full flex items-center justify-center text-sm bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 transition"><Database className="h-4 w-4 mr-2" />Export Raw Data (.csv)</button>
                            <button onClick={() => handleExport('json')} className="w-full flex items-center justify-center text-sm bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 transition"><BarChart2 className="h-4 w-4 mr-2" />Export Chart Data (.json)</button>
                        </div>
                    </div>
                </div>
            </div>

            <div className="bg-white p-6 rounded-lg shadow-sm">
                <h3 className="text-lg font-semibold text-gray-800 mb-4">TWR Summary Table</h3>
                {renderSummaryTable()}
            </div>
        </div>
    );
};

export default TWRAnalysis;
