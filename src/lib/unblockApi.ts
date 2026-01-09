import crypto from 'crypto';

// Unblock API Configuration
export const UNBLOCK_CONFIG = {
  SANDBOX: {
    widgetUrl: 'https://testing.unblock.ch/unblock-payment.min.js',
    apiUrl: 'https://testing.unblock.ch',
    apiKey: 'z7aLDo72XtWyk-P1mhY90rjSWMO9w45B2'
  },
  PROD: {
    widgetUrl: 'https://portal.unblock.ch/unblock-payment.min.js',
    apiUrl: 'https://portal.unblock.ch',
    apiKey: '-xOQeZEeUEMGIHR7lphT5XLFEyi0UlBO'
  }
};

export interface TransactionVerificationRequest {
  txKey: string; // Operation code from transaction
}

export interface TransactionVerificationResponse {
  headerStatus: {
    code: number;
    description: string;
  };
  serverTime: string;
  message: string;
  data: {
    isProcessed: boolean;
    isApproved: boolean;
    isPending: boolean;
    service: {
      code: number;
      description: string;
    };
    transaction: {
      dt: string;
      cardType: string;
      cardDisplay: string;
      status: number;
      codOper: string;
      amountRequested: number;
      authCode: string;
      authStatus: string;
      authMsg: string;
      authGuid: string;
      email: string;
      returnUrl: string;
    };
    redirectURL: string;
    headerStatus: string;
  };
  success: null | boolean;
}

