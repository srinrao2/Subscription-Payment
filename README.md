# Unblock Payment Gateway - Next.js

Complete, ready-to-run Next.js application for Unblock Crypto Bridge payment integration.

## 🚀 Quick Start

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure Environment

```bash
cp .env.local.example .env.local
```

Edit `.env.local` and add your Unblock merchant token:

```env
NEXT_PUBLIC_MERCHANT_TOKEN=YOUR_ACTUAL_MERCHANT_TOKEN
NEXT_PUBLIC_ENVIRONMENT=sandbox
```

### 3. Run Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## 📦 What's Included

- ✅ Complete Next.js 14 setup with App Router
- ✅ TypeScript configuration
- ✅ Tailwind CSS styling
- ✅ Unblock Widget integration
- ✅ Payment form with dummy products
- ✅ Transaction verification
- ✅ HMAC signature validation
- ✅ Test card information
- ✅ Responsive design
- ✅ Required disclaimers

## 🎯 Features

### Dummy Products
- Premium Membership - $50.00
- Pro Subscription - $29.99
- Basic Plan - $9.99
- Enterprise Package - $199.99

### Test Cards
**Approved Transaction:**
```
Card: 4111111111111111
Exp: 12/28
CVV: 123
```

**Declined - Generic:**
```
Card: 4000520000000009
Exp: 12/28
CVV: 123
```

**Declined - Insufficient Funds:**
```
Card: 4000590000000004
Exp: 12/28
CVV: 123
```

## 📁 Project Structure

```
unblock-payment-nextjs/
├── src/
│   ├── app/
│   │   ├── layout.tsx          # Root layout
│   │   ├── page.tsx            # Home page
│   │   └── globals.css         # Global styles
│   ├── components/
│   │   └── UnblockPaymentPage.tsx  # Main payment component
│   └── lib/
│       └── unblockApi.ts       # API utilities
├── public/                     # Static files
├── .env.local.example          # Environment template
├── package.json
├── tsconfig.json
├── tailwind.config.js
├── next.config.js
└── README.md
```

## 🔧 Configuration

### Merchant Token

Get your merchant token from Unblock support and add it to `.env.local`:

```env
NEXT_PUBLIC_MERCHANT_TOKEN=YOUR_TOKEN_HERE
```

### Environment Selection

Choose between sandbox (testing) and production:

```env
# For testing
NEXT_PUBLIC_ENVIRONMENT=sandbox

# For production
NEXT_PUBLIC_ENVIRONMENT=production
```

### Widget URLs

The widget automatically uses the correct URL based on environment:

- **Sandbox**: `https://testing.unblock.ch/unblock-payment.min.js`
- **Production**: `https://portal.unblock.ch/unblock-payment.min.js`

## 🧪 Testing

### Test Flow

1. Start the development server: `npm run dev`
2. Open `http://localhost:3000`
3. Select a product (click on any product card)
4. Review order details
5. Click "Pay" button
6. Widget form will appear
7. Enter test card information:
   - Card: `4111111111111111`
   - Exp: `12/28`
   - CVV: `123`
8. Submit payment
9. View transaction result

### Test Scenarios

```bash
# Approved payment
Card: 4111111111111111

# Generic decline
Card: 4000520000000009

# Insufficient funds decline
Card: 4000590000000004

# Always use these for testing
Expiration: 12/28
CVV: 123
```

## 📝 Available Scripts

```bash
# Development
npm run dev          # Start dev server on http://localhost:3000

# Production
npm run build        # Build for production
npm start            # Start production server

# Code Quality
npm run lint         # Run ESLint
```

## 🎨 Customization

### Update Products

Edit `src/components/UnblockPaymentPage.tsx`, line 88:

```typescript
const PRODUCTS = [
  {
    id: 1,
    name: 'Your Product',
    description: 'Your description',
    price: 99.99,
    image: '🎁'
  },
  // Add more products...
];
```

### Modify Customer Data

Edit `src/components/UnblockPaymentPage.tsx`, line 97:

```typescript
const DUMMY_CUSTOMER: CustomerInfo = {
  firstName: 'John',
  lastName: 'Doe',
  email: 'john.doe@example.com',
  // ... customize other fields
};
```

### Change Styling

The project uses Tailwind CSS. Modify classes directly in components or update `tailwind.config.js` for theme changes.

## 🔐 Security

### Transaction Verification

The project includes HMAC signature verification in `src/lib/unblockApi.ts`:

```typescript
import { verifyTransaction } from '@/lib/unblockApi';

// Verify a transaction
const result = await verifyTransaction(
  codOper,          // Transaction code
  merchantToken,    // Your merchant token
  serviceToken,     // Your service token
  'sandbox'         // or 'production'
);
```

### Important Notes

- Never expose service tokens in frontend code
- Always verify transactions on the backend
- Use HTTPS in production
- Validate all user inputs
- Store minimal card information (handled by widget)

