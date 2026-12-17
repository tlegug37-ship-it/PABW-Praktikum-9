import { Head } from '@inertiajs/react';
import { FileImage, FileText, LoaderCircle, Pencil, Plus, Search, Trash2 } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import type { ChangeEvent, FormEvent } from 'react';
import { AlertMessage } from '@/components/alert-message';
import { ConfirmDialog } from '@/components/confirm-dialog';
import InputError from '@/components/input-error';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import AppLayout from '@/layouts/app-layout';
import { http, HttpError } from '@/lib/http';
import type { ValidationErrors } from '@/lib/http';
import type { BreadcrumbItem } from '@/types';

type Peminjaman = {
    id: number;
    nama_peminjam: string;
    judul_buku: string;
    tanggal_pinjam: string;
    tanggal_kembali: string;
    status: 'Dipinjam' | 'Dikembalikan';
    berkas: string | null;
    nama_berkas: string | null;
    berkas_url: string | null;
};

type FormFields = Pick<
    Peminjaman,
    'nama_peminjam' | 'judul_buku' | 'tanggal_pinjam' | 'tanggal_kembali' | 'status'
>;

const emptyForm: FormFields = {
    nama_peminjam: '',
    judul_buku: '',
    tanggal_pinjam: '',
    tanggal_kembali: '',
    status: 'Dipinjam',
};

const breadcrumbs: BreadcrumbItem[] = [{ title: 'Peminjaman', href: '/peminjaman' }];

