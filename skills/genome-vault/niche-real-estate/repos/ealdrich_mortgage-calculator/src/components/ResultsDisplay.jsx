import React from 'react';
import { formatCurrency } from '../utils/mortgage';

const ResultsDisplay = ({ results, fees }) => {
  if (!results) {
    return (
      <div className="text-center py-12">
        <div className="text-gray-400 mb-4">
          <svg className="w-16 h-16 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 7h6m0 10v-3m-3 3h.01M9 17h.01M9 14h.01M12 14h.01M15 11h.01M12 11h.01M9 11h.01M7 21h10a2 2 0 002-2V5a2 2 0 00-2-2H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
          </svg>
        </div>
        <p className="text-gray-500">Enter loan details to see results</p>
      </div>
    );
  }

  const totalPaid = results.monthlyPayment * results.balance.length;
  const totalInterest = totalPaid - results.balance[0];
  const totalMonthlyFees = (fees?.tax || 0) + (fees?.insurance || 0) + (fees?.other || 0);
  const totalMonthlyPayment = results.monthlyPayment + totalMonthlyFees;

  return (
    <div>
      <h2 className="text-xl font-semibold text-gray-800 mb-6">Payment Summary</h2>
      
      <div className="space-y-4">
        <div className="bg-indigo-50 rounded-lg p-4 border border-indigo-200">
          <p className="text-sm text-indigo-600 font-medium mb-1">Monthly Payment</p>
          <p className="text-2xl font-bold text-indigo-700">
            {formatCurrency(results.monthlyPayment)}
          </p>
        </div>

        <div className="bg-green-50 rounded-lg p-4 border border-green-200">
          <p className="text-sm text-green-600 font-medium mb-1">Total Monthly Payment (with fees)</p>
          <p className="text-2xl font-bold text-green-700">
            {formatCurrency(totalMonthlyPayment)}
          </p>
        </div>

        <div className="bg-gray-50 rounded-lg p-4 border border-gray-200">
          <p className="text-sm text-gray-600 font-medium mb-2">Monthly Fees Breakdown:</p>
          <div className="space-y-1">
            <div className="flex justify-between text-sm">
              <span className="text-gray-600">Tax:</span>
              <span className="font-medium">{formatCurrency(fees?.tax || 0)}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-gray-600">Insurance:</span>
              <span className="font-medium">{formatCurrency(fees?.insurance || 0)}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-gray-600">Other:</span>
              <span className="font-medium">{formatCurrency(fees?.other || 0)}</span>
            </div>
            <div className="flex justify-between text-sm font-semibold pt-1 border-t border-gray-300">
              <span className="text-gray-700">Total Fees:</span>
              <span className="text-gray-800">{formatCurrency(totalMonthlyFees)}</span>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="bg-gray-50 rounded-lg p-4">
            <p className="text-sm text-gray-600 font-medium mb-1">Total Paid</p>
            <p className="text-lg font-semibold text-gray-800">
              {formatCurrency(totalPaid)}
            </p>
          </div>

          <div className="bg-red-50 rounded-lg p-4">
            <p className="text-sm text-red-600 font-medium mb-1">Total Interest</p>
            <p className="text-lg font-semibold text-red-700">
              {formatCurrency(totalInterest)}
            </p>
          </div>
        </div>

        <div className="bg-green-50 rounded-lg p-4 border border-green-200">
          <p className="text-sm text-green-600 font-medium mb-1">Principal Amount</p>
          <p className="text-lg font-semibold text-green-700">
            {formatCurrency(results.balance[0])}
          </p>
        </div>

        <div className="pt-4 border-t border-gray-200">
          <div className="flex justify-between text-sm text-gray-600">
            <span>Loan Term:</span>
            <span className="font-medium">{(results.balance.length - 1) / 12} years</span>
          </div>
          <div className="flex justify-between text-sm text-gray-600 mt-2">
            <span>Total Payments:</span>
            <span className="font-medium">{results.balance.length - 1} months</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ResultsDisplay;
