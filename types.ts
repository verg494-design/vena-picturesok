

export enum ViewType {
  DASHBOARD = 'Dashboard',
  PROSPEK = 'Prospek',
  CLIENTS = 'Manajemen Klien',
  PROJECTS = 'Proyek',
  TEAM = 'Freelancer',
  FINANCE = 'Keuangan',
  CALENDAR = 'Kalender',
  CLIENT_REPORTS = 'Laporan Klien',
  PACKAGES = 'Input Package',
  ASSETS = 'Manajemen Aset',
  CONTRACTS = 'Kontrak Kerja',
  SETTINGS = 'Pengaturan',
}

export enum ProjectStatus {
  PENDING = 'Tertunda',
  PREPARATION = 'Persiapan',
  CONFIRMED = 'Dikonfirmasi',
  EDITING = 'Editing',
  PRINTING = 'Cetak',
  COMPLETED = 'Selesai',
  CANCELLED = 'Dibatalkan'
}

export enum PaymentStatus {
  LUNAS = 'Lunas',
  DP_TERBAYAR = 'DP Terbayar',
  BELUM_BAYAR = 'Belum Bayar'
}

export enum ClientStatus {
  LEAD = 'Prospek',
  ACTIVE = 'Aktif',
  INACTIVE = 'Tidak Aktif',
  LOST = 'Hilang'
}

export enum LeadStatus {
    NEW = 'Baru Masuk',
    DISCUSSION = 'Sedang Diskusi',
    FOLLOW_UP = 'Menunggu Follow Up',
    CONVERTED = 'Dikonversi',
    REJECTED = 'Ditolak',
}

export enum ContactChannel {
    WHATSAPP = 'WhatsApp',
    INSTAGRAM = 'Instagram',
    WEBSITE = 'Website',
    PHONE = 'Telepon',
    REFERRAL = 'Referensi',
    SUGGESTION_FORM = 'Form Saran',
    OTHER = 'Lainnya',
}

export enum CardType {
  PRABAYAR = 'Prabayar',
  KREDIT = 'Kredit',
  DEBIT = 'Debit'
}

export enum AssetStatus {
    AVAILABLE = 'Tersedia',
    IN_USE = 'Digunakan',
    MAINTENANCE = 'Perbaikan',
}

export enum PerformanceNoteType {
    PRAISE = 'Pujian',
    CONCERN = 'Perhatian',
    LATE_DEADLINE = 'Keterlambatan Deadline',
    GENERAL = 'Umum',
}

export enum SatisfactionLevel {
    VERY_SATISFIED = 'Sangat Puas',
    SATISFIED = 'Puas',
    NEUTRAL = 'Biasa Saja',
    UNSATISFIED = 'Tidak Puas',
}

export interface PerformanceNote {
    id: string;
    date: string; // ISO date string
    note: string;
    type: PerformanceNoteType;
}

export interface Asset {
    id: string;
    name: string;
    category: string;
    purchaseDate: string; // ISO date string
    purchasePrice: number;
    serialNumber?: string;
    status: AssetStatus;
    notes?: string;
}

export interface User {
    id: string;
    email: string;
    password: string;
    fullName: string;
    role: 'Admin' | 'Member';
}

export interface Lead {
    id: string;
    name: string;
    contactChannel: ContactChannel;
    location: string;
    status: LeadStatus;
    date: string; // ISO date string of contact
    notes?: string;
}

export interface Client {
  id: string;
  name: string;
  email: string;
  phone: string;
  since: string;
  instagram?: string;
  status: ClientStatus;
  lastContact: string; // ISO Date String
}

export interface Package {
  id: string;
  name: string;
  price: number;
  description: string;
}

export interface AddOn {
  id: string;
  name: string;
  price: number;
}

export interface TeamMember {
  id: string;
  name: string;
  role: string; // Fotografer, Videografer, Editor etc.
  email: string;
  phone: string;
  standardFee: number;
  rewardBalance: number;
  rating: number; // 1-5 star rating
  performanceNotes: PerformanceNote[];
}

export interface AssignedTeamMember {
  memberId: string;
  name: string;
  role: string;
  fee: number; // The fee for THIS project
  reward?: number; // The reward for THIS project
}

