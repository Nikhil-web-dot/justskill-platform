import { BrowserRouter, Routes, Route, useLocation } from "react-router-dom";
import { useEffect } from "react";
import { AuthProvider } from "./context/AuthContext";

import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import RolePermissionModal from "./components/RolePermissionModal";
import ProtectedRoute from "./components/ProtectedRoute";

// Core Pages
import Home from "./pages/Home";
import About from "./pages/About";
import Services from "./pages/Services";
import ServiceDetail from "./pages/ServiceDetail";
import Opportunities from "./pages/Opportunities";
import Internships from "./pages/Internships";
import InternshipDetail from "./pages/InternshipDetail";
import Jobs from "./pages/Jobs";
import Hackathons from "./pages/Hackathons";
import HackathonDetail from "./pages/HackathonDetail";
import Consultants from "./pages/Consultants";
import Companies from "./pages/Companies";
import Resources from "./pages/Resources";
import Skills from "./pages/Skills";
import ResumeBuilder from "./pages/ResumeBuilder";
import CertificateVerify from "./pages/CertificateVerify";
import Insights from "./pages/Insights";
import Contact from "./pages/Contact";
import Login from "./pages/Login";

// 6 Role-Based Portals
import StudentDashboard from "./pages/StudentDashboard";
import FacultyDashboard from "./pages/FacultyDashboard";
import ProfessionalDashboard from "./pages/ProfessionalDashboard";
import CompanyDashboard from "./pages/CompanyDashboard";
import ConsultantDashboard from "./pages/ConsultantDashboard";
import ClientDashboard from "./pages/ClientDashboard";
import AdminDashboard from "./pages/AdminDashboard";

function NotFound() {
  return (
    <div className="min-h-screen pt-32 px-6 py-20 bg-[#050711] text-slate-100 flex items-center justify-center">
      <div className="text-center max-w-md">
        <div className="text-6xl font-heading font-extrabold text-cyan-400">404</div>
        <h1 className="mt-4 text-2xl font-heading font-bold text-white">Page Not Found</h1>
        <p className="mt-2 text-sm text-slate-400">
          The requested consulting practice or opportunity route does not exist.
        </p>
        <a
          href="/"
          className="mt-6 inline-flex items-center gap-2 px-6 py-3 rounded-full font-bold text-xs text-black bg-cyan-400 hover:bg-cyan-300 shadow-lg shadow-cyan-400/20 transition-all"
        >
          Return to Home
        </a>
      </div>
    </div>
  );
}

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

function RouteNavbar() {
  const { pathname } = useLocation();
  const hideNavbar =
    pathname === '/login' ||
    pathname === '/register' ||
    pathname.startsWith('/portal/student') ||
    pathname.startsWith('/portal/candidate') ||
    pathname.startsWith('/portal/faculty') ||
    pathname.startsWith('/portal/company') ||
    pathname.startsWith('/portal/admin');
  return hideNavbar ? null : <Navbar />;
}

