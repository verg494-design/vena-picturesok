

import React, { useState, useEffect } from 'react';
import { ViewType, Client, Project, TeamMember, Transaction, Package, AddOn, TeamProjectPayment, Profile, FinancialPocket, TeamPaymentRecord, Lead, RewardLedgerEntry, User, Card, Asset, ClientFeedback, Contract } from './types';
import { MOCK_CLIENTS, MOCK_PROJECTS, MOCK_TEAM_MEMBERS, MOCK_TRANSACTIONS, MOCK_PACKAGES, MOCK_ADDONS, MOCK_TEAM_PROJECT_PAYMENTS, MOCK_USER_PROFILE, MOCK_FINANCIAL_POCKETS, MOCK_TEAM_PAYMENT_RECORDS, MOCK_LEADS, MOCK_REWARD_LEDGER_ENTRIES, MOCK_USERS, MOCK_CARDS, MOCK_ASSETS, MOCK_CLIENT_FEEDBACK, MOCK_CONTRACTS } from './constants';
import Sidebar from './components/Sidebar';
import Dashboard from './components/Dashboard';
import Leads from './components/Leads';
import Clients from './components/Clients';
import Projects from './components/Projects';
import Freelancers from './components/Freelancers';
import Finance from './components/Finance';
import Packages from './components/Packages';
import Assets from './components/Assets';
import Settings from './components/Settings';
import CalendarView from './components/CalendarView';
import Login from './components/Login';
import PublicBookingForm from './components/PublicBookingForm';
import PublicFeedbackForm from './components/PublicFeedbackForm';
import Header from './components/Header';
import SuggestionForm from './components/SuggestionForm';
import ClientReports from './components/ClientKPI';
import GlobalSearch from './components/GlobalSearch';
import Contracts from './components/Contracts';


export type NavigationAction = {
  type: string;
  id?: string;
  tab?: 'info' | 'project' | 'payment' | 'invoice';
};

const adminUser = MOCK_USERS.find(u => u.role === 'Admin') || null;