export interface Project {
  id: string;
  projectName: string;
  clientName: string;
  clientId: string;
  projectType: string;
  packageName: string;
  packageId: string;
  addOns: AddOn[];
  date: string;
  deadlineDate?: string;
  location: string;
  progress: number; // 0-100
  status: ProjectStatus;
  totalCost: number;
  amountPaid: number;
  paymentStatus: PaymentStatus;
  team: AssignedTeamMember[];
  notes?: string;
  accommodation?: string;
  driveLink?: string;
  startTime?: string;
  endTime?: string;
  image?: string; // Optional cover image URL
}

export enum TransactionType {
  INCOME = 'Pemasukan',
  EXPENSE = 'Pengeluaran'
}

export interface Transaction {
  id: string;
  date: string;
  description: string;
  amount: number;
  type: TransactionType;
  projectId?: string;
  category: string;
  method: 'Transfer Bank' | 'Tunai' | 'E-Wallet' | 'Sistem' | 'Kartu';
  pocketId?: string;
  cardId?: string;
}

export enum PocketType {
    SAVING = 'Nabung & Bayar',
    LOCKED = 'Terkunci',
    SHARED = 'Bersama',
    EXPENSE = 'Anggaran Pengeluaran',
    REWARD_POOL = 'Tabungan Hadiah Freelancer'
}

export interface FinancialPocket {
  id: string;
  name: string;
  description: string;
  icon: 'piggy-bank' | 'lock' | 'users' | 'clipboard-list' | 'star';
  type: PocketType;
  amount: number;
  goalAmount?: number; // for SAVING and EXPENSE type
  lockEndDate?: string; // for LOCKED type
  members?: TeamMember[]; // for SHARED type
  sourceCardId?: string; // Links this pocket to a physical card
}

export interface Card {
  id:string;
  cardHolderName: string;
  bankName: string; // e.g., 'WBank', 'VISA'
  cardType: CardType;
  lastFourDigits: string; // e.g., "3090"
  expiryDate?: string; // MM/YY e.g., "09/24"
  balance: number;
  colorGradient: string; // tailwind gradient class e.g. 'from-blue-500 to-sky-400'
}

export interface Contract {
  id: string;
  contractNumber: string;
  clientId: string;
  projectId: string;
  signingDate: string; // ISO date
  signingLocation: string;
  
  // Pihak Kedua details (snapshot)
  clientName1: string;
  clientAddress1: string;
  clientPhone1: string;
  clientName2: string;
  clientAddress2: string;
  clientPhone2: string;

  // Pasal 2: Scope (snapshot/editable)
  shootingDuration: string;
  guaranteedPhotos: string;
  albumDetails: string;
  digitalFilesFormat: string;
  otherItems: string;
  personnelCount: string;
  deliveryTimeframe: string;

  // Pasal 5: Payment (snapshot/editable)
  dpDate: string;
  finalPaymentDate: string;

  // Pasal 6: Cancellation (editable text)
  cancellationPolicy: string;
  
  // Pasal 7: Jurisdiction
  jurisdiction: string;

  createdAt: string; // ISO date
}

export interface NotificationSettings {
    newProject: boolean;
    paymentConfirmation: boolean;
    deadlineReminder: boolean;
}

export interface SecuritySettings {
    twoFactorEnabled: boolean;
}

export interface Profile {
    fullName: string;
    email: string;
    phone: string;
    companyName: string;
    website: string;
    address: string;
    bankAccount: string;
    authorizedSigner: string;
    idNumber?: string;
    bio: string;
    incomeCategories: string[];
    expenseCategories: string[];
    projectTypes: string[];
    eventTypes: string[];
    assetCategories: string[];
    notificationSettings: NotificationSettings;
    securitySettings: SecuritySettings;
    briefingTemplate: string;
}

export interface TeamProjectPayment {
    id: string;
    projectId: string;
    teamMemberName: string;
    teamMemberId: string;
    date: string;
    status: 'Paid' | 'Unpaid';
    fee: number;
    reward?: number;
}

export interface TeamPaymentRecord {
    id: string;
    recordNumber: string;
    teamMemberId: string;
    date: string;
    projectPaymentIds: string[];
    totalAmount: number;
}

export interface RewardLedgerEntry {
    id: string;
    teamMemberId: string;
    date: string;
    description: string;
    amount: number; // positive for deposit, negative for withdrawal
    projectId?: string;
}

export interface ClientFeedback {
  id: string;
  clientName: string;
  satisfaction: SatisfactionLevel;
  rating: number; // 1-5
  feedback: string;
  date: string; // ISO date string
}