

import React, { useState, useMemo, useEffect } from 'react';
import { Client, Project, PaymentStatus, Package, AddOn, ProjectStatus, TransactionType, Profile, Transaction, ClientStatus, Lead, Card, FinancialPocket, Contract, ViewType } from '../types';
import { NavigationAction } from '../App';
import PageHeader from './PageHeader';
import Modal from './Modal';
import StatCard from './StatCard';
import { EyeIcon, PencilIcon, Trash2Icon, FileTextIcon, PlusIcon, PrinterIcon, CreditCardIcon, Share2Icon, HistoryIcon, DollarSignIcon, FolderKanbanIcon, ArrowUpIcon, ArrowDownIcon, UsersIcon, TrendingUpIcon, AlertCircleIcon, LightbulbIcon, MessageSquareIcon, PhoneIncomingIcon, MapPinIcon } from '../constants';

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

const getPaymentStatusClass = (status: PaymentStatus) => {
    switch (status) {
        case PaymentStatus.LUNAS: return 'bg-green-500/20 text-green-400';
        case PaymentStatus.DP_TERBAYAR: return 'bg-blue-500/20 text-blue-400';
        case PaymentStatus.BELUM_BAYAR: return 'bg-yellow-500/20 text-yellow-400';
        default: return 'bg-gray-500/20 text-gray-400';
    }
};

const initialFormState = {
    // Client fields
    clientId: '',
    clientName: '',
    email: '',
    phone: '',
    instagram: '',
    // Project fields
    projectId: '', // Keep track of which project is being edited
    projectName: '',
    projectType: '',
    location: '',
    date: new Date().toISOString().split('T')[0],
    packageId: '',
    selectedAddOnIds: [] as string[],
    dp: 0,
    dpDestinationCardId: '',
    notes: '',
    accommodation: '',
    driveLink: '',
};

interface ClientFormProps {
    formData: typeof initialFormState;
    handleFormChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => void;
    handleFormSubmit: (e: React.FormEvent) => void;
    handleCloseModal: () => void;
    packages: Package[];
    addOns: AddOn[];
    userProfile: Profile;
    modalMode: 'add' | 'edit';
    cards: Card[];
}

