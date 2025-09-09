
import { LucideIcon } from 'lucide-react';

export enum ValidationStatus {
  Pending = 'Pending',
  Processing = 'Processing',
  NeedsValidation = 'Needs Validation',
  Completed = 'Completed',
  NeedsCorrection = 'Needs Correction',
}

export enum DataSourceCategory {
  Cash = 'Cash',
  Workday = 'Workday',
  Fund = 'Fund',
}

export interface DataSource {
  id: string;
  name: string;
  category: DataSourceCategory;
  fileType: string;
  status: ValidationStatus;
  file?: File;
  extractedData?: ExtractedData;
}

export type ExtractedCashData = {
  accountNumber: string;
  endingBalance: number;
  statementDate: string;
  bankName: string;
};

export type ExtractedWorkdayData = {
  account111111: number;
  account222222: number;
  account333333: number;
};

export type ExtractedFundData = {
  marketValue: number;
  monthlyReturn: number;
  ytdReturn: number;
  sinceInceptionReturn: number;
};

export type ExtractedData = ExtractedCashData | ExtractedWorkdayData | ExtractedFundData;

export type EditingData = {
  source: DataSource;
  data: ExtractedData;
} | null;

export enum StakeholderView {
    InternalReporting = 'Internal Reporting',
    SeniorManagement = 'Senior Management',
    Board = 'Board',
}

export type NavItem = {
    name: string;
    href: string;
    icon: LucideIcon;
};