function FileLink({ url, name }: { url: string | null; name: string | null }) {
    if (!url) return <span className="text-muted-foreground">-</span>;
    const Icon = name?.toLowerCase().endsWith('.pdf') ? FileText : FileImage;
    return (
        <a href={url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-primary hover:underline">
            <Icon className="size-4"/> {name ?? 'Lihat bukti'}
        </a>
    );
}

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
        try {
            setRecords(await http<Peminjaman[]>('/peminjaman/data'));
        } catch {
            setMessage({ type: 'error', text: 'Gagal memuat data peminjaman.' });
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadData();
    }, []);

    const filtered = useMemo(() => {
        const q = keyword.trim().toLowerCase();
        if (!q) return records;
        return records.filter((item) =>
            [item.nama_peminjam, item.judul_buku, item.status].some((v) => v.toLowerCase().includes(q)),
        );
    }, [records, keyword]);

    const openCreate = () => {
        setEditing(null);
        setForm(emptyForm);
        setFile(null);
        setFileInputKey((k) => k + 1);
        setErrors({});
        setDialogOpen(true);
    };

    const openEdit = async (id: number) => {
        try {
            const data = await http<Peminjaman>(`/peminjaman/${id}/edit`);
            setEditing(data);
            setForm({
                nama_peminjam: data.nama_peminjam,
                judul_buku: data.judul_buku,
                tanggal_pinjam: data.tanggal_pinjam,
                tanggal_kembali: data.tanggal_kembali,
                status: data.status,
            });
            setFile(null);
            setFileInputKey((k) => k + 1);
            setErrors({});
            setDialogOpen(true);
        } catch {
            setMessage({ type: 'error', text: 'Data tidak ditemukan.' });
        }
    };

    const handleChange = (e: ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        setForm({ ...form, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e: FormEvent) => {
        e.preventDefault();
        setSaving(true);
        setErrors({});

        const formData = new FormData();
        Object.entries(form).forEach(([k, v]) => formData.append(k, v));
        if (file) formData.append('berkas', file);
        if (editing) formData.append('_method', 'PUT');

        try {
            const url = editing ? `/peminjaman/${editing.id}` : '/peminjaman';
            const res = await http<{ success: string }>(url, { method: 'POST', body: formData });
            setDialogOpen(false);
            setMessage({ type: 'success', text: res.success });
            await loadData();
        } catch (err) {
            if (err instanceof HttpError && err.status === 422) {
                setErrors(err.data?.errors ?? {});
            } else {
                setMessage({ type: 'error', text: 'Terjadi kesalahan, silakan coba lagi.' });
            }
        } finally {
            setSaving(false);
        }
    };

    const handleDelete = async () => {
        if (!deleting) return;
        setProcessingDelete(true);
        try {
            const res = await http<{ success: string }>(`/peminjaman/${deleting.id}`, { method: 'DELETE' });
            setMessage({ type: 'success', text: res.success });
            await loadData();
        } catch {
            setMessage({ type: 'error', text: 'Gagal menghapus data.' });
        } finally {
            setProcessingDelete(false);
            setDeleting(null);
        }
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Peminjaman"/>
            <div className="flex flex-1 flex-col gap-4 p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                        <h1 className="flex items-center gap-2 text-xl font-semibold">
                            Data Peminjaman <Badge variant="secondary">{records.length}</Badge>
                        </h1>
                        <p className="text-sm text-muted-foreground">Seluruh operasi berjalan dengan AJAX tanpa reload halaman.</p>
                    </div>
                    <Button onClick={openCreate}><Plus/> Tambah Peminjaman</Button>
                </div>

                {message && (
                    <AlertMessage
                        message={message.text}
                        onClose={() => setMessage(null)}
                        type={message.type}
                    />
                )}

                <div className="relative max-w-sm">
                    <Search className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"/>
                    <Input onChange={(e) => setKeyword(e.target.value)} value={keyword} placeholder="Cari peminjam, buku, status..." className="pl-9" />
                </div>

                <div className="overflow-x-auto rounded-xl border">
                    <table className="w-full text-sm">
                        <thead className="bg-muted/50 text-left">
                            <tr>
                                <th className="px-4 py-3 font-medium">No</th>
                                <th className="px-4 py-3 font-medium">Peminjam</th>
                                <th className="px-4 py-3 font-medium">Judul Buku</th>
                                <th className="px-4 py-3 font-medium">Tgl Pinjam</th>
                                <th className="px-4 py-3 font-medium">Tgl Kembali</th>
                                <th className="px-4 py-3 font-medium">Status</th>
                                <th className="px-4 py-3 font-medium">Bukti</th>
                                <th className="px-4 py-3 text-right font-medium">Aksi</th>
                            </tr>
                        </thead>
                        <tbody>
                            {loading && (
                                <tr><td colSpan={8} className="px-4 py-8 text-center"><LoaderCircle className="mx-auto size-5 animate-spin"/></td></tr>
                            )}
                            {!loading && filtered.length === 0 && (
                                <tr><td colSpan={8} className="px-4 py-8 text-center text-muted-foreground">Belum ada data peminjaman.</td></tr>
                            )}
                            {!loading && filtered.map((item, idx) => (
                                <tr key={item.id} className="border-t">
                                    <td className="px-4 py-3">{idx + 1}</td>
                                    <td className="px-4 py-3 font-medium">{item.nama_peminjam}</td>
                                    <td className="px-4 py-3">{item.judul_buku}</td>
                                    <td className="px-4 py-3">{item.tanggal_pinjam}</td>
                                    <td className="px-4 py-3">{item.tanggal_kembali}</td>
                                    <td className="px-4 py-3">
                                        <Badge variant={item.status === 'Dikembalikan' ? 'default' : 'secondary'}>{item.status}</Badge>
                                    </td>
                                    <td className="px-4 py-3"><FileLink name={item.nama_berkas} url={item.berkas_url}/></td>
                                    <td className="px-4 py-3">
                                        <div className="flex justify-end gap-2">
                                            <Button onClick={() => openEdit(item.id)} size="sm" variant="outline"><Pencil/> Edit</Button>
                                            <Button onClick={() => setDeleting(item)} size="sm" variant="destructive"><Trash2/> Hapus</Button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            <Dialog onOpenChange={(open) => !saving && setDialogOpen(open)} open={dialogOpen}>
                <DialogContent className="sm:max-w-lg">
                    <form onSubmit={handleSubmit} noValidate className="space-y-4">
                        <DialogHeader>
                            <DialogTitle>{editing ? 'Edit Peminjaman' : 'Tambah Peminjaman'}</DialogTitle>
                            <DialogDescription>Lengkapi data peminjaman dan unggah bukti.</DialogDescription>
                        </DialogHeader>

                        <div className="grid gap-2">
                            <Label htmlFor="nama_peminjam">Nama Peminjam *</Label>
                            <Input id="nama_peminjam" name="nama_peminjam" onChange={handleChange} value={form.nama_peminjam}/>
                            <InputError message={errors.nama_peminjam?.[0]}/>
                        </div>

                        <div className="grid gap-2">
                            <Label htmlFor="judul_buku">Judul Buku *</Label>
                            <Input id="judul_buku" name="judul_buku" onChange={handleChange} value={form.judul_buku}/>
                            <InputError message={errors.judul_buku?.[0]}/>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div className="grid gap-2">
                                <Label htmlFor="tanggal_pinjam">Tanggal Pinjam *</Label>
                                <Input id="tanggal_pinjam" name="tanggal_pinjam" onChange={handleChange} type="date" value={form.tanggal_pinjam}/>
                                <InputError message={errors.tanggal_pinjam?.[0]}/>
                            </div>
                            <div className="grid gap-2">
                                <Label htmlFor="tanggal_kembali">Tanggal Kembali *</Label>
                                <Input id="tanggal_kembali" name="tanggal_kembali" onChange={handleChange} type="date" value={form.tanggal_kembali}/>
                                <InputError message={errors.tanggal_kembali?.[0]}/>
                            </div>
                        </div>

                        <div className="grid gap-2">
                            <Label htmlFor="status">Status *</Label>
                            <select
                                id="status"
                                name="status"
                                value={form.status}
                                onChange={handleChange}
                                className="h-9 rounded-md border border-input bg-transparent px-3 text-sm"
                            >
                                <option value="Dipinjam">Dipinjam</option>
                                <option value="Dikembalikan">Dikembalikan</option>
                            </select>
                            <InputError message={errors.status?.[0]}/>
                        </div>

                        <div className="grid gap-2">
                            <Label htmlFor="berkas">Bukti Peminjaman {!editing && '*'}</Label>
                            <Input accept=".jpg,.jpeg,.png,.pdf" id="berkas" key={fileInputKey} onChange={(e) => setFile(e.target.files?.[0] ?? null)} type="file" />
                            <p className="text-xs text-muted-foreground">
                                Format jpg, jpeg, png, atau pdf (maks 2 MB). {editing && 'Kosongkan jika tidak mengganti file.'}
                            </p>
                            {editing?.berkas_url && (
                                <p className="text-xs">Berkas saat ini: <FileLink name={editing.nama_berkas} url={editing.berkas_url}/></p>
                            )}
                            <InputError message={errors.berkas?.[0]}/>
                        </div>

                        <DialogFooter className="gap-2">
                            <Button onClick={() => setDialogOpen(false)} type="button" variant="secondary" disabled={saving}>Batal</Button>
                            <Button disabled={saving} type="submit">
                                {saving && <LoaderCircle className="animate-spin"/>}
                                {saving ? 'Menyimpan...' : 'Simpan'}
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>

            <ConfirmDialog
                open={deleting !== null}
                title="Konfirmasi Hapus"
                description={`Yakin ingin menghapus peminjaman atas nama "${deleting?.nama_peminjam ?? ''}" beserta data berkasnya?`}
                onConfirm={handleDelete}
                onOpenChange={(open) => !open && setDeleting(null)}
                processing={processingDelete}
            />
        </AppLayout>
    );
}