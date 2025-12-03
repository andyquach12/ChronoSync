import Layout from "./Layout.jsx";

import Dashboard from "./Dashboard";

import Inventory from "./Inventory";

import Listings from "./Listings";

import Website from "./Website";

import MarketplaceIntegrations from "./MarketplaceIntegrations";

import Settings from "./Settings";

import AdminSettings from "./AdminSettings";

import UserSettings from "./UserSettings";

import UserManagement from "./UserManagement";

import Procurement from "./Procurement";

import LandingPage from "./LandingPage";

import Analytics from "./Analytics";

import CRM from "./CRM";

import UserJourney from "./UserJourney";

import EbayDebug from "./EbayDebug";

import Documentation from "./Documentation";

import { BrowserRouter as Router, Route, Routes, useLocation } from 'react-router-dom';

const PAGES = {
    
    Dashboard: Dashboard,
    
    Inventory: Inventory,
    
    Listings: Listings,
    
    Website: Website,
    
    MarketplaceIntegrations: MarketplaceIntegrations,
    
    Settings: Settings,
    
    AdminSettings: AdminSettings,
    
    UserSettings: UserSettings,
    
    UserManagement: UserManagement,
    
    Procurement: Procurement,
    
    LandingPage: LandingPage,
    
    Analytics: Analytics,
    
    CRM: CRM,
    
    UserJourney: UserJourney,
    
    EbayDebug: EbayDebug,
    
    Documentation: Documentation,
    
}

function _getCurrentPage(url) {
    if (url.endsWith('/')) {
        url = url.slice(0, -1);
    }
    let urlLastPart = url.split('/').pop();
    if (urlLastPart.includes('?')) {
        urlLastPart = urlLastPart.split('?')[0];
    }

    const pageName = Object.keys(PAGES).find(page => page.toLowerCase() === urlLastPart.toLowerCase());
    return pageName || Object.keys(PAGES)[0];
}

// Create a wrapper component that uses useLocation inside the Router context
function PagesContent() {
    const location = useLocation();
    const currentPage = _getCurrentPage(location.pathname);
    
    return (
        <Layout currentPageName={currentPage}>
            <Routes>            
                
                    <Route path="/" element={<Dashboard />} />
                
                
                <Route path="/Dashboard" element={<Dashboard />} />
                
                <Route path="/Inventory" element={<Inventory />} />
                
                <Route path="/Listings" element={<Listings />} />
                
                <Route path="/Website" element={<Website />} />
                
                <Route path="/MarketplaceIntegrations" element={<MarketplaceIntegrations />} />
                
                <Route path="/Settings" element={<Settings />} />
                
                <Route path="/AdminSettings" element={<AdminSettings />} />
                
                <Route path="/UserSettings" element={<UserSettings />} />
                
                <Route path="/UserManagement" element={<UserManagement />} />
                
                <Route path="/Procurement" element={<Procurement />} />
                
                <Route path="/LandingPage" element={<LandingPage />} />
                
                <Route path="/Analytics" element={<Analytics />} />
                
                <Route path="/CRM" element={<CRM />} />
                
                <Route path="/UserJourney" element={<UserJourney />} />
                
                <Route path="/EbayDebug" element={<EbayDebug />} />
                
                <Route path="/Documentation" element={<Documentation />} />
                
            </Routes>
        </Layout>
    );
}

export default function Pages() {
    return (
        <Router>
            <PagesContent />
        </Router>
    );
}