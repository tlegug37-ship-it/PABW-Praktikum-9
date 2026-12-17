import { Link } from '@inertiajs/react';
import type { FormEvent } from 'react';
import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

export type BukuFormData = {
    judul: string;
    penulis: string;
    penerbit: string;
    tahun_terbit: string;
    stok: string;
};

type Props = {
    data: BukuFormData;
    errors: Partial<Record<keyof BukuFormData, string>>;
    processing: boolean;
    submitLabel: string;
    setData: (key: keyof BukuFormData, value: string) => void;
    onSubmit: (event: FormEvent) => void;
};

export function BukuForm({ data, errors, processing, submitLabel, setData, onSubmit }: Props) {
    return (
        <form onSubmit={onSubmit} noValidate className="max-w-xl space-y-4 rounded-xl border p-6">
            <div className="grid gap-2">
                <Label htmlFor="judul">Judul Buku *</Label>
                <Input id="judul" onChange={(e) => setData('judul', e.target.value)} value={data.judul} autoFocus />
                <InputError message={errors.judul}/>
            </div>
            <div className="grid gap-2">
                <Label htmlFor="penulis">Penulis *</Label>
                <Input id="penulis" onChange={(e) => setData('penulis', e.target.value)} value={data.penulis} />
                <InputError message={errors.penulis}/>
            </div>
            <div className="grid gap-2">
                <Label htmlFor="penerbit">Penerbit *</Label>
                <Input id="penerbit" onChange={(e) => setData('penerbit', e.target.value)} value={data.penerbit} />
                <InputError message={errors.penerbit}/>
            </div>
            <div className="grid grid-cols-2 gap-4">
                <div className="grid gap-2">
                    <Label htmlFor="tahun_terbit">Tahun Terbit *</Label>
                    <Input id="tahun_terbit" onChange={(e) => setData('tahun_terbit', e.target.value)} type="number" value={data.tahun_terbit} />
                    <InputError message={errors.tahun_terbit}/>
                </div>
                <div className="grid gap-2">
                    <Label htmlFor="stok">Stok *</Label>
                    <Input id="stok" onChange={(e) => setData('stok', e.target.value)} type="number" value={data.stok} />
                    <InputError message={errors.stok}/>
                </div>
            </div>
            <div className="flex gap-2">
                <Button disabled={processing} type="submit">
                    {processing ? 'Menyimpan...' : submitLabel}
                </Button>
                <Button asChild variant="secondary">
                    <Link href="/buku">Batal</Link>
                </Button>
            </div>
        </form>
    );
}