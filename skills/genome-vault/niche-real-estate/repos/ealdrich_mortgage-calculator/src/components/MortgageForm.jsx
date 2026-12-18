import React, { useState } from 'react';

const MortgageForm = ({ onCalculate }) => {
  const [price, setPrice] = useState('');
  const [rate, setRate] = useState('');
  const [term, setTerm] = useState('');
  const [tax, setTax] = useState('');
  const [insurance, setInsurance] = useState('');
  const [other, setOther] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    
    const priceNum = parseFloat(price);
    const rateNum = parseFloat(rate) / 100; // Convert percentage to decimal
    const termNum = parseFloat(term);
    const taxNum = parseFloat(tax) || 0;
    const insuranceNum = parseFloat(insurance) || 0;
    const otherNum = parseFloat(other) || 0;

    if (isNaN(priceNum) || isNaN(rateNum) || isNaN(termNum)) {
      alert('Please enter valid numbers for all loan fields');
      return;
    }

    if (priceNum <= 0 || rateNum < 0 || termNum <= 0) {
      alert('Please enter positive values for price and term, and a non-negative rate');
      return;
    }

    onCalculate(priceNum, rateNum, termNum, taxNum, insuranceNum, otherNum);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <h2 className="text-xl font-semibold text-gray-800 mb-4">Loan Details</h2>
      
      <div>
        <label htmlFor="price" className="block text-sm font-medium text-gray-700 mb-2">
          Home Price ($)
        </label>
        <input
          type="number"
          id="price"
          value={price}
          onChange={(e) => setPrice(e.target.value)}
          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-colors"
          placeholder="300000"
          step="0.01"
          min="0"
          required
        />
      </div>

      <div>
        <label htmlFor="rate" className="block text-sm font-medium text-gray-700 mb-2">
          Annual Interest Rate (%)
        </label>
        <input
          type="number"
          id="rate"
          value={rate}
          onChange={(e) => setRate(e.target.value)}
          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-colors"
          placeholder="6.5"
          step="0.01"
          min="0"
          max="100"
          required
        />
      </div>

      <div>
        <label htmlFor="term" className="block text-sm font-medium text-gray-700 mb-2">
          Loan Term (years)
        </label>
        <input
          type="number"
          id="term"
          value={term}
          onChange={(e) => setTerm(e.target.value)}
          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-colors"
          placeholder="30"
          step="1"
          min="1"
          max="50"
          required
        />
      </div>

      <div className="border-t border-gray-200 pt-6">
        <h3 className="text-lg font-semibold text-gray-800 mb-4">Monthly Fees</h3>
        
        <div className="space-y-4">
          <div>
            <label htmlFor="tax" className="block text-sm font-medium text-gray-700 mb-2">
              Tax ($/month)
            </label>
            <input
              type="number"
              id="tax"
              value={tax}
              onChange={(e) => setTax(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-colors"
              placeholder="250"
              step="0.01"
              min="0"
            />
          </div>

          <div>
            <label htmlFor="insurance" className="block text-sm font-medium text-gray-700 mb-2">
              Insurance ($/month)
            </label>
            <input
              type="number"
              id="insurance"
              value={insurance}
              onChange={(e) => setInsurance(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-colors"
              placeholder="150"
              step="0.01"
              min="0"
            />
          </div>

          <div>
            <label htmlFor="other" className="block text-sm font-medium text-gray-700 mb-2">
              Other ($/month)
            </label>
            <input
              type="number"
              id="other"
              value={other}
              onChange={(e) => setOther(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-colors"
              placeholder="50"
              step="0.01"
              min="0"
            />
          </div>
        </div>
      </div>

      <button
        type="submit"
        className="w-full bg-indigo-600 text-white py-3 px-4 rounded-lg font-medium hover:bg-indigo-700 transition-colors duration-200 shadow-md hover:shadow-lg"
      >
        Calculate Payment
      </button>
    </form>
  );
};

export default MortgageForm;
