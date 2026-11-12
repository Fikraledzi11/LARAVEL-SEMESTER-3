import { Head } from '@inertiajs/react';
import { FileImage, FileText, LoaderCircle, Pencil, Plus, Search, Trash2 } from 'lucide-react';
import { useEffect, useMemo, useState, ChangeEvent, FormEvent } from 'react';
import { AlertMessage } from '@/components/alert-message';
import { ConfirmDialog } from '@/components/confirm-dialog';
import InputError from '@/components/input-error';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import AppLayout from '@/layouts/app-layout';
import { http, HttpError, type ValidationErrors } from '@/lib/http';

type Peminjaman = {
    id: number; nama_peminjam: string; judul_buku: string;
    tanggal_pinjam: string; tanggal_kembali: string; status: 'Dipinjam' | 'Dikembalikan';
    berkas: string | null; nama_berkas: string | null; berkas_url: string | null;
};

type FormFields = Pick<Peminjaman, 'nama_peminjam' | 'judul_buku' | 'tanggal_pinjam' | 'tanggal_kembali' | 'status'>;

const emptyForm: FormFields = { nama_peminjam: '', judul_buku: '', tanggal_pinjam: '', tanggal_kembali: '', status: 'Dipinjam' };

export default function Index() {
    const [records, setRecords] = useState<Peminjaman[]>([]);
    const [loading, setLoading] = useState(true);
    const [keyword, setKeyword] = useState('');
    const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
    const [dialogOpen, setDialogOpen] = useState(false);
    const [editing, setEditing] = useState<Peminjaman | null>(null);
    const [form, setForm] = useState<FormFields>(emptyForm);
    const [file, setFile] = useState<File | null>(null);
    const [fileInputKey, setFileInputKey] = useState(0);
    const [errors, setErrors] = useState<ValidationErrors>({});
    const [saving, setSaving] = useState(false);
    const [deleting, setDeleting] = useState<Peminjaman | null>(null);
    const [processingDelete, setProcessingDelete] = useState(false);

    const loadData = async () => {
        setLoading(true);
        try { setRecords(await http<Peminjaman[]>('/peminjaman/data')); }
        catch (e) { setMessage({ type: 'error', text: 'Gagal memuat data.' }); }
        finally { setLoading(false); }
    };

    useEffect(() => { loadData(); }, []);

    const filtered = useMemo(() => {
        const q = keyword.trim().toLowerCase();
        if (!q) return records;
        return records.filter((item) =>
            [item.nama_peminjam, item.judul_buku].some((val) => val.toLowerCase().includes(q))
        );
    }, [records, keyword]);

    const openCreate = () => {
        setEditing(null); setForm(emptyForm); setFile(null); setFileInputKey(k => k + 1); setErrors({}); setDialogOpen(true);
    };

    const openEdit = async (id: number) => {
        try {
            const data = await http<Peminjaman>(`/peminjaman/${id}/edit`);
            setEditing(data);
            setForm({
                nama_peminjam: data.nama_peminjam, judul_buku: data.judul_buku,
                tanggal_pinjam: data.tanggal_pinjam, tanggal_kembali: data.tanggal_kembali, status: data.status
            });
            setFile(null); setFileInputKey(k => k + 1); setErrors({}); setDialogOpen(true);
        } catch (e) { setMessage({ type: 'error', text: 'Data tidak ditemukan.' }); }
    };

    const handleSubmit = async (e: FormEvent) => {
        e.preventDefault(); setSaving(true); setErrors({});
        const formData = new FormData();
        Object.entries(form).forEach(([key, value]) => formData.append(key, value));
        if (file) formData.append('berkas', file);
        if (editing) formData.append('_method', 'PUT'); // Trick for Laravel routing via POST

        try {
            const url = editing ? `/peminjaman/${editing.id}` : '/peminjaman';
            const res = await http<{ success: string }>(url, { method: 'POST', body: formData });
            setDialogOpen(false); setMessage({ type: 'success', text: res.success }); loadData();
        } catch (error) {
            if (error instanceof HttpError && error.status === 422) setErrors(error.data?.errors ?? {});
            else setMessage({ type: 'error', text: 'Terjadi kesalahan sistem.' });
        } finally { setSaving(false); }
    };

    const handleDelete = async () => {
        if (!deleting) return;
        setProcessingDelete(true);
        try {
            const res = await http<{ success: string }>(`/peminjaman/${deleting.id}`, { method: 'DELETE' });
            setMessage({ type: 'success', text: res.success }); loadData();
        } catch (e) { setMessage({ type: 'error', text: 'Gagal menghapus data.' }); }
        finally { setProcessingDelete(false); setDeleting(null); }
    };

    return (
        <AppLayout breadcrumbs={[{ title: 'Peminjaman', href: '/peminjaman' }]}>
            <Head title="Peminjaman AJAX" />
            <div className="flex flex-col gap-4 p-4">
                <div className="flex justify-between items-center">
                    <h1 className="text-xl font-semibold">Catatan Peminjaman AJAX</h1>
                    <Button onClick={openCreate}><Plus /> Tambah Data</Button>
                </div>

                <AlertMessage type={message?.type ?? 'success'} message={message?.text} onClose={() => setMessage(null)} />

                <div className="relative max-w-sm">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
                    <Input value={keyword} onChange={(e) => setKeyword(e.target.value)} placeholder="Cari peminjam atau buku..." className="pl-9" />
                </div>

                <div className="overflow-x-auto rounded-xl border">
                    <table className="w-full text-sm text-left">
                        <thead className="bg-muted/50">
                            <tr>
                                <th className="px-4 py-3">Peminjam</th>
                                <th className="px-4 py-3">Buku</th>
                                <th className="px-4 py-3">Tgl Pinjam</th>
                                <th className="px-4 py-3">Tgl Kembali</th>
                                <th className="px-4 py-3">Status</th>
                                <th className="px-4 py-3">Bukti</th>
                                <th className="px-4 py-3 text-right">Aksi</th>
                            </tr>
                        </thead>
                        <tbody>
                            {loading ? (
                                <tr><td colSpan={7} className="text-center py-8"><LoaderCircle className="animate-spin mx-auto size-5" /></td></tr>
                            ) : filtered.length === 0 ? (
                                <tr><td colSpan={7} className="text-center py-8">Belum ada data peminjaman.</td></tr>
                            ) : filtered.map(item => (
                                <tr key={item.id} className="border-t">
                                    <td className="px-4 py-3 font-medium">{item.nama_peminjam}</td>
                                    <td className="px-4 py-3">{item.judul_buku}</td>
                                    <td className="px-4 py-3">{item.tanggal_pinjam}</td>
                                    <td className="px-4 py-3">{item.tanggal_kembali}</td>
                                    <td className="px-4 py-3"><Badge variant={item.status === 'Dipinjam' ? 'default' : 'secondary'}>{item.status}</Badge></td>
                                    <td className="px-4 py-3">
                                        {item.berkas_url ? (
                                            <a href={item.berkas_url} target="_blank" className="flex items-center gap-1 text-primary hover:underline">
                                                {item.nama_berkas?.endsWith('.pdf') ? <FileText size={16}/> : <FileImage size={16}/>} Buka
                                            </a>
                                        ) : '-'}
                                    </td>
                                    <td className="px-4 py-3 flex gap-2 justify-end">
                                        <Button size="sm" variant="outline" onClick={() => openEdit(item.id)}><Pencil /> Edit</Button>
                                        <Button size="sm" variant="destructive" onClick={() => setDeleting(item)}><Trash2 /> Hapus</Button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            <Dialog open={dialogOpen} onOpenChange={(open) => !saving && setDialogOpen(open)}>
                <DialogContent className="sm:max-w-lg">
                    <form onSubmit={handleSubmit} className="space-y-4">
                        <DialogHeader>
                            <DialogTitle>{editing ? 'Edit Peminjaman' : 'Catat Peminjaman Baru'}</DialogTitle>
                        </DialogHeader>

                        <div className="grid gap-2">
                            <Label>Nama Peminjam <span className="text-red-500">*</span></Label>
                            <Input value={form.nama_peminjam} onChange={e => setForm({...form, nama_peminjam: e.target.value})} />
                            <InputError message={errors.nama_peminjam?.[0]} />
                        </div>
                        <div className="grid gap-2">
                            <Label>Judul Buku <span className="text-red-500">*</span></Label>
                            <Input value={form.judul_buku} onChange={e => setForm({...form, judul_buku: e.target.value})} />
                            <InputError message={errors.judul_buku?.[0]} />
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                            <div className="grid gap-2">
                                <Label>Tgl Pinjam <span className="text-red-500">*</span></Label>
                                <Input type="date" value={form.tanggal_pinjam} onChange={e => setForm({...form, tanggal_pinjam: e.target.value})} />
                                <InputError message={errors.tanggal_pinjam?.[0]} />
                            </div>
                            <div className="grid gap-2">
                                <Label>Tgl Kembali <span className="text-red-500">*</span></Label>
                                <Input type="date" value={form.tanggal_kembali} onChange={e => setForm({...form, tanggal_kembali: e.target.value})} />
                                <InputError message={errors.tanggal_kembali?.[0]} />
                            </div>
                        </div>
                        <div className="grid gap-2">
                            <Label>Status <span className="text-red-500">*</span></Label>
                            <select value={form.status} onChange={e => setForm({...form, status: e.target.value as any})} className="h-9 rounded-md border border-input bg-transparent px-3 text-sm">
                                <option value="Dipinjam">Dipinjam</option>
                                <option value="Dikembalikan">Dikembalikan</option>
                            </select>
                            <InputError message={errors.status?.[0]} />
                        </div>
                        <div className="grid gap-2">
                            <Label>Bukti Peminjaman {!editing && <span className="text-red-500">*</span>}</Label>
                            <Input key={fileInputKey} type="file" accept=".jpg,.jpeg,.png,.pdf" onChange={e => setFile(e.target.files?.[0] ?? null)} />
                            <p className="text-xs text-muted-foreground">Format jpg/png/pdf max 2MB. {editing && "Kosongkan jika tidak ingin mengganti file."}</p>
                            <InputError message={errors.berkas?.[0]} />
                        </div>

                        <DialogFooter>
                            <Button type="button" variant="secondary" onClick={() => setDialogOpen(false)} disabled={saving}>Batal</Button>
                            <Button type="submit" disabled={saving}>{saving ? 'Menyimpan...' : 'Simpan Data'}</Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>

            <ConfirmDialog
                open={deleting !== null} description="Yakin ingin menghapus data peminjaman beserta file buktinya?"
                processing={processingDelete} onConfirm={handleDelete} onOpenChange={open => !open && setDeleting(null)}
            />
        </AppLayout>
    );
}
