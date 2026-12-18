import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="bg-surface-dim w-full border-t border-surface-variant">
      <div className="flex flex-col md:flex-row justify-between items-start px-margin-mobile md:px-margin-desktop py-section-padding max-w-container-max mx-auto">
        <div className="mb-8 md:mb-0 space-y-4">
          <div className="font-display-lg text-display-lg-mobile md:text-display-lg text-primary">
            Veloura
          </div>
          <p className="font-body-sm text-body-sm text-on-surface-variant max-w-xs">
            Elevating your beauty journey through seamless discovery and booking of premium services.
          </p>
          <div className="font-body-sm text-body-sm text-on-surface-variant pt-4">
            © 2024 Veloura Beauty. All rights reserved.
          </div>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-x-8 md:gap-x-16 gap-y-4">
          <Link to="#" className="font-body-sm text-body-sm text-on-surface-variant hover:text-primary transition-colors font-bold">About Us</Link>
          <Link to="#" className="font-body-sm text-body-sm text-on-surface-variant hover:text-primary transition-colors">Terms of Service</Link>
          <Link to="#" className="font-body-sm text-body-sm text-on-surface-variant hover:text-primary transition-colors">Privacy Policy</Link>
          <Link to="#" className="font-body-sm text-body-sm text-on-surface-variant hover:text-primary transition-colors">Contact</Link>
          <Link to="#" className="font-body-sm text-body-sm text-on-surface-variant hover:text-primary transition-colors">Press</Link>
        </div>
      </div>
    </footer>
  );
}
