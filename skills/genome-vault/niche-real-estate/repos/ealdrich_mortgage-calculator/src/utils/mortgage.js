export const calculateMonthlyPayment = (price, rate, term) => {
  if (rate === 0) {
    return price / (term * 12);
  }
  
  const monthlyRate = rate / 12;
  const numberOfPayments = term * 12;
  
  const annuityFactor = (1 / monthlyRate) * (1 - 1 / Math.pow(1 + monthlyRate, numberOfPayments));
  const payment = price / annuityFactor;
  
  return payment;
};

export const calculateAmortizationSchedule = (price, rate, term) => {
  const monthlyPayment = calculateMonthlyPayment(price, rate, term);
  const periods = term * 12;
  const monthlyRate = rate / 12;
  
  const balance = new Array(periods + 1).fill(0);
  const principal = new Array(periods).fill(0);
  const interest = new Array(periods).fill(0);
  
  balance[0] = price;
  
  for (let i = 0; i < periods; i++) {
    interest[i] = balance[i] * monthlyRate;
    principal[i] = monthlyPayment - interest[i];
    balance[i + 1] = balance[i] - principal[i];
    
    // Handle floating point precision issues
    if (Math.abs(balance[i + 1]) < 0.01) {
      balance[i + 1] = 0;
    }
  }
  
  return {
    balance,
    principal,
    interest,
    monthlyPayment
  };
};

export const formatCurrency = (amount) => {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  }).format(amount);
};
