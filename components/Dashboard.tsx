
'use client';

import React, { useState, useMemo } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, LineChart, Line, PieChart, Pie, Cell, AreaChart, Area } from 'recharts';
import { DollarSign, TrendingUp, Briefcase, Users, Building, FileText, CheckCircle } from 'lucide-react';
import { StakeholderView } from '@/types';
import { PORTFOLIO_DATA, PERFORMANCE_ANALYTICS, HISTORICAL_PERFORMANCE, FUND_MANAGER_DATA } from '@/constants';

const formatCurrency = (value: number) => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', minimumFractionDigits: 0, maximumFractionDigits: 0 }).format(value);
const formatPercentage = (value: number) => `${(value * 100).toFixed(2)}%`;

const COLORS = ['#2563EB', '#3B82F6', '#60A5FA', '#93C5FD'];
const PIE_COLORS = ['#1D4ED8', '#2563EB', '#3B82F6', '#60A5FA'];

const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
        return (
            <div className="bg-white p-2 border border-gray-200 rounded shadow-sm">
                <p className="font-bold">{label}</p>
                {payload.map((pld: any, index: number) => (
                    <p key={index} style={{ color: pld.color }}>
                        {`${pld.name}: ${pld.dataKey.includes('Return') ? formatPercentage(pld.value) : formatCurrency(pld.value * 1000000)}`}
                    </p>
                ))}
            </div>
        );
    }
    return null;
};


const StatCard = ({ title, value, icon: Icon }: { title: string, value: string, icon: React.ElementType }) => (
    <div className="bg-white p-4 rounded-lg shadow-sm flex items-center">
        <div className="p-3 rounded-full bg-blue-50 text-blue-600">
            <Icon className="h-6 w-6" />
        </div>
        <div className="ml-4">
            <p className="text-sm text-gray-500">{title}</p>
            <p className="text-xl font-semibold text-gray-900">{value}</p>
        </div>
    </div>
);

