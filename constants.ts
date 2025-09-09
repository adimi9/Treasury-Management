
import { DataSource, DataSourceCategory, ValidationStatus, StakeholderView } from './types';

export const PORTFOLIO_DATA = {
  totalValue: 983343739,
  fytdReturn: 0.035, // 3.5%
  monthlyReturn: 0.006, // 0.6%
  cash: {
    emv: 649597000,
    percentage: 0.661,
    target: 0.65,
  },
  bonds: {
    emv: 203692866,
    percentage: 0.207,
    target: 0.20,
  },
  funds: {
    emv: 130053873,
    percentage: 0.132,
    target: 0.15,
  },
};

export const PERFORMANCE_ANALYTICS = {
    cash: { '1M': 0.005, FYTD: 0.025, '1Y': 0.03, Inception: 0.2707 },
    bonds: { '1M': 0.007, FYTD: 0.038, '1Y': 0.045, Inception: 0.4543 },
    equity: { '1M': 0.012, FYTD: 0.055, '1Y': 0.07, Inception: 0.3005 },
    portfolio: { '1M': 0.006, FYTD: 0.035, '1Y': 0.042, Inception: 0.3104 },
};

export const FUND_MANAGER_DATA = {
    alphaFund: {
        name: "Alpha Fund Managers",
        marketValue: 70000000,
        allocation: { cash: 0.1, equities: 0.8, bonds: 0.1 },
        performance: { '1M': 0.015, FYTD: 0.06, '1Y': 0.08, Inception: 0.32 },
        benchmark: { '1M': 0.013, FYTD: 0.058, '1Y': 0.075, Inception: 0.31 },
    },
    betaInvest: {
        name: "Beta Investments",
        marketValue: 60053873,
        allocation: { cash: 0.05, equities: 0.9, bonds: 0.05 },
        performance: { '1M': 0.009, FYTD: 0.05, '1Y': 0.06, Inception: 0.28 },
        benchmark: { '1M': 0.01, FYTD: 0.052, '1Y': 0.065, Inception: 0.29 },
    }
};

export const HISTORICAL_PERFORMANCE = [
    { name: 'Jan 24', portfolio: 950, benchmark: 945 },
    { name: 'Feb 24', portfolio: 955, benchmark: 950 },
    { name: 'Mar 24', portfolio: 962, benchmark: 958 },
    { name: 'Apr 24', portfolio: 960, benchmark: 961 },
    { name: 'May 24', portfolio: 970, benchmark: 968 },
    { name: 'Jun 24', portfolio: 975, benchmark: 972 },
    { name: 'Jul 24', portfolio: 978, benchmark: 976 },
    { name: 'Aug 25', portfolio: 983.3, benchmark: 980 },
];

export const INITIAL_DATA_SOURCES: DataSource[] = [
  { id: 'cash-1', name: 'Bank 1 Statement', category: DataSourceCategory.Cash, fileType: '.xlsx', status: ValidationStatus.Pending },
  { id: 'cash-2', name: 'Bank 2 Statement', category: DataSourceCategory.Cash, fileType: '.xlsx', status: ValidationStatus.Pending },
  { id: 'cash-3', name: 'Bank 3 Statement', category: DataSourceCategory.Cash, fileType: '.xlsx', status: ValidationStatus.Pending },
  { id: 'cash-4', name: 'Bank 4 Statement', category: DataSourceCategory.Cash, fileType: '.xlsx', status: ValidationStatus.Pending },
  { id: 'workday-1', name: 'Workday Trial Balance Report', category: DataSourceCategory.Workday, fileType: '.xlsx', status: ValidationStatus.Pending },
  { id: 'fund-1', name: 'Fund Manager A Report', category: DataSourceCategory.Fund, fileType: '.pdf', status: ValidationStatus.Pending },
  { id: 'fund-2', name: 'Fund Manager B Report', category: DataSourceCategory.Fund, fileType: '.pdf', status: ValidationStatus.Pending },
  { id: 'fund-3', name: 'Fund Manager C Report', category: DataSourceCategory.Fund, fileType: '.pdf', status: ValidationStatus.Pending },
];

export const TWR_DATA = {
  summary: {
    portfolio: { 'Since Inception': 31.04, '1Y': 2.88, '3Y': 9.13 },
    cash: { 'Since Inception': 27.07, '1Y': 2.43, '3Y': 7.76 },
    bonds: { 'Since Inception': 45.43, '1Y': 4.28, '3Y': 13.61 },
    funds: { 'Since Inception': 30.05, '1Y': 3.04, '3Y': 9.41 },
  },
  rolling: [
    { date: '2022-08', portfolio: 1.2, cash: 1.1, bonds: 1.5, funds: 1.3 },
    { date: '2022-11', portfolio: 1.5, cash: 1.3, bonds: 1.8, funds: 1.6 },
    { date: '2023-02', portfolio: 1.3, cash: 1.2, bonds: 1.6, funds: 1.4 },
    { date: '2023-05', portfolio: 1.8, cash: 1.5, bonds: 2.2, funds: 1.9 },
    { date: '2023-08', portfolio: 2.1, cash: 1.8, bonds: 2.5, funds: 2.2 },
    { date: '2023-11', portfolio: 2.0, cash: 1.7, bonds: 2.4, funds: 2.1 },
    { date: '2024-02', portfolio: 2.5, cash: 2.1, bonds: 3.0, funds: 2.6 },
    { date: '2024-05', portfolio: 2.8, cash: 2.4, bonds: 3.5, funds: 3.0 },
    { date: '2024-08', portfolio: 2.6, cash: 2.2, bonds: 3.2, funds: 2.8 },
    { date: '2024-11', portfolio: 3.1, cash: 2.6, bonds: 3.8, funds: 3.3 },
    { date: '2025-02', portfolio: 3.0, cash: 2.5, bonds: 3.7, funds: 3.2 },
    { date: '2025-05', portfolio: 3.5, cash: 2.9, bonds: 4.2, funds: 3.7 },
    { date: '2025-08', portfolio: 3.2, cash: 2.7, bonds: 4.0, funds: 3.5 },
  ],
};
