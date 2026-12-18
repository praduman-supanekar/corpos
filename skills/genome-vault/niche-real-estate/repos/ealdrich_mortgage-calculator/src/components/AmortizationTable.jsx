import React, { useState } from 'react';
import { formatCurrency } from '../utils/mortgage';

const AmortizationTable = ({ balance, principal, interest, monthlyPayment }) => {
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 12; // Show 1 year per page
  const totalPages = Math.ceil((balance.length - 1) / itemsPerPage);

  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = Math.min(startIndex + itemsPerPage, balance.length - 1);

  const handlePrevious = () => {
    setCurrentPage(Math.max(1, currentPage - 1));
  };

  const handleNext = () => {
    setCurrentPage(Math.min(totalPages, currentPage + 1));
  };

  const goToPage = (page) => {
    setCurrentPage(page);
  };

  return (
    <div>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-gray-100 border-b border-gray-200">
              <th className="px-4 py-3 text-left font-semibold text-gray-700">Payment #</th>
              <th className="px-4 py-3 text-right font-semibold text-gray-700">Payment</th>
              <th className="px-4 py-3 text-right font-semibold text-gray-700">Principal</th>
              <th className="px-4 py-3 text-right font-semibold text-gray-700">Interest</th>
              <th className="px-4 py-3 text-right font-semibold text-gray-700">Balance</th>
            </tr>
          </thead>
          <tbody>
            {Array.from({ length: endIndex - startIndex }, (_, index) => {
              const paymentIndex = startIndex + index;
              return (
                <tr key={paymentIndex} className="border-b border-gray-100 hover:bg-gray-50">
                  <td className="px-4 py-3 text-gray-700">{paymentIndex + 1}</td>
                  <td className="px-4 py-3 text-right font-medium text-gray-900">
                    {formatCurrency(monthlyPayment)}
                  </td>
                  <td className="px-4 py-3 text-right text-green-700">
                    {formatCurrency(principal[paymentIndex])}
                  </td>
                  <td className="px-4 py-3 text-right text-red-700">
                    {formatCurrency(interest[paymentIndex])}
                  </td>
                  <td className="px-4 py-3 text-right font-medium text-gray-900">
                    {formatCurrency(balance[paymentIndex + 1])}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {totalPages > 1 && (
        <div className="mt-6 flex items-center justify-between">
          <div className="text-sm text-gray-600">
            Showing {startIndex + 1}-{endIndex} of {balance.length - 1} payments
          </div>
          
          <div className="flex items-center space-x-2">
            <button
              onClick={handlePrevious}
              disabled={currentPage === 1}
              className="px-3 py-1 text-sm border border-gray-300 rounded-md hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Previous
            </button>
            
            <div className="flex space-x-1">
              {Array.from({ length: Math.min(5, totalPages) }, (_, index) => {
                let pageNum;
                if (totalPages <= 5) {
                  pageNum = index + 1;
                } else if (currentPage <= 3) {
                  pageNum = index + 1;
                } else if (currentPage >= totalPages - 2) {
                  pageNum = totalPages - 4 + index;
                } else {
                  pageNum = currentPage - 2 + index;
                }
                
                return (
                  <button
                    key={pageNum}
                    onClick={() => goToPage(pageNum)}
                    className={`px-3 py-1 text-sm border rounded-md ${
                      currentPage === pageNum
                        ? 'bg-indigo-600 text-white border-indigo-600'
                        : 'border-gray-300 hover:bg-gray-50'
                    }`}
                  >
                    {pageNum}
                  </button>
                );
              })}
            </div>
            
            <button
              onClick={handleNext}
              disabled={currentPage === totalPages}
              className="px-3 py-1 text-sm border border-gray-300 rounded-md hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Next
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default AmortizationTable;