## 🐛 Troubleshooting

### Widget Not Loading

**Problem:** Blank screen or widget doesn't appear

**Solution:**
```bash
# 1. Check merchant token
cat .env.local

# 2. Check browser console (F12)
# Look for errors

# 3. Verify network connection
curl https://testing.unblock.ch/unblock-payment.min.js

# 4. Clear cache and restart
rm -rf .next
npm run dev
```

### Port Already in Use

**Problem:** Port 3000 is already in use

**Solution:**
```bash
# Option 1: Kill existing process
lsof -ti:3000 | xargs kill -9  # macOS/Linux
netstat -ano | findstr :3000   # Windows

# Option 2: Use different port
npm run dev -- -p 3001
```

### TypeScript Errors

**Problem:** Type errors during development

**Solution:**
```bash
# Check types
npm run build

# Restart TypeScript server in VS Code
# Ctrl+Shift+P → "TypeScript: Restart TS Server"
```

### Module Not Found

**Problem:** Cannot find module errors

**Solution:**
```bash
# Clean install
rm -rf node_modules package-lock.json
npm install

# Check imports match file structure
```

## 📱 Mobile Testing

### Test on Physical Device

```bash
# 1. Find your local IP
ifconfig | grep "inet "  # macOS/Linux
ipconfig                 # Windows

# 2. Start server with host binding
npm run dev -- -H 0.0.0.0

# 3. Access from mobile device
http://YOUR_IP:3000
# Example: http://192.168.1.100:3000
```

### Browser DevTools

```bash
# Chrome DevTools
# Press F12
# Click "Toggle device toolbar" icon
# Select mobile device for responsive testing
```

## 🚀 Production Deployment

### Vercel (Recommended)

```bash
# Install Vercel CLI
npm i -g vercel

# Deploy
vercel

# Set environment variables in Vercel dashboard:
# NEXT_PUBLIC_MERCHANT_TOKEN
# NEXT_PUBLIC_ENVIRONMENT=production
```

### Other Platforms

```bash
# Build
npm run build

# The build output is in .next/
# Deploy .next/ folder to your hosting provider
```

### Update Configuration for Production

```env
# .env.local
NEXT_PUBLIC_MERCHANT_TOKEN=your-production-token
NEXT_PUBLIC_ENVIRONMENT=production
NEXT_PUBLIC_RETURN_URL=https://yourproductiondomain.com/payment-response
```

## 📊 Transaction States

### Approved
```typescript
{
  isProcessed: true,
  isApproved: true,
  transaction: {
    status: 1,
    authCode: "6698",
    authStatus: "00",
    authDesc: "APPROVAL"
  }
}
```

### Declined
```typescript
{
  isProcessed: true,
  isApproved: false,
  transaction: {
    status: 0,
    authStatus: "54",
    authDesc: "EXPIRED CARD"
  }
}
```

### Error (Not Processed)
```typescript
{
  isProcessed: false,
  isApproved: false,
  service: {
    code: 606,
    description: "SECURITY CODE INVALID"
  }
}
```

## 📚 Response Codes

| Code | Description |
|------|-------------|
| 200 | Success |
| 400 | Invalid request |
| 600 | Invalid merchant |
| 605 | Invalid card number |
| 606 | Invalid security code |
| 613 | Reached monthly limit |

See `src/lib/unblockApi.ts` for complete list.

## 🎓 Best Practices

1. **Environment Variables** - Use `.env.local` for sensitive data
2. **Backend Verification** - Always verify transactions on backend
3. **Test Thoroughly** - Test all card scenarios before going live
4. **Handle All States** - Approved, declined, and error cases
5. **Show Disclaimers** - Required by Unblock for compliance
6. **Mobile Responsive** - Test on different screen sizes
7. **Error Logging** - Log all transaction attempts
8. **Secure Tokens** - Never expose service tokens in frontend

## 📞 Support

**Unblock Support:**
- Email: support@unblock.ch
- Website: https://unblock.ch

**Technical Issues:**
- Check browser console (F12)
- Review `.next/` build logs
- Verify environment variables
- Test with dummy data first

## 📄 License

This project is provided as-is for integration with Unblock services.

## ✅ Verification Checklist

Before going live:

- [ ] Merchant token configured
- [ ] Widget loads successfully
- [ ] Products display correctly
- [ ] Test card works (approved)
- [ ] Declined cards handled properly
- [ ] Transaction responses display
- [ ] Disclaimers are visible
- [ ] Mobile responsive
- [ ] Production URLs configured
- [ ] Backend verification implemented

## 🎉 You're Ready!

The project is fully configured and ready to run. Just:

1. `npm install`
2. Update `.env.local` with your merchant token
3. `npm run dev`
4. Visit `http://localhost:3000`

**Start accepting payments now!** 🚀
