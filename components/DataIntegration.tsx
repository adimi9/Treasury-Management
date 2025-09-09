'use client';

import React, { useState, useRef, useCallback, useMemo } from 'react';
import * as XLSX from 'xlsx';
import { Upload, Database, FileText, CheckCircle, AlertTriangle, RefreshCw, XCircle, Loader2 } from 'lucide-react';
import { INITIAL_DATA_SOURCES } from '@/constants';
// FIX: Import ValidationStatus as a value, not just a type, to use its members.
import { DataSourceCategory, ValidationStatus } from '@/types';
import type { DataSource, ExtractedCashData, ExtractedWorkdayData, ExtractedFundData, EditingData } from '@/types';
import ValidationModal from './ValidationModal';

const getStatusStyles = (status: ValidationStatus) => {
    switch (status) {
        // FIX: Use enum members instead of string literals.
        case ValidationStatus.Completed: return 'bg-green-100 text-green-800';
        case ValidationStatus.NeedsValidation: return 'bg-yellow-100 text-yellow-800';
        case ValidationStatus.NeedsCorrection: return 'bg-red-100 text-red-800';
        case ValidationStatus.Processing: return 'bg-blue-100 text-blue-800 animate-pulse';
        default: return 'bg-gray-100 text-gray-800';
    }
};

