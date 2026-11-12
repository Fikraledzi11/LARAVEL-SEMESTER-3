import { Head, useForm } from '@inertiajs/react';
import AppLayout from '@/layouts/app-layout';
import { BukuForm, type BukuFormData } from '../components/buku-form';
import type { FormEvent } from 'react';

export default function Create() {
    const { data, setData, post, processing, errors } = useForm<BukuFormData>({
        judul: '', penulis: '', penerbit: '', tahun_terbit: '', stok: ''
    });

    const submit = (e: FormEvent) => {
        e.preventDefault();
        post('/buku');
    };

    return (
        <AppLayout breadcrumbs={[{ title: 'Daftar Buku', href: '/buku' }, { title: 'Tambah Buku', href: '/buku/create' }]}>
            <Head title="Tambah Buku" />
            <div className="p-4">
                <h1 className="text-xl font-semibold mb-4">Tambah Data Buku</h1>
                <BukuForm data={data} errors={errors} processing={processing} submitLabel="Simpan Buku" setData={setData} onSubmit={submit} />
            </div>
        </AppLayout>
    );
}