const App: React.FC = () => {
  const [isAuthenticated, setIsAuthenticated] = useState(true);
  const [currentUser, setCurrentUser] = useState<User | null>(adminUser);
  const [activeView, setActiveView] = useState<ViewType>(ViewType.DASHBOARD);
  const [notification, setNotification] = useState<string>('');
  const [initialAction, setInitialAction] = useState<NavigationAction | null>(null);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [route, setRoute] = useState(window.location.hash);
  const [isSearchOpen, setIsSearchOpen] = useState(false);

  useEffect(() => {
    const handleHashChange = () => {
        setRoute(window.location.hash);
    };
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  // Lifted State for global management and integration
  const [users, setUsers] = useState<User[]>(() => JSON.parse(JSON.stringify(MOCK_USERS)));
  const [clients, setClients] = useState<Client[]>(() => JSON.parse(JSON.stringify(MOCK_CLIENTS)));
  const [projects, setProjects] = useState<Project[]>(() => JSON.parse(JSON.stringify(MOCK_PROJECTS)));
  const [teamMembers, setTeamMembers] = useState<TeamMember[]>(() => JSON.parse(JSON.stringify(MOCK_TEAM_MEMBERS)));
  const [transactions, setTransactions] = useState<Transaction[]>(() => JSON.parse(JSON.stringify(MOCK_TRANSACTIONS)));
  const [packages, setPackages] = useState<Package[]>(() => JSON.parse(JSON.stringify(MOCK_PACKAGES)));
  const [addOns, setAddOns] = useState<AddOn[]>(() => JSON.parse(JSON.stringify(MOCK_ADDONS)));
  const [teamProjectPayments, setTeamProjectPayments] = useState<TeamProjectPayment[]>(() => JSON.parse(JSON.stringify(MOCK_TEAM_PROJECT_PAYMENTS)));
  const [teamPaymentRecords, setTeamPaymentRecords] = useState<TeamPaymentRecord[]>(() => JSON.parse(JSON.stringify(MOCK_TEAM_PAYMENT_RECORDS)));
  const [pockets, setPockets] = useState<FinancialPocket[]>(() => JSON.parse(JSON.stringify(MOCK_FINANCIAL_POCKETS)));
  const [profile, setProfile] = useState<Profile>(() => JSON.parse(JSON.stringify(MOCK_USER_PROFILE)));
  const [leads, setLeads] = useState<Lead[]>(() => JSON.parse(JSON.stringify(MOCK_LEADS)));
  const [rewardLedgerEntries, setRewardLedgerEntries] = useState<RewardLedgerEntry[]>(() => JSON.parse(JSON.stringify(MOCK_REWARD_LEDGER_ENTRIES)));
  const [cards, setCards] = useState<Card[]>(() => JSON.parse(JSON.stringify(MOCK_CARDS)));
  const [assets, setAssets] = useState<Asset[]>(() => JSON.parse(JSON.stringify(MOCK_ASSETS)));
  const [contracts, setContracts] = useState<Contract[]>(() => JSON.parse(JSON.stringify(MOCK_CONTRACTS)));
  const [clientFeedback, setClientFeedback] = useState<ClientFeedback[]>(() => JSON.parse(JSON.stringify(MOCK_CLIENT_FEEDBACK)));
  
  const showNotification = (message: string, duration: number = 3000) => {
    setNotification(message);
    setTimeout(() => {
      setNotification('');
    }, duration);
  };

  const handleLoginSuccess = (user: User) => {
    setIsAuthenticated(true);
    setCurrentUser(user);
  };

  const handleLogout = () => {
    setIsAuthenticated(false);
    setCurrentUser(null);
  };

  const handleNavigation = (view: ViewType, action?: NavigationAction) => {
    setActiveView(view);
    setInitialAction(action || null);
    setIsSidebarOpen(false); // Close sidebar on navigation
    setIsSearchOpen(false); // Close search on navigation
  };

  const renderContent = () => {
    switch (activeView) {
      case ViewType.DASHBOARD:
        return <Dashboard 
                  projects={projects} 
                  clients={clients} 
                  transactions={transactions} 
                  teamMembers={teamMembers}
                  cards={cards}
                  pockets={pockets}
                  handleNavigation={handleNavigation}
                  leads={leads}
                  teamProjectPayments={teamProjectPayments}
                  packages={packages}
                  assets={assets}
                  clientFeedback={clientFeedback}
                  contracts={contracts}
                />;
      case ViewType.PROSPEK:
        return <Leads
            leads={leads} setLeads={setLeads}
            clients={clients} setClients={setClients}
            projects={projects} setProjects={setProjects}
            packages={packages}
            addOns={addOns}
            transactions={transactions} setTransactions={setTransactions}
            userProfile={profile}
            showNotification={showNotification}
            cards={cards} setCards={setCards}
            pockets={pockets} setPockets={setPockets}
          />;
      case ViewType.CLIENTS:
        return <Clients 
                    clients={clients} setClients={setClients}
                    projects={projects} setProjects={setProjects}
                    packages={packages}
                    addOns={addOns}
                    transactions={transactions} setTransactions={setTransactions}
                    userProfile={profile}
                    showNotification={showNotification}
                    initialAction={initialAction}
                    setInitialAction={setInitialAction}
                    cards={cards}
                    setCards={setCards}
                    pockets={pockets}
                    setPockets={setPockets}
                    contracts={contracts}
                    handleNavigation={handleNavigation}
                />;
      case ViewType.CLIENT_REPORTS:
        return <ClientReports
                    clients={clients}
                    leads={leads}
                    projects={projects}
                    feedback={clientFeedback}
                    setFeedback={setClientFeedback}
                    showNotification={showNotification}
                />;
      case ViewType.PROJECTS:
        return <Projects 
                    projects={projects} setProjects={setProjects}
                    clients={clients}
                    packages={packages}
                    teamMembers={teamMembers}
                    teamProjectPayments={teamProjectPayments} setTeamProjectPayments={setTeamProjectPayments}
                    transactions={transactions} setTransactions={setTransactions}
                    initialAction={initialAction}
                    setInitialAction={setInitialAction}
                    profile={profile}
                    showNotification={showNotification}
                />;
       case ViewType.TEAM:
        return <Freelancers 
                    teamMembers={teamMembers} setTeamMembers={setTeamMembers}
                    teamProjectPayments={teamProjectPayments} setTeamProjectPayments={setTeamProjectPayments}
                    teamPaymentRecords={teamPaymentRecords} setTeamPaymentRecords={setTeamPaymentRecords}
                    transactions={transactions} setTransactions={setTransactions}
                    userProfile={profile}
                    showNotification={showNotification}
                    initialAction={initialAction}
                    setInitialAction={setInitialAction}
                    projects={projects}
                    setProjects={setProjects}
                    rewardLedgerEntries={rewardLedgerEntries} setRewardLedgerEntries={setRewardLedgerEntries}
                    pockets={pockets} setPockets={setPockets}
                    cards={cards}
                    setCards={setCards}
                />;
      case ViewType.FINANCE:
        return <Finance 
                    transactions={transactions} setTransactions={setTransactions}
                    pockets={pockets} setPockets={setPockets}
                    projects={projects}
                    profile={profile}
                    cards={cards}
                    setCards={setCards}
                    teamMembers={teamMembers}
                    rewardLedgerEntries={rewardLedgerEntries}
                />;
      case ViewType.CALENDAR:
        return <CalendarView 
                    projects={projects} setProjects={setProjects}
                    teamMembers={teamMembers}
                    profile={profile}
                />;
      case ViewType.PACKAGES:
        return <Packages 
                    packages={packages} setPackages={setPackages}
                    addOns={addOns} setAddOns={setAddOns}
                    projects={projects}
                />;
      case ViewType.ASSETS:
        return <Assets
            assets={assets}
            setAssets={setAssets}
            profile={profile}
            showNotification={showNotification}
        />;
      case ViewType.CONTRACTS:
        return <Contracts
            contracts={contracts}
            setContracts={setContracts}
            clients={clients}
            projects={projects}
            profile={profile}
            showNotification={showNotification}
            initialAction={initialAction}
            setInitialAction={setInitialAction}
        />;
      case ViewType.SETTINGS:
        return <Settings 
                    profile={profile} setProfile={setProfile} 
                    transactions={transactions}
                    projects={projects}
                    users={users} setUsers={setUsers}
                    currentUser={currentUser}
                />;
      default:
        return <Dashboard projects={projects} clients={clients} transactions={transactions} teamMembers={teamMembers} cards={cards} pockets={pockets} handleNavigation={handleNavigation} leads={leads} teamProjectPayments={teamProjectPayments} packages={packages} assets={assets} clientFeedback={clientFeedback} contracts={contracts} />;
    }
  };

  if (route === '#/public-booking') {
    return <PublicBookingForm 
      setClients={setClients}
      setProjects={setProjects}
      packages={packages}
      addOns={addOns}
      setTransactions={setTransactions}
      userProfile={profile}
      cards={cards}
      setCards={setCards}
      pockets={pockets}
      setPockets={setPockets}
    />;
  }

  if (route === '#/suggestion') {
    return <SuggestionForm setLeads={setLeads} />;
  }
  
  if (route === '#/feedback') {
    return <PublicFeedbackForm 
        setClientFeedback={setClientFeedback}
    />;
  }

  if (!isAuthenticated) {
    return <Login onLoginSuccess={handleLoginSuccess} users={users} />;
  }

  return (
    <div className="flex min-h-screen bg-brand-bg text-brand-text-primary">
       <GlobalSearch
        isOpen={isSearchOpen}
        onClose={() => setIsSearchOpen(false)}
        clients={clients}
        projects={projects}
        teamMembers={teamMembers}
        handleNavigation={handleNavigation}
      />
      {notification && (
        <div className="fixed top-5 right-5 bg-brand-surface text-brand-text-light py-2 px-5 rounded-lg shadow-2xl z-[100] animate-fade-in-out font-semibold border border-brand-border flex items-center gap-2">
           <span className="w-2 h-2 rounded-full bg-brand-success animate-pulse"></span>
          {notification}
        </div>
      )}
      <Sidebar 
        activeView={activeView} 
        setActiveView={handleNavigation} 
        isOpen={isSidebarOpen} 
        setIsOpen={setIsSidebarOpen} 
        handleLogout={handleLogout}
        currentUser={currentUser}
      />
      <div className="flex-1 flex flex-col overflow-hidden">
        <Header 
          pageTitle={activeView} 
          toggleSidebar={() => setIsSidebarOpen(!isSidebarOpen)}
          setIsSearchOpen={setIsSearchOpen}
        />
        <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8">
          {renderContent()}
        </main>
      </div>
    </div>
  );
};

export default App;