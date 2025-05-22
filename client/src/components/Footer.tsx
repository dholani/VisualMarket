import { Link } from "wouter";

export default function Footer() {
  return (
    <footer className="bg-white border-t border-neutral-200 mt-12">
      <div className="container mx-auto px-4 py-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div>
            <h3 className="font-bold text-lg mb-4">VisualFind</h3>
            <p className="text-neutral-600 text-sm">
              Find products visually across multiple affiliate stores. Upload an image to discover similar items.
            </p>
          </div>
          
          <div>
            <h4 className="font-bold mb-4">Quick Links</h4>
            <ul className="space-y-2">
              <li>
                <Link href="/" className="text-neutral-600 hover:text-primary text-sm">
                  Home
                </Link>
              </li>
              <li>
                <Link href="/category/all" className="text-neutral-600 hover:text-primary text-sm">
                  Browse Categories
                </Link>
              </li>
              <li>
                <Link href="/search" className="text-neutral-600 hover:text-primary text-sm">
                  Search History
                </Link>
              </li>
              <li>
                <Link href="#" className="text-neutral-600 hover:text-primary text-sm">
                  Favorite Products
                </Link>
              </li>
            </ul>
          </div>
          
          <div>
            <h4 className="font-bold mb-4">Affiliate Stores</h4>
            <ul className="space-y-2">
              <li>
                <a href="https://www.amazon.com" target="_blank" rel="noopener noreferrer" className="text-neutral-600 hover:text-primary text-sm">
                  Amazon
                </a>
              </li>
              <li>
                <a href="https://admitad.com" target="_blank" rel="noopener noreferrer" className="text-neutral-600 hover:text-primary text-sm">
                  Admitad Partners
                </a>
              </li>
              <li>
                <a href="https://impact.com" target="_blank" rel="noopener noreferrer" className="text-neutral-600 hover:text-primary text-sm">
                  Impact Brands
                </a>
              </li>
              <li>
                <Link href="/admin" className="text-neutral-600 hover:text-primary text-sm">
                  All Stores
                </Link>
              </li>
            </ul>
          </div>
          
          <div>
            <h4 className="font-bold mb-4">About</h4>
            <ul className="space-y-2">
              <li>
                <Link href="#" className="text-neutral-600 hover:text-primary text-sm">
                  How It Works
                </Link>
              </li>
              <li>
                <Link href="#" className="text-neutral-600 hover:text-primary text-sm">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link href="#" className="text-neutral-600 hover:text-primary text-sm">
                  Terms of Service
                </Link>
              </li>
              <li>
                <Link href="#" className="text-neutral-600 hover:text-primary text-sm">
                  Contact Us
                </Link>
              </li>
            </ul>
          </div>
        </div>
        
        <div className="border-t border-neutral-200 mt-8 pt-6 flex flex-col md:flex-row justify-between items-center">
          <p className="text-neutral-600 text-sm">© {new Date().getFullYear()} VisualFind. All rights reserved.</p>
          <div className="flex space-x-4 mt-4 md:mt-0">
            <a href="#" className="text-neutral-600 hover:text-primary" aria-label="Facebook">
              <span className="material-icons">facebook</span>
            </a>
            <a href="#" className="text-neutral-600 hover:text-primary" aria-label="Twitter">
              <span className="material-icons">twitter</span>
            </a>
            <a href="#" className="text-neutral-600 hover:text-primary" aria-label="Instagram">
              <span className="material-icons">instagram</span>
            </a>
            <a href="#" className="text-neutral-600 hover:text-primary" aria-label="Pinterest">
              <span className="material-icons">pinterest</span>
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
