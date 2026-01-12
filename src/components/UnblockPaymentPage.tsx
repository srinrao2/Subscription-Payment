import React, { useState, useEffect } from 'react';
import { CreditCard, AlertCircle, CheckCircle, Loader2, ShieldCheck } from 'lucide-react';

// TypeScript Interfaces based on Unblock Widget Specification
interface CustomerInfo {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  zipCode: string;
  birthDate: string;
  orderReference: string;
  redirectURL?: string | null;
  returnUrl?: string | null;
}

interface CardInfo {
  cardNumber: string;
  expiryDate: string;
  cvv: string;
}

interface TransactionResponse {
  isProcessed: boolean;
  isApproved: boolean;
  isPending: boolean;
  service: {
    code: number;
    description: string;
  };
  transaction?: {
    date: string;
    authCode: string;
    authStatus: string;
    cardRef: string;
    cardType: string;
    cardHolder: string;
    authDesc: string;
    amountPaid: string;
    trxRef: string;
    trxToken: string;
    amountRequested: number;
    email: string;
    codOper: string;
    status: number;
  };
  redirectURL?: string;
}

// Extend Window interface for Unblock Widget
declare global {
  interface Window {
    ubCbWidget: {
      init: (useStyle: boolean, token: string) => void;
      showForm: (amount: number, customerInfo: CustomerInfo) => void;
      hideForm: () => void;
    };
    EventBus: {
      onResponse: (callback: (data: TransactionResponse) => void) => void;
      onCancel: (callback: () => void) => void;
    };
  }
}

// Dummy Product Data
const PRODUCTS = [
  {
    id: 1,
    name: 'Monthly Plan',
    description: 'Access to all premium features',
    price: 49.99,
    image: ''
  },
  {
    id: 2,
    name: 'Pro Subscription',
    description: 'Annually Plan',
    price: 569.99,
    image: ''
  }
];

const US_STATES = [
  { code: 'AL', name: 'Alabama' }, { code: 'AK', name: 'Alaska' }, { code: 'AZ', name: 'Arizona' },
  { code: 'AR', name: 'Arkansas' }, { code: 'CA', name: 'California' }, { code: 'CO', name: 'Colorado' },
  { code: 'CT', name: 'Connecticut' }, { code: 'DE', name: 'Delaware' }, { code: 'FL', name: 'Florida' },
  { code: 'GA', name: 'Georgia' }, { code: 'HI', name: 'Hawaii' }, { code: 'ID', name: 'Idaho' },
  { code: 'IL', name: 'Illinois' }, { code: 'IN', name: 'Indiana' }, { code: 'IA', name: 'Iowa' },
  { code: 'KS', name: 'Kansas' }, { code: 'KY', name: 'Kentucky' }, { code: 'LA', name: 'Louisiana' },
  { code: 'ME', name: 'Maine' }, { code: 'MD', name: 'Maryland' }, { code: 'MA', name: 'Massachusetts' },
  { code: 'MI', name: 'Michigan' }, { code: 'MN', name: 'Minnesota' }, { code: 'MS', name: 'Mississippi' },
  { code: 'MO', name: 'Missouri' }, { code: 'MT', name: 'Montana' }, { code: 'NE', name: 'Nebraska' },
  { code: 'NV', name: 'Nevada' }, { code: 'NH', name: 'New Hampshire' }, { code: 'NJ', name: 'New Jersey' },
  { code: 'NM', name: 'New Mexico' }, { code: 'NY', name: 'New York' }, { code: 'NC', name: 'North Carolina' },
  { code: 'ND', name: 'North Dakota' }, { code: 'OH', name: 'Ohio' }, { code: 'OK', name: 'Oklahoma' },
  { code: 'OR', name: 'Oregon' }, { code: 'PA', name: 'Pennsylvania' }, { code: 'RI', name: 'Rhode Island' },
  { code: 'SC', name: 'South Carolina' }, { code: 'SD', name: 'South Dakota' }, { code: 'TN', name: 'Tennessee' },
  { code: 'TX', name: 'Texas' }, { code: 'UT', name: 'Utah' }, { code: 'VT', name: 'Vermont' },
  { code: 'VA', name: 'Virginia' }, { code: 'WA', name: 'Washington' }, { code: 'WV', name: 'West Virginia' },
  { code: 'WI', name: 'Wisconsin' }, { code: 'WY', name: 'Wyoming' }
];

