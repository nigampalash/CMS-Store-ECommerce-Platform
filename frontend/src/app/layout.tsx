import type { Metadata } from 'next';
import './globals.css';
import Providers from './providers';
import Chatbot from '../components/chatbot/Chatbot';
import Navigation from '../components/layout/Navigation';

export const metadata: Metadata = {
  title: 'CMS Store - Official City Montessori School Merchandise',
  description: 'Purchase premium school uniforms, winter collections, bags, bottles, shoes, and stationery for CMS Lucknow. Get smart size recommendations and book measurement trials.',
  keywords: 'CMS Lucknow, City Montessori School, CMS Uniforms, CMS School Bag, School Shoes Lucknow, CMS Station Road, CMS Gomti Nagar'
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&family=Outfit:wght@400;500;600;700;800&display=swap" rel="stylesheet" />
      </head>
      <body className="bg-gray-50 text-gray-900 font-sans antialiased min-h-screen flex flex-col justify-between">
        <Providers>
          <Navigation />
          
          <main className="flex-grow">
            {children}
          </main>

          {/* Persistent global footer */}
          <footer className="bg-cmsBlue text-white border-t-4 border-cmsGold font-sans pt-12 pb-6">
            <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 md:grid-cols-4 gap-8 text-sm">
              <div className="space-y-4">
                <h4 className="font-outfit text-lg font-bold text-cmsGold">CMS Store</h4>
                <p className="text-gray-300 leading-relaxed text-xs">
                  Official City Montessori School portal for parents and students to purchase uniforms, bags, books, and accessories.
                </p>
                <p className="text-xs text-gray-400">© 2026 CMS Store. All rights reserved.</p>
              </div>

              <div>
                <h4 className="font-outfit text-sm font-bold uppercase tracking-wider mb-4 text-cmsGold">Campuses</h4>
                <ul className="space-y-2 text-xs text-gray-300 font-medium">
                  <li>Gomti Nagar Campus</li>
                  <li>Station Road Campus</li>
                  <li>Kanpur Road Campus</li>
                  <li>Aliganj Campus</li>
                  <li>Ayodhya Road Campus</li>
                </ul>
              </div>

              <div>
                <h4 className="font-outfit text-sm font-bold uppercase tracking-wider mb-4 text-cmsGold">Quick Links</h4>
                <ul className="space-y-2 text-xs text-gray-300 font-medium">
                  <li><a href="/shop" className="hover:text-cmsGold transition">Store Catalog</a></li>
                  <li><a href="/booking" className="hover:text-cmsGold transition">Uniform Trials</a></li>
                  <li><a href="/orders" className="hover:text-cmsGold transition">Track Orders</a></li>
                  <li><a href="/profile" className="hover:text-cmsGold transition">My Profile</a></li>
                </ul>
              </div>

              <div>
                <h4 className="font-outfit text-sm font-bold uppercase tracking-wider mb-4 text-cmsGold">Customer Support</h4>
                <ul className="space-y-2 text-xs text-gray-300 font-medium">
                  <li>Email: support@cmsstore.com</li>
                  <li>Hotline: +91-522-2618888</li>
                  <li>Timing: Mon-Sat, 8am - 4pm</li>
                </ul>
              </div>
            </div>
          </footer>

          {/* Floating AI chatbot assistant */}
          <Chatbot />
        </Providers>
      </body>
    </html>
  );
}
