
'use client';

import React, { useState, useEffect } from 'react';
import { X, Check, Upload, FileText } from 'lucide-react';
import type { EditingData, ExtractedCashData, ExtractedWorkdayData, ExtractedFundData } from '@/types';
import { DataSourceCategory } from '@/types';

interface ValidationModalProps {
    isOpen: boolean;
    onClose: () => void;
    editingData: EditingData;
    onConfirm: (sourceId: string, updatedData: any) => void;
    onReupload: (sourceId: string) => void;
}

const formatCurrency = (value: number) => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(value);
const formatPercentage = (value: number) => `${(value * 100).toFixed(2)}%`;

const InputField = ({ label, value, onChange, original, type = 'text' }: { label: string, value: any, onChange: (e: React.ChangeEvent<HTMLInputElement>) => void, original: any, type?: string }) => (
    <div>
        <label className="block text-sm font-medium text-gray-700">{label}</label>
        <input
            type={type}
            value={value}
            onChange={onChange}
            className="mt-1 block w-full px-3 py-2 bg-white border border-gray-300 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
        />
        <p className="mt-1 text-xs text-gray-500">Original extracted value: {original}</p>
    </div>
);

const ValidationModal: React.FC<ValidationModalProps> = ({ isOpen, onClose, editingData, onConfirm, onReupload }) => {
    const [localData, setLocalData] = useState<any>(null);

    useEffect(() => {
        if (editingData) {
            setLocalData(editingData.data);
        }
    }, [editingData]);

    if (!isOpen || !editingData || !localData) return null;

    const { source, data: originalData } = editingData;
    
    const handleInputChange = (field: string) => (e: React.ChangeEvent<HTMLInputElement>) => {
        const value = e.target.type === 'number' ? parseFloat(e.target.value) || 0 : e.target.value;
        setLocalData({ ...localData, [field]: value });
    };

    const renderContent = () => {
        switch (source.category) {
            case DataSourceCategory.Cash: {
                const data = localData as ExtractedCashData;
                const original = originalData as ExtractedCashData;
                return (
                    <div className="space-y-4">
                        <InputField label="Ending Balance" value={data.endingBalance} onChange={handleInputChange('endingBalance')} original={formatCurrency(original.endingBalance)} type="number" />
                        <InputField label="Account Number" value={data.accountNumber} onChange={handleInputChange('accountNumber')} original={original.accountNumber} />
                        <InputField label="Statement Date" value={data.statementDate} onChange={handleInputChange('statementDate')} original={original.statementDate} />
                        <InputField label="Bank Name" value={data.bankName} onChange={handleInputChange('bankName')} original={original.bankName} />
                    </div>
                );
            }
            case DataSourceCategory.Workday: {
                const data = localData as ExtractedWorkdayData;
                const original = originalData as ExtractedWorkdayData;
                return (
                     <div className="space-y-6">
                        <div>
                            <h4 className="font-semibold text-gray-800">Account 111111 (Fixed Income - Amortised Cost)</h4>
                            <InputField label="Value" value={data.account111111} onChange={handleInputChange('account111111')} original={formatCurrency(original.account111111)} type="number" />
                        </div>
                        <div>
                            <h4 className="font-semibold text-gray-800">Account 222222 (Interest Receivables: Cash)</h4>
                             <InputField label="Value" value={data.account222222} onChange={handleInputChange('account222222')} original={formatCurrency(original.account222222)} type="number" />
                        </div>
                         <div>
                            <h4 className="font-semibold text-gray-800">Account 333333 (Interest Receivables: Bonds)</h4>
                            <InputField label="Value" value={data.account333333} onChange={handleInputChange('account333333')} original={formatCurrency(original.account333333)} type="number" />
                        </div>
                    </div>
                );
            }
            case DataSourceCategory.Fund: {
                const data = localData as ExtractedFundData;
                const original = originalData as ExtractedFundData;
                return (
                     <div className="space-y-4">
                        <InputField label="Market Value (SGD)" value={data.marketValue} onChange={handleInputChange('marketValue')} original={formatCurrency(original.marketValue)} type="number" />
                        <InputField label="Monthly Return (%)" value={data.monthlyReturn * 100} onChange={(e) => setLocalData({...localData, monthlyReturn: parseFloat(e.target.value)/100 || 0})} original={formatPercentage(original.monthlyReturn)} type="number" />
                        <InputField label="YTD Return (%)" value={data.ytdReturn * 100} onChange={(e) => setLocalData({...localData, ytdReturn: parseFloat(e.target.value)/100 || 0})} original={formatPercentage(original.ytdReturn)} type="number" />
                        <InputField label="Since Inception Return (%)" value={data.sinceInceptionReturn * 100} onChange={(e) => setLocalData({...localData, sinceInceptionReturn: parseFloat(e.target.value)/100 || 0})} original={formatPercentage(original.sinceInceptionReturn)} type="number" />
                    </div>
                );
            }
            default: return <p>Invalid data source category.</p>;
        }
    };

    return (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50 flex items-center justify-center">
            <div className="relative mx-auto p-8 border w-full max-w-2xl shadow-lg rounded-md bg-white">
                <button onClick={onClose} className="absolute top-4 right-4 text-gray-400 hover:text-gray-600">
                    <X size={24} />
                </button>
                <div className="mb-6">
                    <h3 className="text-xl font-bold text-gray-900">Validate Extracted Data</h3>
                    <p className="text-sm text-gray-500">Review and confirm the data for: <span className="font-semibold">{source.name}</span></p>
                </div>
                
                <div className="bg-gray-50 p-4 rounded-lg mb-6">
                    <h4 className="font-semibold text-gray-800 mb-2">
                        {source.category === DataSourceCategory.Workday ? "Workday Trial Balance - All Ledger Accounts" : "Extracted Values"}
                    </h4>
                    {renderContent()}
                </div>

                <div className="flex items-center p-3 mt-4 -mx-8 -mb-8 bg-gray-100 rounded-b-md">
                    <div className="flex items-center text-sm text-gray-600">
                        <FileText className="h-4 w-4 mr-2" />
                        <span>Source File: {source.file?.name || 'N/A'}</span>
                    </div>
                    <div className="ml-auto flex space-x-3">
                        <button onClick={() => onReupload(source.id)} className="flex items-center px-4 py-2 bg-yellow-500 text-white text-sm font-medium rounded-md hover:bg-yellow-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-yellow-500">
                            <Upload className="h-4 w-4 mr-2" />
                            Re-upload
                        </button>
                        <button onClick={() => onConfirm(source.id, localData)} className="flex items-center px-4 py-2 bg-green-600 text-white text-sm font-medium rounded-md hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500">
                            <Check className="h-4 w-4 mr-2" />
                            Confirm Data is Accurate
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ValidationModal;
