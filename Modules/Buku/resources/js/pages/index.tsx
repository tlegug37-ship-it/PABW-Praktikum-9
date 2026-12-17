import { Head, Link, router } from '@inertiajs/react';
import { Pencil, Plus, Search, Trash2 } from 'lucide-react';
import { useState } from 'react';
import type { FormEvent } from 'react';
import { FlashMessage } from '@/components/alert-message';
import { ConfirmDialog } from '@/components/confirm-dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useSharedProps } from '@/hooks/use-shared-props';
import AppLayout from '@/layouts/app-layout';
import type { BreadcrumbItem } from '@/types';

type BukuRow = {
    id: number;
    judul: string;
    penulis: string;
    penerbit: string;
    tahun_terbit: number;
    stok: number;
};

type PaginationLink = { url: string | null; label: string; active: boolean };

type IndexProps = {
    bukus: {
        data: BukuRow[];
        links: PaginationLink[];
        from: number | null;
        to: number | null;
        total: number;
    };
    filters: { search: string };
};

const breadcrumbs: BreadcrumbItem[] = [{ title: 'Data Buku', href: '/buku' }];

export default function Index({ bukus, filters }: IndexProps) {
    const { isAdmin } = useSharedProps();
    const [search, setSearch] = useState(filters.search);
    const [deleting, setDeleting] = useState<BukuRow | null>(null);
    const [processing, setProcessing] = useState(false);

    const handleSearch = (e: FormEvent) => {
        e.preventDefault();
        router.get('/buku', { search }, { preserveState: true, replace: true });
    };

    const handleDelete = () => {
        if (!deleting) return;
        router.delete(`/buku/${deleting.id}`, {
            preserveScroll: true,
            onStart: () => setProcessing(true),
            onFinish: () => {
                setProcessing(false);
                setDeleting(null);
            },
        });
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Data Buku"/>
            <div className="flex flex-1 flex-col gap-4 p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                        <h1 className="text-xl font-semibold">Data Buku</h1>
                        <p className="text-sm text-muted-foreground">Total {bukus.total} judul buku.</p>
                    </div>
                    {isAdmin && (
                        <Button asChild>
                            <Link href="/buku/create"><Plus/> Tambah Buku</Link>
                        </Button>
                    )}
                </div>

                <FlashMessage/>

                <form onSubmit={handleSearch} className="flex max-w-md gap-2">
                    <Input onChange={(e) => setSearch(e.target.value)} value={search} placeholder="Cari judul, penulis, penerbit..." />
                    <Button type="submit" variant="secondary"><Search/> Cari</Button>
                </form>

                <div className="overflow-x-auto rounded-xl border">
                    <table className="w-full text-sm">
                        <thead className="bg-muted/50 text-left">
                            <tr>
                                <th className="px-4 py-3 font-medium">No</th>
                                <th className="px-4 py-3 font-medium">Judul</th>
                                <th className="px-4 py-3 font-medium">Penulis</th>
                                <th className="px-4 py-3 font-medium">Penerbit</th>
                                <th className="px-4 py-3 font-medium">Tahun</th>
                                <th className="px-4 py-3 font-medium">Stok</th>
                                {isAdmin && <th className="px-4 py-3 text-right font-medium">Aksi</th>}
                            </tr>
                        </thead>
                        <tbody>
                            {bukus.data.length === 0 && (
                                <tr>
                                    <td colSpan={isAdmin ? 7 : 6} className="px-4 py-8 text-center text-muted-foreground">
                                        Data buku tidak ditemukan.
                                    </td>
                                </tr>
                            )}
                            {bukus.data.map((item, index) => (
                                <tr key={item.id} className="border-t">
                                    <td className="px-4 py-3">{(bukus.from ?? 1) + index}</td>
                                    <td className="px-4 py-3 font-medium">{item.judul}</td>
                                    <td className="px-4 py-3">{item.penulis}</td>
                                    <td className="px-4 py-3">{item.penerbit}</td>
                                    <td className="px-4 py-3">{item.tahun_terbit}</td>
                                    <td className="px-4 py-3">{item.stok}</td>
                                    {isAdmin && (
                                        <td className="px-4 py-3">
                                            <div className="flex justify-end gap-2">
                                                <Button asChild size="sm" variant="outline">
                                                    <Link href={`/buku/${item.id}/edit`}><Pencil/> Edit</Link>
                                                </Button>
                                                <Button onClick={() => setDeleting(item)} size="sm" variant="destructive">
                                                    <Trash2/> Hapus
                                                </Button>
                                            </div>
                                        </td>
                                    )}
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
                    <p className="text-muted-foreground">
                        Menampilkan {bukus.from ?? 0}-{bukus.to ?? 0} dari {bukus.total} data
                    </p>
                    <div className="flex flex-wrap gap-1">
                        {bukus.links.map((link, i) =>
                            link.url ? (
                                <Button asChild key={i} size="sm" variant={link.active ? 'default' : 'outline'}>
                                    <Link href={link.url} preserveScroll>
                                        {link.label.replace('&laquo;', '‹').replace('&raquo;', '›')}
                                    </Link>
                                </Button>
                            ) : (
                                <Button disabled key={i} size="sm" variant="outline">
                                    {link.label.replace('&laquo;', '‹').replace('&raquo;', '›')}
                                </Button>
                            ),
                        )}
                    </div>
                </div>
            </div>

            <ConfirmDialog
                open={deleting !== null}
                title="Konfirmasi Hapus"
                description={`Yakin ingin menghapus buku "${deleting?.judul ?? ''}"?`}
                onConfirm={handleDelete}
                onOpenChange={(open) => !open && setDeleting(null)}
                processing={processing}
            />
        </AppLayout>
    );
}