function RouteFooter() {
  const { pathname } = useLocation();
  const hideFooter = pathname.startsWith('/portal/') || pathname === '/login' || pathname === '/register';
  return hideFooter ? null : <Footer />;
}

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <ScrollToTop />
        <div className="min-h-screen bg-[#f8fafc] text-slate-900 flex flex-col justify-between selection:bg-indigo-600 selection:text-white">
          <RouteNavbar />
          <RolePermissionModal />

          <main className="flex-grow">
            <Routes>
              {/* Main */}
              <Route path="/" element={<Home />} />
              <Route path="/about" element={<About />} />

              {/* Consulting Services */}
              <Route path="/services" element={<Services />} />
              <Route path="/services/:serviceId" element={<ServiceDetail />} />

              {/* Opportunities Ecosystem */}
              <Route path="/opportunities" element={<Opportunities />} />
              <Route path="/internships" element={<Internships />} />
              <Route path="/internships/:internshipId" element={<InternshipDetail />} />
              <Route path="/jobs" element={<Jobs />} />
              <Route path="/hackathons" element={<Hackathons />} />
              <Route path="/hackathons/:hackId" element={<HackathonDetail />} />

              {/* Marketplaces & Directories */}
              <Route path="/companies" element={<Companies />} />
              <Route path="/consultants" element={<Consultants />} />

              {/* Skills & Resume & Verification */}
              <Route path="/skills" element={<Skills />} />
              <Route path="/resume-builder" element={<ResumeBuilder />} />
              <Route path="/verify" element={<CertificateVerify />} />
              <Route path="/verify/:certId" element={<CertificateVerify />} />

              {/* Knowledge & Contact */}
              <Route path="/resources" element={<Resources />} />
              <Route path="/insights" element={<Insights />} />
              <Route path="/blog" element={<Insights />} />
              <Route path="/contact" element={<Contact />} />

              {/* Auth */}
              <Route path="/login" element={<Login initialMode="login" />} />
              <Route path="/register" element={<Login initialMode="register" />} />

              {/* 6 Role-Based Portals (Protected) */}
              <Route path="/portal/student" element={<ProtectedRoute allowedRoles={['student', 'candidate', 'admin']}><StudentDashboard /></ProtectedRoute>} />
              <Route path="/portal/student/:section" element={<ProtectedRoute allowedRoles={['student', 'candidate', 'admin']}><StudentDashboard /></ProtectedRoute>} />
              <Route path="/portal/candidate" element={<ProtectedRoute allowedRoles={['student', 'candidate', 'admin']}><StudentDashboard /></ProtectedRoute>} />
              <Route path="/portal/candidate/:section" element={<ProtectedRoute allowedRoles={['student', 'candidate', 'admin']}><StudentDashboard /></ProtectedRoute>} />
              <Route path="/portal/faculty" element={<ProtectedRoute allowedRoles={['faculty', 'admin']}><FacultyDashboard /></ProtectedRoute>} />
              <Route path="/portal/faculty/:section" element={<ProtectedRoute allowedRoles={['faculty', 'admin']}><FacultyDashboard /></ProtectedRoute>} />
              <Route path="/portal/professional" element={<ProtectedRoute allowedRoles={['professional', 'freelancer', 'admin']}><ProfessionalDashboard /></ProtectedRoute>} />
              <Route path="/portal/professional/:section" element={<ProtectedRoute allowedRoles={['professional', 'freelancer', 'admin']}><ProfessionalDashboard /></ProtectedRoute>} />
              <Route path="/portal/freelancer" element={<ProtectedRoute allowedRoles={['professional', 'freelancer', 'admin']}><ProfessionalDashboard /></ProtectedRoute>} />
              <Route path="/portal/freelancer/:section" element={<ProtectedRoute allowedRoles={['professional', 'freelancer', 'admin']}><ProfessionalDashboard /></ProtectedRoute>} />
              <Route path="/portal/company" element={<ProtectedRoute allowedRoles={['company', 'admin']}><CompanyDashboard /></ProtectedRoute>} />
              <Route path="/portal/company/:section" element={<ProtectedRoute allowedRoles={['company', 'admin']}><CompanyDashboard /></ProtectedRoute>} />
              <Route path="/portal/consultant" element={<ProtectedRoute allowedRoles={['consultant', 'admin']}><ConsultantDashboard /></ProtectedRoute>} />
              <Route path="/portal/consultant/:section" element={<ProtectedRoute allowedRoles={['consultant', 'admin']}><ConsultantDashboard /></ProtectedRoute>} />
              <Route path="/portal/client" element={<ProtectedRoute allowedRoles={['client', 'admin']}><ClientDashboard /></ProtectedRoute>} />
              <Route path="/portal/client/:section" element={<ProtectedRoute allowedRoles={['client', 'admin']}><ClientDashboard /></ProtectedRoute>} />
              <Route path="/portal/admin" element={<ProtectedRoute allowedRoles={['admin']}><AdminDashboard /></ProtectedRoute>} />
              <Route path="/portal/admin/:section" element={<ProtectedRoute allowedRoles={['admin']}><AdminDashboard /></ProtectedRoute>} />

              {/* 404 */}
              <Route path="*" element={<NotFound />} />
            </Routes>
          </main>

          <RouteFooter />
        </div>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
