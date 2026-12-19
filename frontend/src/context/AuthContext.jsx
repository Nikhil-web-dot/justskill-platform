import React, { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';

const AuthContext = createContext();
const API_BASE_URL = import.meta.env.VITE_API_URL || '/api';

export const DEMO_PROFILES = {
  admin: {
    id: 'usr_admin_01',
    name: 'Vikramaditya Singhania',
    email: 'admin@justskill.co',
    role: 'admin',
    title: 'Super Admin & Managing Partner',
    avatar: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=150&auto=format&fit=crop&q=80',
    permissions: [
      'users.read',
      'users.write',
      'companies.verify',
      'jobs.approve',
      'internships.approve',
      'hackathons.manage',
      'applications.manage',
      'consultants.manage',
      'payments.manage',
      'certificates.manage',
      'content.manage',
      'analytics.view',
    ],
    metrics: {
      totalUsers: 18450,
      studentsCount: 11200,
      professionalsCount: 4300,
      companiesCount: 420,
      consultantsCount: 160,
      activeInternships: 84,
      activeJobs: 112,
      activeHackathons: 6,
      totalApplications: 14280,
      monthlyRevenue: '$342,800',
    },
  },
  student: {
    id: 'usr_std_02',
    name: 'Ananya Sharma',
    email: 'ananya.sharma@skilluniv.edu',
    phone: '+91 98765 43210',
    role: 'student',
    title: 'Aspiring AI Search & Full Stack Engineer',
    college: 'Indian Institute of Information Technology (IIIT)',
    degree: 'B.Tech',
    branch: 'Computer Science & Artificial Intelligence',
    semester: '7th Semester (Final Year)',
    location: 'Bengaluru, India',
    availability: 'Immediate (Full-time / 6M Internship)',
    avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80',
    justskillScore: 84,
    scoreBreakdown: {
      technical: 88,
      professional: 82,
      communication: 86,
      leadership: 79,
      problemSolving: 85,
    },
    skills: ['React 19', 'Python', 'PyTorch', 'Vector DBs (Pinecone)', 'FastAPI', 'Node.js', 'Tailwind CSS'],
    projects: [
      { name: 'ContextGraph AI', desc: 'Real-time multi-LLM citation graph analyzer', github: 'https://github.com/ananya/contextgraph' },
      { name: 'FinSecure Microservice', desc: 'Zero-knowledge payment verification gateway', github: 'https://github.com/ananya/finsecure' },
    ],
    certifications: [
      'JUSTSKILL Certified Search Engineer (Tier-1)',
      'Enterprise LLM System Architect',
      'AWS Cloud Practitioner',
    ],
    github: 'https://github.com/ananya-sharma',
    linkedin: 'https://linkedin.com/in/ananya-sharma-dev',
    portfolio: 'https://ananya.skillforge.dev',
    resumeUrl: '/resumes/ananya_sharma_cv.pdf',
    preferredDomains: ['AI/ML', 'Full Stack Web', 'Cloud Systems'],
    applications: [
      {
        id: 'app-01',
        title: 'AI / Machine Learning Research Intern',
        company: 'Nexus AI Cloud Solutions',
        type: 'Internship',
        appliedDate: 'Oct 02, 2026',
        status: 'Shortlisted', // Applied → Under Review → Shortlisted → Interview → Selected / Rejected
        nextStep: 'Technical Case Round scheduled for Oct 12',
      },
      {
        id: 'app-02',
        title: 'Full Stack Web Development Intern',
        company: 'FinMetric Global Systems',
        type: 'Internship',
        appliedDate: 'Sep 28, 2026',
        status: 'Interview',
        nextStep: 'Final Partner Interview on Oct 14',
      },
      {
        id: 'app-03',
        title: 'Lead AI Search Engineer',
        company: 'Vortex Commerce Labs',
        type: 'Job',
        appliedDate: 'Oct 04, 2026',
        status: 'Under Review',
        nextStep: 'Application reviewed by hiring manager',
      },
    ],
    registeredHackathons: [
      { id: 'hack-01', title: 'JUSTSKILL AI Frontier Hackathon 2026', team: 'VectorCrafters', role: 'Team Lead' },
    ],
    savedOpportunities: ['int-01', 'int-03', 'job-01'],
  },
  professional: {
    id: 'usr_prof_03',
    name: 'Karan Malhotra',
    email: 'karan.malhotra@techpro.io',
    phone: '+91 91234 56789',
    role: 'professional',
    title: 'Senior Full Stack & AI Systems Architect',
    experience: '6 Years of Industry Experience',
    currentCompany: 'Ex-Cognizant AI Labs',
    location: 'Mumbai / Remote',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80',
    justskillScore: 91,
    scoreBreakdown: {
      technical: 94,
      professional: 92,
      communication: 88,
      leadership: 89,
      problemSolving: 92,
    },
    skills: ['Distributed Systems', 'Python / Go', 'Kubernetes', 'LLM Retrieval Optimization', 'PostgreSQL', 'React'],
    workPreferences: {
      types: ['Full-time', 'Consulting Sprint'],
      mode: 'Remote / Hybrid',
      minSalary: '₹32,00,000/yr',
    },
    certifications: [
      'JUSTSKILL Master System Architect',
      'Kubernetes Certified Administrator (CKA)',
    ],
    github: 'https://github.com/karan-malhotra',
    linkedin: 'https://linkedin.com/in/karan-malhotra-eng',
    applications: [
      {
        id: 'app-101',
        title: 'Lead AI Search Engineer (Context Authority™)',
        company: 'Nexus AI Cloud Solutions',
        type: 'Job',
        appliedDate: 'Oct 03, 2026',
        status: 'Interview',
        nextStep: 'System Design Interview with VP of Eng',
      },
    ],
  },
  company: {
    id: 'usr_comp_04',
    name: 'Aarav Mehta',
    email: 'hiring@nexuscloud.ai',
    role: 'company',
    title: 'VP of Talent & Brand Growth',
    companyName: 'Nexus AI Cloud Solutions',
    companyLogo: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=100&auto=format&fit=crop&q=80',
    industry: 'Enterprise AI & Cloud Infrastructure',
    companySize: '250 - 500 Employees',
    foundedYear: '2021',
    website: 'https://nexuscloud.ai',
    location: 'Bengaluru, India',
    verified: true,
    avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=80',
    postedOpportunities: {
      internshipsCount: 3,
      jobsCount: 4,
      hackathonsCount: 1,
    },
    applicantsPipeline: [
      { id: 'p1', candidateName: 'Ananya Sharma', role: 'AI / ML Research Intern', college: 'IIIT', score: 84, status: 'Shortlisted', date: 'Oct 02, 2026' },
      { id: 'p2', candidateName: 'Karan Malhotra', role: 'Lead AI Search Engineer', experience: '6 yrs', score: 91, status: 'Interview Scheduled', date: 'Oct 03, 2026' },
      { id: 'p3', candidateName: 'Rohan Verma', role: 'Full Stack Web Intern', college: 'BITS Pilani', score: 82, status: 'Under Review', date: 'Oct 04, 2026' },
      { id: 'p4', candidateName: 'Sneha Patel', role: 'Cybersecurity Intern', college: 'NIT Trichy', score: 79, status: 'Shortlisted', date: 'Oct 05, 2026' },
    ],
  },
  consultant: {
    id: 'usr_cons_05',
    name: 'Dr. Rajesh Nair',
    email: 'rajesh.nair@justskill.co',
    role: 'consultant',
    title: 'Chief AI Architect & Principal Technology Consultant',
    category: 'Technology',
    specialization: 'Generative AI, Search Engineering™ & Cloud IR',
    experience: '14+ Years',
    education: 'Ph.D. in Computer Science (IIT Madras)',
    rating: 4.98,
    reviewsCount: 84,
    consultationFee: 280,
    avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=80',
    metrics: {
      completedSessions: 142,
      activeRetainers: 8,
      monthlyEarnings: '$14,800',
      rating: '4.98 / 5.0',
    },
    upcomingAppointments: [
      { id: 'apt-1', clientName: 'Apex Fintech Ltd', topic: 'Perplexity & Gemini LLM Context Domination', time: 'Today, 04:00 PM', duration: '45 min', fee: '$210', status: 'Confirmed' },
      { id: 'apt-2', clientName: 'BioMatrix Health Corp', topic: 'Healthcare Vector Database & Compliance Audit', time: 'Tomorrow, 11:00 AM', duration: '60 min', fee: '$280', status: 'Confirmed' },
      { id: 'apt-3', clientName: 'Vortex Global Retail', topic: 'AI Search Visibility & Dynamic Landing Pages', time: 'Friday, 02:00 PM', duration: '60 min', fee: '$280', status: 'Pending Payment' },
    ],
    clientRequests: [
      { id: 'req-1', client: 'Cognitive Logistics', topic: 'IoT Edge Fleet Telematics Architecture', requestedDate: 'Oct 15, 2026' },
    ],
  },
  client: {
    id: 'usr_client_06',
    name: 'Devendra Singhal',
    email: 'devendra@fintechventures.com',
    role: 'client',
    title: 'Co-Founder & COO',
    companyName: 'Fintech Ventures Global',
    location: 'Mumbai, India',
    avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&auto=format&fit=crop&q=80',
    consultationsBooked: [
      {
        id: 'c-book-1',
        consultantName: 'Dr. Rajesh Nair',
        category: 'Technology Consulting',
        topic: 'LLM Search Engineering & Vector Architecture Audit',
        date: 'Oct 08, 2026 at 04:00 PM',
        status: 'Scheduled',
        paymentStatus: 'Paid ($280)',
        invoiceId: 'INV-JS-9042',
      },
      {
        id: 'c-book-2',
        consultantName: 'Adv. Meenakshi Sundaram',
        category: 'Legal Consulting',
        topic: 'Cross-Border SaaS Agreement Review & IP Protection',
        date: 'Sep 24, 2026',
        status: 'Completed',
        paymentStatus: 'Paid ($300)',
        invoiceId: 'INV-JS-8810',
        reviewed: true,
      },
    ],
  },
};

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const token = localStorage.getItem('justskill_auth_token');
    const saved = localStorage.getItem('justskill_active_user');
    if (token && saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        return null;
      }
    }
    localStorage.removeItem('justskill_active_user');
    return null;
  });

  const [notifications, setNotifications] = useState([]);
  const notificationFetchVersion = useRef(0);

  const refreshNotifications = useCallback(async () => {
    const requestVersion = ++notificationFetchVersion.current;
    const token = localStorage.getItem('justskill_auth_token');
    if (!user || !token) {
      if (requestVersion === notificationFetchVersion.current) setNotifications([]);
      return;
    }
    try {
      const response = await fetch(`${API_BASE_URL}/notifications`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!response.ok) throw new Error('Could not load notifications');
      const result = await response.json();
      if (requestVersion === notificationFetchVersion.current) {
        setNotifications(Array.isArray(result.notifications) ? result.notifications : []);
      }
    } catch (error) {
      console.error('[notifications] Could not refresh notifications:', error);
      if (requestVersion === notificationFetchVersion.current) setNotifications([]);
    }
  }, [user?.id]);

  useEffect(() => {
    refreshNotifications();
  }, [refreshNotifications]);

  useEffect(() => {
    if (user) {
      localStorage.setItem('justskill_active_user', JSON.stringify(user));
    } else {
      localStorage.removeItem('justskill_active_user');
    }
  }, [user]);

  const loginWithRole = (roleKey) => {
    if (DEMO_PROFILES[roleKey]) {
      localStorage.removeItem('justskill_auth_token');
      notificationFetchVersion.current += 1;
      setUser(DEMO_PROFILES[roleKey]);
      setNotifications([]);
      return DEMO_PROFILES[roleKey];
    }
    return null;
  };

  const loginCustom = (userData, token) => {
    notificationFetchVersion.current += 1;
    setUser(userData);
    if (token) localStorage.setItem('justskill_auth_token', token);
    setNotifications([]);
  };

  const logout = () => {
    notificationFetchVersion.current += 1;
    setUser(null);
    localStorage.removeItem('justskill_auth_token');
    setNotifications([]);
  };

  const switchRole = (newRole) => {
    if (DEMO_PROFILES[newRole]) {
      localStorage.removeItem('justskill_auth_token');
      notificationFetchVersion.current += 1;
      setUser(DEMO_PROFILES[newRole]);
      setNotifications([]);
    }
  };

  const [permissionModalOpen, setPermissionModalOpen] = useState(false);
  const [targetPermissionRole, setTargetPermissionRole] = useState('student');

  const requestRolePermission = (roleKey) => {
    setTargetPermissionRole(roleKey || 'student');
    setPermissionModalOpen(true);
  };

  const closeRolePermissionModal = () => {
    setPermissionModalOpen(false);
  };

  const grantRolePermissionAndLogin = (roleKey) => {
    const role = roleKey || targetPermissionRole;
    if (DEMO_PROFILES[role]) {
      localStorage.removeItem('justskill_auth_token');
      notificationFetchVersion.current += 1;
      setUser(DEMO_PROFILES[role]);
      setNotifications([]);
    }
    setPermissionModalOpen(false);
    return `/portal/${role}`;
  };

  const markNotificationRead = async (id) => {
    const token = localStorage.getItem('justskill_auth_token');
    setNotifications((prev) => prev.map((notification) => (notification.id === id ? { ...notification, read: true } : notification)));
    if (!token) return;
    try {
      await fetch(`${API_BASE_URL}/notifications/${id}/read`, {
        method: 'PATCH',
        headers: { Authorization: `Bearer ${token}` },
      });
    } catch (error) {
      console.error('[notifications] Could not mark notification as read:', error);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        setUser,
        loginWithRole,
        loginCustom,
        logout,
        switchRole,
        DEMO_PROFILES,
        notifications,
        refreshNotifications,
        markNotificationRead,
        permissionModalOpen,
        targetPermissionRole,
        setTargetPermissionRole,
        requestRolePermission,
        closeRolePermissionModal,
        grantRolePermissionAndLogin,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
