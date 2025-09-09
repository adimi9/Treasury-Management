
import { NextResponse } from 'next/server';
import { DocumentProcessorServiceClient } from '@google-cloud/documentai';
import type { protos } from '@google-cloud/documentai';
// FIX: Import Buffer to fix 'Cannot find name 'Buffer'' error.
import { Buffer } from 'buffer';

// --- Configuration ---
// Make sure these environment variables are set in your .env.local file
const projectId = process.env.GCP_PROJECT_ID;
const location = process.env.GCP_LOCATION; // Format is 'us' or 'eu'
const processorId = process.env.DOCAI_PROCESSOR_ID;
const credentialsJson = process.env.GOOGLE_CREDENTIALS_JSON;

if (!projectId || !location || !processorId || !credentialsJson) {
  console.error("Missing required environment variables for Google Document AI");
}

let documentaiClient: DocumentProcessorServiceClient;

try {
  const credentials = JSON.parse(credentialsJson!);
  documentaiClient = new DocumentProcessorServiceClient({
    credentials,
    apiEndpoint: `${location}-documentai.googleapis.com`,
  });
} catch (error) {
  console.error("Failed to parse Google credentials JSON:", error);
}


export async function POST(request: Request) {
  if (!documentaiClient) {
    return NextResponse.json({ error: 'Document AI client not initialized. Check server logs for details.' }, { status: 500 });
  }

  try {
    const formData = await request.formData();
    const file = formData.get('file') as File | null;

    if (!file) {
      return NextResponse.json({ error: 'No file uploaded.' }, { status: 400 });
    }

    const fileBuffer = await file.arrayBuffer();
    const encodedImage = Buffer.from(fileBuffer).toString('base64');
    
    const name = `projects/${projectId}/locations/${location}/processors/${processorId}`;

    const docRequest: protos.google.cloud.documentai.v1.IProcessRequest = {
      name,
      rawDocument: {
        content: encodedImage,
        mimeType: file.type,
      },
    };

    const [result] = await documentaiClient.processDocument(docRequest);
    const { document } = result;
    
    if (!document || !document.entities) {
        return NextResponse.json({ error: 'Failed to process document or no entities found.' }, { status: 500 });
    }

    // --- Data Extraction Logic ---
    // This assumes a Form Parser processor. You might need to adjust keys based on your processor's output.
    const extractedData: { [key: string]: string } = {};
    for (const entity of document.entities) {
        // Normalize keys: 'Market Value (SGD):' -> 'market_value_sgd'
        const key = entity.type?.replace(/[\s():]/g, '_').toLowerCase() || `unknown_key_${Math.random()}`;
        const value = entity.mentionText?.trim() || '';
        if (value) {
            extractedData[key] = value;
        }
    }

    // --- Parse and structure the extracted data ---
    const parseFloatOrZero = (val: string) => {
        if (!val) return 0;
        // Remove currency symbols, commas, and percentage signs before parsing
        const cleaned = val.replace(/[$,SGD%\s]/g, '');
        const num = parseFloat(cleaned);
        return isNaN(num) ? 0 : num;
    };

    // Find keys that match expected values. This is more robust than exact key matching.
    const findKey = (substring: string) => Object.keys(extractedData).find(k => k.includes(substring));

    const marketValueKey = findKey('market_value');
    const monthlyReturnKey = findKey('monthly_return');
    const ytdReturnKey = findKey('ytd_return');
    const inceptionReturnKey = findKey('since_inception');
    
    const structuredData = {
      marketValue: parseFloatOrZero(marketValueKey ? extractedData[marketValueKey] : '0'),
      monthlyReturn: parseFloatOrZero(monthlyReturnKey ? extractedData[monthlyReturnKey] : '0') / 100,
      ytdReturn: parseFloatOrZero(ytdReturnKey ? extractedData[ytdReturnKey] : '0') / 100,
      sinceInceptionReturn: parseFloatOrZero(inceptionReturnKey ? extractedData[inceptionReturnKey] : '0') / 100,
    };

    return NextResponse.json({ data: structuredData }, { status: 200 });
  } catch (error) {
    console.error('API Error:', error);
    const errorMessage = error instanceof Error ? error.message : 'An unknown error occurred';
    return NextResponse.json({ error: 'Failed to process file with Document AI.', details: errorMessage }, { status: 500 });
  }
}