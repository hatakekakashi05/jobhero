import { Inter, Space_Grotesk } from 'next/font/google';
import { Toaster } from 'react-hot-toast';
import Navbar from '@/components/Navbar';
import './globals.css';

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-body',
  display: 'swap',
});

const spaceGrotesk = Space_Grotesk({
  subsets: ['latin'],
  variable: '--font-heading',
  display: 'swap',
});

export const metadata = {
  title: 'JobHero | AI Resume Tailoring & Job Application Assistant',
  description: 'Automate your job search with AI. JobHero tailors your resume to specific job descriptions and manages your applications seamlessly.',
};

import AutoApplyWorker from '@/components/AutoApplyWorker';

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${inter.variable} ${spaceGrotesk.variable}`}>
      <body>
        <Navbar />
        <AutoApplyWorker />
        <main className="page-wrapper">
          <div className="main-content">
            {children}
          </div>
        </main>
        <Toaster
          position="bottom-right"
          toastOptions={{
            className: 'toaster-glass',
            style: {
              background: 'rgba(22, 28, 54, 0.9)',
              color: '#f0f2f8',
              backdropFilter: 'blur(12px)',
              border: '1px solid rgba(255, 255, 255, 0.1)',
            },
            success: {
              iconTheme: {
                primary: '#10b981',
                secondary: '#ffffff',
              },
            },
            error: {
              iconTheme: {
                primary: '#ef4444',
                secondary: '#ffffff',
              },
            },
          }}
        />
      </body>
    </html>
  );
}
