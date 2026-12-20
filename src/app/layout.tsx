import SmoothScrollProvider from '@/components/shared/SmoothScroll';
import SiteFrame from '@/components/shared/SiteFrame';
import { AppContextProvider } from '@/context/AppContext';
import { interTight } from '@/utils/font';
import { ReactNode, Suspense } from 'react';
import './globals.css';

export default function RootLayout({
  children,
}: Readonly<{
  children: ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        {/* Static script (no user input): sends Supabase email-link errors in the URL hash to the login page before React loads. */}
        <script dangerouslySetInnerHTML={{ __html: "(function(){var h=location.hash;if(h.indexOf('error_code=')<0)return;var c=new URLSearchParams(h.slice(1)).get('error_code');location.replace(c==='otp_expired'?'/login?notice=expired':'/login');})();" }} />
      </head>
      <body className={`${interTight.variable} antialiased`}>
        <AppContextProvider>
          <Suspense>
            <SmoothScrollProvider>
              <SiteFrame>{children}</SiteFrame>
            </SmoothScrollProvider>
          </Suspense>
        </AppContextProvider>
      </body>
    </html>
  );
}
