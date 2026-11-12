import { Head, Link, router, usePage } from '@inertiajs/react';
import { useState, FormEvent } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import AppLayout from '@/layouts/app-layout';

type Buku = { id: number; judul: string; penulis: string; penerbit: string; tahun_terbit: number; stok: number; };
type Props = { bukus: { data: Buku[]; links: any[]; from: number; to: number; total: number }; filters: { search: string } };

export default function Index({ bukus, filters }: Props) {
    const [search, setSearch] = useState(filters.search);
    const { auth } = usePage<any>().props;
    const isAdmin = auth.user.role === 'admin';

    const handleSearch = (e: FormEvent) => {
        e.preventDefault();
        router.get('/buku', { search }, { preserveState: true, replace: true });
    };

    const handleDelete = (id: number) => {
        if (confirm('Yakin ingin menghapus buku ini?')) {
            router.delete(`/buku/${id}`, { preserveScroll: true });
        }
    };

    return (
        <AppLayout breadcrumbs={[{ title: 'Daftar Buku', href: '/buku' }]}>
            <Head title="Daftar Buku" />
            <div className="flex flex-col gap-4 p-4">
                <div className="flex justify-between items-center">
                    <h1 className="text-xl font-semibold">Katalog Buku</h1>
                    {isAdmin && <Button asChild><Link href="/buku/create">Tambah Buku</Link></Button>}
                </div>

                <form onSubmit={handleSearch} className="flex gap-2 max-w-md">
                    <Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Cari judul atau penulis..." />
                    <Button type="submit" variant="secondary">Cari</Button>
                </form>

                <div className="overflow-x-auto rounded-xl border">
                    <table className="w-full text-sm text-left">
                        <thead className="bg-muted/50">
                            <tr>
                                <th className="px-4 py-3">No</th>
                                <th className="px-4 py-3">Judul</th>
                                <th className="px-4 py-3">Penulis</th>
                                <th className="px-4 py-3">Penerbit</th>
                                <th className="px-4 py-3">Tahun</th>
                                <th className="px-4 py-3">Stok</th>
                                {isAdmin && <th className="px-4 py-3 text-right">Aksi</th>}
                            </tr>
                        </thead>
                        <tbody>
                            {bukus.data.length === 0 ? (
                                <tr><td colSpan={isAdmin ? 7 : 6} className="px-4 py-8 text-center">Buku tidak ditemukan.</td></tr>
                            ) : (
                                bukus.data.map((buku, i) => (
                                    <tr key={buku.id} className="border-t">
                                        <td className="px-4 py-3">{(bukus.from || 0) + i}</td>
                                        <td className="px-4 py-3 font-medium">{buku.judul}</td>
                                        <td className="px-4 py-3">{buku.penulis}</td>
                                        <td className="px-4 py-3">{buku.penerbit}</td>
                                        <td className="px-4 py-3">{buku.tahun_terbit}</td>
                                        <td className="px-4 py-3">{buku.stok}</td>
                                        {isAdmin && (
                                            <td className="px-4 py-3 flex gap-2 justify-end">
                                                <Button asChild size="sm" variant="outline"><Link href={`/buku/${buku.id}/edit`}>Edit</Link></Button>
                                                <Button size="sm" variant="destructive" onClick={() => handleDelete(buku.id)}>Hapus</Button>
                                            </td>
                                        )}
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>

                <div className="flex gap-1 flex-wrap">
                    {bukus.links.map((link, i) => (
                        link.url ?
                        <Button key={i} asChild size="sm" variant={link.active ? 'default' : 'outline'}>
                            <Link href={link.url} preserveScroll dangerouslySetInnerHTML={{ __html: link.label }} />
                        </Button>
                        : <Button key={i} size="sm" variant="outline" disabled dangerouslySetInnerHTML={{ __html: link.label }} />
                    ))}
                </div>
            </div>
        </AppLayout>
    );
}