// Generate unique ID for request
export function generateUniqueId(): string {
  return `REQ-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
}

// Base64 encode for Basic Auth
export function base64Encode(str: string): string {
  if (typeof window !== 'undefined') {
    return window.btoa(str);
  }
  return Buffer.from(str).toString('base64');
}

// Base64 to Hex conversion
export function base64ToHex(base64: string): string {
  if (typeof window !== 'undefined') {
    const raw = window.atob(base64);
    let hex = '';
    for (let i = 0; i < raw.length; i++) {
      const hexByte = raw.charCodeAt(i).toString(16).padStart(2, '0');
      hex += hexByte;
    }
    return hex;
  }
  return Buffer.from(base64, 'base64').toString('hex');
}

// HMAC SHA256 signature
export async function hmacSHA256(secret: string, data: string): Promise<string> {
  if (typeof window !== 'undefined' && window.crypto && window.crypto.subtle) {
    // Browser environment
    const encoder = new TextEncoder();
    const keyData = encoder.encode(secret);
    const messageData = encoder.encode(data);

    const key = await window.crypto.subtle.importKey(
      'raw',
      keyData,
      { name: 'HMAC', hash: 'SHA-256' },
      false,
      ['sign']
    );

    const signature = await window.crypto.subtle.sign('HMAC', key, messageData);
    return Array.from(new Uint8Array(signature))
      .map(b => b.toString(16).padStart(2, '0'))
      .join('');
  } else {
    // Node.js environment
    return crypto
      .createHmac('sha256', secret)
      .update(data)
      .digest('hex');
  }
}

// Verify HMAC signature
export async function verifySignature(params: {
  apiKey: string;
  method: string;
  path: string;
  uuId: string;
  nonce: string;
  timestamp: string;
  secret: string;
  signatureHex: string;
}): Promise<boolean> {
  const { apiKey, method, path, uuId, nonce, timestamp, secret, signatureHex } = params;

  const dataToSign = apiKey + method + path + uuId + nonce + timestamp;
  const expectedHex = await hmacSHA256(secret, dataToSign);

  const providedHex = /^[0-9a-f]+$/i.test(signatureHex)
    ? signatureHex.toLowerCase()
    : base64ToHex(signatureHex);

  return expectedHex === providedHex;
}

// Validate response timestamp (prevent replay attacks)
export function validateTimestamp(
  timestamp: string,
  maxWindowMs: number = 300000 // 5 minutes default
): { isValid: boolean; error?: string } {
  const currentTime = Date.now();
  const requestTime = parseInt(timestamp);

  if (Math.abs(currentTime - requestTime) > maxWindowMs) {
    return {
      isValid: false,
      error: 'Request timestamp outside acceptable window'
    };
  }

  return { isValid: true };
}

// Validate transaction request
export async function validateTransactionResponse(
  response: Response,
  secret: string,
  uuId: string,
  url: string
): Promise<{ isValid: boolean; error?: string }> {
  // Extract headers
  const apiKey = response.headers.get('x-api-key');
  const signature = response.headers.get('x-signature');
  const timestamp = response.headers.get('x-timestamp');
  const nonce = response.headers.get('x-nonce');

  // Check required headers
  if (!apiKey || !signature || !timestamp || !nonce) {
    return {
      isValid: false,
      error: 'Missing required authentication headers'
    };
  }

  // Validate timestamp (5 minutes for sandbox, 90 seconds for production)
  const timestampValidation = validateTimestamp(timestamp, 300000);
  if (!timestampValidation.isValid) {
    return timestampValidation;
  }

  // Verify signature
  const signatureHex = base64ToHex(signature);
  const isValidSignature = await verifySignature({
    apiKey,
    method: 'POST',
    path: url,
    uuId,
    nonce,
    timestamp,
    secret,
    signatureHex
  });

  if (!isValidSignature) {
    return {
      isValid: false,
      error: 'Invalid signature'
    };
  }

  return { isValid: true };
}

// Verify transaction with Unblock API
export async function verifyTransaction(
  codOper: string,
  merchantToken: string,
  serviceToken: string,
  environment: 'SANDBOX' | 'PROD' = 'SANDBOX'
): Promise<{
  success: boolean;
  data?: TransactionVerificationResponse;
  error?: string;
}> {
  const config = UNBLOCK_CONFIG[environment];
  const url = `${config.apiUrl}/Hashing/v2/txVerify`;
  const uuId = generateUniqueId();

  try {
    // Create Basic Auth header
    const credentials = base64Encode(`${merchantToken}:${serviceToken}`);
    const authHeader = `Basic ${credentials}`;

    // Make request
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Authorization': authHeader,
        'Content-Type': 'application/json',
        'Accept': 'application/json',
        'X-Reference': uuId,
        'X-Api-Key': config.apiKey
      },
      body: JSON.stringify({ txKey: codOper })
    });

    // Check HTTP status
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    // Validate signature
    const validation = await validateTransactionResponse(
      response.clone(),
      serviceToken,
      uuId,
      url
    );

    if (!validation.isValid) {
      return {
        success: false,
        error: `Signature validation failed: ${validation.error}`
      };
    }

    // Parse response
    const responseData: TransactionVerificationResponse = await response.json();

    return {
      success: true,
      data: responseData
    };
  } catch (error) {
    console.error('Transaction verification error:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error occurred'
    };
  }
}

// Helper to check if transaction is approved
export function isTransactionApproved(
  response: TransactionVerificationResponse
): boolean {
  return (
    response.data.isProcessed &&
    response.data.isApproved &&
    response.data.transaction.status === 1
  );
}

// Helper to get transaction status message
export function getTransactionStatusMessage(
  response: TransactionVerificationResponse
): string {
  const { data } = response;

  if (!data.isProcessed) {
    return data.service.description;
  }

  if (data.isApproved) {
    return `Approved - ${data.transaction.authMsg}`;
  }

  return `Declined - ${data.transaction.authMsg}`;
}

// Response code descriptions
export const RESPONSE_CODES: Record<number, string> = {
  200: 'Success',
  400: 'Invalid request',
  600: 'Invalid merchant',
  601: 'Merchant suspended',
  602: 'Missing argument',
  603: 'Amount less than minimum',
  604: 'Amount greater than maximum',
  605: 'Invalid card number',
  606: 'Invalid security code',
  607: 'Invalid card type',
  608: 'Invalid email',
  609: 'Invalid first name',
  610: 'Invalid last name',
  611: 'Invalid phone',
  612: 'Duplicated transaction',
  613: 'Reached monthly limit',
  614: 'Reached daily limit',
  900: 'Connection error'
};

// Authorization code descriptions
export const AUTH_CODES: Record<string, string> = {
  '00': 'APPROVAL',
  '05': 'Do not honor',
  '13': 'Invalid amount',
  '14': 'Invalid account number',
  '51': 'Insufficient funds',
  '54': 'Expired card',
  '57': 'Transaction not allowed',
  '62': 'Restricted card',
  '65': 'Activity count limit exceeded'
};