const ClientForm: React.FC<ClientFormProps> = ({ formData, handleFormChange, handleFormSubmit, handleCloseModal, packages, addOns, userProfile, modalMode, cards }) => {
    
    const priceCalculations = useMemo(() => {
        const selectedPackage = packages.find(p => p.id === formData.packageId);
        const packagePrice = selectedPackage?.price || 0;

        const addOnsPrice = addOns
            .filter(addon => formData.selectedAddOnIds.includes(addon.id))
            .reduce((sum, addon) => sum + addon.price, 0);

        const totalProject = packagePrice + addOnsPrice;
        const remainingPayment = totalProject - formData.dp;

        return { packagePrice, addOnsPrice, totalProject, remainingPayment };
    }, [formData.packageId, formData.selectedAddOnIds, formData.dp, packages, addOns]);
    
    return (
        <form onSubmit={handleFormSubmit}>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-x-8 gap-y-2">
                {/* Left Column: Client & Project Info */}
                <div className="space-y-4">
                    <h4 className="text-base font-semibold text-gradient border-b border-brand-border pb-2">Informasi Klien</h4>
                    <div className="input-group"><input type="text" id="clientName" name="clientName" value={formData.clientName} onChange={handleFormChange} className="input-field" placeholder=" " required/><label htmlFor="clientName" className="input-label">Nama Klien</label></div>
                    <div className="input-group"><input type="tel" id="phone" name="phone" value={formData.phone} onChange={handleFormChange} className="input-field" placeholder=" " required/><label htmlFor="phone" className="input-label">Nomor Telepon</label></div>
                    <div className="input-group"><input type="email" id="email" name="email" value={formData.email} onChange={handleFormChange} className="input-field" placeholder=" " required/><label htmlFor="email" className="input-label">Email</label></div>
                    <div className="input-group"><input type="text" id="instagram" name="instagram" value={formData.instagram} onChange={handleFormChange} className="input-field" placeholder=" "/><label htmlFor="instagram" className="input-label">Instagram (@username)</label></div>
                    
                    <h4 className="text-base font-semibold text-gradient border-b border-brand-border pb-2 pt-4">Informasi Proyek</h4>
                    <div className="input-group"><input type="text" id="projectName" name="projectName" value={formData.projectName} onChange={handleFormChange} className="input-field" placeholder=" " required/><label htmlFor="projectName" className="input-label">Nama Proyek</label></div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div className="input-group"><select id="projectType" name="projectType" value={formData.projectType} onChange={handleFormChange} className="input-field" required><option value="" disabled>Pilih Jenis...</option>{userProfile.projectTypes.map(pt => <option key={pt} value={pt}>{pt}</option>)}</select><label htmlFor="projectType" className="input-label">Jenis Proyek</label></div>
                        <div className="input-group"><input type="date" id="date" name="date" value={formData.date} onChange={handleFormChange} className="input-field" placeholder=" "/><label htmlFor="date" className="input-label">Tanggal Acara</label></div>
                    </div>
                    <div className="input-group"><input type="text" id="location" name="location" value={formData.location} onChange={handleFormChange} className="input-field" placeholder=" "/><label htmlFor="location" className="input-label">Lokasi</label></div>
                </div>

                {/* Right Column: Financial & Other Info */}
                <div className="space-y-4">
                    <h4 className="text-base font-semibold text-gradient border-b border-brand-border pb-2">Detail Paket & Pembayaran</h4>
                    <div className="input-group">
                        <select id="packageId" name="packageId" value={formData.packageId} onChange={handleFormChange} className="input-field" required>
                            <option value="">Pilih paket...</option>
                            {packages.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                        </select>
                        <label htmlFor="packageId" className="input-label">Paket</label>
                        <p className="text-right text-xs text-brand-text-secondary mt-1">Harga Paket: {formatCurrency(priceCalculations.packagePrice)}</p>
                    </div>
                    
                    <div className="input-group">
                        <label className="input-label !static !-top-4 !text-brand-accent">Add-On</label>
                        <div className="p-3 border border-brand-border bg-brand-bg rounded-lg max-h-32 overflow-y-auto space-y-2 mt-2">
                            {addOns.map(addon => (
                                <label key={addon.id} className="flex items-center justify-between p-2 rounded-md hover:bg-brand-input cursor-pointer">
                                    <span className="text-sm text-brand-text-primary">{addon.name}</span>
                                    <div className="flex items-center gap-4">
                                        <span className="text-sm text-brand-text-secondary">{formatCurrency(addon.price)}</span>
                                        <input type="checkbox" id={addon.id} name="addOns" checked={formData.selectedAddOnIds.includes(addon.id)} onChange={handleFormChange} />
                                    </div>
                                </label>
                            ))}
                        </div>
                        <p className="text-right text-xs text-brand-text-secondary mt-1">Total Harga Add-On: {formatCurrency(priceCalculations.addOnsPrice)}</p>
                    </div>

                    <div className="p-4 bg-brand-bg rounded-lg space-y-3">
                        <div className="flex justify-between items-center font-bold text-lg"><span className="text-brand-text-secondary">Total Proyek</span><span className="text-brand-text-light">{formatCurrency(priceCalculations.totalProject)}</span></div>
                        <div className="input-group !mt-2">
                            <input type="number" name="dp" id="dp" value={formData.dp} onChange={handleFormChange} className="input-field text-right" placeholder=" "/>
                             <label htmlFor="dp" className="input-label">Uang DP</label>
                        </div>
                        {formData.dp > 0 && (
                            <div className="input-group !mt-2">
                                <select name="dpDestinationCardId" value={formData.dpDestinationCardId} onChange={handleFormChange} className="input-field" required>
                                    <option value="">Setor DP ke...</option>
                                    {cards.map(c => <option key={c.id} value={c.id}>{c.bankName} {c.lastFourDigits !== 'CASH' ? `**** ${c.lastFourDigits}` : '(Tunai)'}</option>)}
                                </select>
                                <label htmlFor="dpDestinationCardId" className="input-label">Kartu Tujuan</label>
                            </div>
                        )}
                        <hr className="border-brand-border"/>
                        <div className="flex justify-between items-center font-bold text-lg"><span className="text-brand-text-secondary">Sisa Pembayaran</span><span className="text-blue-500">{formatCurrency(priceCalculations.remainingPayment)}</span></div>
                    </div>

                    <h4 className="text-base font-semibold text-gradient border-b border-brand-border pb-2 pt-4">Lainnya (Opsional)</h4>
                    <div className="input-group"><textarea id="notes" name="notes" value={formData.notes} onChange={handleFormChange} className="input-field" placeholder=" "></textarea><label htmlFor="notes" className="input-label">Catatan Tambahan</label></div>
                </div>
            </div>

            <div className="flex justify-end items-center gap-3 pt-8 mt-8 border-t border-brand-border">
                <button type="button" onClick={handleCloseModal} className="button-secondary">Batal</button>
                <button type="submit" className="button-primary">{modalMode === 'add' ? 'Simpan Klien & Proyek' : 'Update Informasi'}</button>
            </div>
        </form>
    )
};


interface ClientDetailViewProps {
    client: Client;
    projects: Project[];
    transactions: Transaction[];
    userProfile: Profile;
    packages: Package[];
    setInvoiceForProject: (project: Project | null) => void;
    setReceiptToPrint: (transaction: Transaction | null) => void;
    handleRecordPayment: (project: Project, amount: number, destinationCardId: string) => void;
    invoiceForProject: Project | null;
    handleShareInvoice: (project: Project, client: Client) => void;
    cards: Card[];
    contracts: Contract[];
    handleNavigation: (view: ViewType, action?: NavigationAction) => void;
}

const ClientDetailView: React.FC<ClientDetailViewProps> = ({ client, projects, transactions, userProfile, packages, setInvoiceForProject, setReceiptToPrint, handleRecordPayment, invoiceForProject, handleShareInvoice, cards, contracts, handleNavigation }) => {
    const [detailTab, setDetailTab] = useState<'info' | 'payment' | 'contract'>('info');
    const [newPaymentAmount, setNewPaymentAmount] = useState<number | ''>('');
    const [paymentForProjectId, setPaymentForProjectId] = useState<string>('');
    const [paymentDestinationCardId, setPaymentDestinationCardId] = useState<string>('');
    
    const clientProjects = useMemo(() => projects.filter(p => p.clientId === client.id).sort((a,b) => new Date(b.date).getTime() - new Date(a.date).getTime()), [projects, client.id]);
    const unpaidProjects = useMemo(() => clientProjects.filter(p => p.totalCost > p.amountPaid), [clientProjects]);
    const clientContracts = useMemo(() => contracts.filter(c => c.clientId === client.id), [contracts, client.id]);

    useEffect(() => {
        if(unpaidProjects.length > 0) {
            setPaymentForProjectId(unpaidProjects[0].id)
        }
        const defaultCard = cards.find(c => c.id !== 'CARD_CASH');
        if (defaultCard) {
            setPaymentDestinationCardId(defaultCard.id);
        } else if (cards.length > 0) {
            setPaymentDestinationCardId(cards[0].id);
        }
    }, [unpaidProjects, cards]);
    
    useEffect(() => {
        if (invoiceForProject) {
            const generateQrCode = async () => {
                const dataToSign = {
                    jenis_qr: "Verifikasi Invoice Digital",
                    no_invoice: `INV-${invoiceForProject.id.slice(-6)}`,
                    klien: client.name,
                    proyek: invoiceForProject.projectName,
                    total_tagihan: formatCurrency(invoiceForProject.totalCost),
                    sisa_tagihan: formatCurrency(invoiceForProject.totalCost - invoiceForProject.amountPaid),
                    tanggal_terbit: new Date().toISOString(),
                };
                const dataString = JSON.stringify(dataToSign);
                const hash = await generateSHA256(dataString);
                const finalQrData = JSON.stringify({ ...dataToSign, kode_verifikasi: hash });

                const qrCodeContainer = document.getElementById('invoice-qrcode-container');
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
            };
            setTimeout(generateQrCode, 100);
        }
    }, [invoiceForProject, client]);

    const clientProjectIds = useMemo(() => clientProjects.map(p => p.id), [clientProjects]);
    const clientTransactions = useMemo(() => transactions.filter(t => t.projectId && clientProjectIds.includes(t.projectId) && t.type === TransactionType.INCOME).sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()), [transactions, clientProjectIds]);

    const { totalValue, totalPaid, totalRemaining } = useMemo(() => {
        const totalValue = clientProjects.reduce((sum, p) => sum + p.totalCost, 0);
        const totalPaid = clientProjects.reduce((sum, p) => sum + p.amountPaid, 0);
        return { totalValue, totalPaid, totalRemaining: totalValue - totalPaid };
    }, [clientProjects]);

    const projectToPay = unpaidProjects.find(p => p.id === paymentForProjectId);

    const onRecordPayment = () => {
        if (projectToPay && newPaymentAmount && paymentDestinationCardId) {
            handleRecordPayment(projectToPay, Number(newPaymentAmount), paymentDestinationCardId);
            setNewPaymentAmount('');
        } else {
            alert("Harap masukkan jumlah dan pilih tujuan pembayaran.");
        }
    }
    
    const renderInvoiceBody = (project: Project, client: Client) => (
        <div id="invoice-content" className="p-1">
            <div className="printable-content bg-brand-surface text-brand-text-primary p-8">
                <main>
                    <header className="flex justify-between items-start pb-4 border-b border-brand-border">
                        <div>
                            <h2 className="text-2xl font-bold text-gradient">INVOICE</h2>
                            <p className="text-sm text-brand-text-secondary">No: INV-{project.id.slice(-6)}</p>
                            <p className="text-sm text-brand-text-secondary">Tanggal: {new Date().toLocaleDateString('id-ID')}</p>
                        </div>
                        <div className="text-right">
                            <h3 className="font-bold text-lg text-gradient">{userProfile.companyName}</h3>
                            <p className="text-sm text-brand-text-secondary">{userProfile.address}</p>
                            <p className="text-sm text-brand-text-secondary">{userProfile.email}</p>
                        </div>
                    </header>
                    <section className="my-6">
                        <h4 className="font-semibold mb-1 text-brand-text-secondary">Ditagihkan kepada:</h4>
                        <p className="font-medium text-brand-text-light">{client.name}</p>
                        <p className="text-sm text-brand-text-primary">{client.email}</p>
                    </section>
                    <section>
                        <table className="w-full text-sm">
                            <thead className="print-bg-slate bg-brand-input">
                                <tr>
                                    <th className="p-2 text-left font-semibold text-brand-text-secondary">Deskripsi</th>
                                    <th className="p-2 w-32 text-right font-semibold text-brand-text-secondary">Jumlah</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-brand-border">
                                <tr className="align-top">
                                    <td className="p-2">
                                        <p className="font-medium text-brand-text-light">{project.packageName}</p>
                                        <p className="text-xs text-brand-text-secondary mt-1">{packages.find(p=>p.id === project.packageId)?.description || ''}</p>
                                    </td>
                                    <td className="p-2 text-right font-medium text-brand-text-light">{formatCurrency(packages.find(p=>p.id === project.packageId)?.price || 0)}</td>
                                </tr>
                                {project.addOns.map(addon => (
                                    <tr key={addon.id}>
                                        <td className="p-2 pl-4 text-brand-text-primary"> &ndash; {addon.name}</td>
                                        <td className="p-2 text-right text-brand-text-primary">{formatCurrency(addon.price)}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </section>
                    <section className="mt-6 flex justify-end">
                        <div className="w-full sm:w-1/2 md:w-1/3 space-y-2 text-sm text-brand-text-primary">
                            <div className="flex justify-between"><span>Subtotal</span><span className="font-medium text-brand-text-light">{formatCurrency(project.totalCost)}</span></div>
                            <div className="flex justify-between print-text-green text-brand-success"><span>DP/Terbayar</span><span className="font-medium">-{formatCurrency(project.amountPaid)}</span></div>
                            <div className="flex justify-between font-bold text-base border-t border-brand-border mt-2 pt-2 text-brand-text-light"><span>Sisa Tagihan</span><span>{formatCurrency(project.totalCost - project.amountPaid)}</span></div>
                        </div>
                    </section>
                </main>
                <footer className="mt-12 text-xs text-brand-text-secondary">
                     <div className="flex justify-between items-end">
                        <div className="text-left">
                           <p>Terima kasih atas kepercayaan Anda kepada {userProfile.companyName}.</p>
                           <p>Pembayaran dapat ditransfer ke rekening: {userProfile.bankAccount}.</p>
                        </div>
                        <div className="text-center">
                            <p>Tanda Tangan & Verifikasi</p>
                            <div id="invoice-qrcode-container" className="flex justify-center my-2"></div>
                            <p className="font-medium text-brand-text-light">({userProfile.authorizedSigner || userProfile.companyName})</p>
                        </div>
                    </div>
                </footer>
            </div>
        </div>
    );
    
    if (invoiceForProject) {
        return (
             <div className="printable-area">
                {renderInvoiceBody(invoiceForProject, client)}
                <div className="mt-6 text-right non-printable space-x-2">
                    <button type="button" onClick={() => setInvoiceForProject(null)} className="button-secondary">&larr; Kembali ke Riwayat</button>
                    <button type="button" onClick={() => handleShareInvoice(invoiceForProject, client)} className="button-secondary inline-flex items-center gap-2"><Share2Icon className="w-4 h-4"/>Bagikan</button>
                    <button type="button" onClick={() => window.print()} className="button-primary inline-flex items-center gap-2"><PrinterIcon className="w-4 h-4"/>Cetak</button>
                </div>
            </div>
        )
    }

    return (
        <div className="printable-area text-brand-text-primary">
            <div className="border-b border-brand-border non-printable">
                <nav className="-mb-px flex space-x-6 overflow-x-auto" aria-label="Tabs">
                     <button type="button" onClick={() => setDetailTab('info')} className={`shrink-0 inline-flex items-center gap-2 whitespace-nowrap py-3 px-1 border-b-2 font-medium text-sm ${detailTab === 'info' ? 'border-brand-accent text-brand-accent' : 'border-transparent text-brand-text-secondary hover:text-brand-text-light hover:border-gray-500'}`}>
                        <UsersIcon className="w-5 h-5"/> Informasi Klien
                    </button>
                    <button type="button" onClick={() => setDetailTab('payment')} className={`shrink-0 inline-flex items-center gap-2 whitespace-nowrap py-3 px-1 border-b-2 font-medium text-sm ${detailTab === 'payment' ? 'border-brand-accent text-brand-accent' : 'border-transparent text-brand-text-secondary hover:text-brand-text-light hover:border-gray-500'}`}>
                        <CreditCardIcon className="w-5 h-5"/> Riwayat Pembayaran
                    </button>
                    <button type="button" onClick={() => setDetailTab('contract')} className={`shrink-0 inline-flex items-center gap-2 whitespace-nowrap py-3 px-1 border-b-2 font-medium text-sm ${detailTab === 'contract' ? 'border-brand-accent text-brand-accent' : 'border-transparent text-brand-text-secondary hover:text-brand-text-light hover:border-gray-500'}`}>
                        <FileTextIcon className="w-5 h-5"/> Kontrak Kerja
                    </button>
                </nav>
            </div>
            <div className="pt-5 modal-content-area">
                {detailTab === 'info' && (
                    <div>
                        <div className="space-y-3">
                            <div className="grid grid-cols-3 gap-4">
                                <div className="text-sm text-brand-text-secondary">Nama Lengkap</div>
                                <div className="col-span-2 text-sm font-medium text-brand-text-light">{client.name}</div>
                                <div className="text-sm text-brand-text-secondary">Email</div>
                                <div className="col-span-2 text-sm font-medium text-brand-text-light">{client.email}</div>
                                <div className="text-sm text-brand-text-secondary">Telepon</div>
                                <div className="col-span-2 text-sm font-medium text-brand-text-light">{client.phone}</div>
                                <div className="text-sm text-brand-text-secondary">Instagram</div>
                                <div className="col-span-2 text-sm font-medium text-brand-text-light">{client.instagram || '-'}</div>
                                <div className="text-sm text-brand-text-secondary">Klien Sejak</div>
                                <div className="col-span-2 text-sm font-medium text-brand-text-light">{new Date(client.since).toLocaleDateString('id-ID', { year: 'numeric', month: 'long', day: 'numeric' })}</div>
                            </div>
                        </div>

                         <div className="mt-6 pt-6 border-t border-brand-border">
                            <h4 className="font-semibold text-gradient text-base mb-4">Ringkasan Keuangan Klien</h4>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <StatCard icon={<FolderKanbanIcon className="w-5 h-5"/>} iconBgColor="bg-indigo-500/20" iconColor="text-indigo-400" title="Jumlah Proyek" value={clientProjects.length.toString()} />
                                <StatCard icon={<DollarSignIcon className="w-5 h-5"/>} iconBgColor="bg-blue-500/20" iconColor="text-blue-400" title="Total Nilai Proyek" value={formatCurrency(totalValue)} />
                                <StatCard icon={<ArrowUpIcon className="w-5 h-5"/>} iconBgColor="bg-brand-success/20" iconColor="text-brand-success" title="Total Telah Dibayar" value={formatCurrency(totalPaid)} />
                                <StatCard icon={<ArrowDownIcon className="w-5 h-5"/>} iconBgColor="bg-brand-danger/20" iconColor="text-brand-danger" title="Total Sisa Tagihan" value={formatCurrency(totalRemaining)} />
                            </div>
                        </div>
                    </div>
                )}
                
                {detailTab === 'payment' && (
                    clientProjects.length > 0 ? (
                        <div className="space-y-6">
                            <div>
                                <h4 className="font-semibold text-gradient text-base mb-3">Ringkasan Proyek & Invoice</h4>
                                <div className="space-y-4">
                                    {clientProjects.map(p => {
                                        const sisaTagihan = p.totalCost - p.amountPaid;
                                        return (
                                            <div key={p.id} className="p-4 bg-brand-bg rounded-2xl flex flex-col md:flex-row justify-between md:items-center">
                                                <div className="flex-grow">
                                                    <p className="font-semibold text-brand-text-light">{p.projectName}</p>
                                                    <div className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-brand-text-secondary mt-1">
                                                        <span>Total: {formatCurrency(p.totalCost)}</span>
                                                        <span className="text-brand-success">Terbayar: {formatCurrency(p.amountPaid)}</span>
                                                        <span className="text-brand-danger">Sisa: {formatCurrency(sisaTagihan)}</span>
                                                    </div>
                                                </div>
                                                <div className="mt-3 md:mt-0 md:ml-4 flex-shrink-0">
                                                    <button type="button" onClick={() => setInvoiceForProject(p)} className="button-secondary w-full md:w-auto inline-flex items-center gap-2">
                                                        <FileTextIcon className="w-4 h-4"/> Lihat Invoice
                                                    </button>
                                                </div>
                                            </div>
                                        )
                                    })}
                                </div>
                            </div>

                            <div className="pt-6 border-t border-brand-border">
                                <h4 className="font-semibold text-gradient text-base">Detail Transaksi Pembayaran</h4>
                                {clientTransactions.length > 0 ? (
                                    <div className="border border-brand-border rounded-lg overflow-hidden mt-4">
                                        <table className="w-full text-sm">
                                            <thead className="bg-brand-input">
                                                <tr>
                                                    <th className="p-3 text-left font-semibold text-brand-text-secondary">Tanggal</th>
                                                    <th className="p-3 text-left font-semibold text-brand-text-secondary">Deskripsi</th>
                                                    <th className="p-3 w-40 text-right font-semibold text-brand-text-secondary">Jumlah</th>
                                                    <th className="p-3 w-20 text-center font-semibold text-brand-text-secondary">Aksi</th>
                                                </tr>
                                            </thead>
                                            <tbody className="divide-y divide-brand-border">
                                                {clientTransactions.map(t => (
                                                    <tr key={t.id}>
                                                        <td className="p-3">{new Date(t.date).toLocaleDateString('id-ID')}</td>
                                                        <td className="p-3">{t.description}</td>
                                                        <td className="p-3 text-right font-medium text-brand-success">{formatCurrency(t.amount)}</td>
                                                        <td className="p-3 text-center">
                                                            <button type="button" onClick={() => setReceiptToPrint(t)} className="p-1.5 text-brand-text-secondary hover:text-brand-text-light" title="Cetak Tanda Terima">
                                                                <PrinterIcon className="w-5 h-5"/>
                                                            </button>
                                                        </td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                    </div>
                                ) : (
                                    <div className="text-center py-10 text-brand-text-secondary">
                                        <p>Belum ada riwayat pembayaran yang tercatat untuk klien ini.</p>
                                    </div>
                                )}
                            </div>

                            {unpaidProjects.length > 0 && (
                                <div className="pt-6 border-t border-brand-border non-printable space-y-4">
                                    <h5 className="font-semibold text-gradient text-base">Catat Pembayaran Baru</h5>
                                    {unpaidProjects.length > 1 && (
                                         <div className="input-group">
                                            <select id="paymentProject" value={paymentForProjectId} onChange={e => setPaymentForProjectId(e.target.value)} className="input-field">
                                                {unpaidProjects.map(p => <option key={p.id} value={p.id}>{p.projectName} ({formatCurrency(p.totalCost - p.amountPaid)} belum dibayar)</option>)}
                                            </select>
                                            <label htmlFor="paymentProject" className="input-label">Pilih Proyek</label>
                                        </div>
                                    )}
                                    {projectToPay && (
                                        <div className="flex flex-col sm:flex-row items-end gap-4">
                                            <div className="flex-grow w-full sm:w-auto input-group">
                                                <input
                                                    type="number"
                                                    id="newPayment"
                                                    value={newPaymentAmount}
                                                    onChange={(e) => setNewPaymentAmount(e.target.value === '' ? '' : Number(e.target.value))}
                                                    className="input-field"
                                                    placeholder=" "
                                                    max={projectToPay.totalCost - projectToPay.amountPaid}
                                                />
                                                <label htmlFor="newPayment" className="input-label">Jumlah Pembayaran (Maks: {formatCurrency(projectToPay.totalCost - projectToPay.amountPaid)})</label>
                                            </div>
                                             <div className="flex-grow w-full sm:w-auto input-group">
                                                <select
                                                    id="paymentDestination"
                                                    value={paymentDestinationCardId}
                                                    onChange={(e) => setPaymentDestinationCardId(e.target.value)}
                                                    className="input-field"
                                                >
                                                    {cards.map(card => (
                                                        <option key={card.id} value={card.id}>
                                                            {card.bankName} {card.id !== 'CARD_CASH' ? `**** ${card.lastFourDigits}` : '(Tunai)'}
                                                        </option>
                                                    ))}
                                                </select>
                                                <label htmlFor="paymentDestination" className="input-label">Tujuan Pembayaran</label>
                                            </div>
                                            <button type="button" onClick={onRecordPayment} className="button-primary h-12 w-full sm:w-auto">
                                                Catat
                                            </button>
                                        </div>
                                    )}
                                </div>
                            )}
                        </div>
                    ) : (
                        <div className="text-center py-10 text-brand-text-secondary">
                            <p>Klien ini belum memiliki proyek untuk menampilkan riwayat pembayaran.</p>
                        </div>
                    )
                )}
                {detailTab === 'contract' && (
                    <div>
                        <div className="flex justify-between items-center mb-4">
                            <h4 className="font-semibold text-gradient text-base">Daftar Kontrak Kerja</h4>
                            <button onClick={() => handleNavigation(ViewType.CONTRACTS, { type: 'CREATE_CONTRACT_FOR_CLIENT', id: client.id })} className="button-primary inline-flex items-center gap-2">
                                <PlusIcon className="w-4 h-4" /> Buat Kontrak Baru
                            </button>
                        </div>
                        {clientContracts.length > 0 ? (
                            <div className="space-y-3">
                            {clientContracts.map(contract => (
                                <div key={contract.id} className="p-3 bg-brand-bg rounded-lg flex justify-between items-center">
                                <div>
                                    <p className="font-semibold text-brand-text-light">{contract.contractNumber}</p>
                                    <p className="text-sm text-brand-text-secondary">Proyek: {projects.find(p => p.id === contract.projectId)?.projectName || 'N/A'}</p>
                                </div>
                                <button onClick={() => handleNavigation(ViewType.CONTRACTS, { type: 'VIEW_CONTRACT', id: contract.id })} className="button-secondary text-sm">
                                    Lihat Detail
                                </button>
                                </div>
                            ))}
                            </div>
                        ) : (
                            <p className="text-center py-8 text-brand-text-secondary">Belum ada kontrak untuk klien ini.</p>
                        )}
                    </div>
                )}
            </div>
        </div>
    )
};


interface ClientsProps {
    clients: Client[];
    setClients: React.Dispatch<React.SetStateAction<Client[]>>;
    projects: Project[];
    setProjects: React.Dispatch<React.SetStateAction<Project[]>>;
    packages: Package[];
    addOns: AddOn[];
    transactions: Transaction[];
    setTransactions: React.Dispatch<React.SetStateAction<Transaction[]>>;
    userProfile: Profile;
    showNotification: (message: string) => void;
    initialAction: NavigationAction | null;
    setInitialAction: (action: NavigationAction | null) => void;
    cards: Card[];
    setCards: React.Dispatch<React.SetStateAction<Card[]>>;
    pockets: FinancialPocket[];
    setPockets: React.Dispatch<React.SetStateAction<FinancialPocket[]>>;
    contracts: Contract[];
    handleNavigation: (view: ViewType, action?: NavigationAction) => void;
}

const Clients: React.FC<ClientsProps> = ({ clients, setClients, projects, setProjects, packages, addOns, transactions, setTransactions, userProfile, showNotification, initialAction, setInitialAction, cards, setCards, pockets, setPockets, contracts, handleNavigation }) => {
    const [searchTerm, setSearchTerm] = useState('');
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [modalMode, setModalMode] = useState<'add' | 'edit' | 'detail'>('add');
    const [selectedClient, setSelectedClient] = useState<Client | null>(null);
    const [receiptToPrint, setReceiptToPrint] = useState<Transaction | null>(null);
    const [formData, setFormData] = useState(initialFormState);
    const [statusFilter, setStatusFilter] = useState<ClientStatus | 'all'>('all');
    const [dateFilter, setDateFilter] = useState({ from: '', to: '' });
    const [showInactive, setShowInactive] = useState(false);
    const [isShareModalOpen, setIsShareModalOpen] = useState(false);


    // State for detail modal views
    const [invoiceForProject, setInvoiceForProject] = useState<Project | null>(null);
    
    useEffect(() => {
        let clientsUpdated = false;
        const updatedClients = clients.map(client => {
            if (client.status === ClientStatus.ACTIVE) {
                const clientProjects = projects.filter(p => p.clientId === client.id);
                if (clientProjects.length > 0) {
                    const allProjectsFinished = clientProjects.every(p => 
                        p.status === ProjectStatus.COMPLETED || p.status === ProjectStatus.CANCELLED
                    );
                    if (allProjectsFinished) {
                        clientsUpdated = true;
                        return { ...client, status: ClientStatus.INACTIVE };
                    }
                }
            }
            return client;
        });

        if (clientsUpdated) {
            setClients(updatedClients);
        }
    }, [projects, clients, setClients]);
    
    useEffect(() => {
        if (receiptToPrint && selectedClient) {
            // setTimeout to ensure the modal DOM is rendered before we try to access the element
            setTimeout(() => {
                const generateQrCode = async () => {
                    const receiptData = {
                        jenis_qr: "Tanda Terima Digital",
                        no_tanda_terima: receiptToPrint.id,
                        ditandatangani_oleh: userProfile.authorizedSigner || userProfile.companyName,
                        tanggal_tanda_tangan: new Date(receiptToPrint.date).toISOString(),
                        nama_klien: selectedClient.name,
                        jumlah_diterima: formatCurrency(receiptToPrint.amount),
                        untuk_proyek: projects.find(p => p.id === receiptToPrint.projectId)?.projectName || receiptToPrint.description,
                        lokasi: projects.find(p => p.id === receiptToPrint.projectId)?.location || 'N/A',
                    };
                    const dataString = JSON.stringify(receiptData);
                    const hash = await generateSHA256(dataString);
                    
                    const finalQrData = JSON.stringify({ ...receiptData, kode_verifikasi: hash });

                    const qrCodeContainer = document.getElementById('qrcode-container');
                    if (qrCodeContainer) {
                        qrCodeContainer.innerHTML = ''; // Clear previous QR code
                        new (window as any).QRCode(qrCodeContainer, {
                            text: finalQrData,
                            width: 80,
                            height: 80,
                            colorDark: "#020617",
                            colorLight: "#ffffff",
                            correctLevel: (window as any).QRCode.CorrectLevel.H
                        });
                    }
                };
                generateQrCode();
            }, 100);
        }
    }, [receiptToPrint, selectedClient, userProfile, projects]);


    const clientStats = useMemo(() => {
        const activeClients = clients.filter(c => c.status === ClientStatus.ACTIVE).length;
        const totalUnpaid = projects.reduce((sum, p) => {
            if (p.paymentStatus !== PaymentStatus.LUNAS) {
                return sum + (p.totalCost - p.amountPaid);
            }
            return sum;
        }, 0);
        
        const locations = projects
            .filter(p => p.location)
            .map(p => p.location.split(',')[0].trim());
        
        const locationCounts = locations.reduce((acc, loc) => {
            acc[loc] = (acc[loc] || 0) + 1;
            return acc;
        }, {} as Record<string, number>);

        const mostFrequentLocation = Object.keys(locationCounts).length > 0
            ? Object.entries(locationCounts).sort((a, b) => b[1] - a[1])[0][0]
            : 'N/A';

        return {
            totalClients: clients.length,
            activeClients,
            totalUnpaid,
            mostFrequentLocation
        };
    }, [clients, projects]);
    
    const publicBookingUrl = useMemo(() => {
        return `${window.location.origin}${window.location.pathname}#/public-booking`;
    }, []);

    const copyToClipboard = () => {
        navigator.clipboard.writeText(publicBookingUrl).then(() => {
            showNotification('Tautan berhasil disalin!');
            setIsShareModalOpen(false);
        }, (err) => {
            console.error('Could not copy text: ', err);
            alert('Gagal menyalin tautan.');
        });
    };

    const getClientProjectInfo = (clientId: string) => {
        const clientProjects = projects
            .filter(p => p.clientId === clientId)
            .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
        return clientProjects[0];
    }

    const handleOpenModal = (mode: 'add' | 'edit' | 'detail', client?: Client) => {
        setModalMode(mode);
        setSelectedClient(client || null);
        setIsModalOpen(true);
    };
    
    useEffect(() => {
        if (initialAction && (initialAction.type === 'VIEW_PAYMENT' || initialAction.type === 'VIEW_CLIENT_DETAILS') && initialAction.id) {
            const clientToView = clients.find(c => c.id === initialAction.id);
            if (clientToView) {
                handleOpenModal('detail', clientToView);
            }
            setInitialAction(null);
        }
    }, [initialAction, clients, setInitialAction]);

    useEffect(() => {
        if (modalMode === 'edit' && selectedClient) {
            const latestProject = getClientProjectInfo(selectedClient.id);
            setFormData({
                clientId: selectedClient.id,
                clientName: selectedClient.name,
                email: selectedClient.email,
                phone: selectedClient.phone,
                instagram: selectedClient.instagram || '',
                projectId: latestProject?.id || '',
                projectName: latestProject?.projectName || `Wedding ${selectedClient.name}`,
                projectType: latestProject?.projectType || '',
                location: latestProject?.location || '',
                date: latestProject?.date || new Date().toISOString().split('T')[0],
                packageId: latestProject?.packageId || '',
                selectedAddOnIds: latestProject?.addOns.map(a => a.id) || [],
                dp: latestProject?.amountPaid || 0,
                dpDestinationCardId: '',
                notes: latestProject?.notes || '',
                accommodation: latestProject?.accommodation || '',
                driveLink: latestProject?.driveLink || '',
            });
        } else {
            setFormData({...initialFormState, projectType: userProfile.projectTypes[0] || '', dpDestinationCardId: cards.find(c => c.id !== 'CARD_CASH')?.id || ''});
        }
    }, [modalMode, selectedClient, projects, userProfile.projectTypes, cards]);
    
    const priceCalculations = useMemo(() => {
        const selectedPackage = packages.find(p => p.id === formData.packageId);
        const packagePrice = selectedPackage?.price || 0;

        const addOnsPrice = addOns
            .filter(addon => formData.selectedAddOnIds.includes(addon.id))
            .reduce((sum, addon) => sum + addon.price, 0);

        const totalProject = packagePrice + addOnsPrice;
        const remainingPayment = totalProject - formData.dp;

        return { packagePrice, addOnsPrice, totalProject, remainingPayment };
    }, [formData.packageId, formData.selectedAddOnIds, formData.dp, packages, addOns]);

    const filteredClients = useMemo(() => {
        return clients.filter(client => {
            const searchMatch = client.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                client.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
                client.phone.toLowerCase().includes(searchTerm.toLowerCase());
            
            const statusMatch = statusFilter === 'all' || client.status === statusFilter;

            const fromDate = dateFilter.from ? new Date(dateFilter.from) : null;
            const toDate = dateFilter.to ? new Date(dateFilter.to) : null;
            const clientSinceDate = new Date(client.since);
            if(fromDate) fromDate.setHours(0,0,0,0);
            if(toDate) toDate.setHours(23,59,59,999);

            const dateMatch = (!fromDate && !toDate) || (!dateFilter.from && !dateFilter.to) || (fromDate && toDate && clientSinceDate >= fromDate && clientSinceDate <= toDate) || (fromDate && !toDate && clientSinceDate >= fromDate) || (!fromDate && toDate && clientSinceDate <= toDate);
            
            return searchMatch && statusMatch && dateMatch;
        });
    }, [clients, searchTerm, statusFilter, dateFilter]);
    
    const activeClients = useMemo(() => filteredClients.filter(c => c.status === ClientStatus.ACTIVE), [filteredClients]);
    const inactiveClients = useMemo(() => filteredClients.filter(c => c.status === ClientStatus.INACTIVE), [filteredClients]);


    const handleCloseModal = () => {
        setIsModalOpen(false);
        setSelectedClient(null);
        setFormData(initialFormState);
        setInvoiceForProject(null);
    };

    const handleFormChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
        const { name, value, type } = e.target;
        
        if (type === 'checkbox') {
            const { id, checked } = e.target as HTMLInputElement;
            setFormData(prev => ({
                ...prev,
                selectedAddOnIds: checked 
                    ? [...prev.selectedAddOnIds, id]
                    : prev.selectedAddOnIds.filter(addOnId => addOnId !== id)
            }));
        } else {
            setFormData(prev => ({ ...prev, [name]: (name === 'dp') ? Number(value) : value }));
        }
    };

    const handleFormSubmit = (e: React.FormEvent) => {
        e.preventDefault();

        const { totalProject, remainingPayment } = priceCalculations;
        const selectedPackage = packages.find(p => p.id === formData.packageId);
        const selectedAddOns = addOns.filter(addon => formData.selectedAddOnIds.includes(addon.id));
        
        if (!selectedPackage) {
            alert("Harap pilih paket layanan.");
            return;
        }

        if (modalMode === 'add') {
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
                amountPaid: formData.dp,
                paymentStatus: formData.dp > 0 ? (remainingPayment <= 0 ? PaymentStatus.LUNAS : PaymentStatus.DP_TERBAYAR) : PaymentStatus.BELUM_BAYAR,
                team: [],
                notes: formData.notes,
                accommodation: formData.accommodation,
                driveLink: formData.driveLink,
            };

            setClients(prev => [newClient, ...prev]);
            setProjects(prev => [newProject, ...prev]);

            if (newProject.amountPaid > 0) {
                const newTransaction: Transaction = {
                    id: `TRN-DP-${newProject.id}`,
                    date: new Date().toISOString().split('T')[0],
                    description: `DP Proyek ${newProject.projectName}`,
                    amount: newProject.amountPaid,
                    type: TransactionType.INCOME,
                    projectId: newProject.id,
                    category: 'DP Proyek',
                    method: 'Transfer Bank',
                    pocketId: 'POC005', // Catat ke kantong pemasukan klien
                    cardId: formData.dpDestinationCardId,
                };
                setTransactions(prev => [...prev, newTransaction].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()));
                
                // Update card balance
                setCards(prev => prev.map(c => 
                    c.id === formData.dpDestinationCardId 
                    ? { ...c, balance: c.balance + newProject.amountPaid } 
                    : c));
                
                // Update "Pemasukan dari Klien" pocket
                setPockets(prev => prev.map(p => 
                    p.id === 'POC005'
                    ? { ...p, amount: p.amount + newProject.amountPaid }
                    : p
                ));

                showNotification(`Proyek dan transaksi DP untuk ${newProject.projectName} berhasil dicatat dan masuk Kalender.`);
            } else {
                 showNotification(`Klien dan proyek baru berhasil ditambahkan ke kalender.`);
            }

        } else if (modalMode === 'edit' && selectedClient) {
            const updatedClient: Client = {
                ...selectedClient,
                name: formData.clientName,
                email: formData.email,
                phone: formData.phone,
                instagram: formData.instagram,
            };
            setClients(prev => prev.map(c => c.id === selectedClient.id ? updatedClient : c));

            if (formData.projectId) {
                setProjects(prev => prev.map(p => p.id === formData.projectId ? {
                    ...p,
                    projectName: formData.projectName,
                    projectType: formData.projectType,
                    date: formData.date,
                    location: formData.location,
                    packageName: selectedPackage.name,
                    packageId: selectedPackage.id,
                    addOns: selectedAddOns,
                    totalCost: totalProject,
                    amountPaid: formData.dp,
                    paymentStatus: formData.dp > 0 ? (remainingPayment <= 0 ? PaymentStatus.LUNAS : PaymentStatus.DP_TERBAYAR) : PaymentStatus.BELUM_BAYAR,
                    notes: formData.notes,
                    accommodation: formData.accommodation,
                    driveLink: formData.driveLink,
                } : p));
            }
        }
        handleCloseModal();
    };

    const handleDelete = (clientId: string) => {
        if (window.confirm("Apakah Anda yakin ingin menghapus klien ini? Semua proyek dan transaksi terkait juga akan dihapus. Tindakan ini tidak dapat dibatalkan.")) {
            const projectIdsToDelete = projects
                .filter(p => p.clientId === clientId)
                .map(p => p.id);

            setClients(prev => prev.filter(c => c.id !== clientId));
            setProjects(prev => prev.filter(p => p.clientId !== clientId));
            setTransactions(prev => prev.filter(t => !t.projectId || !projectIdsToDelete.includes(t.projectId)));
            showNotification('Klien berhasil dihapus beserta semua data terkait.');
        }
    };
    
     const handleRecordPayment = (projectToUpdate: Project, paymentAmount: number, destinationCardId: string) => {
        if (!paymentAmount || paymentAmount <= 0 || !destinationCardId) {
            alert("Masukkan jumlah pembayaran yang valid dan pilih kartu tujuan.");
            return;
        }

        const remainingBalance = projectToUpdate.totalCost - projectToUpdate.amountPaid;
        if (paymentAmount > remainingBalance) {
            alert(`Jumlah pembayaran melebihi sisa tagihan (${formatCurrency(remainingBalance)}).`);
            return;
        }
        
        const destinationCard = cards.find(c => c.id === destinationCardId);
        if (!destinationCard) {
            alert("Kartu tujuan pembayaran tidak valid.");
            return;
        }

        const updatedAmountPaid = projectToUpdate.amountPaid + paymentAmount;
        const paymentStatus = updatedAmountPaid >= projectToUpdate.totalCost ? PaymentStatus.LUNAS : PaymentStatus.DP_TERBAYAR;

        // 1. Update project state
        setProjects(prev => prev.map(p =>
            p.id === projectToUpdate.id
                ? { ...p, amountPaid: updatedAmountPaid, paymentStatus }
                : p
        ));
        
        // 2. Create transaction record
        const newTransaction: Transaction = {
            id: `TRN-PAY-${projectToUpdate.id}-${Date.now()}`,
            date: new Date().toISOString().split('T')[0],
            description: `Pelunasan Proyek ${projectToUpdate.projectName}`,
            amount: paymentAmount,
            type: TransactionType.INCOME,
            projectId: projectToUpdate.id,
            category: 'Pelunasan Proyek',
            method: destinationCard.id === 'CARD_CASH' ? 'Tunai' : 'Transfer Bank',
            pocketId: 'POC005', // Catat ke kantong pemasukan klien
            cardId: destinationCardId
        };
        setTransactions(prev => [...prev, newTransaction].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()));
        
        // 3. Update destination card balance
        setCards(prev => prev.map(c => 
            c.id === destinationCardId
            ? { ...c, balance: c.balance + paymentAmount }
            : c
        ));

        // 4. Update "Pemasukan dari Klien" pocket
        const clientIncomePocketId = 'POC005';
        setPockets(prev => prev.map(p => 
            p.id === clientIncomePocketId
            ? { ...p, amount: p.amount + paymentAmount }
            : p
        ));
        
        showNotification(`Pembayaran untuk ${projectToUpdate.projectName} berhasil dicatat.`);
    };

    const handleShareInvoice = async (project: Project, client: Client) => {
        const shareData = {
            title: `Invoice dari ${userProfile.companyName}`,
            text: `Hai ${client.name},\n\nBerikut adalah rincian invoice untuk proyek "${project.projectName}":\n\nTotal Biaya: ${formatCurrency(project.totalCost)}\nTelah Dibayar: ${formatCurrency(project.amountPaid)}\nSisa Tagihan: ${formatCurrency(project.totalCost - project.amountPaid)}\n\nTerima kasih atas kepercayaannya.\n${userProfile.companyName}`,
        };
    
        if (navigator.share) {
            try {
                await navigator.share(shareData);
                showNotification('Invoice berhasil dibagikan.');
            } catch (err) {
                console.error('Error sharing invoice:', err);
            }
        } else {
            alert('Fitur berbagi tidak didukung di browser ini. Coba salin teks secara manual.');
        }
    };

    const renderClientList = (clientsToRender: Client[]) => {
        if (clientsToRender.length === 0) {
            return <p className="text-center py-10 text-brand-text-secondary">Tidak ada klien di daftar ini.</p>
        }
        return (
            <>
                {/* Mobile Card View */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 md:hidden">
                    {clientsToRender.map(client => {
                        const latestProject = getClientProjectInfo(client.id);
                        return (
                            <div key={client.id} className="bg-brand-bg rounded-2xl p-5 space-y-4">
                                <div className="flex justify-between items-start">
                                    <div>
                                        <p className="font-bold text-brand-text-light text-lg">{client.name}</p>
                                        <p className="text-sm text-brand-text-secondary">{client.email}</p>
                                    </div>
                                    <div className="flex items-center space-x-1">
                                        <button type="button" onClick={() => handleOpenModal('detail', client)} className="p-1.5 text-brand-text-secondary hover:bg-brand-input rounded-full" title="Detail"><EyeIcon className="w-5 h-5" /></button>
                                        <button type="button" onClick={() => handleOpenModal('edit', client)} className="p-1.5 text-brand-text-secondary hover:bg-brand-input rounded-full" title="Edit"><PencilIcon className="w-5 h-5" /></button>
                                    </div>
                                </div>
                                <div className="text-sm space-y-3 pt-4 border-t border-brand-border">
                                    <div className="flex justify-between">
                                        <span className="text-brand-text-secondary">Paket Terbaru</span>
                                        <span className="font-medium text-brand-text-primary">{latestProject ? `${latestProject.packageName}${latestProject.addOns.length > 0 ? `+` : ''}` : '-'}</span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span className="text-brand-text-secondary">Total Proyek</span>
                                        <span className="font-medium text-brand-text-primary">{latestProject ? formatCurrency(latestProject.totalCost) : '-'}</span>
                                    </div>
                                    <div className="flex justify-between items-center">
                                        <span className="text-brand-text-secondary">Status Bayar</span>
                                        {latestProject ? (
                                            <span className={`px-2 py-1 text-xs font-medium rounded-full ${getPaymentStatusClass(latestProject.paymentStatus)}`}>
                                                {latestProject.paymentStatus}
                                            </span>
                                        ) : '-'}
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </div>
                
                {/* Desktop Table View */}
                <div className="overflow-x-auto hidden md:block">
                     <table className="w-full text-sm text-left">
                        <thead className="text-xs text-brand-text-secondary uppercase">
                            <tr>
                                <th scope="col" className="px-6 py-4 font-medium tracking-wider">Nama</th>
                                <th scope="col" className="px-6 py-4 font-medium tracking-wider">Kontak</th>
                                <th scope="col" className="px-6 py-4 font-medium tracking-wider">Paket Terbaru</th>
                                <th scope="col" className="px-6 py-4 font-medium tracking-wider">Total Proyek</th>
                                <th scope="col" className="px-6 py-4 font-medium tracking-wider">Status Pembayaran</th>
                                <th scope="col" className="px-6 py-4 font-medium tracking-wider text-center">Aksi</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-brand-border">
                            {clientsToRender.map(client => {
                                const latestProject = getClientProjectInfo(client.id);
                                return (
                                    <tr key={client.id} className="hover:bg-brand-bg transition-colors">
                                        <td className="px-6 py-4 font-semibold text-brand-text-light whitespace-nowrap">{client.name}</td>
                                        <td className="px-6 py-4 text-brand-text-primary">
                                            <div>
                                                <p>{client.email}</p>
                                                <p className="text-brand-text-secondary text-xs">{client.phone}</p>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 text-brand-text-primary">
                                            {latestProject ? `${latestProject.packageName}${latestProject.addOns.length > 0 ? ` + ${latestProject.addOns.length} Add-on` : ''}` : '-'}
                                        </td>
                                        <td className="px-6 py-4 font-semibold text-brand-text-primary">{latestProject ? formatCurrency(latestProject.totalCost) : '-'}</td>
                                        <td className="px-6 py-4">
                                            {latestProject ? (
                                                <span className={`px-2 py-1 text-xs font-medium rounded-full ${getPaymentStatusClass(latestProject.paymentStatus)}`}>
                                                    {latestProject.paymentStatus}
                                                </span>
                                            ) : '-'}
                                        </td>
                                        <td className="px-6 py-4">
                                            <div className="flex items-center justify-center space-x-2">
                                                <button type="button" onClick={() => handleOpenModal('detail', client)} className="p-2 text-brand-text-secondary hover:bg-brand-input rounded-full" title="Detail"><EyeIcon className="w-5 h-5" /></button>
                                                <button type="button" onClick={() => handleOpenModal('edit', client)} className="p-2 text-brand-text-secondary hover:bg-brand-input rounded-full" title="Edit"><PencilIcon className="w-5 h-5" /></button>
                                                <button type="button" onClick={() => handleDelete(client.id)} className="p-2 text-brand-text-secondary hover:bg-brand-input rounded-full" title="Hapus"><Trash2Icon className="w-5 h-5" /></button>
                                            </div>
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>
            </>
        )
    }

    return (
        <div className="space-y-8">
            <PageHeader title="Manajemen Klien" subtitle="Kelola semua klien yang sudah ada, baik yang aktif maupun tidak aktif.">
                <div className="flex items-center gap-2">
                    <button onClick={() => setIsShareModalOpen(true)} className="button-secondary inline-flex items-center gap-2">
                        <Share2Icon className="w-5 h-5" />
                        Bagikan Form Publik
                    </button>
                    <button onClick={() => handleOpenModal('add')} className="button-primary inline-flex items-center gap-2">
                        <PlusIcon className="w-5 h-5" />
                        Tambah Klien
                    </button>
                </div>
            </PageHeader>

            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-6">
                <StatCard icon={<TrendingUpIcon className="w-6 h-6" />} iconBgColor="bg-brand-success/20" iconColor="text-brand-success" title="Klien Aktif" value={clientStats.activeClients.toString()} />
                <StatCard icon={<MapPinIcon className="w-6 h-6" />} iconBgColor="bg-sky-500/20" iconColor="text-sky-400" title="Lokasi Klien Terbanyak" value={clientStats.mostFrequentLocation} />
                <StatCard icon={<AlertCircleIcon className="w-6 h-6" />} iconBgColor="bg-brand-danger/20" iconColor="text-brand-danger" title="Total Tagihan" value={formatCurrency(clientStats.totalUnpaid)} />
                <StatCard icon={<UsersIcon className="w-6 h-6" />} iconBgColor="bg-blue-500/20" iconColor="text-blue-400" title="Total Klien" value={clientStats.totalClients.toString()} />
            </div>

            <div className="bg-brand-surface rounded-2xl p-6 shadow-lg border border-brand-border">
                <div className="grid grid-cols-1 md:grid-cols-6 gap-4 mb-4">
                     <div className="input-group md:col-span-3 !mt-0">
                        <input
                            type="text"
                            id="searchClient"
                            placeholder=" "
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="input-field"
                        />
                        <label htmlFor="searchClient" className="input-label">Cari klien (nama, email, telepon)...</label>
                    </div>
                     <div className="input-group md:col-span-1 !mt-0">
                        <select id="statusFilter" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value as ClientStatus | 'all')} className="input-field">
                            <option value="all">Semua Status</option>
                            <option value={ClientStatus.ACTIVE}>Aktif</option>
                            <option value={ClientStatus.INACTIVE}>Tidak Aktif</option>
                        </select>
                        <label htmlFor="statusFilter" className="input-label">Status</label>
                    </div>
                    <div className="flex items-center gap-2 md:col-span-2">
                        <div className="input-group w-full !mt-0">
                            <input type="date" id="dateFrom" value={dateFilter.from} onChange={(e) => setDateFilter(p => ({...p, from: e.target.value}))} className="input-field" placeholder=" "/>
                            <label htmlFor="dateFrom" className="input-label">Dari Tanggal</label>
                        </div>
                        <span className="text-brand-text-secondary">-</span>
                        <div className="input-group w-full !mt-0">
                            <input type="date" id="dateTo" value={dateFilter.to} onChange={(e) => setDateFilter(p => ({...p, to: e.target.value}))} className="input-field" placeholder=" "/>
                            <label htmlFor="dateTo" className="input-label">Sampai Tanggal</label>
                        </div>
                    </div>
                </div>

                <div>
                    <h3 className="text-lg font-semibold text-brand-text-light mb-4">Klien Aktif</h3>
                    {renderClientList(activeClients)}
                </div>

                {inactiveClients.length > 0 && (
                    <div className="mt-8 pt-6 border-t border-brand-border">
                        <button onClick={() => setShowInactive(!showInactive)} className="w-full flex justify-between items-center p-3 bg-brand-bg rounded-lg text-left">
                            <h3 className="text-lg font-semibold text-brand-text-light">Klien Tidak Aktif ({inactiveClients.length})</h3>
                             <ArrowDownIcon className={`w-5 h-5 text-brand-text-secondary transition-transform duration-300 ${showInactive ? 'rotate-180' : ''}`} />
                        </button>
                        {showInactive && (
                            <div className="mt-4 animate-fade-in-down">
                                {renderClientList(inactiveClients)}
                            </div>
                        )}
                         <style>{`
                            @keyframes fadeInDown {
                                from { opacity: 0; transform: translateY(-10px); }
                                to { opacity: 1; transform: translateY(0); }
                            }
                            .animate-fade-in-down { animation: fadeInDown 0.3s ease-out forwards; }
                        `}</style>
                    </div>
                )}
            </div>

            {/* MODAL VIEW */}
            <Modal
                isOpen={isModalOpen}
                onClose={handleCloseModal}
                size={modalMode === 'add' || modalMode === 'edit' ? '5xl' : '4xl'}
                title={
                    modalMode === 'add' ? 'Tambah Klien Baru & Proyek' :
                    modalMode === 'edit' ? 'Edit Informasi Klien & Proyek' : `Detail Klien: ${selectedClient?.name}`
                }
            >
                {modalMode === 'detail' && selectedClient ? (
                    <ClientDetailView 
                        client={selectedClient}
                        projects={projects}
                        transactions={transactions}
                        userProfile={userProfile}
                        packages={packages}
                        setInvoiceForProject={setInvoiceForProject}
                        setReceiptToPrint={setReceiptToPrint}
                        handleRecordPayment={handleRecordPayment}
                        invoiceForProject={invoiceForProject}
                        handleShareInvoice={handleShareInvoice}
                        cards={cards}
                        contracts={contracts}
                        handleNavigation={handleNavigation}
                    />
                ) : (
                    <ClientForm 
                        formData={formData}
                        handleFormChange={handleFormChange}
                        handleFormSubmit={handleFormSubmit}
                        handleCloseModal={handleCloseModal}
                        packages={packages}
                        addOns={addOns}
                        userProfile={userProfile}
                        modalMode={modalMode as 'add' | 'edit'}
                        cards={cards}
                    />
                )}
            </Modal>
            
            {/* RECEIPT MODAL */}
            <Modal
                isOpen={!!receiptToPrint}
                onClose={() => setReceiptToPrint(null)}
                title="Tanda Terima Pembayaran"
                size="md"
            >
                {receiptToPrint && (
                    <div className="printable-area">
                        <div id="receipt-content" className="printable-content bg-brand-surface text-brand-text-primary p-8">
                            <div className="receipt-body">
                                <main>
                                    <header className="flex justify-between items-start pb-4 border-b border-brand-border">
                                        <div>
                                            <h2 className="text-xl font-bold text-gradient">TANDA TERIMA</h2>
                                            <p className="text-sm text-brand-text-secondary">No: {receiptToPrint.id}</p>
                                        </div>
                                        <div className="text-right">
                                            <h3 className="font-bold text-lg text-gradient">{userProfile.companyName}</h3>
                                            <p className="text-sm text-brand-text-secondary">{userProfile.address}</p>
                                        </div>
                                    </header>
                                    <section className="my-6">
                                        <p className="text-sm text-brand-text-secondary">Telah diterima dari:</p>
                                        <p className="font-medium text-lg text-brand-text-light">{selectedClient?.name}</p>
                                        <p className="mt-4 text-sm text-brand-text-secondary">Untuk pembayaran:</p>
                                        <p className="font-medium text-brand-text-light">{receiptToPrint.description}</p>
                                    </section>
                                    <section className="my-6 p-4 bg-brand-input rounded-lg text-center">
                                        <p className="text-brand-text-secondary">Sejumlah:</p>
                                        <p className="text-3xl font-bold print-text-green text-brand-success">{formatCurrency(receiptToPrint.amount)}</p>
                                    </section>
                                </main>
                                <footer className="mt-12 text-sm text-brand-text-secondary">
                                    <div className="flex justify-between items-end">
                                        <span>{new Date(receiptToPrint.date).toLocaleDateString('id-ID', { year: 'numeric', month: 'long', day: 'numeric' })}</span>
                                        <div className="text-right">
                                            <span>Penerima,</span>
                                            <div id="qrcode-container" className="flex justify-end my-2"></div>
                                            <span className="font-medium text-brand-text-light">({userProfile.authorizedSigner || userProfile.companyName})</span>
                                        </div>
                                    </div>
                                </footer>
                            </div>
                        </div>
                        <div className="mt-6 text-right non-printable">
                            <button type="button" onClick={() => window.print()} className="button-primary inline-flex items-center gap-2">
                                <PrinterIcon className="w-4 h-4"/> Cetak Tanda Terima
                            </button>
                        </div>
                    </div>
                )}
            </Modal>
            
            {/* Share Modal */}
            <Modal
                isOpen={isShareModalOpen}
                onClose={() => setIsShareModalOpen(false)}
                title="Bagikan Formulir Pemesanan Publik"
                size="lg"
            >
                <div>
                    <p className="text-sm text-brand-text-secondary mb-4">
                        Bagikan tautan ini kepada calon klien Anda. Mereka dapat mengisi detail proyek dan melakukan pemesanan secara mandiri. Data akan otomatis masuk ke dasbor Anda.
                    </p>
                    <div className="input-group">
                        <input 
                            type="text" 
                            readOnly 
                            value={publicBookingUrl} 
                            className="input-field !bg-brand-input" 
                        />
                         <label className="input-label">Tautan Formulir Publik</label>
                    </div>
                    <div className="text-right mt-6">
                        <button onClick={copyToClipboard} className="button-primary">Salin Tautan</button>
                    </div>
                </div>
            </Modal>
        </div>
    );
};

export default Clients;