const UnblockPaymentPage: React.FC = () => {
  const [selectedProduct, setSelectedProduct] = useState<typeof PRODUCTS[0] | null>(null);
  const [isWidgetLoaded, setIsWidgetLoaded] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [showDisclaimer, setShowDisclaimer] = useState(false);
  const [transactionResult, setTransactionResult] = useState<TransactionResponse | null>(null);

  // New Card State
  const [cardInfo, setCardInfo] = useState<CardInfo>({
    cardNumber: '',
    expiryDate: '',
    cvv: ''
  });

  // Error tracking state
  const [errors, setErrors] = useState<Partial<CardInfo>>({});

  const [customerInfo, setCustomerInfo] = useState<CustomerInfo>({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    address: '',
    city: '',
    zipCode: '',
    birthDate: '1990-01-15',
    orderReference: '',
    redirectURL: null,
    returnUrl: 'https://yoursite.com/payment-response'
  });

  // Unblock Configuration
  const MERCHANT_TOKEN = '123456ABCDEF'; // Replace with your actual token
  const WIDGET_URL = 'https://testing.unblock.ch/unblock-payment.min.js'; // Use PROD URL for production

  useEffect(() => {
    // Load Unblock Widget Script
    const script = document.createElement('script');
    script.id = 'ub-scr-widget';
    script.src = WIDGET_URL;
    script.setAttribute('data-style', 'none');
    script.setAttribute('data-token', MERCHANT_TOKEN);
    script.setAttribute('data-return-url', 'https://mysite.com/paymentResponse');
    script.async = true;

    script.onload = () => {
      console.log('Unblock Widget loaded successfully');
      
      // Initialize widget
      if (window.ubCbWidget) {
        window.ubCbWidget.init(false, MERCHANT_TOKEN);
        setIsWidgetLoaded(true);
      }

      // Setup event listeners
      if (window.EventBus) {
        // Handle payment response
        window.EventBus.onResponse((data: TransactionResponse) => {
          console.log('Transaction Response:', data);
          setIsProcessing(false);
          setTransactionResult(data);
        });

        // Handle cancellation
        window.EventBus.onCancel(() => {
          console.log('Payment cancelled by user');
          setIsProcessing(false);
          setSelectedProduct(null);
        });
      }
    };

    script.onerror = () => {
      console.error('Failed to load Unblock Widget');
      setIsWidgetLoaded(false);
    };

    document.body.appendChild(script);

    return () => {
      // Cleanup
      const existingScript = document.getElementById('ub-scr-widget');
      if (existingScript) {
        document.body.removeChild(existingScript);
      }
    };
  }, []);

  const handleProductSelect = (product: typeof PRODUCTS[0]) => {
    setSelectedProduct(product);
    setTransactionResult(null);
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setCustomerInfo(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleCardChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let { name, value } = e.target;

    // Formatting logic
    if (name === 'cardNumber') {
      value = value.replace(/\D/g, '').replace(/(.{4})/g, '$1 ').trim().slice(0, 19);
    } else if (name === 'expiryDate') {
      value = value.replace(/\D/g, '').replace(/^(\d{2})(\d)/, '$1/$2').slice(0, 5);
    } else if (name === 'cvv') {
      value = value.replace(/\D/g, '').slice(0, 4);
    }

    setCardInfo(prev => ({
      ...prev,
      [name]: value
    }));

    // Clear error when user types
    if (errors[name as keyof CardInfo]) {
      setErrors(prev => ({ ...prev, [name]: undefined }));
    }
  };

  const validateCard = (): boolean => {
    const newErrors: Partial<CardInfo> = {};
    const cleanCard = cardInfo.cardNumber.replace(/\s/g, '');

    if (cleanCard.length !== 16) {
      newErrors.cardNumber = 'Card number must be 16 digits';
    }
    if (!/^\d{2}\/\d{2}$/.test(cardInfo.expiryDate)) {
      newErrors.expiryDate = 'Format MM/YY required';
    }
    if (cardInfo.cvv.length < 3) {
      newErrors.cvv = 'CVV is too short';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handlePayment = () => {
    if (!selectedProduct || !window.ubCbWidget) {
      console.error('Widget not loaded or no product selected');
      return;
    }

    // Basic Validation
    if (!customerInfo.firstName || !customerInfo.lastName || !customerInfo.email || !customerInfo.address) {
      alert('Please fill in all required billing information fields.');
      return;
    }

    // Run Card Validation
    if (!validateCard()) {
      return;
    }

    setIsProcessing(true);
    setShowDisclaimer(false);

    // Update order reference with timestamp
    const updatedCustomerInfo = {
      ...customerInfo,
      orderReference: `ORDER-${Date.now()}`
    };

    // Show Unblock payment form
    window.ubCbWidget.showForm(selectedProduct.price, updatedCustomerInfo);
  };

  const handleCancel = () => {
    if (window.ubCbWidget) {
      window.ubCbWidget.hideForm();
    }
    setIsProcessing(false);
    setSelectedProduct(null);
  };

  const renderTransactionResult = () => {
    if (!transactionResult) return null;

    const isSuccess = transactionResult.isProcessed && transactionResult.isApproved;
    const isDeclined = transactionResult.isProcessed && !transactionResult.isApproved;
    const isError = !transactionResult.isProcessed;

    return (
      <div className={`p-6 rounded-lg border-2 ${
        isSuccess ? 'bg-green-50 border-green-500' : 
        isDeclined ? 'bg-red-50 border-red-500' : 
        'bg-yellow-50 border-yellow-500'
      }`}>
        <div className="flex items-center gap-3 mb-4">
          {isSuccess && <CheckCircle className="w-8 h-8 text-green-600" />}
          {(isDeclined || isError) && <AlertCircle className="w-8 h-8 text-red-600" />}
          <h3 className="text-xl font-bold">
            {isSuccess && 'Payment Successful!'}
            {isDeclined && 'Payment Declined'}
            {isError && 'Transaction Error'}
          </h3>
        </div>

        <div className="space-y-2 text-sm">
          <div className="flex justify-between">
            <span className="font-medium">Status:</span>
            <span>{transactionResult.service.description}</span>
          </div>

          {transactionResult.transaction && (
            <>
              <div className="flex justify-between">
                <span className="font-medium">Amount:</span>
                <span>${transactionResult.transaction.amountPaid}</span>
              </div>
              <div className="flex justify-between">
                <span className="font-medium">Card:</span>
                <span>{transactionResult.transaction.cardType} •••• {transactionResult.transaction.cardRef}</span>
              </div>
              <div className="flex justify-between">
                <span className="font-medium">Auth Code:</span>
                <span>{transactionResult.transaction.authCode}</span>
              </div>
              <div className="flex justify-between">
                <span className="font-medium">Transaction ID:</span>
                <span className="font-mono text-xs">{transactionResult.transaction.codOper}</span>
              </div>
              <div className="flex justify-between">
                <span className="font-medium">Message:</span>
                <span>{transactionResult.transaction.authDesc}</span>
              </div>
            </>
          )}
        </div>

        <button
          onClick={() => {
            setTransactionResult(null);
            setSelectedProduct(null);
          }}
          className="mt-4 w-full py-2 px-4 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
        >
          Make Another Payment
        </button>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 p-6">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">
            Payment Plan
          </h1>
          <p className="text-gray-600">
            Secure payments powered by Unblock Virtual Asset Service Provider
          </p>
        </div>

        {/* Widget Status */}
        <div className={`mb-6 p-4 rounded-lg ${
          isWidgetLoaded ? 'bg-green-50 border border-green-200' : 'bg-yellow-50 border border-yellow-200'
        }`}>
          <div className="flex items-center gap-2">
            {isWidgetLoaded ? (
              <>
                <CheckCircle className="w-5 h-5 text-green-600" />
                <span className="text-green-800">Unblock Widget Loaded Successfully</span>
              </>
            ) : (
              <>
                <Loader2 className="w-5 h-5 text-yellow-600 animate-spin" />
                <span className="text-yellow-800">Loading Unblock Widget...</span>
              </>
            )}
          </div>
        </div>

        {/* Transaction Result */}
        {transactionResult && (
          <div className="mb-6">
            {renderTransactionResult()}
          </div>
        )}

        {/* Products Grid */}
        {!transactionResult && (
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            {PRODUCTS.map((product) => (
              <div
                key={product.id}
                className={`bg-white rounded-xl shadow-lg p-6 cursor-pointer transition-all ${
                  selectedProduct?.id === product.id
                    ? 'ring-4 ring-blue-500 scale-105'
                    : 'hover:shadow-xl hover:scale-102'
                }`}
                onClick={() => handleProductSelect(product)}
              >
                <div className="text-6xl mb-4 text-center">{product.image}</div>
                <h3 className="text-xl font-bold mb-2">{product.name}</h3>
                <p className="text-gray-600 text-sm mb-4">{product.description}</p>
                <div className="text-3xl font-bold text-blue-600">
                  ${product.price.toFixed(2)}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Payment Section */}
        {selectedProduct && !transactionResult && (
          <div className="bg-white rounded-xl shadow-xl p-8">
            <h2 className="text-2xl font-bold mb-6">Complete Your Purchase</h2>

            {/* Selected Product Summary */}
            <div className="bg-gray-50 rounded-lg p-4 mb-6">
              <div className="flex justify-between items-center">
                <div>
                  <h3 className="font-semibold">{selectedProduct.name}</h3>
                  <p className="text-sm text-gray-600">{selectedProduct.description}</p>
                </div>
                <div className="text-2xl font-bold text-blue-600">
                  ${selectedProduct.price.toFixed(2)}
                </div>
              </div>
            </div>

            {/* Customer Information Form */}
            <div className="mb-8">
              <h3 className="text-lg font-semibold mb-4 border-b pb-2">Billing Information</h3>
              <div className="grid md:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-sm font-medium text-gray-700">First Name</label>
                  <input
                    type="text"
                    name="firstName"
                    value={customerInfo.firstName}
                    onChange={handleInputChange}
                    placeholder="John"
                    className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                    required
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-sm font-medium text-gray-700">Last Name</label>
                  <input
                    type="text"
                    name="lastName"
                    value={customerInfo.lastName}
                    onChange={handleInputChange}
                    placeholder="Doe"
                    className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                    required
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-sm font-medium text-gray-700">Email Address</label>
                  <input
                    type="email"
                    name="email"
                    value={customerInfo.email}
                    onChange={handleInputChange}
                    placeholder="john.doe@example.com"
                    className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                    required
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-sm font-medium text-gray-700">Phone Number</label>
                  <input
                    type="tel"
                    name="phone"
                    value={customerInfo.phone}
                    onChange={handleInputChange}
                    placeholder="+1-555-0123"
                    className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                  />
                </div>
                <div className="md:col-span-2 space-y-1">
                  <label className="text-sm font-medium text-gray-700">Street Address</label>
                  <input
                    type="text"
                    name="address"
                    value={customerInfo.address}
                    onChange={handleInputChange}
                    placeholder="123 Main Street"
                    className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                    required
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-sm font-medium text-gray-700">City</label>
                  <input
                    type="text"
                    name="city"
                    value={customerInfo.city}
                    onChange={handleInputChange}
                    placeholder="Miami"
                    className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-sm font-medium text-gray-700">State</label>
                  <select
                    name="state"
                    onChange={handleInputChange}
                    className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none bg-white"
                  >
                    <option value="">Select State</option>
                    {US_STATES.map(state => (
                      <option key={state.code} value={state.code}>
                        {state.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="text-sm font-medium text-gray-700">Zip Code</label>
                  <input
                    type="text"
                    name="zipCode"
                    value={customerInfo.zipCode}
                    onChange={handleInputChange}
                    placeholder="33178"
                    className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                  />
                </div>
              </div>
            </div>

            {/* Card Details Section */}
            <div className="mb-8 p-4 bg-gray-50 rounded-xl border border-gray-200">
              <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                <CreditCard className="w-5 h-5 text-blue-600" />
                Card Details
              </h3>
              <div className="grid md:grid-cols-4 gap-4">
                <div className="md:col-span-2 space-y-1">
                  <label className="text-sm font-medium text-gray-700">Card Number</label>
                  <input
                    type="text"
                    name="cardNumber"
                    value={cardInfo.cardNumber}
                    onChange={handleCardChange}
                    placeholder="4111 1111 1111 1111"
                    className={`w-full p-2 border rounded-lg outline-none ${errors.cardNumber ? 'border-red-500 ring-1 ring-red-500' : 'focus:ring-2 focus:ring-blue-500'}`}
                  />
                  {errors.cardNumber && <p className="text-xs text-red-500">{errors.cardNumber}</p>}
                </div>
                <div className="space-y-1">
                  <label className="text-sm font-medium text-gray-700">Expiry (MM/YY)</label>
                  <input
                    type="text"
                    name="expiryDate"
                    value={cardInfo.expiryDate}
                    onChange={handleCardChange}
                    placeholder="12/28"
                    className={`w-full p-2 border rounded-lg outline-none ${errors.expiryDate ? 'border-red-500 ring-1 ring-red-500' : 'focus:ring-2 focus:ring-blue-500'}`}
                  />
                  {errors.expiryDate && <p className="text-xs text-red-500">{errors.expiryDate}</p>}
                </div>
                <div className="space-y-1">
                  <label className="text-sm font-medium text-gray-700">CVV</label>
                  <input
                    type="password"
                    name="cvv"
                    value={cardInfo.cvv}
                    onChange={handleCardChange}
                    placeholder="123"
                    className={`w-full p-2 border rounded-lg outline-none ${errors.cvv ? 'border-red-500 ring-1 ring-red-500' : 'focus:ring-2 focus:ring-blue-500'}`}
                  />
                  {errors.cvv && <p className="text-xs text-red-500">{errors.cvv}</p>}
                </div>
              </div>
            </div>

            {/* Required Disclaimer */}
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
              <div className="flex items-start gap-3">
                <ShieldCheck className="w-6 h-6 text-blue-600 flex-shrink-0 mt-1" />
                <div className="text-sm text-gray-700">
                  <button
                    onClick={() => setShowDisclaimer(!showDisclaimer)}
                    className="font-semibold text-blue-600 hover:text-blue-700 mb-2 block"
                  >
                    Important Information Regarding Your Payment {showDisclaimer ? '▼' : '▶'}
                  </button>
                  
                  {showDisclaimer && (
                    <div className="space-y-2">
                      <p>
                        <strong>UNBLOCK</strong> is a Virtual Asset Service Provider that enables the ramp to purchase 
                        Stablecoin (USDC) with credit or debit cards and is an independent company. You will securely 
                        pay with credit card to buy the Stablecoin (USDC), that will be used to pay for products and 
                        services of <strong>Your Merchant Name</strong>.
                      </p>
                      <p>
                        By using UNBLOCK to buy Stablecoin (USDC), with credit or debit card, to pay Your Merchant Name, 
                        you are not making a credit or debit card transaction with Your Merchant Name, and as a result, 
                        certain credit card protections on claims towards Your Merchant Name, such as chargeback or 
                        refunds will not be available. Your claims and protections would be based on the purchase of 
                        Stablecoin (USDC or USDT) in UNBLOCK.
                      </p>
                    </div>
                  )}
                  
                  {!showDisclaimer && (
                    <p>
                      You are about to make a secure credit or debit card payment to purchase a digital asset—
                      specifically, a Stablecoin (USDC or USDT)—through UNBLOCK. These funds will then be used to 
                      pay for products or services offered by Your Merchant Name.
                    </p>
                  )}
                </div>
              </div>
            </div>

            {/* Unblock Widget Container */}
            <div id="ub-form-container-payment" className="mb-6"></div>

            {/* Action Buttons */}
            <div className="flex gap-4">
              <button
                onClick={handlePayment}
                disabled={!isWidgetLoaded || isProcessing}
                className="flex-1 flex items-center justify-center gap-2 py-4 px-6 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
              >
                {isProcessing ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    Processing...
                  </>
                ) : (
                  <>
                    <CreditCard className="w-5 h-5" />
                    Pay ${selectedProduct.price.toFixed(2)}
                  </>
                )}
              </button>

              <button
                onClick={handleCancel}
                disabled={isProcessing}
                className="px-6 py-4 bg-gray-200 text-gray-700 rounded-lg font-semibold hover:bg-gray-300 disabled:opacity-50 transition-all"
              >
                Cancel
              </button>
            </div>

            {/* Powered by Unblock */}
            <div className="text-center mt-6 text-sm text-gray-500">
              Powered by <strong>UNBLOCK</strong> • Secure Payment Processing
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default UnblockPaymentPage;
