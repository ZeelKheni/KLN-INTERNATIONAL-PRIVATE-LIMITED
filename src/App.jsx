import { lazy, Suspense } from 'react';
import { BrowserRouter, HashRouter, Navigate, Route, Routes } from 'react-router-dom';
import PageTitle from './component/PageTitle';
import { HelmetProvider } from 'react-helmet-async';
import ScrollToTop from './component/ScrollToTop';
import Product from './pages/Products';
import Contact from './pages/contact';
import MainProductDetails from './pages/Main-Product-Details';
import Home from './pages/Home';
import Whatsapp from './component/Whatsapp';
import Layout from './component/Layout';
import AboutUs from './pages/AboutUs';
import Brands from './pages/Brands';
import BrochuresCertificates from './pages/BrochuresCertificates';

const PrintersScannersDetails = lazy(() => import('./pages/PrintersScannersDetails'));
const DetergentBleachDetails = lazy(() => import('./pages/DetergentDetails'));
const Spiroma = lazy(() => import('./pages/Spiroma'));
const NotFound = lazy(() => import('./pages/NotFound'));

// The preview copy has no server for clean addresses, so it uses # addresses.
const Router = import.meta.env.MODE === 'preview' ? HashRouter : BrowserRouter;

function App() {
  return (
    <HelmetProvider>
      <AppContent />
    </HelmetProvider>
  )
}

// Separate component to use useAuth hook within AuthProvider
function AppContent() {
  return (
    <Router
      future={{
        v7_relativeSplatPath: true,
        v7_startTransition: true
      }}>
      <ScrollToTop />
      <Layout>
        <Suspense fallback={<div className="min-h-screen" />}><Routes>
          <Route path="/" element={<Home />} />
          <Route path="/about-us" element={<> <PageTitle title="About us | KLN International" /> <AboutUs /> </>} />
          <Route path="/spiroma" element={<Spiroma />} />
          <Route path="/brands" element={<> <PageTitle title="Our brands | KLN International" /> <Brands /> </>} />
          <Route path="/products" element={<> <PageTitle title="Products | KLN International" /> <Product /> </>} />
          <Route path="/printers-scanners" element={<Navigate to="/products?category=Other+goods" replace />} />
          <Route path="/printers-scanners/:name" element={<> <PageTitle title="Printers and scanners | KLN International" /> <PrintersScannersDetails /> </>} />
          <Route path="/detergent-bleach" element={<Navigate to="/products?category=Other+goods" replace />} />
          <Route path="/detergent-bleach/:name" element={<> <PageTitle title="Cleaning products | KLN International" /> <DetergentBleachDetails /> </>} />
          <Route path="/product/:name" element={<MainProductDetails />} />
          <Route path="/team" element={<Navigate to="/about-us" replace />} />
          <Route path="/supplier" element={<Navigate to="/about-us" replace />} />
          <Route path="/contact" element={<> <PageTitle title="Contact | KLN International" /> <Contact /> </>} />
          <Route path="/brochures-certificates" element={<> <PageTitle title="Documents | KLN International" /> <BrochuresCertificates /> </>} />
          <Route path="*" element={<> <PageTitle title="404 - Not Found" /> <NotFound /> </>} />
        </Routes></Suspense>
        <Whatsapp />
      </Layout>
    </Router>
  );
}

export default App