const AssetAllocationChart = () => {
    const data = [
        { name: 'Cash', value: PORTFOLIO_DATA.cash.percentage, target: PORTFOLIO_DATA.cash.target },
        { name: 'Bonds', value: PORTFOLIO_DATA.bonds.percentage, target: PORTFOLIO_DATA.bonds.target },
        { name: 'Funds', value: PORTFOLIO_DATA.funds.percentage, target: PORTFOLIO_DATA.funds.target },
    ];

    return (
        <ResponsiveContainer width="100%" height={300}>
            <BarChart data={data} margin={{ top: 5, right: 20, left: -10, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="name" />
                <YAxis tickFormatter={(tick) => formatPercentage(tick)} />
                <Tooltip content={<CustomTooltip />} />
                <Legend />
                <Bar dataKey="value" fill="#3B82F6" name="Actual Allocation" />
                <Bar dataKey="target" fill="#BFDBFE" name="Target Allocation" />
            </BarChart>
        </ResponsiveContainer>
    );
};

const PerformanceTable = ({ quarterly = false }: { quarterly?: boolean }) => {
    const periods = quarterly ? ['QTD', 'FYTD', '1Y', 'Since Inception'] : ['1M', 'FYTD', '1Y', 'Since Inception'];
    const data = Object.entries(PERFORMANCE_ANALYTICS).map(([key, value]) => ({
        class: key.charAt(0).toUpperCase() + key.slice(1),
        ...value
    }));

    return (
        <div className="overflow-x-auto">
            <table className="w-full text-sm text-left text-gray-500">
                <thead className="text-xs text-gray-700 uppercase bg-gray-100">
                    <tr>
                        <th scope="col" className="px-6 py-3">Asset Class</th>
                        {periods.map(p => <th key={p} scope="col" className="px-6 py-3 text-right">{p}</th>)}
                    </tr>
                </thead>
                <tbody>
                    {data.map(d => (
                        <tr key={d.class} className="bg-white border-b hover:bg-gray-50">
                            <th scope="row" className="px-6 py-4 font-medium text-gray-900 whitespace-nowrap">{d.class}</th>
                            <td className="px-6 py-4 text-right">{formatPercentage(d['1M'])}</td>
                            <td className="px-6 py-4 text-right">{formatPercentage(d.FYTD)}</td>
                            <td className="px-6 py-4 text-right">{formatPercentage(d['1Y'])}</td>
                            <td className="px-6 py-4 text-right">{formatPercentage(d.Inception)}</td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
};

const FundManagerCard = ({ managerData, simple = false }: { managerData: typeof FUND_MANAGER_DATA.alphaFund, simple?: boolean }) => {
    const pieData = Object.entries(managerData.allocation).map(([name, value]) => ({ name, value }));
    return (
        <div className="bg-purple-50 p-6 rounded-lg shadow-sm">
            <h4 className="text-lg font-semibold text-purple-700 mb-4">{managerData.name}</h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {!simple && <div>
                    <h5 className="text-md font-medium mb-2">Asset Allocation</h5>
                    <ResponsiveContainer width="100%" height={200}>
                        <PieChart>
                            <Pie data={pieData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={80} fill="#8884d8" label>
                                {pieData.map((entry, index) => <Cell key={`cell-${index}`} fill={PIE_COLORS[index % PIE_COLORS.length]} />)}
                            </Pie>
                            <Tooltip formatter={(value: number) => formatPercentage(value)} />
                            <Legend />
                        </PieChart>
                    </ResponsiveContainer>
                </div>}
                <div>
                    <h5 className="text-md font-medium mb-2">Performance vs Benchmark</h5>
                    <table className="w-full text-sm">
                        <thead>
                            <tr className="border-b">
                                <th className="py-2 text-left font-semibold">Period</th>
                                <th className="py-2 text-right font-semibold">Return</th>
                                <th className="py-2 text-right font-semibold">Benchmark</th>
                            </tr>
                        </thead>
                        <tbody>
                            {Object.entries(managerData.performance).map(([period, value]) => (
                                <tr key={period} className="border-b border-purple-200">
                                    <td className="py-2">{period}</td>
                                    <td className={`py-2 text-right font-medium ${value > managerData.benchmark[period as keyof typeof managerData.benchmark] ? 'text-green-700' : 'text-red-700'}`}>{formatPercentage(value)}</td>
                                    <td className="py-2 text-right text-gray-600">{formatPercentage(managerData.benchmark[period as keyof typeof managerData.benchmark])}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
            {!simple && (
                <div className="mt-6">
                    <h5 className="text-md font-medium mb-2">Market Commentary</h5>
                    <p className="text-sm text-gray-600 bg-white p-3 rounded">Maintained overweight position in technology sector, which contributed positively to performance. Cautiously optimistic on Q4 earnings, monitoring inflation data closely.</p>
                </div>
            )}
        </div>
    );
};

const Dashboard = () => {
    const [view, setView] = useState<StakeholderView>(StakeholderView.InternalReporting);

    const stakeholderViews = [
        { id: StakeholderView.InternalReporting, label: 'Internal Reporting', icon: FileText },
        { id: StakeholderView.SeniorManagement, label: 'Senior Management', icon: Users },
        { id: StakeholderView.Board, label: 'Board', icon: Building },
    ];

    const portfolioCompositionData = [
        { name: 'Cash', value: PORTFOLIO_DATA.cash.emv },
        { name: 'Bonds', value: PORTFOLIO_DATA.bonds.emv },
        { name: 'Funds', value: PORTFOLIO_DATA.funds.emv },
    ];

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <h2 className="text-2xl font-bold text-gray-800">Investment Portfolio Dashboard</h2>
                <div className="flex items-center bg-white p-1 rounded-lg shadow-sm">
                    {stakeholderViews.map(v => (
                        <button key={v.id} onClick={() => setView(v.id)} className={`flex items-center px-4 py-2 text-sm font-medium rounded-md transition-colors ${view === v.id ? 'bg-blue-600 text-white shadow' : 'text-gray-600 hover:bg-gray-100'}`}>
                            <v.icon className="h-4 w-4 mr-2" />
                            {v.label}
                        </button>
                    ))}
                </div>
            </div>

            {/* Executive Summary */}
            <div className="bg-white p-6 rounded-lg shadow-sm">
                <h3 className="text-lg font-semibold mb-4 text-gray-800">Executive Summary</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                    <StatCard title="Total Portfolio Value" value={formatCurrency(PORTFOLIO_DATA.totalValue)} icon={Briefcase} />
                    <StatCard title="FY-to-Date Return" value={formatPercentage(PORTFOLIO_DATA.fytdReturn)} icon={TrendingUp} />
                    <StatCard title="Monthly Return" value={formatPercentage(PORTFOLIO_DATA.monthlyReturn)} icon={TrendingUp} />
                    <div className="md:col-span-2 lg:col-span-1 bg-blue-50 p-4 rounded-lg">
                        <h4 className="font-semibold text-blue-700">Performance Overview</h4>
                        <p className="text-sm text-gray-700 mt-2">The portfolio returned {formatPercentage(PORTFOLIO_DATA.monthlyReturn)} in the last month, driven by strong performance in equity funds. Year-to-date returns stand at {formatPercentage(PORTFOLIO_DATA.fytdReturn)}, slightly ahead of benchmark.</p>
                    </div>
                </div>
            </div>

            {/* Portfolio Overview */}
            <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
                <div className="lg:col-span-3 bg-white p-6 rounded-lg shadow-sm">
                    <h3 className="text-lg font-semibold mb-4 text-gray-800">Strategic Asset Allocation</h3>
                    <AssetAllocationChart />
                </div>
                <div className="lg:col-span-2 bg-white p-6 rounded-lg shadow-sm">
                    <h3 className="text-lg font-semibold mb-4 text-gray-800">Portfolio Composition</h3>
                    <ResponsiveContainer width="100%" height={300}>
                        <PieChart>
                            <Pie data={portfolioCompositionData} dataKey="value" nameKey="name" cx="50%" cy="50%" innerRadius={70} outerRadius={100} fill="#8884d8" paddingAngle={5} label={({ name, percent }) => `${name} ${formatPercentage(percent)}`}>
                                {portfolioCompositionData.map((entry, index) => <Cell key={`cell-${index}`} fill={PIE_COLORS[index % PIE_COLORS.length]} />)}
                            </Pie>
                            <Tooltip formatter={(value: number) => formatCurrency(value)} />
                        </PieChart>
                    </ResponsiveContainer>
                </div>
            </div>

            {/* Performance Analytics */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="bg-white p-6 rounded-lg shadow-sm">
                    <h3 className="text-lg font-semibold mb-4 text-gray-800">Returns by Asset Class</h3>
                    <PerformanceTable quarterly={view === StakeholderView.Board} />
                </div>
                <div className="bg-white p-6 rounded-lg shadow-sm">
                    <h3 className="text-lg font-semibold mb-4 text-gray-800">Historical Portfolio Performance (in millions)</h3>
                    <ResponsiveContainer width="100%" height={300}>
                        <AreaChart data={HISTORICAL_PERFORMANCE} margin={{ top: 5, right: 20, left: 10, bottom: 5 }}>
                            <defs>
                                <linearGradient id="colorPortfolio" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="5%" stopColor="#2563EB" stopOpacity={0.8}/>
                                <stop offset="95%" stopColor="#2563EB" stopOpacity={0}/>
                                </linearGradient>
                            </defs>
                            <CartesianGrid strokeDasharray="3 3" vertical={false} />
                            <XAxis dataKey="name" />
                            <YAxis />
                            <Tooltip content={<CustomTooltip />} />
                            <Legend />
                            <Area type="monotone" dataKey="portfolio" stroke="#1D4ED8" fillOpacity={1} fill="url(#colorPortfolio)" name="Portfolio Value" />
                            <Area type="monotone" dataKey="benchmark" stroke="#9CA3AF" fill="transparent" name="Benchmark" />
                        </AreaChart>
                    </ResponsiveContainer>
                </div>
            </div>

            {/* Individual Fund Manager Performance */}
            <div className="space-y-6">
                <h3 className="text-lg font-semibold text-gray-800">Individual Fund Manager Performance</h3>
                <FundManagerCard managerData={FUND_MANAGER_DATA.alphaFund} simple={view !== StakeholderView.InternalReporting} />
                <FundManagerCard managerData={FUND_MANAGER_DATA.betaInvest} simple={view !== StakeholderView.InternalReporting} />
            </div>

            {view === StakeholderView.InternalReporting &&
                <div className="bg-white p-6 rounded-lg shadow-sm">
                    <h3 className="text-lg font-semibold mb-4 text-gray-800">Full Market Commentary</h3>
                    <div className="space-y-4 text-sm text-gray-600">
                        <p>Market sentiment remains mixed amidst ongoing geopolitical tensions and fluctuating inflation reports. Our strategic allocation towards high-quality bonds provided a stable anchor during recent volatility. The equity fund managers continue to find value in specific sectors, notably AI and renewable energy, which are expected to be long-term growth drivers. We are closely monitoring central bank policies for any shifts that may impact our fixed-income strategy.</p>
                        <p>Fund Manager Alpha successfully navigated the tech sell-off by rotating into more defensive names, preserving capital effectively. Fund Manager Beta's focus on emerging markets saw a slight downturn due to a strengthening dollar, but their long-term thesis remains intact.</p>
                    </div>
                </div>
            }

        </div>
    );
};

export default Dashboard;
