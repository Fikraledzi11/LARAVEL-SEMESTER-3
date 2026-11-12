import { Head, useForm } from '@inertiajs/react';
import AppLayout from '@/layouts/app-layout';
import { BukuForm, type BukuFormData } from '../components/buku-form';
import type { FormEvent } from 'react';

export default function Edit({ buku }: { buku: any }) {
    const { data, setData, put, processing, errors } = useForm<BukuFormData>({
        judul: buku.judul, penulis: buku.penulis, penerbit: buku.penerbit, tahun_terbit: String(buku.tahun_terbit), stok: String(buku.stok)
    });

    const submit = (e: FormEvent) => {
        e.preventDefault();
        put(`/buku/${buku.id}`);
    };

    return (
        <AppLayout breadcrumbs={[{ title: 'Daftar Buku', href: '/buku' }, { title: 'Edit Buku', href: `/buku/${buku.id}/edit` }]}>
            <Head title="Edit Buku" />
            <div className="p-4">
                <h1 className="text-xl font-semibold mb-4">Edit Data Buku</h1>
                <BukuForm data={data} errors={errors} processing={processing} submitLabel="Simpan Perubahan" setData={setData} onSubmit={submit} />
            </div>
        </AppLayout>
    );
}
