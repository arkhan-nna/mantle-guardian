import './globals.css';
import Navbar from './components/Navbar';
import WalletProvider from './components/WalletProvider';
import ToastProvider from './components/ToastProvider';

export const metadata = {
  title: 'Mantle AI Guardian — Wallet Security & Rescue',
  description: 'AI-powered wallet monitoring, transaction analysis, and stuck wallet rescue on Mantle Network',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className="antialiased">
        <WalletProvider>
          <ToastProvider>
            <Navbar />
            <main className="pt-16 min-h-screen">
              {children}
            </main>
          </ToastProvider>
        </WalletProvider>
      </body>
    </html>
  );
}
