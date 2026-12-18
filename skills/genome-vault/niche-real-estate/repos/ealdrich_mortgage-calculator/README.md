# Mortgage Calculator

A modern, responsive mortgage calculator web app built with React and Vite. Calculate monthly mortgage payments and view detailed amortization schedules.

## Features

- **Monthly Payment Calculation**: Calculate mortgage payments based on home price, interest rate, and loan term
- **Amortization Schedule**: View detailed payment breakdown showing principal and interest for each payment
- **Modern UI**: Clean, responsive design using Tailwind CSS
- **Real-time Results**: Instant calculation and display of payment summaries
- **Pagination**: Navigate through amortization schedule year by year

## Installation

1. Clone this repository:
```bash
git clone https://github.com/yourusername/mortgage-calculator.git
cd mortgage-calculator
```

2. Install dependencies:
```bash
npm install
```

## Development

Start the development server:
```bash
npm run dev
```

The app will be available at `http://localhost:5173`

## Building for Production

Build the app for production:
```bash
npm run build
```

## Deployment to GitHub Pages

This project is configured for deployment to GitHub Pages. To deploy:

1. Make sure you have a GitHub repository for this project
2. Run the deployment script:
```bash
npm run deploy
```

The app will be deployed to `https://yourusername.github.io/mortgage-calculator/`

## Usage

1. Enter the home price in dollars
2. Enter the annual interest rate as a percentage (e.g., 6.5 for 6.5%)
3. Enter the loan term in years
4. Click "Calculate Payment" to see results
5. Click "Show Schedule" to view the detailed amortization table

## Technical Details

The calculator uses the standard mortgage payment formula:

```
M = P × [r(1+r)^n] / [(1+r)^n - 1]
```

Where:
- M = Monthly payment
- P = Principal (loan amount)
- r = Monthly interest rate (annual rate ÷ 12)
- n = Number of payments (months)

The amortization schedule shows how each payment is split between principal and interest over the life of the loan.

## Technologies Used

- React 18
- Vite
- Tailwind CSS
- JavaScript ES6+

## License

MIT License
