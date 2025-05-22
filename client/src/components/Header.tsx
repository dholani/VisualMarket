import { useState, useEffect } from "react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { useIsMobile } from "@/hooks/use-mobile";

interface HeaderProps {
  currentPath: string;
}

export default function Header({ currentPath }: HeaderProps) {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const isMobile = useIsMobile();
  
  // Close mobile menu when switching to desktop view
  useEffect(() => {
    if (!isMobile && isMobileMenuOpen) {
      setIsMobileMenuOpen(false);
    }
  }, [isMobile, isMobileMenuOpen]);
  
  // Close mobile menu when navigating
  useEffect(() => {
    setIsMobileMenuOpen(false);
  }, [currentPath]);

  return (
    <header className="sticky top-0 z-50 bg-white shadow-sm">
      <div className="container mx-auto px-4 py-3 flex items-center justify-between">
        <div className="flex items-center">
          <Link href="/" className="text-primary font-bold text-xl flex items-center">
            <span className="material-icons mr-2">visibility</span>
            <span>VisualFind</span>
          </Link>
        </div>
        
        <div className="hidden md:flex items-center space-x-6">
          <Link href="/" className={`text-neutral-600 hover:text-primary transition-colors ${currentPath === '/' ? 'text-primary' : ''}`}>
            Home
          </Link>
          <Link href="/category/all" className={`text-neutral-600 hover:text-primary transition-colors ${currentPath.startsWith('/category') ? 'text-primary' : ''}`}>
            Categories
          </Link>
          <Link href="/search" className={`text-neutral-600 hover:text-primary transition-colors ${currentPath === '/search' ? 'text-primary' : ''}`}>
            History
          </Link>
          <Link href="/admin" className={`text-neutral-600 hover:text-primary transition-colors ${currentPath === '/admin' ? 'text-primary' : ''}`}>
            Admin
          </Link>
        </div>
        
        <div className="flex items-center space-x-2">
          <Button variant="ghost" size="icon" aria-label="Search">
            <span className="material-icons text-neutral-600">search</span>
          </Button>
          <Button 
            variant="ghost" 
            size="icon" 
            className="md:hidden" 
            onClick={() => setIsMobileMenuOpen(true)}
            aria-label="Menu"
          >
            <span className="material-icons text-neutral-600">menu</span>
          </Button>
        </div>
      </div>
      
      {/* Mobile menu drawer */}
      {isMobileMenuOpen && (
        <div className="fixed inset-0 bg-white z-50 transform transition-transform duration-300 md:hidden">
          <div className="p-4 flex justify-between items-center border-b">
            <h2 className="font-bold text-lg">Menu</h2>
            <Button 
              variant="ghost" 
              size="icon" 
              onClick={() => setIsMobileMenuOpen(false)}
              aria-label="Close"
            >
              <span className="material-icons">close</span>
            </Button>
          </div>
          <nav className="p-4">
            <ul className="space-y-4">
              <li>
                <Link href="/" className="block py-2 text-neutral-800 hover:text-primary">
                  Home
                </Link>
              </li>
              <li>
                <Link href="/category/all" className="block py-2 text-neutral-800 hover:text-primary">
                  Categories
                </Link>
              </li>
              <li>
                <Link href="/search" className="block py-2 text-neutral-800 hover:text-primary">
                  History
                </Link>
              </li>
              <li>
                <Link href="/admin" className="block py-2 text-neutral-800 hover:text-primary">
                  Admin
                </Link>
              </li>
            </ul>
          </nav>
        </div>
      )}
    </header>
  );
}
