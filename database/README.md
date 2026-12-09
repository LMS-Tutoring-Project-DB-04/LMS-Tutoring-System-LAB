# LMS Tutoring Database (PostgreSQL)

## Isi folder

| File | Isi | Bisa dijalankan ulang? |
|---|---|---|
| `00_reset.sql` | Menghapus semua objek proyek (**menghapus data**) | Ya |
| `01_schema.sql` | Tabel dan index | Tidak (jalankan `00_reset.sql` dulu) |
| `02_seed.sql` | Data contoh | Tidak (jalankan `00_reset.sql` dulu) |
| `03_views.sql` | View | Ya |
| `04_functions.sql` | Function dan procedure (termasuk CRUD) | Ya |
| `05_triggers.sql` | Trigger | Ya |
| `99_tests.sql` | Skrip uji, otomatis di-rollback | Ya |
| `run_all.sql` | Menjalankan 01 sampai 05 (khusus psql) | Tidak |

## Urutan menjalankan

1. `01_schema.sql`
2. `02_seed.sql`
3. `03_views.sql`
4. `04_functions.sql`
5. `05_triggers.sql`
6. `99_tests.sql` (opsional, untuk memastikan semuanya benar)

Urutan 02 sebelum 05 itu penting. Trigger absensi menolak status `Present`/`Late` tanpa
`check_in_time`, sedangkan data absensi lama (A0001 sampai A0003) belum memenuhi aturan itu.
Kalau trigger dipasang lebih dulu, seed gagal masuk.

## Cara menjalankan

**pgAdmin:** buka Query Tool pada database tujuan, klik ikon folder (Open File), pilih file, lalu `F5`.
Ulangi untuk tiap file sesuai urutan. Pesan hasil tes muncul di tab Messages.

**psql / terminal (dari dalam folder ini):**

```
psql -U postgres -d nama_database -f run_all.sql
psql -U postgres -d nama_database -f 99_tests.sql
```

## Bangun ulang dari nol

Jalankan `00_reset.sql`, lalu 01 sampai 05. Setelah itu jalankan `99_tests.sql`.

## Aturan kerja

- Ubah struktur lewat file di folder ini, bukan lewat klik di pgAdmin. Perubahan lewat klik
  tidak masuk ke file, sehingga file dan database lama-lama berbeda.
- Setelah merevisi, bangun ulang database dari nol dan jalankan `99_tests.sql`.
  Kalau lulus, file-file ini benar-benar mewakili databasenya.
- Revisi di bagian tabel, ubah `01_schema.sql`. Revisi aturan, ubah `05_triggers.sql`.
  Revisi CRUD atau laporan, ubah `04_functions.sql` atau `03_views.sql`.
- Tabel baru yang butuh data awal juga perlu ditambahkan ke `02_seed.sql`
  dan ke daftar tabel di `00_reset.sql`.
