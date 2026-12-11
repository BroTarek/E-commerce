'use client';

import { Suspense } from 'react';
import { Provider } from 'react-redux';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { store } from '@/redux/store';
import ReactQueryProvider from '@/components/Providers';
import AmazonHeader from '@/components/AmazonHeader';
import SessionSync from '@/components/SessionSync';

export default function ClientLayout({ children }: { children: React.ReactNode }) {
  return (
    <Provider store={store}>
      <ReactQueryProvider>
        <SessionSync />
        <Suspense fallback={<div className="h-[104px] bg-[#131921]" />}>
          <AmazonHeader />
        </Suspense>
        <main className="min-h-screen">{children}</main>
        <ToastContainer position="bottom-right" autoClose={2500} newestOnTop />
      </ReactQueryProvider>
    </Provider>
  );
}
