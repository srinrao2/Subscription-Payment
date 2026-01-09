# 🚀 Quick Start Guide

## Get Running in 3 Minutes!

### Step 1: Extract & Navigate

```bash
# Extract the ZIP file
unzip unblock-payment-nextjs.zip
cd unblock-payment-nextjs
```

### Step 2: One-Command Setup

#### macOS / Linux
```bash
./start.sh
```

#### Windows
```bash
start.bat
```

**That's it!** The script will:
- ✅ Check Node.js installation
- ✅ Install dependencies
- ✅ Create environment file
- ✅ Start development server

### Step 3: Configure Merchant Token

When prompted, edit `.env.local`:

```env
NEXT_PUBLIC_MERCHANT_TOKEN=YOUR_ACTUAL_MERCHANT_TOKEN
```

Save and the server will start automatically!

---

## Manual Setup (Alternative)

If you prefer manual setup:

### 1. Install Dependencies
```bash
npm install
```

### 2. Create Environment File
```bash
cp .env.local.example .env.local
```

Edit `.env.local` and add your merchant token:
```env
NEXT_PUBLIC_MERCHANT_TOKEN=YOUR_MERCHANT_TOKEN_HERE
NEXT_PUBLIC_ENVIRONMENT=sandbox
```

### 3. Start Development Server
```bash
npm run dev
```

### 4. Open Browser
```
http://localhost:3000
```

---

## 🧪 Test Payment

Once the app is running:

1. **Select a Product** - Click any product card
2. **Click "Pay"** - Opens payment widget
3. **Enter Test Card:**
   ```
   Card Number: 4111111111111111
   Expiration: 12/28
   CVV: 123
   ```
4. **Submit** - See transaction result

---

## 📦 What You Get

### Complete Next.js Project
- ✅ TypeScript configured
- ✅ Tailwind CSS styling
- ✅ Unblock Widget integrated
- ✅ 4 dummy products
- ✅ Test card information
- ✅ Transaction verification
- ✅ Responsive design

### Files Structure
```
unblock-payment-nextjs/
├── src/
│   ├── app/              # Next.js app router
│   ├── components/       # React components
│   └── lib/              # Utilities & API
├── public/               # Static files
├── package.json          # Dependencies
├── tsconfig.json         # TypeScript config
├── tailwind.config.js    # Tailwind config
├── start.sh              # macOS/Linux startup
├── start.bat             # Windows startup
└── README.md             # Full documentation
```

---

## 🎯 Test Cards

### Approved Transaction
```
Card: 4111111111111111
Exp:  12/28
CVV:  123
```

### Declined - Generic
```
Card: 4000520000000009
Exp:  12/28
CVV:  123
```

### Declined - Insufficient Funds
```
Card: 4000590000000004
Exp:  12/28
CVV:  123
```

---

## 🔧 Common Issues

### "Node.js not found"
**Solution:** Install Node.js 18+ from [nodejs.org](https://nodejs.org/)

### "Port 3000 in use"
**Solution:**
```bash
# Use different port
npm run dev -- -p 3001
```

### Widget not loading
**Solution:**
1. Check `.env.local` has correct token
2. Check browser console (F12) for errors
3. Clear browser cache

---

## 📱 View on Mobile

```bash
# 1. Find your IP address
ifconfig | grep "inet "  # macOS/Linux
ipconfig                 # Windows

# 2. Start with host binding
npm run dev -- -H 0.0.0.0

# 3. Open on mobile
http://YOUR_IP:3000
# Example: http://192.168.1.100:3000
```

---

## 🎨 Customize

### Change Products
Edit `src/components/UnblockPaymentPage.tsx`, line 88

### Update Styling
Modify Tailwind classes or `tailwind.config.js`

### Add Features
Check `README.md` for detailed customization guide

---

## 📚 Full Documentation

See `README.md` for:
- Complete setup instructions
- API reference
- Customization guide
- Troubleshooting
- Production deployment
- Security best practices

---

## 🚀 Production Deployment

### Vercel (1-Click)
```bash
npm i -g vercel
vercel
```

### Other Platforms
```bash
npm run build
# Deploy .next/ folder
```

Don't forget to set production environment variables!

---

## ✅ Quick Checklist

- [ ] Node.js 18+ installed
- [ ] Project extracted
- [ ] Dependencies installed (`npm install`)
- [ ] `.env.local` configured with merchant token
- [ ] Development server running (`npm run dev`)
- [ ] Browser opened at `http://localhost:3000`
- [ ] Test payment successful

---

## 💡 Pro Tips

1. **Use the startup scripts** - Easiest way to get started
2. **Keep browser console open** - See all logs (F12)
3. **Test all card scenarios** - Approved, declined, errors
4. **Read full README** - Detailed docs included
5. **Check .env.local** - Most issues come from config

---

## 📞 Need Help?

- **Unblock Support:** support@unblock.ch
- **Technical Issues:** Check README.md troubleshooting section
- **Browser Console:** Press F12 to see detailed errors

---

**🎉 You're Ready to Accept Payments!**

Start with the test cards, then contact Unblock for production credentials.

Happy coding! 🚀
    // Dummy Product Data
    const PRODUCTS = [
      {
        id: 1,
        name: 'Monthly Plan',
        price: 49.99,
        isRecommended: false
      },
      {
        id: 2,
        name: 'Annually',
        price: 199.99,
        isRecommended: true
      }
    ];

    // Dummy Customer Data
            {/* Products Grid replaced with Plan Selection */}
            {!transactionResult && !selectedProduct && (
              <div className="max-w-xl mx-auto mb-8">
                <h2 className="text-2xl font-bold text-gray-900 mb-6 px-2">Select Your Plan</h2>
                <div className="space-y-4">
                  {PRODUCTS.map((product) => (
                    <div
                      key={product.id}
                      onClick={() => handleProductSelect(product)}
                      className={`relative cursor-pointer bg-white p-6 rounded-xl border-2 transition-all flex flex-col gap-2 ${
                        selectedProduct?.id === product.id
                          ? 'border-blue-600 ring-1 ring-blue-600'
                          : 'border-gray-200 hover:border-blue-300'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <span className="text-lg font-bold text-gray-900">{product.name}</span>
                          {product.isRecommended && (
                            <span className="bg-green-100 text-green-700 text-[10px] font-bold px-2 py-0.5 rounded tracking-wider uppercase">
                              RECOMMENDED
                            </span>
                          )}
                        </div>
                        <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${
                          selectedProduct?.id === product.id ? 'bg-blue-600 border-blue-600' : 'border-gray-300'
                        }`}>
                          {selectedProduct?.id === product.id && (
                            <div className="w-2 h-2 bg-white rounded-full" />
                          )}
                        </div>
                      </div>
                      
                      <div className="text-4xl font-bold text-blue-600">
                        ${product.price.toFixed(2)}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Payment Section */}
