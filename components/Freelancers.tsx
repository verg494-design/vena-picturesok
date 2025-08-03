import React, { useState, useMemo, useEffect } from 'react';
import { TeamMember, TeamProjectPayment, Profile, Transaction, TransactionType, TeamPaymentRecord, Project, RewardLedgerEntry, Card, FinancialPocket, PocketType, PerformanceNoteType, PerformanceNote } from '../types';
import { NavigationAction } from '../App';
import PageHeader from './PageHeader';
import Modal from './Modal';
import FreelancerProjects from './FreelancerProjects';
import StatCard from './StatCard';
import { PlusIcon, PencilIcon, Trash2Icon, EyeIcon, PrinterIcon, CreditCardIcon, FileTextIcon, HistoryIcon, Share2Icon, PiggyBankIcon, LightbulbIcon, StarIcon, UsersIcon, AlertCircleIcon } from '../constants';

const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(amount);
}

const generateSHA256 = async (data: string): Promise<string> => {
    const textAsBuffer = new TextEncoder().encode(data);
    const hashBuffer = await crypto.subtle.digest('SHA-256', textAsBuffer);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    const hashHex = hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
    return hashHex;
};

const getStatusClass = (status: 'Paid' | 'Unpaid') => {
    return status === 'Paid' ? 'bg-green-500/20 text-green-400' : 'bg-yellow-500/20 text-yellow-400';
};

const emptyMember: Omit<TeamMember, 'id' | 'rewardBalance' | 'rating' | 'performanceNotes'> = { name: '', role: '', email: '', phone: '', standardFee: 0 };


// --- NEWLY ADDED HELPER COMPONENTS ---

const StarRating: React.FC<{ rating: number; onSetRating?: (rating: number) => void }> = ({ rating, onSetRating }) => (
    <div className="flex items-center">
        {[1, 2, 3, 4, 5].map(star => (
            <button
                key={star}
                type="button"
                onClick={onSetRating ? () => onSetRating(star) : undefined}
                className={`p-1 ${onSetRating ? 'cursor-pointer' : ''}`}
                disabled={!onSetRating}
                aria-label={`Set rating to ${star}`}
            >
                <StarIcon className={`w-5 h-5 ${star <= rating ? 'text-yellow-400 fill-current' : 'text-gray-600'}`} />
            </button>
        ))}
    </div>
);

const getNoteTypeClass = (type: PerformanceNoteType) => {
    switch (type) {
        case PerformanceNoteType.PRAISE: return 'bg-green-500/20 text-green-400';
        case PerformanceNoteType.CONCERN: return 'bg-yellow-500/20 text-yellow-400';
        case PerformanceNoteType.LATE_DEADLINE: return 'bg-red-500/20 text-red-400';
        case PerformanceNoteType.GENERAL:
        default: return 'bg-gray-500/20 text-gray-400';
    }
}

interface PerformanceTabProps {
    member: TeamMember;
    onSetRating: (rating: number) => void;
    newNote: string;
    setNewNote: (note: string) => void;
    newNoteType: PerformanceNoteType;
    setNewNoteType: (type: PerformanceNoteType) => void;
    onAddNote: () => void;
    onDeleteNote: (noteId: string) => void;
}

const PerformanceTab: React.FC<PerformanceTabProps> = ({
    member, onSetRating, newNote, setNewNote, newNoteType, setNewNoteType, onAddNote, onDeleteNote
}) => (
    <div>
        <div className="bg-brand-bg p-4 rounded-lg mb-6">
            <h4 className="text-base font-semibold text-brand-text-light mb-2">Peringkat Kinerja Keseluruhan</h4>
            <p className="text-sm text-brand-text-secondary mb-3">Beri peringkat pada freelancer ini berdasarkan kinerja mereka secara umum.</p>
            <div className="flex justify-center">
                <StarRating rating={member.rating} onSetRating={onSetRating} />
            </div>
        </div>

        <div className="mb-6">
            <h4 className="text-base font-semibold text-brand-text-light mb-3">Tambah Catatan Kinerja Baru</h4>
            <div className="bg-brand-bg p-4 rounded-lg space-y-4">
                 <div className="input-group">
                    <textarea 
                        value={newNote}
                        onChange={(e) => setNewNote(e.target.value)}
                        className="input-field" 
                        rows={3} 
                        placeholder=" "
                        id="newPerformanceNote"
                    />
                    <label htmlFor="newPerformanceNote" className="input-label">Tulis catatan...</label>
                </div>
                 <div className="flex justify-between items-center">
                    <div className="input-group !mb-0 flex-grow">
                        <select
                            id="newNoteType"
                            value={newNoteType}
                            onChange={(e) => setNewNoteType(e.target.value as PerformanceNoteType)}
                            className="input-field"
                        >
                            {Object.values(PerformanceNoteType).map(type => (
                                <option key={type} value={type}>{type}</option>
                            ))}
                        </select>
                         <label htmlFor="newNoteType" className="input-label">Jenis Catatan</label>
                    </div>
                    <button onClick={onAddNote} className="button-primary ml-4">Tambah Catatan</button>
                </div>
            </div>
        </div>
        
        <div>
            <h4 className="text-base font-semibold text-brand-text-light mb-3">Riwayat Catatan Kinerja</h4>
            <div className="space-y-3 max-h-80 overflow-y-auto">
                {member.performanceNotes.length > 0 ? member.performanceNotes.map(note => (
                    <div key={note.id} className="bg-brand-bg p-3 rounded-lg flex justify-between items-start">
                        <div>
                            <div className="flex items-center gap-2 mb-1">
                                <span className={`px-2 py-0.5 text-xs font-medium rounded-full ${getNoteTypeClass(note.type)}`}>{note.type}</span>
                                <span className="text-xs text-brand-text-secondary">{new Date(note.date).toLocaleDateString('id-ID')}</span>
                            </div>
                            <p className="text-sm text-brand-text-primary">{note.note}</p>
                        </div>
                        <button onClick={() => onDeleteNote(note.id)} className="p-1.5 text-brand-text-secondary hover:text-red-400">
                            <Trash2Icon className="w-4 h-4" />
                        </button>
                    </div>
                )) : (
                    <p className="text-center text-sm text-brand-text-secondary py-8">Belum ada catatan kinerja.</p>
                )}
            </div>
        </div>
    </div>
);


// --- Detail Modal Sub-components (Moved outside main component) ---

