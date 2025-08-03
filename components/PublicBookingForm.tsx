
import React, { useState, useMemo } from 'react';
import { Client, Project, Package, AddOn, Transaction, Profile, Card, FinancialPocket, ClientStatus, ProjectStatus, PaymentStatus, TransactionType } from '../types';

interface PublicBookingFormProps {
    setClients: React.Dispatch<React.SetStateAction<Client[]>>;
    setProjects: React.Dispatch<React.SetStateAction<Project[]>>;
    packages: Package[];
    addOns: AddOn[];
    setTransactions: React.Dispatch<React.SetStateAction<Transaction[]>>;
    userProfile: Profile;
    cards: Card[];
    setCards: React.Dispatch<React.SetStateAction<Card[]>>;
    pockets: FinancialPocket[];
    setPockets: React.Dispatch<React.SetStateAction<FinancialPocket[]>>;
}

const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(amount);
}

const initialFormState = {
    clientName: '',
    email: '',
    phone: '',
    instagram: '',
    projectName: '',
    projectType: '',
    location: '',
    date: new Date().toISOString().split('T')[0],
    packageId: '',
    selectedAddOnIds: [] as string[],
    dp: '',
    dpPaymentRef: '', // Client adds this for reference
};


const PublicBookingForm: React.FC<PublicBookingFormProps> = ({ 
    setClients, setProjects, packages, addOns, setTransactions, userProfile, cards, setCards, pockets, setPockets 
}) => {
    const [formData, setFormData] = useState({...initialFormState, projectType: userProfile.projectTypes[0] || ''});
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [isSubmitted, setIsSubmitted] = useState(false);
    
    const { totalProject } = useMemo(() => {
        const selectedPackage = packages.find(p => p.id === formData.packageId);
        const packagePrice = selectedPackage?.price || 0;
        const addOnsPrice = addOns
            .filter(addon => formData.selectedAddOnIds.includes(addon.id))
            .reduce((sum, addon) => sum + addon.price, 0);
        return { totalProject: packagePrice + addOnsPrice };
    }, [formData.packageId, formData.selectedAddOnIds, packages, addOns]);

    const handleFormChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
        const { name, value, type } = e.target;
        if (type === 'checkbox') {
            const { id, checked } = e.target as HTMLInputElement;
            setFormData(prev => ({ ...prev, selectedAddOnIds: checked ? [...prev.selectedAddOnIds, id] : prev.selectedAddOnIds.filter(addOnId => addOnId !== id) }));
        } else {
            setFormData(prev => ({ ...prev, [name]: value }));
        }
    };
    
    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        setIsSubmitting(true);
        
        const dpAmount = Number(formData.dp) || 0;
        const selectedPackage = packages.find(p => p.id === formData.packageId);
        if (!selectedPackage) {
            alert('Silakan pilih paket.');
            setIsSubmitting(false);
            return;
        }

        const destinationCard = cards.find(c => c.id !== 'CARD_CASH') || cards[0];
        if (!destinationCard) {
            alert('Sistem pembayaran tidak dikonfigurasi. Hubungi vendor.');
            setIsSubmitting(false);
            return;
        }

        const selectedAddOns = addOns.filter(addon => formData.selectedAddOnIds.includes(addon.id));
        const remainingPayment = totalProject - dpAmount;

        const newClientId = `CLI${Date.now()}`;
        const newClient: Client = {
            id: newClientId,
            name: formData.clientName,
            email: formData.email,
            phone: formData.phone,
            instagram: formData.instagram,
            since: new Date().toISOString().split('T')[0],
            status: ClientStatus.ACTIVE,
            lastContact: new Date().toISOString(),
        };

        const newProject: Project = {
            id: `PRJ${Date.now()}`,
            projectName: formData.projectName || `Acara ${formData.clientName}`,
            clientName: newClient.name,
            clientId: newClient.id,
            projectType: formData.projectType,
            packageName: selectedPackage.name,
            packageId: selectedPackage.id,
            addOns: selectedAddOns,
            date: formData.date,
            location: formData.location,
            progress: 0,
            status: ProjectStatus.CONFIRMED,
            totalCost: totalProject,
            amountPaid: dpAmount,
            paymentStatus: dpAmount > 0 ? (remainingPayment <= 0 ? PaymentStatus.LUNAS : PaymentStatus.DP_TERBAYAR) : PaymentStatus.BELUM_BAYAR,
            team: [],
            notes: `Referensi Pembayaran DP: ${formData.dpPaymentRef}`,
        };

        setClients(prev => [newClient, ...prev]);
        setProjects(prev => [newProject, ...prev]);

        if (dpAmount > 0) {
            const newTransaction: Transaction = {
                id: `TRN-DP-${newProject.id}`,
                date: new Date().toISOString().split('T')[0],
                description: `DP Proyek ${newProject.projectName}`,
                amount: dpAmount,
                type: TransactionType.INCOME,
                projectId: newProject.id,
                category: 'DP Proyek',
                method: 'Transfer Bank',
                pocketId: 'POC005',
                cardId: destinationCard.id,
            };
            setTransactions(prev => [...prev, newTransaction].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()));
            setCards(prev => prev.map(c => c.id === destinationCard.id ? { ...c, balance: c.balance + dpAmount } : c));
            setPockets(prev => prev.map(p => p.id === 'POC005' ? { ...p, amount: p.amount + dpAmount } : p));
        }

        setTimeout(() => {
            setIsSubmitting(false);
            setIsSubmitted(true);
        }, 1000);
    };

    if (isSubmitted) {
        return (
             <div className="flex items-center justify-center min-h-screen bg-brand-bg p-4">
                <div className="w-full max-w-lg p-8 text-center bg-brand-surface rounded-2xl shadow-lg border border-brand-border">
                    <h1 className="text-2xl font-bold text-gradient">Terima Kasih!</h1>
                    <p className="mt-4 text-brand-text-primary">Formulir pemesanan Anda telah berhasil kami terima. Tim kami akan segera menghubungi Anda untuk konfirmasi lebih lanjut.</p>
                </div>
            </div>
        );
    }
    
    return (
        <div className="flex items-center justify-center min-h-screen bg-brand-bg p-4">
            <div className="w-full max-w-3xl mx-auto">
                 <div className="bg-brand-surface p-8 rounded-2xl shadow-lg border border-brand-border">
                    <div className="text-center mb-8">
                        <h1 className="text-3xl font-bold text-gradient">{userProfile.companyName}</h1>
                        <p className="text-sm text-brand-text-secondary mt-2">Formulir Pemesanan Layanan</p>
                    </div>

                    <form className="space-y-4" onSubmit={handleSubmit}>
                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-x-8 gap-y-2">
                             <div className="space-y-4">
                                <h4 className="text-base font-semibold text-gradient border-b border-brand-border pb-2">Informasi Klien</h4>
                                <div className="input-group"><input type="text" id="clientName" name="clientName" value={formData.clientName} onChange={handleFormChange} className="input-field" placeholder=" " required/><label htmlFor="clientName" className="input-label">Nama Lengkap</label></div>
                                <div className="input-group"><input type="tel" id="phone" name="phone" value={formData.phone} onChange={handleFormChange} className="input-field" placeholder=" " required/><label htmlFor="phone" className="input-label">Nomor Telepon (WhatsApp)</label></div>
                                <div className="input-group"><input type="email" id="email" name="email" value={formData.email} onChange={handleFormChange} className="input-field" placeholder=" " required/><label htmlFor="email" className="input-label">Email</label></div>
                                <div className="input-group"><input type="text" id="projectName" name="projectName" value={formData.projectName} onChange={handleFormChange} className="input-field" placeholder=" " required/><label htmlFor="projectName" className="input-label">Nama Acara (e.g., Wedding John & Jane)</label></div>
                                <div className="grid grid-cols-2 gap-4">
                                    <div className="input-group"><select id="projectType" name="projectType" value={formData.projectType} onChange={handleFormChange} className="input-field" required><option value="" disabled>Pilih Jenis...</option>{userProfile.projectTypes.map(pt => <option key={pt} value={pt}>{pt}</option>)}</select><label htmlFor="projectType" className="input-label">Jenis Acara</label></div>
                                    <div className="input-group"><input type="date" id="date" name="date" value={formData.date} onChange={handleFormChange} className="input-field" placeholder=" "/><label htmlFor="date" className="input-label">Tanggal Acara</label></div>
                                </div>
                                <div className="input-group"><input type="text" id="location" name="location" value={formData.location} onChange={handleFormChange} className="input-field" placeholder=" "/><label htmlFor="location" className="input-label">Lokasi Acara</label></div>
                             </div>

                             <div className="space-y-4">
                                <h4 className="text-base font-semibold text-gradient border-b border-brand-border pb-2">Detail Paket & Pembayaran</h4>
                                <div className="input-group"><select id="packageId" name="packageId" value={formData.packageId} onChange={handleFormChange} className="input-field" required><option value="">Pilih paket...</option>{packages.map(p => <option key={p.id} value={p.id}>{p.name} - {formatCurrency(p.price)}</option>)}</select><label htmlFor="packageId" className="input-label">Paket</label></div>
                                <div className="input-group"><label className="input-label !static !-top-4 !text-brand-accent">Add-On Lainnya (Opsional)</label><div className="p-3 border border-brand-border bg-brand-bg rounded-lg max-h-32 overflow-y-auto space-y-2 mt-2">{addOns.map(addon => (<label key={addon.id} className="flex items-center justify-between p-2 rounded-md hover:bg-brand-input cursor-pointer"><span className="text-sm text-brand-text-primary">{addon.name}</span><div className="flex items-center gap-4"><span className="text-sm text-brand-text-secondary">{formatCurrency(addon.price)}</span><input type="checkbox" id={addon.id} name="addOns" checked={formData.selectedAddOnIds.includes(addon.id)} onChange={handleFormChange} /></div></label>))}</div></div>
                                
                                <div className="p-4 bg-brand-bg rounded-lg space-y-3">
                                    <div className="flex justify-between items-center font-bold text-lg"><span className="text-brand-text-secondary">Total Biaya</span><span className="text-brand-text-light">{formatCurrency(totalProject)}</span></div>
                                    <hr className="border-brand-border"/>
                                    <p className="text-sm text-brand-text-secondary">Silakan transfer Uang Muka (DP) ke rekening berikut:</p>
                                    <p className="font-semibold text-brand-text-light text-center py-2 bg-brand-input rounded-md">{userProfile.bankAccount}</p>
                                    <div className="grid grid-cols-2 gap-4">
                                        <div className="input-group !mt-2"><input type="number" name="dp" id="dp" value={formData.dp} onChange={handleFormChange} className="input-field text-right" placeholder=" "/><label htmlFor="dp" className="input-label">Jumlah DP Ditransfer</label></div>
                                        <div className="input-group !mt-2"><input type="text" name="dpPaymentRef" id="dpPaymentRef" value={formData.dpPaymentRef} onChange={handleFormChange} className="input-field" placeholder=" "/><label htmlFor="dpPaymentRef" className="input-label">No. Ref / 4 Digit Rek</label></div>
                                    </div>
                                </div>
                             </div>
                        </div>

                        <div className="pt-6">
                            <button type="submit" disabled={isSubmitting} className="w-full button-primary">{isSubmitting ? 'Mengirim...' : 'Kirim Formulir Pemesanan'}</button>
                        </div>
                    </form>
                 </div>
            </div>
        </div>
    );
};

export default PublicBookingForm;
