/* SOURCE: genome-vault/niche-catering/repos/LinkanMajumder_mithai/src/components/layout/Footer.tsx */
import React from 'react';
import { Link } from 'react-router-dom';
import { Facebook, Instagram, Twitter } from 'lucide-react';
import Logo from '../ui/Logo';

const Footer: React.FC = () => {
  return (
    <footer className="bg-gray-900 text-white">
      <div className="container px-4 py-12 mx-auto sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-4">
          {/* Logo and description */}
          <div className="space-y-4">
            <div className="flex items-center">
              <Logo className="h-8 w-8 text-white" />
              <span className="ml-2 text-xl font-display font-bold text-white">Mithai</span>
            </div>
            <p className="text-gray-400">
              Delicious treats delivered to your doorstep. Handcrafted with love and the finest ingredients.
            </p>
            <div className="flex space-x-4">
              <a href="https://facebook.com" target="_blank" rel="noopener noreferrer" className="text-gray-400 hover:text-primary-400 transition-colors">
                <Facebook size={20} />
              </a>
              <a href="https://instagram.com" target="_blank" rel="noopener noreferrer" className="text-gray-400 hover:text-primary-400 transition-colors">
                <Instagram size={20} />
              </a>
              <a href="https://twitter.com" target="_blank" rel="noopener noreferrer" className="text-gray-400 hover:text-primary-400 transition-colors">
                <Twitter size={20} />
              </a>
            </div>
          </div>
          
          {/* Quick links */}
          <div>
            <h3 className="text-lg font-semibold mb-4">Quick Links</h3>
            <ul className="space-y-2">
              <li>
                <Link to="/" className="text-gray-400 hover:text-primary-400 transition-colors">Home</Link>
              </li>
              <li>
                <Link to="/products" className="text-gray-400 hover:text-primary-400 transition-colors">Products</Link>
              </li>
              <li>
                <Link to="/about" className="text-gray-400 hover:text-primary-400 transition-colors">About Us</Link>
              </li>
              <li>
                <Link to="/contact" className="text-gray-400 hover:text-primary-400 transition-colors">Contact</Link>
              </li>
            </ul>
          </div>
          
          {/* Categories */}
          <div>
            <h3 className="text-lg font-semibold mb-4">Categories</h3>
            <ul className="space-y-2">
              <li>
                <Link to="/products?category=chocolates" className="text-gray-400 hover:text-primary-400 transition-colors">Chocolates</Link>
              </li>
              <li>
                <Link to="/products?category=candies" className="text-gray-400 hover:text-primary-400 transition-colors">Candies</Link>
              </li>
              <li>
                <Link to="/products?category=pastries" className="text-gray-400 hover:text-primary-400 transition-colors">Pastries</Link>
              </li>
              <li>
                <Link to="/products?category=gift-boxes" className="text-gray-400 hover:text-primary-400 transition-colors">Gift Boxes</Link>
              </li>
              <li>
                <Link to="/products?category=seasonal" className="text-gray-400 hover:text-primary-400 transition-colors">Seasonal Treats</Link>
              </li>
            </ul>
          </div>
          
          {/* Contact */}
          <div>
            <h3 className="text-lg font-semibold mb-4">Contac