const DataIntegration = () => {
    const [dataSources, setDataSources] = useState<DataSource[]>(INITIAL_DATA_SOURCES);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingData, setEditingData] = useState<EditingData>(null);
    const fileInputRefs = useRef<{ [key: string]: HTMLInputElement | null }>({});

    const updateSourceStatus = (id: string, status: ValidationStatus, data?: any) => {
        setDataSources(prev => prev.map(s => s.id === id ? { ...s, status, ...data } : s));
    };

    const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>, source: DataSource) => {
        const file = event.target.files?.[0];
        if (!file) return;

        // FIX: Use enum member instead of string literal.
        updateSourceStatus(source.id, ValidationStatus.Processing, { file });

        try {
            if (file.type === 'application/pdf') {
                await handlePdfUpload(file, source);
            } else if (file.name.endsWith('.xlsx')) {
                await handleXlsxUpload(file, source);
            } else {
                throw new Error("Unsupported file type.");
            }
        } catch (error) {
            console.error("File processing error:", error);
            // FIX: Use enum member instead of string literal.
            updateSourceStatus(source.id, ValidationStatus.NeedsCorrection);
            alert(`Error processing file for ${source.name}: ${error instanceof Error ? error.message : 'Unknown error'}`);
        }
    };
    
    const handleXlsxUpload = (file: File, source: DataSource) => {
      return new Promise<void>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = (e) => {
            try {
                const data = e.target?.result;
                const workbook = XLSX.read(data, { type: 'binary' });
                const sheetName = workbook.SheetNames[0];
                const worksheet = workbook.Sheets[sheetName];

                let extractedData;
                if (source.category === DataSourceCategory.Cash) {
                    extractedData = {
                        accountNumber: worksheet['D7']?.v ?? 'N/A',
                        endingBalance: worksheet['D11']?.v ?? 0,
                        statementDate: worksheet['D8']?.v ?? 'N/A',
                        bankName: 'UOB (Hardcoded)',
                    } as ExtractedCashData;
                } else if (source.category === DataSourceCategory.Workday) {
                    extractedData = {
                        account111111: worksheet['E17']?.v ?? 0,
                        account222222: worksheet['E18']?.v ?? 0,
                        account333333: worksheet['C19']?.v ?? 0,
                    } as ExtractedWorkdayData;
                }

                if (!extractedData) {
                    throw new Error("Could not determine data structure for this Excel file.");
                }
                
                // FIX: Use enum member instead of string literal.
                updateSourceStatus(source.id, ValidationStatus.NeedsValidation, { extractedData });
                setEditingData({ source, data: extractedData });
                setIsModalOpen(true);
                resolve();
            } catch (err) {
                reject(err);
            }
        };
        reader.onerror = (err) => reject(err);
        reader.readAsBinaryString(file);
      });
    };

    const handlePdfUpload = async (file: File, source: DataSource) => {
        const formData = new FormData();
        formData.append('file', file);
        
        try {
            const response = await fetch('/api/parse-fund-pdf', {
                method: 'POST',
                body: formData,
            });

            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.error || `API returned status ${response.status}`);
            }

            const result = await response.json();
            const extractedData = result.data as ExtractedFundData;
            
            // FIX: Use enum member instead of string literal.
            updateSourceStatus(source.id, ValidationStatus.NeedsValidation, { extractedData });
            setEditingData({ source, data: extractedData });
            setIsModalOpen(true);

        } catch (error) {
            throw error;
        }
    };
    
    const handleTriggerUpload = (id: string) => {
        fileInputRefs.current[id]?.click();
    };

    const handleConfirm = (sourceId: string, updatedData: any) => {
        // FIX: Use enum member instead of string literal.
        setDataSources(prev => prev.map(s => s.id === sourceId ? { ...s, status: ValidationStatus.Completed, extractedData: updatedData } : s));
        setIsModalOpen(false);
        setEditingData(null);
    };

    const handleReupload = (sourceId: string) => {
        // FIX: Use enum member instead of string literal.
        updateSourceStatus(sourceId, ValidationStatus.NeedsCorrection);
        setIsModalOpen(false);
        setEditingData(null);
        setTimeout(() => handleTriggerUpload(sourceId), 100);
    };

    const stats = useMemo(() => {
        // FIX: Use enum members instead of string literals.
        const filesUploaded = dataSources.filter(s => s.status !== ValidationStatus.Pending).length;
        const awaitingValidation = dataSources.filter(s => s.status === ValidationStatus.NeedsValidation).length;
        const validated = dataSources.filter(s => s.status === ValidationStatus.Completed).length;
        const needsCorrection = dataSources.filter(s => s.status === ValidationStatus.NeedsCorrection).length;
        const total = dataSources.length;
        return {
            filesUploaded,
            awaitingValidation,
            validated,
            needsCorrection,
            uploadProgress: (filesUploaded / total) * 100,
            validationProgress: (validated / total) * 100,
            isComplete: validated === total,
        };
    }, [dataSources]);
    
    const renderDataSourceGroup = (category: DataSourceCategory, title: string, note?: string) => {
        const sources = dataSources.filter(ds => ds.category === category);
        // FIX: Use enum member instead of string literal.
        const completedCount = sources.filter(s => s.status === ValidationStatus.Completed).length;
        return (
            <div className="bg-white p-6 rounded-lg shadow-sm">
                <div className="flex justify-between items-center mb-4">
                    <h3 className="text-lg font-semibold text-gray-800">{title}</h3>
                    <span className="text-sm font-medium text-gray-500">{completedCount} / {sources.length} Complete</span>
                </div>
                {note && <p className="text-sm bg-blue-50 text-blue-700 p-3 rounded-md mb-4">{note}</p>}
                <div className="space-y-3">
                    {sources.map(source => (
                        <div key={source.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-md">
                            <div className="flex items-center">
                                <FileText className="h-5 w-5 text-gray-400 mr-3"/>
                                <div>
                                    <p className="font-medium text-gray-700">{source.name}</p>
                                    <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${getStatusStyles(source.status)}`}>
                                        {source.status}
                                    </span>
                                </div>
                            </div>
                            <div>
                                {/* FIX: Use enum members instead of string literals. */}
                                {source.status === ValidationStatus.Pending && <button onClick={() => handleTriggerUpload(source.id)} className="flex items-center text-sm bg-blue-600 text-white px-3 py-1.5 rounded-md hover:bg-blue-700 transition"><Upload className="h-4 w-4 mr-2" />Upload</button>}
                                {source.status === ValidationStatus.Processing && <Loader2 className="h-5 w-5 text-blue-600 animate-spin" />}
                                {source.status === ValidationStatus.Completed && <CheckCircle className="h-5 w-5 text-green-600" />}
                                {source.status === ValidationStatus.NeedsCorrection && <button onClick={() => handleTriggerUpload(source.id)} className="flex items-center text-sm bg-red-600 text-white px-3 py-1.5 rounded-md hover:bg-red-700 transition"><RefreshCw className="h-4 w-4 mr-2" />Re-upload</button>}
                                {source.status === ValidationStatus.NeedsValidation && <button onClick={() => { setEditingData({ source, data: source.extractedData! }); setIsModalOpen(true); }} className="flex items-center text-sm bg-yellow-500 text-white px-3 py-1.5 rounded-md hover:bg-yellow-600 transition"><AlertTriangle className="h-4 w-4 mr-2" />Validate</button>}
                                <input type="file" ref={el => fileInputRefs.current[source.id] = el} onChange={(e) => handleFileChange(e, source)} accept={source.fileType} className="hidden" />
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        );
    };

    return (
        <div className="space-y-6">
            <div className="bg-white p-6 rounded-lg shadow-sm">
                <div className="flex justify-between items-start">
                    <div>
                        <h2 className="text-xl font-bold text-gray-800">September 2025 Data Integration</h2>
                        <p className="text-gray-500">Treasury Investment Performance - Enhanced Validation Workflow</p>
                        <p className="mt-2 text-sm font-semibold text-blue-600">Upload → Extract → Validate → Confirm → Complete</p>
                    </div>
                    <div className="text-right">
                        <p className="font-semibold">Target Date</p>
                        <p className="text-gray-600">September 30, 2025</p>
                    </div>
                </div>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="bg-white p-4 rounded-lg shadow-sm"><h4 className="font-semibold">Files Uploaded</h4><p className="text-2xl font-bold text-blue-600">{stats.filesUploaded} of {dataSources.length}</p></div>
                <div className="bg-white p-4 rounded-lg shadow-sm"><h4 className="font-semibold">Awaiting Validation</h4><p className="text-2xl font-bold text-yellow-600">{stats.awaitingValidation}</p></div>
                <div className="bg-white p-4 rounded-lg shadow-sm"><h4 className="font-semibold">Validated & Confirmed</h4><p className="text-2xl font-bold text-green-600">{stats.validated} ({stats.validationProgress.toFixed(0)}%)</p></div>
                <div className="bg-white p-4 rounded-lg shadow-sm"><h4 className="font-semibold">Needs Correction</h4><p className="text-2xl font-bold text-red-600">{stats.needsCorrection}</p></div>
            </div>

            <div className="bg-white p-4 rounded-lg shadow-sm space-y-3">
                <div>
                    <label className="text-sm font-medium">Upload Progress</label>
                    <div className="w-full bg-gray-200 rounded-full h-2.5"><div className="bg-blue-600 h-2.5 rounded-full" style={{ width: `${stats.uploadProgress}%` }}></div></div>
                </div>
                <div>
                    <label className="text-sm font-medium">Validation & Confirmation Progress</label>
                    <div className="w-full bg-gray-200 rounded-full h-2.5"><div className="bg-green-600 h-2.5 rounded-full" style={{ width: `${stats.validationProgress}%` }}></div></div>
                </div>
            </div>

            {stats.isComplete && (
                <div className="bg-green-50 border-l-4 border-green-500 text-green-700 p-6 rounded-lg shadow-sm">
                    <h3 className="text-lg font-bold">Data Integration & Validation Complete!</h3>
                    <p className="mt-2">All 8 data sources have been successfully uploaded, validated, and confirmed.</p>
                    <div className="mt-4 flex space-x-4">
                        <button className="bg-green-600 text-white px-4 py-2 rounded-md hover:bg-green-700">View Updated Dashboard</button>
                        <button className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700">Calculate TWR & Generate Reports</button>
                        <button className="bg-gray-700 text-white px-4 py-2 rounded-md hover:bg-gray-800">Export to Database</button>
                    </div>
                </div>
            )}

            {stats.awaitingValidation > 0 && !stats.isComplete && (
                <div className="bg-yellow-50 border-l-4 border-yellow-400 text-yellow-800 p-4 rounded-lg shadow-sm">
                    <h3 className="font-bold">Data Validation Required</h3>
                    <ul className="mt-2 list-disc list-inside text-sm">
                        <li>Verify all monetary amounts against source documents.</li>
                        <li>Check that account numbers, ISIN codes, and other identifiers are correct.</li>
                        <li>Ensure all return percentages (%) are accurate.</li>
                        <li>Confirm statement dates and reporting periods.</li>
                    </ul>
                    <p className="mt-2 text-sm">You can edit any extracted values directly in the validation modal before confirming.</p>
                </div>
            )}
            
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="space-y-6">
                    {renderDataSourceGroup(DataSourceCategory.Cash, "Cash Sources")}
                    {renderDataSourceGroup(DataSourceCategory.Workday, "Workday Trial Balance Report", "Single consolidated Workday report contains all 3 required ledger accounts.")}
                </div>
                <div className="space-y-6">
                    {renderDataSourceGroup(DataSourceCategory.Fund, "Fund Manager Sources")}
                </div>
            </div>

            {isModalOpen && editingData && (
                <ValidationModal
                    isOpen={isModalOpen}
                    onClose={() => setIsModalOpen(false)}
                    editingData={editingData}
                    onConfirm={handleConfirm}
                    onReupload={handleReupload}
                />
            )}
        </div>
    );
};

export default DataIntegration;