const RewardSavingsTab: React.FC<{
    member: TeamMember,
    suggestions: {id: string, icon: React.ReactNode, title: string, text: string}[],
    rewardLedger: RewardLedgerEntry[],
    onWithdraw: () => void
}> = ({ member, suggestions, rewardLedger, onWithdraw }) => (
    <div>
        <div className="flex flex-col items-center justify-center p-6 text-center">
             <div className="p-8 rounded-2xl bg-gradient-to-br from-blue-600 to-indigo-700 text-white shadow-lg w-full max-w-sm">
                <p className="text-sm uppercase tracking-wider opacity-80">Saldo Hadiah Saat Ini</p>
                <p className="text-5xl font-bold mt-2 tracking-tight">{formatCurrency(member.rewardBalance)}</p>
            </div>
            <p className="text-sm text-brand-text-secondary mt-6 max-w-md">Saldo ini terakumulasi dari hadiah yang Anda berikan pada setiap proyek yang telah lunas. Anda dapat mencairkan seluruh saldo ini untuk freelancer.</p>
            <button onClick={onWithdraw} disabled={member.rewardBalance <= 0} className="mt-6 button-primary">
                Tarik Seluruh Saldo Hadiah
            </button>
        </div>
        
        <div className="my-8 px-1">
            <h4 className="text-lg font-semibold text-gradient mb-4 text-center">Saran Strategis</h4>
            {suggestions.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {suggestions.map(s => (
                        <div key={s.id} className="bg-brand-bg p-4 rounded-xl flex items-start gap-4 border border-brand-border">
                            <div className="flex-shrink-0 mt-1 text-blue-400">{s.icon}</div>
                            <div>
                                <p className="font-semibold text-brand-text-light">{s.title}</p>
                                <p className="text-sm text-brand-text-secondary">{s.text}</p>
                            </div>
                        </div>
                    ))}
                </div>
            ) : (
                 <p className="text-center text-brand-text-secondary text-sm">Tidak ada saran khusus saat ini.</p>
            )}
        </div>

        <div className="mt-4 px-1">
            <h4 className="text-lg font-semibold text-gradient mb-4">Riwayat Saldo Hadiah</h4>
            {rewardLedger.length > 0 ? (
                <div className="border border-brand-border rounded-lg overflow-hidden max-h-80 overflow-y-auto">
                    <table className="w-full text-sm">
                        <thead className="bg-brand-bg">
                            <tr>
                                <th className="p-3 text-left font-medium text-brand-text-secondary tracking-wider">Tanggal</th>
                                <th className="p-3 text-left font-medium text-brand-text-secondary tracking-wider">Deskripsi</th>
                                <th className="p-3 text-right font-medium text-brand-text-secondary tracking-wider">Jumlah</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-brand-border">
                            {rewardLedger.map(entry => (
                                <tr key={entry.id}>
                                    <td className="p-3 whitespace-nowrap text-brand-text-primary">{new Date(entry.date).toLocaleDateString('id-ID')}</td>
                                    <td className="p-3 text-brand-text-light">{entry.description}</td>
                                    <td className={`p-3 text-right font-semibold whitespace-nowrap ${entry.amount >= 0 ? 'text-brand-success' : 'text-brand-danger'}`}>
                                        {entry.amount >= 0 ? '+' : ''}{formatCurrency(entry.amount)}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            ) : (
                <p className="text-center text-brand-text-secondary py-8">Belum ada riwayat hadiah untuk freelancer ini.</p>
            )}
        </div>
    </div>
);

interface CreatePaymentTabProps {
    member: TeamMember;
    paymentDetails: { projects: TeamProjectPayment[]; total: number };
    paymentAmount: number | '';
    setPaymentAmount: (amount: number | '') => void;
    onPay: () => void;
    onShare: () => void;
    onPrint: () => void;
    onSetTab: (tab: 'projects') => void;
    renderPaymentDetailsContent: () => React.ReactNode;
    cards: Card[];
    monthlyBudgetPocket: FinancialPocket | undefined;
    paymentSourceId: string;
    setPaymentSourceId: (id: string) => void;
}

const CreatePaymentTab: React.FC<CreatePaymentTabProps> = ({ 
    member, paymentDetails, paymentAmount, setPaymentAmount, onPay, onShare, onPrint, onSetTab, renderPaymentDetailsContent, cards,
    monthlyBudgetPocket, paymentSourceId, setPaymentSourceId
}) => {
    
    const handlePayClick = () => {
        onPay();
    }
    
    return (
        <div>
             {renderPaymentDetailsContent()}
             
            <div className="mt-6 pt-6 border-t border-brand-border non-printable space-y-4">
                <h5 className="font-semibold text-gradient text-base">Buat Pembayaran</h5>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="input-group">
                        <input
                            type="number"
                            id="paymentAmount"
                            value={paymentAmount}
                            onChange={(e) => setPaymentAmount(e.target.value === '' ? '' : Number(e.target.value))}
                            className="input-field"
                            placeholder=" "
                            max={paymentDetails.total}
                        />
                        <label htmlFor="paymentAmount" className="input-label">Jumlah Bayar (Total: {formatCurrency(paymentDetails.total)})</label>
                    </div>
                     <div className="input-group">
                        <select
                            id="paymentSource"
                            className="input-field"
                            value={paymentSourceId}
                            onChange={e => setPaymentSourceId(e.target.value)}
                        >
                             <option value="" disabled>Pilih Sumber Pembayaran...</option>
                            {monthlyBudgetPocket && (
                                <option value={`pocket-${monthlyBudgetPocket.id}`}>
                                    {monthlyBudgetPocket.name} (Sisa: {formatCurrency(monthlyBudgetPocket.amount)})
                                </option>
                            )}
                            {cards.map(card => (
                                <option key={card.id} value={`card-${card.id}`}>
                                    {card.bankName} {card.id !== 'CARD_CASH' ? `**** ${card.lastFourDigits}` : ''} (Saldo: {formatCurrency(card.balance)})
                                </option>
                            ))}
                        </select>
                         <label htmlFor="paymentSource" className="input-label">Sumber Pembayaran</label>
                    </div>
                </div>
                <p className="text-xs text-brand-text-secondary">Jumlah yang dimasukkan akan digunakan untuk melunasi proyek terlama terlebih dahulu. Proyek tidak akan dilunasi sebagian.</p>
            </div>
    
             <div className="mt-6 text-right non-printable space-x-2">
                <button type="button" onClick={() => onSetTab('projects')} className="button-secondary">Kembali</button>
                <button type="button" onClick={handlePayClick} disabled={!paymentAmount || paymentAmount <= 0} className={`button-primary inline-flex items-center gap-2`}><CreditCardIcon className="w-4 h-4"/> Bayar</button>
                <button type="button" onClick={onShare} className="button-secondary inline-flex items-center gap-2"><Share2Icon className="w-4 h-4"/> Bagikan</button>
                <button type="button" onClick={onPrint} className="button-primary inline-flex items-center gap-2"><PrinterIcon className="w-4 h-4"/> Cetak</button>
            </div>
        </div>
    );
}

const PaymentHistoryTab: React.FC<{
    memberPaymentRecords: TeamPaymentRecord[],
    paymentRecordToView: TeamPaymentRecord | null,
    setPaymentRecordToView: (record: TeamPaymentRecord | null) => void,
    renderPaymentDetailsContentForHistory: (record: TeamPaymentRecord) => React.ReactNode,
    handleSharePaymentDetails: (record: TeamPaymentRecord) => void,
    onPrint: () => void,
}> = ({ memberPaymentRecords, paymentRecordToView, setPaymentRecordToView, renderPaymentDetailsContentForHistory, handleSharePaymentDetails, onPrint }) => (
    <>
        {memberPaymentRecords.length > 0 ? (
            <div className="space-y-4">
                {paymentRecordToView ? (
                    <div>
                        <button type="button" onClick={() => setPaymentRecordToView(null)} className="button-secondary mb-4">&larr; Kembali ke Riwayat</button>
                        {renderPaymentDetailsContentForHistory(paymentRecordToView)}
                        <div className="mt-6 text-right non-printable space-x-2">
                            <button type="button" onClick={() => handleSharePaymentDetails(paymentRecordToView)} className="button-secondary inline-flex items-center gap-2"><Share2Icon className="w-4 h-4"/> Bagikan</button>
                            <button type="button" onClick={onPrint} className="button-primary inline-flex items-center gap-2"><PrinterIcon className="w-4 h-4"/> Cetak</button>
                        </div>
                    </div>
                ) : (
                    <div className="border border-brand-border rounded-lg overflow-hidden">
                    <table className="w-full text-sm">
                        <thead className="bg-brand-input">
                            <tr>
                                <th className="p-3 text-left font-medium text-brand-text-secondary tracking-wider">No. Pembayaran</th>
                                <th className="p-3 text-left font-medium text-brand-text-secondary tracking-wider">Tanggal</th>
                                <th className="p-3 text-right font-medium text-brand-text-secondary tracking-wider">Jumlah</th>
                                <th className="p-3 text-center font-medium text-brand-text-secondary tracking-wider">Aksi</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-brand-border">
                            {memberPaymentRecords.map(rec => (
                                <tr key={rec.id}>
                                    <td className="p-3 font-semibold text-brand-text-light">{rec.recordNumber}</td>
                                    <td className="p-3 text-brand-text-primary">{new Date(rec.date).toLocaleDateString('id-ID')}</td>
                                    <td className="p-3 text-right font-semibold text-brand-success">{formatCurrency(rec.totalAmount)}</td>
                                    <td className="p-3 text-center">
                                        <button type="button" onClick={() => setPaymentRecordToView(rec)} className="text-sm text-blue-400 hover:underline font-semibold">Lihat</button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                    </div>
                )}
            </div>
            ) : <p className="text-center text-brand-text-secondary py-8">Belum ada riwayat pembayaran untuk freelancer ini.</p>
        }
    </>
);


interface FreelancersProps {
    teamMembers: TeamMember[];
    setTeamMembers: React.Dispatch<React.SetStateAction<TeamMember[]>>;
    teamProjectPayments: TeamProjectPayment[];
    setTeamProjectPayments: React.Dispatch<React.SetStateAction<TeamProjectPayment[]>>;
    teamPaymentRecords: TeamPaymentRecord[];
    setTeamPaymentRecords: React.Dispatch<React.SetStateAction<TeamPaymentRecord[]>>;
    transactions: Transaction[];
    setTransactions: React.Dispatch<React.SetStateAction<Transaction[]>>;
    rewardLedgerEntries: RewardLedgerEntry[];
    setRewardLedgerEntries: React.Dispatch<React.SetStateAction<RewardLedgerEntry[]>>;
    userProfile: Profile;
    showNotification: (message: string) => void;
    initialAction: NavigationAction | null;
    setInitialAction: (action: NavigationAction | null) => void;
    projects: Project[];
    setProjects: React.Dispatch<React.SetStateAction<Project[]>>;
    pockets: FinancialPocket[];
    setPockets: React.Dispatch<React.SetStateAction<FinancialPocket[]>>;
    cards: Card[];
    setCards: React.Dispatch<React.SetStateAction<Card[]>>;
}

const Freelancers: React.FC<FreelancersProps> = ({ 
    teamMembers, setTeamMembers, 
    teamProjectPayments, setTeamProjectPayments,
    teamPaymentRecords, setTeamPaymentRecords,
    transactions, setTransactions, 
    rewardLedgerEntries, setRewardLedgerEntries,
    userProfile, showNotification, 
    initialAction, setInitialAction, 
    projects, setProjects,
    pockets, setPockets,
    cards, setCards
}) => {
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [modalMode, setModalMode] = useState<'add' | 'edit'>('add');
    const [selectedMember, setSelectedMember] = useState<TeamMember | null>(null);
    const [formData, setFormData] = useState<Omit<TeamMember, 'id' | 'rewardBalance' | 'rating' | 'performanceNotes'>>(emptyMember);
    
    // State for detail/payment modal
    const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
    const [selectedMemberForDetail, setSelectedMemberForDetail] = useState<TeamMember | null>(null);
    const [detailTab, setDetailTab] = useState<'projects' | 'createPayment' | 'history' | 'rewardSavings' | 'performance'>('projects');
    const [projectsToPay, setProjectsToPay] = useState<string[]>([]);
    const [paymentRecordToView, setPaymentRecordToView] = useState<TeamPaymentRecord | null>(null);
    const [paymentAmount, setPaymentAmount] = useState<number | ''>('');
    const [paymentSourceId, setPaymentSourceId] = useState<string>('');
    
    // State for performance notes
    const [newNote, setNewNote] = useState('');
    const [newNoteType, setNewNoteType] = useState<PerformanceNoteType>(PerformanceNoteType.GENERAL);
    
    const monthlyBudgetPocket = useMemo(() => pockets.find(p => p.type === PocketType.EXPENSE), [pockets]);


    useEffect(() => {
        if (modalMode === 'edit' && selectedMember) {
            const { rewardBalance, rating, performanceNotes, ...editableData } = selectedMember;
            setFormData(editableData);
        } else {
            setFormData(emptyMember);
        }
    }, [modalMode, selectedMember]);

    useEffect(() => {
        if (initialAction && initialAction.type === 'VIEW_FREELANCER_DETAILS' && initialAction.id) {
            const memberToView = teamMembers.find(m => m.id === initialAction.id);
            if (memberToView) {
                handleOpenDetailModal(memberToView);
            }
            setInitialAction(null);
        }
    }, [initialAction, teamMembers, setInitialAction]);

     useEffect(() => {
        if (isDetailModalOpen) {
            // Find a default source for payment
            const budgetPocket = pockets.find(p => p.type === PocketType.EXPENSE);
            if (budgetPocket) {
                setPaymentSourceId(`pocket-${budgetPocket.id}`);
            } else {
                const defaultCard = cards.find(c => c.id !== 'CARD_CASH') || cards[0];
                if (defaultCard) {
                    setPaymentSourceId(`card-${defaultCard.id}`);
                } else {
                    setPaymentSourceId('');
                }
            }
        }
    }, [isDetailModalOpen, pockets, cards]);

    const teamData = useMemo(() => {
        return teamMembers.map(member => {
            const memberProjectPayments = teamProjectPayments.filter(p => p.teamMemberId === member.id);
            const totalEarnings = memberProjectPayments.reduce((sum, p) => sum + p.fee, 0);
            const totalPaid = memberProjectPayments.filter(p => p.status === 'Paid').reduce((sum, p) => sum + p.fee, 0);
            const projectCount = memberProjectPayments.length;
            const rewardBalance = projectCount > 0 ? member.rewardBalance : 0;

            return {
                ...member,
                projectCount,
                totalEarnings,
                totalPaid,
                remainingPayment: totalEarnings - totalPaid,
                rewardBalance,
            };
        });
    }, [teamMembers, teamProjectPayments]);

    const freelancerStats = useMemo(() => {
        const totalFreelancers = teamData.length;
        const totalUnpaid = teamData.reduce((sum, member) => sum + member.remainingPayment, 0);
        const totalRewards = teamData.reduce((sum, member) => sum + member.rewardBalance, 0);
        
        const mostActive = [...teamData].sort((a, b) => b.projectCount - a.projectCount)[0];

        return {
            totalFreelancers,
            totalUnpaid,
            totalRewards,
            mostActiveName: mostActive ? mostActive.name : 'N/A'
        };
    }, [teamData]);

    const strategicSuggestions = useMemo(() => {
        if (!selectedMemberForDetail) return [];
        
        const suggestions: {id: string, icon: React.ReactNode, title: string, text: string}[] = [];
        const memberId = selectedMemberForDetail.id;
        const rewardBalance = selectedMemberForDetail.rewardBalance;
        const unpaidProjectsForMember = teamProjectPayments.filter(p => p.teamMemberId === memberId && p.status === 'Unpaid');
        const memberAllProjects = teamProjectPayments.filter(p => p.teamMemberId === memberId);

        // Suggestion 1: High balance
        if (rewardBalance >= 500000) {
            suggestions.push({
                id: 'high-balance',
                icon: <PiggyBankIcon className="w-5 h-5" />,
                title: "Apresiasi Tepat Waktu",
                text: `Saldo hadiah ${selectedMemberForDetail.name} sudah besar. Segera cairkan untuk menjaga motivasi dan menunjukkan apresiasi.`
            });
        }

        // Suggestion 2: Unpaid projects blocking rewards
        const pendingRewards = unpaidProjectsForMember.reduce((sum, p) => sum + (p.reward || 0), 0);
        if (unpaidProjectsForMember.length > 0 && pendingRewards > 0) {
            suggestions.push({
                id: 'unpaid-projects',
                icon: <CreditCardIcon className="w-5 h-5" />,
                title: "Lepaskan Hadiah Tertunda",
                text: `Terdapat ${unpaidProjectsForMember.length} proyek belum dibayar yang menahan hadiah sebesar ${formatCurrency(pendingRewards)}. Melunasi fee akan mencairkan hadiah ini.`
            });
        }

        // Suggestion 3: Zero balance but has projects
        if (rewardBalance === 0 && memberAllProjects.length > 0 && pendingRewards === 0) {
            const hasUnrewardedProjects = memberAllProjects.some(p => !p.reward || p.reward === 0);
            if (hasUnrewardedProjects) {
                suggestions.push({
                    id: 'zero-balance',
                    icon: <LightbulbIcon className="w-5 h-5" />,
                    title: "Tingkatkan Motivasi",
                    text: `Pertimbangkan untuk menambahkan hadiah pada proyek berikutnya untuk ${selectedMemberForDetail.name}. Ini adalah cara yang bagus untuk meningkatkan semangat.`
                });
            }
        }
        
        // General Suggestion, only if no other specific suggestions are present
        if (suggestions.length === 0) {
            suggestions.push({
                id: 'general',
                icon: <StarIcon className="w-5 h-5" />,
                title: "Gunakan Hadiah Secara Strategis",
                text: "Manfaatkan sistem hadiah untuk merayakan pencapaian, memberikan bonus kinerja, atau sebagai insentif pada proyek-proyek penting."
            });
        }

        return suggestions.slice(0, 2); // Show max 2 relevant suggestions
    }, [selectedMemberForDetail, teamProjectPayments]);

    const handleOpenModal = (mode: 'add' | 'edit', member?: TeamMember) => {
        setModalMode(mode);
        setSelectedMember(member || null);
        setIsModalOpen(true);
    };

    const handleCloseModal = () => {
        setIsModalOpen(false);
        setSelectedMember(null);
        setFormData(emptyMember);
    };
    
    const handleOpenDetailModal = (member: TeamMember) => {
        setSelectedMemberForDetail(member);
        setProjectsToPay([]);
        setDetailTab('projects');
        setIsDetailModalOpen(true);
    }
    
    const handleCloseDetailModal = () => {
        setIsDetailModalOpen(false);
        setSelectedMemberForDetail(null);
        setProjectsToPay([]);
        setPaymentRecordToView(null);
    }

    const handleFormChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: name === 'standardFee' ? Number(value) : value }));
    };
    
    const handleFormSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (modalMode === 'add') {
            setTeamMembers(prev => [...prev, { ...formData, id: `TM${Date.now()}`, rewardBalance: 0, rating: 0, performanceNotes: [] }]);
        } else if (modalMode === 'edit' && selectedMember) {
            setTeamMembers(prev => prev.map(m => m.id === selectedMember.id ? { ...selectedMember, ...formData } : m));
        }
        handleCloseModal();
    };

    const handleDelete = (memberId: string) => {
        const isAssigned = projects.some(p => p.team.some(t => t.memberId === memberId));
        if (isAssigned) {
             if (!window.confirm("Freelancer ini ditugaskan ke beberapa proyek. Menghapus mereka akan menghapus mereka dari proyek-proyek tersebut. Lanjutkan?")) return;
        } else {
            if (!window.confirm("Yakin ingin menghapus freelancer ini?")) return;
        }
        
        setProjects(prev => prev.map(p => ({ ...p, team: p.team.filter(t => t.memberId !== memberId) })));
        setTeamMembers(prev => prev.filter(m => m.id !== memberId));
        setTeamProjectPayments(prev => prev.filter(p => p.teamMemberId !== memberId));
        showNotification("Freelancer berhasil dihapus.");
    }
    
    const handleToggleProjectForPayment = (projectPaymentId: string) => {
        setProjectsToPay(prev => 
            prev.includes(projectPaymentId)
                ? prev.filter(id => id !== projectPaymentId)
                : [...prev, projectPaymentId]
        );
    };

    const paymentDetails = useMemo(() => {
        if (!selectedMemberForDetail) return { projects: [], total: 0 };
        const projectsToInclude = teamProjectPayments.filter(p => projectsToPay.includes(p.id));
        const total = projectsToInclude.reduce((sum, p) => sum + p.fee, 0);
        return { projects: projectsToInclude, total };
    }, [projectsToPay, teamProjectPayments, selectedMemberForDetail]);

    useEffect(() => {
        const generateQrCode = async () => {
            if (!selectedMemberForDetail) return;
            
            let dataToSign;
            let recordNum;
            
            if (detailTab === 'createPayment' && paymentDetails.projects.length > 0) {
                recordNum = `PAY-FR-${selectedMemberForDetail.id.slice(-5)}-${Date.now().toString().slice(-4)}`; // temporary
                dataToSign = {
                    jenis_qr: "Slip Pembayaran Digital",
                    no_slip: recordNum,
                    ditandatangani_oleh: userProfile.authorizedSigner || userProfile.companyName,
                    tanggal_tanda_tangan: new Date().toISOString(),
                    nama_freelancer: selectedMemberForDetail.name,
                    jumlah_dibayar: formatCurrency(paymentDetails.total),
                    untuk_proyek: paymentDetails.projects.map(p => projects.find(proj => proj.id === p.projectId)?.projectName || p.id),
                };
            } else if (detailTab === 'history' && paymentRecordToView) {
                recordNum = paymentRecordToView.recordNumber;
                dataToSign = {
                    jenis_qr: "Slip Pembayaran Digital",
                    no_slip: recordNum,
                    ditandatangani_oleh: userProfile.authorizedSigner || userProfile.companyName,
                    tanggal_tanda_tangan: new Date(paymentRecordToView.date).toISOString(),
                    nama_freelancer: selectedMemberForDetail.name,
                    jumlah_dibayar: formatCurrency(paymentRecordToView.totalAmount),
                    untuk_proyek: teamProjectPayments.filter(p => paymentRecordToView.projectPaymentIds.includes(p.id)).map(p => projects.find(proj => proj.id === p.projectId)?.projectName || p.id),
                };
            }

            if (dataToSign) {
                const dataString = JSON.stringify(dataToSign);
                const hash = await generateSHA256(dataString);
                const finalQrData = JSON.stringify({ ...dataToSign, kode_verifikasi: hash });

                setTimeout(() => {
                    const qrCodeContainer = document.getElementById('freelancer-qrcode-container');
                    if (qrCodeContainer) {
                        qrCodeContainer.innerHTML = '';
                        new (window as any).QRCode(qrCodeContainer, {
                            text: finalQrData,
                            width: 80,
                            height: 80,
                            colorDark: "#020617",
                            colorLight: "#ffffff",
                            correctLevel: (window as any).QRCode.CorrectLevel.H
                        });
                    }
                }, 100);
            } else {
                 setTimeout(() => {
                    const qrCodeContainer = document.getElementById('freelancer-qrcode-container');
                    if (qrCodeContainer) {
                        qrCodeContainer.innerHTML = '';
                    }
                }, 100);
            }
        };

        generateQrCode();
        
    }, [selectedMemberForDetail, detailTab, paymentDetails, paymentRecordToView, userProfile, teamProjectPayments, projects]);

    const handlePay = () => {
        if (!selectedMemberForDetail) {
            alert("Terjadi kesalahan: Freelancer tidak terpilih.");
            return;
        }
    
        const amountToPay = Number(paymentAmount);
    
        if (isNaN(amountToPay) || amountToPay <= 0) {
            alert("Harap masukkan jumlah pembayaran yang valid dan lebih besar dari nol.");
            return;
        }
        
        const { projects: selectedProjectsForPayment, total: totalSelectedAmount } = paymentDetails;
        if (amountToPay > totalSelectedAmount) {
            alert(`Jumlah pembayaran melebihi total tagihan yang dipilih (${formatCurrency(totalSelectedAmount)}).`);
            return;
        }
    
        let sourcePocket: FinancialPocket | undefined;
        let sourceCard: Card | undefined;
    
        if (paymentSourceId.startsWith('pocket-')) {
            const pocketId = paymentSourceId.replace('pocket-', '');
            sourcePocket = pockets.find(p => p.id === pocketId);
            if (!sourcePocket) { alert("Kantong anggaran tidak valid."); return; }
            if (sourcePocket.amount < amountToPay) { alert(`Sisa anggaran di "${sourcePocket.name}" tidak mencukupi.`); return; }
            
            // Deduct from source card if linked
            if (sourcePocket.sourceCardId) {
                const linkedCard = cards.find(c => c.id === sourcePocket.sourceCardId);
                if (!linkedCard || linkedCard.balance < amountToPay) { alert(`Saldo di kartu sumber (${linkedCard?.bankName}) tidak mencukupi.`); return; }
                sourceCard = linkedCard;
            } else {
                alert(`Kantong "${sourcePocket.name}" tidak terhubung ke kartu sumber yang valid.`); return;
            }
        } else if (paymentSourceId.startsWith('card-')) {
            const cardId = paymentSourceId.replace('card-', '');
            sourceCard = cards.find(c => c.id === cardId);
            if (!sourceCard) { alert("Kartu pembayaran tidak valid."); return; }
            if (sourceCard.balance < amountToPay) { alert(`Saldo kartu ${sourceCard.bankName} tidak mencukupi.`); return; }
        } else {
            alert("Pilih sumber pembayaran yang valid.");
            return;
        }
        
        if (window.confirm(`Anda akan membayar sejumlah ${formatCurrency(amountToPay)} untuk ${selectedMemberForDetail.name} dari ${sourcePocket ? sourcePocket.name : sourceCard.bankName}. Lanjutkan?`)) {
            let remainingAmountToDistribute = amountToPay;
            const newlyPaidProjectIds: string[] = [];
            
            const sortedProjectsToPay = [...selectedProjectsForPayment].sort((a,b) => new Date(a.date).getTime() - new Date(b.date).getTime());
    
            const updatedProjectPayments = teamProjectPayments.map(p => {
                if (sortedProjectsToPay.some(sp => sp.id === p.id) && remainingAmountToDistribute > 0) {
                    if (remainingAmountToDistribute >= p.fee) {
                        remainingAmountToDistribute -= p.fee;
                        newlyPaidProjectIds.push(p.id);
                        return { ...p, status: 'Paid' as 'Paid' };
                    }
                }
                return p;
            });
    
            if (newlyPaidProjectIds.length === 0) {
                alert(`Jumlah pembayaran (${formatCurrency(amountToPay)}) tidak cukup untuk melunasi penuh proyek manapun.`);
                return;
            }
    
            setTeamProjectPayments(updatedProjectPayments);
    
            const newPaymentRecord: TeamPaymentRecord = {
                id: `TPR-${Date.now()}`,
                recordNumber: `PAY-FR-${selectedMemberForDetail.id.slice(-5)}-${Date.now().toString().slice(-4)}`,
                teamMemberId: selectedMemberForDetail.id,
                date: new Date().toISOString().split('T')[0],
                projectPaymentIds: newlyPaidProjectIds,
                totalAmount: amountToPay,
            };
            setTeamPaymentRecords(prev => [...prev, newPaymentRecord]);
    
            // Deduct balances and create transaction
            if (sourcePocket) {
                setPockets(prev => prev.map(p => p.id === sourcePocket!.id ? { ...p, amount: p.amount - amountToPay } : p));
            }
            setCards(prev => prev.map(c => c.id === sourceCard!.id ? { ...c, balance: c.balance - amountToPay } : c));
    
            const newTransaction: Transaction = {
                id: `TRN-PAY-${newPaymentRecord.id}`,
                date: newPaymentRecord.date,
                description: `Pembayaran fee untuk ${selectedMemberForDetail.name}`,
                amount: amountToPay,
                type: TransactionType.EXPENSE,
                category: 'Gaji Freelancer',
                method: sourcePocket ? 'Sistem' : (sourceCard.id === 'CARD_CASH' ? 'Tunai' : 'Kartu'),
                cardId: sourceCard.id,
                pocketId: sourcePocket?.id,
            };
            let allNewTransactions: Transaction[] = [...transactions, newTransaction];
            showNotification(`Pembayaran fee sebesar ${formatCurrency(amountToPay)} untuk ${selectedMemberForDetail.name} berhasil dicatat.`);
            
            // Handle Rewards
            const paidProjectPaymentsWithRewards = teamProjectPayments
                .filter(p => newlyPaidProjectIds.includes(p.id) && p.reward && p.reward > 0);
    
            if (paidProjectPaymentsWithRewards.length > 0) {
                const totalRewardAmount = paidProjectPaymentsWithRewards.reduce((sum, p) => sum + (p.reward || 0), 0);
                
                const newRewardLedgerEntries: RewardLedgerEntry[] = paidProjectPaymentsWithRewards.map(p => {
                    const projectName = projects.find(proj => proj.id === p.projectId)?.projectName || 'Proyek Tidak Ditemukan';
                    return {
                        id: `RLE-${p.id}`,
                        teamMemberId: selectedMemberForDetail.id,
                        date: newPaymentRecord.date,
                        description: `Hadiah dari proyek: ${projectName}`,
                        amount: p.reward || 0,
                        projectId: p.projectId,
                    };
                });
                setRewardLedgerEntries(prev => [...prev, ...newRewardLedgerEntries].sort((a,b) => new Date(b.date).getTime() - new Date(a.date).getTime()));
                
                const rewardTransactions: Transaction[] = paidProjectPaymentsWithRewards.map(p => {
                    const projectName = projects.find(proj => proj.id === p.projectId)?.projectName || 'Proyek Tidak Ditemukan';
                    return {
                        id: `TRN-RWD-${p.id}`,
                        date: newPaymentRecord.date,
                        description: `Hadiah untuk ${selectedMemberForDetail.name} (Proyek: ${projectName})`,
                        amount: p.reward || 0,
                        type: TransactionType.EXPENSE,
                        category: 'Hadiah Freelancer',
                        method: 'Sistem',
                    };
                });
                allNewTransactions.push(...rewardTransactions);
    
                setTeamMembers(prev => prev.map(m => 
                    m.id === selectedMemberForDetail.id 
                        ? { ...m, rewardBalance: m.rewardBalance + totalRewardAmount } 
                        : m
                ));
    
                showNotification(`Hadiah total ${formatCurrency(totalRewardAmount)} ditambahkan ke tabungan ${selectedMemberForDetail.name}.`);
            }
            
            setTransactions(allNewTransactions.sort((a,b) => new Date(b.date).getTime() - new Date(a.date).getTime()));
            
            setProjectsToPay([]);
            setPaymentAmount('');
            setDetailTab('history');
        }
    };
    
    const handleSharePaymentDetails = async (member: TeamMember, paymentProjects: TeamProjectPayment[], total: number, recordNum: string) => {
        const projectList = paymentProjects.map(p => {
             const projectName = projects.find(proj => proj.id === p.projectId)?.projectName || 'Proyek Tidak Ditemukan';
             return `- ${projectName} (${formatCurrency(p.fee)})`
        }).join('\n');
        
        const shareData = {
            title: `Rincian Pembayaran dari ${userProfile.companyName}`,
            text: `Rincian Pembayaran untuk ${member.name}\nNo: ${recordNum}\n\nProyek yang dibayarkan:\n${projectList}\n\nTotal Pembayaran: ${formatCurrency(total)}\n\nTerima kasih atas kerja kerasnya.\nSalam, ${userProfile.companyName}`,
        };
    
        if (navigator.share) {
            try {
                await navigator.share(shareData);
                showNotification('Rincian berhasil dibagikan.');
            } catch (err) {
                console.error('Error sharing:', err);
            }
        } else {
            alert('Fitur berbagi tidak didukung di browser ini.');
        }
    };

    const handleWithdrawReward = () => {
        if (!selectedMemberForDetail || selectedMemberForDetail.rewardBalance <= 0) return;

        const rewardPool = pockets.find(p => p.type === PocketType.REWARD_POOL);
        if (!rewardPool?.sourceCardId) {
            alert("Sumber dana untuk hadiah belum diatur. Harap konfigurasikan kantong hadiah di halaman Keuangan.");
            return;
        }
        const sourceCard = cards.find(c => c.id === rewardPool.sourceCardId);
        if (!sourceCard) {
            alert("Kartu sumber untuk kantong hadiah tidak ditemukan.");
            return;
        }
        
        const amountToWithdraw = selectedMemberForDetail.rewardBalance;

        if (sourceCard.balance < amountToWithdraw) {
            alert(`Saldo di kartu sumber (${sourceCard.bankName}) tidak mencukupi untuk menarik hadiah.`);
            return;
        }

        if (window.confirm(`Anda akan menarik seluruh saldo hadiah ${selectedMemberForDetail.name} sejumlah ${formatCurrency(amountToWithdraw)}. Dana akan diambil dari ${sourceCard.bankName}. Lanjutkan?`)) {
            
            const newWithdrawalEntry: RewardLedgerEntry = {
                id: `RLE-WTH-${selectedMemberForDetail.id}-${Date.now()}`,
                teamMemberId: selectedMemberForDetail.id,
                date: new Date().toISOString().split('T')[0],
                description: `Penarikan saldo hadiah`,
                amount: -amountToWithdraw, // negative
            };
            setRewardLedgerEntries(prev => [...prev, newWithdrawalEntry].sort((a,b) => new Date(b.date).getTime() - new Date(a.date).getTime()));

            const withdrawalTransaction: Transaction = {
                id: `TRN-RWD-WTH-${selectedMemberForDetail.id}-${Date.now()}`,
                date: new Date().toISOString().split('T')[0],
                description: `Penarikan saldo hadiah oleh ${selectedMemberForDetail.name}`,
                amount: amountToWithdraw,
                type: TransactionType.EXPENSE,
                category: 'Penarikan Hadiah Freelancer',
                method: 'Transfer Bank',
                cardId: sourceCard.id
            };
            setTransactions(prev => [...prev, withdrawalTransaction].sort((a,b) => new Date(b.date).getTime() - new Date(a.date).getTime()));
            
            setCards(prev => prev.map(c => c.id === sourceCard.id ? { ...c, balance: c.balance - amountToWithdraw } : c));
            
            setTeamMembers(prev => prev.map(m => 
                m.id === selectedMemberForDetail.id ? { ...m, rewardBalance: 0 } : m
            ));

            showNotification(`Saldo hadiah ${selectedMemberForDetail.name} berhasil ditarik.`);
            
            // Update the state for the modal view immediately
            setSelectedMemberForDetail(prev => prev ? {...prev, rewardBalance: 0} : null);
        }
    };
    
    // --- Performance Notes Handlers ---
    const handleSetRating = (memberId: string, rating: number) => {
        const updatedMembers = teamMembers.map(m => m.id === memberId ? { ...m, rating } : m);
        setTeamMembers(updatedMembers);
        setSelectedMemberForDetail(prev => prev ? {...prev, rating} : null);
    };

    const handleAddPerformanceNote = () => {
        if (!newNote.trim() || !selectedMemberForDetail) return;
        
        const note: PerformanceNote = {
            id: `PN-${Date.now()}`,
            date: new Date().toISOString(),
            note: newNote,
            type: newNoteType,
        };
        
        const updatedMembers = teamMembers.map(m => 
            m.id === selectedMemberForDetail.id 
                ? { ...m, performanceNotes: [note, ...m.performanceNotes] } 
                : m
        );
        
        setTeamMembers(updatedMembers);
        setSelectedMemberForDetail(prev => prev ? { ...prev, performanceNotes: [note, ...prev.performanceNotes] } : null);
        setNewNote('');
        setNewNoteType(PerformanceNoteType.GENERAL);
        showNotification('Catatan kinerja ditambahkan.');
    };

    const handleDeletePerformanceNote = (noteId: string) => {
        if (!selectedMemberForDetail) return;
        if (window.confirm('Yakin ingin menghapus catatan ini?')) {
            const updatedNotes = selectedMemberForDetail.performanceNotes.filter(n => n.id !== noteId);
            const updatedMembers = teamMembers.map(m => 
                m.id === selectedMemberForDetail.id 
                    ? { ...m, performanceNotes: updatedNotes } 
                    : m
            );
            setTeamMembers(updatedMembers);
            setSelectedMemberForDetail(prev => prev ? { ...prev, performanceNotes: updatedNotes } : null);
            showNotification('Catatan kinerja dihapus.');
        }
    };


    const handlePrint = () => window.print();

    const renderPaymentDetailsContent = (member: TeamMember, paymentProjects: TeamProjectPayment[], total: number, recordNum: string) => (
        <div id="payment-details-content" className="p-1">
             <div className="printable-content bg-brand-surface text-brand-text-primary p-8">
                <header className="flex justify-between items-start pb-4 border-b border-brand-border">
                    <div>
                        <h2 className="text-2xl font-bold text-gradient">DETAIL PEMBAYARAN</h2>
                        <p className="text-sm text-brand-text-secondary">No: {recordNum}</p>
                        <p className="text-sm text-brand-text-secondary">Tanggal: {new Date().toLocaleDateString('id-ID')}</p>
                    </div>
                    <div className="text-right">
                        <h3 className="font-bold text-lg text-gradient">{userProfile.companyName}</h3>
                        <p className="text-sm text-brand-text-secondary">{userProfile.address}</p>
                    </div>
                </header>
                <section className="my-6">
                    <h4 className="font-semibold mb-1 text-brand-text-secondary">Dibayarkan kepada:</h4>
                    <p className="font-medium text-brand-text-light">{member.name}</p>
                    <p className="text-sm text-brand-text-primary">{member.email}</p>
                </section>
                {paymentProjects.length > 0 ? (
                <>
                <section>
                    <table className="w-full text-sm">
                        <thead className="print-bg-slate bg-brand-input">
                            <tr>
                                <th className="p-2 text-left font-medium tracking-wider text-brand-text-secondary">Deskripsi Proyek</th>
                                <th className="p-2 w-32 text-right font-medium tracking-wider text-brand-text-secondary">Fee/Gaji</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-brand-border">
                            {paymentProjects.map(p => {
                                const projectName = projects.find(proj => proj.id === p.projectId)?.projectName || 'Proyek Tidak Ditemukan';
                                return (
                                    <tr key={p.id}>
                                        <td className="p-2 text-brand-text-primary">{projectName} ({new Date(p.date).toLocaleDateString('id-ID')})</td>
                                        <td className="p-2 text-right font-semibold text-brand-text-light">{formatCurrency(p.fee)}</td>
                                    </tr>
                                )
                            })}
                        </tbody>
                        <tfoot>
                            <tr className="font-bold border-t-2 border-brand-border">
                                <td className="p-2 text-right text-brand-text-light">Total Tagihan Terpilih</td>
                                <td className="p-2 text-right text-lg text-brand-text-light">{formatCurrency(total)}</td>
                            </tr>
                        </tfoot>
                    </table>
                </section>
                <footer className="mt-12 text-xs text-brand-text-secondary">
                    <div className="flex justify-between items-end">
                        <div className="text-left">
                            <p>Terima kasih atas kerja keras dan kontribusinya.</p>
                            <p>Pembayaran diproses oleh {userProfile.companyName}.</p>
                        </div>
                        <div className="text-center">
                            <p>Hormat kami,</p>
                            <div id="freelancer-qrcode-container" className="flex justify-center my-2"></div>
                            <p className="font-medium text-brand-text-light">({userProfile.authorizedSigner || userProfile.companyName})</p>
                        </div>
                    </div>
                </footer>
                </>
                ) : <p className="text-center py-8 text-brand-text-secondary">Tidak ada item yang belum dibayar.</p>}
            </div>
        </div>
    );

    const renderDetailModalContent = () => {
        if (!selectedMemberForDetail) return null;

        const unpaidProjects = teamProjectPayments.filter(p => p.teamMemberId === selectedMemberForDetail.id && p.status === 'Unpaid');
        const memberPaymentRecords = teamPaymentRecords.filter(inv => inv.teamMemberId === selectedMemberForDetail.id).sort((a,b) => new Date(b.date).getTime() - new Date(a.date).getTime());
        const memberRewardLedger = rewardLedgerEntries.filter(e => e.teamMemberId === selectedMemberForDetail.id);
        
        const handleGoToPaymentTab = () => {
            setPaymentAmount(paymentDetails.total);
            setDetailTab('createPayment');
        };
        
        let content;
        switch (detailTab) {
            case 'projects':
                content = (
                    <FreelancerProjects 
                        unpaidProjects={unpaidProjects}
                        projectsToPay={projectsToPay}
                        onToggleProject={handleToggleProjectForPayment}
                        onProceedToPayment={handleGoToPaymentTab}
                        projects={projects}
                    />
                );
                break;
            case 'performance':
                content = (
                    <PerformanceTab 
                        member={selectedMemberForDetail}
                        onSetRating={(rating) => handleSetRating(selectedMemberForDetail.id, rating)}
                        newNote={newNote}
                        setNewNote={setNewNote}
                        newNoteType={newNoteType}
                        setNewNoteType={setNewNoteType}
                        onAddNote={handleAddPerformanceNote}
                        onDeleteNote={handleDeletePerformanceNote}
                    />
                );
                break;
            case 'rewardSavings':
                content = (
                    <RewardSavingsTab 
                        member={selectedMemberForDetail}
                        suggestions={strategicSuggestions}
                        rewardLedger={memberRewardLedger}
                        onWithdraw={handleWithdrawReward}
                    />
                );
                break;
            case 'createPayment':
                content = (
                    <CreatePaymentTab 
                        member={selectedMemberForDetail}
                        paymentDetails={paymentDetails}
                        paymentAmount={paymentAmount}
                        setPaymentAmount={setPaymentAmount}
                        onPay={handlePay}
                        onShare={() => handleSharePaymentDetails(selectedMemberForDetail, paymentDetails.projects, paymentDetails.total, `PAY-FR-${selectedMemberForDetail.id.slice(-5)}-${Date.now().toString().slice(-4)}`)}
                        onPrint={handlePrint}
                        onSetTab={setDetailTab}
                        renderPaymentDetailsContent={() => renderPaymentDetailsContent(selectedMemberForDetail, paymentDetails.projects, paymentDetails.total, `PAY-FR-${selectedMemberForDetail.id.slice(-5)}-${Date.now().toString().slice(-4)}`)}
                        cards={cards}
                        monthlyBudgetPocket={monthlyBudgetPocket}
                        paymentSourceId={paymentSourceId}
                        setPaymentSourceId={setPaymentSourceId}
                    />
                );
                break;
            case 'history':
                content = (
                    <PaymentHistoryTab
                        memberPaymentRecords={memberPaymentRecords}
                        paymentRecordToView={paymentRecordToView}
                        setPaymentRecordToView={setPaymentRecordToView}
                        renderPaymentDetailsContentForHistory={(record) => renderPaymentDetailsContent(selectedMemberForDetail, teamProjectPayments.filter(p => record.projectPaymentIds.includes(p.id)), record.totalAmount, record.recordNumber)}
                        handleSharePaymentDetails={(record) => handleSharePaymentDetails(selectedMemberForDetail, teamProjectPayments.filter(p => record.projectPaymentIds.includes(p.id)), record.totalAmount, record.recordNumber)}
                        onPrint={handlePrint}
                    />
                );
                break;
            default:
                content = null;
        }

        return (
            <div>
                 <div className="border-b border-brand-border non-printable">
                    <nav className="-mb-px flex space-x-6 overflow-x-auto" aria-label="Tabs">
                         <button type="button" onClick={() => setDetailTab('projects')} className={`shrink-0 inline-flex items-center gap-2 whitespace-nowrap py-3 px-1 border-b-2 font-medium text-sm ${detailTab === 'projects' ? 'border-brand-accent text-brand-text-accent' : 'border-transparent text-brand-text-secondary hover:text-brand-text-light hover:border-gray-500'}`}>
                            <CreditCardIcon className="w-5 h-5"/> Proyek & Pembayaran
                        </button>
                         <button type="button" onClick={() => setDetailTab('performance')} className={`shrink-0 inline-flex items-center gap-2 whitespace-nowrap py-3 px-1 border-b-2 font-medium text-sm ${detailTab === 'performance' ? 'border-brand-accent text-brand-text-accent' : 'border-transparent text-brand-text-secondary hover:text-brand-text-light hover:border-gray-500'}`}>
                            <StarIcon className="w-5 h-5"/> Kinerja & Catatan
                        </button>
                        <button type="button" onClick={() => setDetailTab('rewardSavings')} className={`shrink-0 inline-flex items-center gap-2 whitespace-nowrap py-3 px-1 border-b-2 font-medium text-sm ${detailTab === 'rewardSavings' ? 'border-brand-accent text-brand-text-accent' : 'border-transparent text-brand-text-secondary hover:text-brand-text-light hover:border-gray-500'}`}>
                            <PiggyBankIcon className="w-5 h-5"/> Tabungan Hadiah
                        </button>
                        <button type="button" onClick={handleGoToPaymentTab} disabled={projectsToPay.length === 0} className={`shrink-0 inline-flex items-center gap-2 whitespace-nowrap py-3 px-1 border-b-2 font-medium text-sm ${detailTab === 'createPayment' ? 'border-brand-accent text-brand-text-accent' : 'border-transparent text-brand-text-secondary hover:text-brand-text-light hover:border-gray-500 disabled:opacity-50 disabled:cursor-not-allowed'}`}>
                            <FileTextIcon className="w-5 h-5"/> Buat Pembayaran
                        </button>
                         <button type="button" onClick={() => setDetailTab('history')} className={`shrink-0 inline-flex items-center gap-2 whitespace-nowrap py-3 px-1 border-b-2 font-medium text-sm ${detailTab === 'history' ? 'border-brand-accent text-brand-text-accent' : 'border-transparent text-brand-text-secondary hover:text-brand-text-light hover:border-gray-500'}`}>
                            <HistoryIcon className="w-5 h-5"/> Riwayat Pembayaran
                        </button>
                    </nav>
                </div>
                <div className="pt-5 printable-area">
                    {content}
                </div>
            </div>
        )
    }
  
    return (
        <div className="space-y-8">
            <PageHeader title="Manajemen Freelancer" subtitle="Kelola, lacak, dan bayar semua freelancer Anda di satu tempat.">
                <button onClick={() => handleOpenModal('add')} className="button-primary inline-flex items-center gap-2">
                    <PlusIcon className="w-5 h-5" />
                    Tambah Freelancer
                </button>
            </PageHeader>
            
             <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <StatCard icon={<UsersIcon className="w-6 h-6"/>} title="Total Freelancer" value={freelancerStats.totalFreelancers.toString()} iconBgColor="bg-indigo-500/20" iconColor="text-indigo-400" />
                <StatCard icon={<AlertCircleIcon className="w-6 h-6"/>} title="Total Sisa Pembayaran" value={formatCurrency(freelancerStats.totalUnpaid)} iconBgColor="bg-brand-danger/20" iconColor="text-brand-danger" />
                <StatCard icon={<PiggyBankIcon className="w-6 h-6"/>} title="Total Saldo Hadiah" value={formatCurrency(freelancerStats.totalRewards)} iconBgColor="bg-blue-500/20" iconColor="text-blue-400" />
                <StatCard icon={<StarIcon className="w-6 h-6"/>} title="Freelancer Paling Aktif" value={freelancerStats.mostActiveName} iconBgColor="bg-yellow-500/20" iconColor="text-yellow-400" />
            </div>

            <div className="bg-brand-surface p-6 rounded-2xl shadow-lg border border-brand-border">
                {/* Mobile Card View */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 md:hidden">
                    {teamData.map(member => (
                        <div key={member.id} className="bg-brand-bg rounded-xl p-4 space-y-3">
                            <div className="flex justify-between items-start">
                                <div>
                                    <p className="font-bold text-brand-text-light">{member.name}</p>
                                    <p className="text-sm text-brand-text-secondary">{member.role}</p>
                                </div>
                                <div className="flex items-center space-x-1">
                                    <button type="button" onClick={() => handleOpenDetailModal(member)} className="p-1.5 text-brand-text-secondary hover:bg-brand-input rounded-full" title="Lihat Detail & Pembayaran"><EyeIcon className="w-5 h-5"/></button>
                                    <button type="button" onClick={() => handleOpenModal('edit', member)} className="p-1.5 text-brand-text-secondary hover:bg-brand-input rounded-full" title="Edit"><PencilIcon className="w-5 h-5"/></button>
                                </div>
                            </div>
                            <div className="text-sm space-y-2 pt-3 border-t border-brand-border">
                                <div className="flex justify-between"><span className="text-brand-text-secondary">Rating</span> <StarRating rating={member.rating} /></div>
                                <div className="flex justify-between"><span className="text-brand-text-secondary">Sisa Bayar</span> <span className="font-semibold text-brand-danger">{formatCurrency(member.remainingPayment)}</span></div>
                                <div className="flex justify-between"><span className="text-brand-text-secondary">Saldo Hadiah</span> <span className="font-semibold text-blue-400">{formatCurrency(member.rewardBalance)}</span></div>
                            </div>
                        </div>
                    ))}
                </div>

                {/* Desktop Table View */}
                <div className="overflow-x-auto hidden md:block">
                    <table className="w-full text-sm text-left">
                        <thead className="text-xs text-brand-text-secondary uppercase">
                            <tr>
                                <th className="px-6 py-4 font-medium tracking-wider">Nama</th>
                                <th className="px-6 py-4 font-medium tracking-wider">Role</th>
                                <th className="px-6 py-4 font-medium tracking-wider text-center">Rating</th>
                                <th className="px-6 py-4 font-medium tracking-wider text-right">Sisa Pembayaran</th>
                                <th className="px-6 py-4 font-medium tracking-wider text-right">Saldo Hadiah</th>
                                <th className="px-6 py-4 font-medium tracking-wider text-center">Aksi</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-800">
                            {teamData.map(member => (
                                <tr key={member.id} className="hover:bg-brand-bg transition-colors">
                                    <td className="px-6 py-4">
                                        <p className="font-semibold text-brand-text-light">{member.name}</p>
                                        <p className="text-xs text-brand-text-secondary">{member.email}</p>
                                    </td>
                                    <td className="px-6 py-4 text-brand-text-primary">{member.role}</td>
                                    <td className="px-6 py-4 text-center"><StarRating rating={member.rating} /></td>
                                    <td className="px-6 py-4 text-right font-semibold text-brand-danger">{formatCurrency(member.remainingPayment)}</td>
                                    <td className="px-6 py-4 text-right font-semibold text-blue-400">{formatCurrency(member.rewardBalance)}</td>
                                    <td className="px-6 py-4">
                                        <div className="flex items-center justify-center space-x-1">
                                            <button type="button" onClick={() => handleOpenDetailModal(member)} className="p-2 text-brand-text-secondary hover:bg-brand-input rounded-full" title="Lihat Detail & Pembayaran"><EyeIcon className="w-5 h-5"/></button>
                                            <button type="button" onClick={() => handleOpenModal('edit', member)} className="p-2 text-brand-text-secondary hover:bg-brand-input rounded-full" title="Edit"><PencilIcon className="w-5 h-5"/></button>
                                            <button type="button" onClick={() => handleDelete(member.id)} className="p-2 text-brand-text-secondary hover:bg-brand-input rounded-full" title="Hapus"><Trash2Icon className="w-5 h-5"/></button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            <Modal isOpen={isModalOpen} onClose={handleCloseModal} title={modalMode === 'add' ? 'Tambah Freelancer Baru' : 'Edit Freelancer'}>
                <form onSubmit={handleFormSubmit} className="space-y-4">
                    <div className="input-group">
                        <input type="text" id="name" name="name" value={formData.name} onChange={handleFormChange} className="input-field" placeholder=" " required />
                        <label htmlFor="name" className="input-label">Nama Lengkap</label>
                    </div>
                    <div className="input-group">
                        <input type="text" id="role" name="role" value={formData.role} onChange={handleFormChange} className="input-field" placeholder=" " required />
                        <label htmlFor="role" className="input-label">Role (e.g., Fotografer, Videografer)</label>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                        <div className="input-group">
                            <input type="email" id="email" name="email" value={formData.email} onChange={handleFormChange} className="input-field" placeholder=" " required/>
                            <label htmlFor="email" className="input-label">Email</label>
                        </div>
                        <div className="input-group">
                            <input type="tel" id="phone" name="phone" value={formData.phone} onChange={handleFormChange} className="input-field" placeholder=" " required />
                            <label htmlFor="phone" className="input-label">Telepon</label>
                        </div>
                    </div>
                    <div className="input-group">
                        <input type="number" id="standardFee" name="standardFee" value={formData.standardFee || ''} onChange={handleFormChange} className="input-field" placeholder=" " required />
                        <label htmlFor="standardFee" className="input-label">Fee Standar (IDR)</label>
                    </div>
                    <div className="flex justify-end gap-3 pt-4 border-t border-brand-border">
                        <button type="button" onClick={handleCloseModal} className="button-secondary">Batal</button>
                        <button type="submit" className="button-primary">{modalMode === 'add' ? 'Simpan' : 'Update'}</button>
                    </div>
                </form>
            </Modal>
            
            <Modal isOpen={isDetailModalOpen} onClose={handleCloseDetailModal} title={`Detail Freelancer: ${selectedMemberForDetail?.name}`} size="4xl">
                {renderDetailModalContent()}
            </Modal>
        </div>
    )
}

export default Freelancers;