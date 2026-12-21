# Backend Requirements

What the Griyaku backend must provide, split by **Feature 1** and **Feature 2** so each developer can own their part.

- **Source:** *Property Renting Web App* brief (Purwadhika final project). Requirement lines in *italics* are quoted word for word from the brief, because they are what gets scored.
- **Backend needs** lines are our interpretation for the API.
- Frontend structure and ownership: see [conventions.md](conventions.md).

---

## Ownership

| | Developer A: Feature 1 | Developer B: Feature 2 |
|---|---|---|
| Scored parts | Landing Page (10), Auth & Profiles (40), Property Management (40), Mentor (10) | User Transaction (35), Tenant Transaction (25), Review (15), Report & Analysis (15), Mentor (10) |
| Domains | `auth`, `profile`, `properties`, `categories`, `rooms`, `peak-rates` | `orders` (incl. payments), `reviews`, `reports` |

**Shared (agree before changing):** the database schema for `rooms`, availability and pricing. Feature 2 relies on Feature 1's price and availability logic to create orders, and Feature 1's catalog hides rooms that Feature 2 has booked.

---

## Applies to both features (Standardization, checked by the judges)

**Validation**
- *Semua input dari user harus divalidasi (client dan server)*
- *Untuk input yang berupa file (bisa juga gambar), harus divalidasi extensionnya dan juga ukuran file yang bisa diterima*
- *Semua proses yang krusial, harus ada approval dari user terlebih dahulu sebelum di proses (misalkan hapus data tertentu)*

**Pagination, Filtering and Sorting**
- *Semua tampilan dalam bentuk list (misalnya product list, order list atau user list) harus menggunakan pagination, filter dan sort. Semuanya diproses di server (tidak diperbolehkan untuk diproses di client)*

**Backend**
- *Penggunaan method rest api yang sesuai dengan kaidah nya*
- *Terapkan authorization pada api yang hanya bisa diakses oleh user tertentu*

**Clean Code**
- *Dalam setiap file, maksimal baris code adalah 200 baris.*
- *Penggunaan log yang tidak terpakai harus dibersihkan sebelum masuk ke production*
- *Penggunaan code yang tidak terpakai harus dibersihkan*
- *Penulisan function maksimal 15 baris, jika lebih harus di re-factor*

**Key points (general)**
- *User tidak bisa melihat halaman tenant*
- *Setiap tenant hanya bisa melihat informasi terhadap tempat yang dia sewakan saja.*

**Backend needs (shared conventions to agree on once)**
- REST resource naming (`GET /properties`, `POST /orders/:id/payment-proof`), correct HTTP methods and status codes.
- Same list query params everywhere, e.g. `?page=&limit=&sortBy=&order=asc|desc&<filters>`, and a response like `{ data: [], meta: { page, limit, total, totalPages } }`.
- Same error shape everywhere, e.g. `{ message, errors? }`.
- Role check (`user` / `tenant`) **and** ownership check (a tenant only touches their own properties and orders) on every protected endpoint.
- Server-side validation of every request body and every upload.

---

## Feature 1 (Developer A)

### 1.1 Homepage / Landing Page (10 points)

*Requirement:*
- *Navigation bar : berisikan menu-menu utama dari aplikasi yang akan dibuat.*
- *Hero section : berisikan informasi umum atau promosi dalam bentuk carousel*
- *Property list : menampilkan list properti yang tersedia*
  - *Form kota destinasi dan tanggal berangkat serta durasi*
  - *Form destinasi berupa dropdown*
  - *Pemilihan tanggal menggunakan kalender*
- *Footer : berisikan informasi tambahan dari aplikasi yang dibuat.*
- (From the User section) *User diharuskan memilih kota destinasi tujuan, tanggal perkiraan menginap dan durasi nya, dan jumlah orang yang akan menginap terlebih dahulu pada landing page.*

**Backend needs**
- `GET /cities` (or `/destinations`): list for the destination dropdown. The brief suggests *OpenCage atau free API lainnya* for geolocation by province and city.
- A property list endpoint that accepts city, check-in date, duration (or check-out) and number of guests (see 1.3).
- Optional: an endpoint for hero carousel promos, or keep them static on the frontend.

### 1.2 User / Tenant Authentication and Profiles (40 points)

*All of the following must be implemented for both user and tenant, with separate menus.*

**User Authorization**
- *User dan tenant yang belum terdaftar dan terverifikasi, akan di-redirect ke homepage ketika akses halaman yang seharusnya tidak diperbolehkan untuk diakses (contohnya halaman profil)*
- *Untuk fitur tertentu yang tidak bisa digunakan maka akan disabled*
- *Muncul keterangan atau notifikasi bahwa user belum terdaftar atau belum terverifikasi*
- *Masing masing jenis user memiliki akses yang berbeda satu sama lainnya. Contoh misalnya ketika sebuah akun didaftarkan untuk menjadi tenant, maka dia tidak bisa mengakses fitur fitur yang ada pada user biasa, dan begitu juga sebaliknya*

**User Registration**
- *User dan tenant dapat melakukan registrasi pada aplikasi*
- *Halaman untuk registrasi kedua jenis user ini akan berbeda karena pastinya akan ada perbedaan data yang harus disubmit*
- *Proses registrasi bisa menggunakan email dan menggunakan social login (google / fb / twitter dll)*
- *User tidak dapat menggunakan email yang sudah terdaftar*
- *Untuk registrasi menggunakan email, tidak perlu untuk memasukan password pada tahap ini*
- *Untuk registrasi menggunakan email, user akan dikirimkan email untuk dapat memverifikasi data dan juga memasukan password*

**Email Verification and Set Password**
- *Setelah proses registrasi, terdapat proses verifikasi user yang dikirimkan melalui email*
- *Verifikasi hanya boleh dilakukan sekali dan memiliki batas waktu maksimal satu jam setelah email dikirim.*
- *Pada halaman verifikasi, disediakan juga sebuah form untuk memasukan password*
- *Proses verifikasi dilakukan bersamaan dengan memasukan password*
- *Password harus di enkripsi di database*
- *User akan diminta untuk login kembali setelah proses verifikasi selesai*
- *User yang belum terverifikasi tidak bisa membuat pesanan*
- *User dapat memverifikasi ulang email, jika statusnya belum terverifikasi*

**User Login**
- *User dapat login ke dalam aplikasi menggunakan email dan password atau social login*
- *Halaman untuk login kedua user akan berbeda.*
- *Setelah login maka masing masing akan diarahkan ke masing masing halaman sesuai dengan jenisnya.*

**Reset Password**
- *User dapat mereset password mereka melalui fitur reset password*
- *Pada saat di-submit, akan dikirimkan email untuk memproses reset password*
- *Reset password hanya boleh dilakukan sekali per request*
- *Terdapat dua halaman : Reset Password → untuk mengisi data email yang akan direset dan proses pengiriman link reset password ke email yang sesuai; Confirm Reset Password → untuk mengkonfirmasi reset password serta memasukan password yang baru*
- *Fitur ini hanya dapat digunakan untuk user yang melakukan registrasi menggunakan email dan password (bukan social login)*

**User Profile**
- *User dapat melihat detail profil mereka.*
- *User dapat memperbarui data personal, termasuk password dan juga foto profil.*
- *Validasi terhadap foto yang diupload, ekstensi yang diperbolehkan hanya .jpg, .jpeg, .png dan .gif dan juga maksimum ukurannya adalah 1MB.*
- *User dapat memperbarui email, tetapi wajib untuk diverifikasi ulang*
- *User dapat memverifikasi ulang email, jika statusnya belum terverifikasi*

**Backend needs**
- Account fields: `role` (`user` / `tenant`), `isVerified`, `provider` (`email` / `google` / …), hashed `password` (nullable until verified), tenant-specific registration fields.
- Endpoints (separate per role where the brief says separate pages):
  - `POST /auth/register` with role: email only, no password; reject duplicate email (409).
  - `POST /auth/verify`: token + password; token single-use, expires 1 hour after sending.
  - `POST /auth/resend-verification`.
  - `POST /auth/login`: email + password, returns token + user with `role`; must reject a login on the wrong role's page.
  - `POST /auth/social`: social login (e.g. Google).
  - `POST /auth/reset-password` and `POST /auth/reset-password/confirm`: token single-use; refused for social-login accounts.
  - `GET /me`, `PATCH /me`, `PATCH /me/password`, `PATCH /me/avatar` (jpg/jpeg/png/gif, max 1MB), `PATCH /me/email` (sets `isVerified=false` and sends a new verification email).
- Email sending (verification, reset password).
- Return `401` for a missing or expired token and `403` for the wrong role or unverified account.

### 1.3 Property Management (40 points)

*Tenant dapat membuat, memperbarui ataupun menghapus properti, tenant juga bisa mengatur tanggal tertentu untuk menaikkan harga. Harga properti yang diakses user adalah harga menyesuaikan tanggal tertentu yang sudah diatur tenant.*

**Property Catalog & Search**
- *User dapat melihat daftar properti yang ada pada aplikasi berdasarkan form filter pada landing page. Properti yang ditampilkan hanya jika property tersebut masih belum disewa oleh seseorang.*
- *Price yang muncul pada suatu property merupakan price dari sebuah room yang available dengan harga terendah.*
- *Didalam property list harus ada : Pagination; Filter by : property name, category; Sort by : name and price (asc - des); Server side processing*

**Property Detail**
- *Halaman detail informasi tentang sebuah properti*
- *Dapat menampilkan jenis room dari sebuah properti yang dipilih*
- *User dapat melihat dan memilih tanggal lain melalui kalender. Pada kalender tersebut user juga dapat melihat perbandingan harga di setiap tanggalnya paling kurang dalam satu bulan yang ditampilkan pada kalender tersebut.*

**Property Category Management**
- *Tenant dapat membuat, mengupdate dan menghapus data property category*

**Property Management**
- *Tenant dapat melihat daftar properti yang mereka sewakan dengan detail jenis room di dalamnya*
- *Tenant dapat membuat, mengupdate dan menghapus data property and room*
- *Field yang wajib ada : Name; Category → Based on property category; Description; Picture; Room*
- (From the Tenant section) *Tenant dapat menentukan harga untuk tempat penginapan yang mereka sewakan beserta detail lokasi, jumlah orang yang dapat ditampung serta harga pada tanggal tanggal tertentu.*

**Room Management**
- *Satu properti bisa memiliki beberapa jenis room yang dapat disewakan*
- *Field wajib: Room type or name; Price; Description*

**Room Availability and Peak Season Rate**
- *Tenant dapat menentukan tanggal tanggal tertentu dimana room dapat disewakan atau tidak*
- *Tenant dapat menentukan tanggal-tanggal tertentu yang terdapat kenaikan harga (misal: libur panjang, tanggal merah, etc)*

**Peak Season Rate Management**
- *Tenant dapat menaikan harga pada tanggal tanggal tertentu (long weekend, public holiday, etc)*
- *Perubahan harga dapat menggunakan nominal atau pun persentase*
- *Penyesuaian harga dapat dilakukan secara keseluruhan tanggal yang di set, atau bisa pada tanggal tertentu saja*

**Backend needs**
- Data model: `Property` (tenant, category, name, description, pictures, address/city/coordinates) → many `Room` (name/type, base price, description, capacity) → `RoomAvailability` (blocked dates) and `PeakRate` (date range, type `nominal` / `percentage`, value).
- **Price rule (shared core logic):** price for a date = room base price adjusted by the matching peak rate (nominal or percentage). Put it in one shared service, because orders (Feature 2) must use the same calculation.
- **Availability rule:** a room is unavailable on a date if the tenant blocked it **or** an active order (not cancelled) covers it.
- Public:
  - `GET /properties`: filters city, dates, guests, name, category; sort name/price asc/desc; paginated; price = cheapest available room; leaves out properties with no available room.
  - `GET /properties/:id`: detail with its rooms.
  - `GET /properties/:id/calendar?month=YYYY-MM` (or per room): price and availability for each day, at least one month.
- Tenant (owner only):
  - CRUD `/tenant/categories`
  - CRUD `/tenant/properties` (paginated list with rooms)
  - CRUD `/tenant/properties/:id/rooms`
  - CRUD for room availability (blocked dates)
  - CRUD for peak rates (date range or single dates)
- Picture upload validation (extension + size; the limit is not stated, so use the same as the profile photo unless agreed otherwise).

### 1.4 Mentor Evaluation (10 points)
*Kerapian tampilan UI, Komunikasi dengan anggota team, Inisiatif, Pengembangan fitur.* (Not an API requirement.)

---

## Feature 2 (Developer B)

### Order statuses (from the brief)
- *Menunggu Pembayaran*: *Status ketika user pertama kali membuat pesanan. Pada tahap ini user harus melakukan pembayaran dan mengupload bukti bayar terlebih dahulu.*
- *Menunggu Konfirmasi Pembayaran*: *Tenant dapat mengecek dan mengkonfirmasi pembayaran yang dilakukan oleh user, kemudian mengubah statusnya menjadi "Dikonfirmasi"*
- *Dibatalkan*: *Status ini akan muncul ketika user membatalkan pesanan (hanya boleh sebelum pembayaran) atau ketika tenant membatalkan pesanan (untuk pembayaran yang sudah diterima, akan dikembalikan di luar sistem)*
- *Tidak menutup kemungkinan untuk menyesuaikan status pesanannya masing masing.*

**Suggested status enum:** `WAITING_PAYMENT` → `WAITING_CONFIRMATION` → `CONFIRMED` (the brief also calls this "Diproses") → `COMPLETED` (after check-out, which enables reviews). Plus `CANCELLED` and, optionally, `EXPIRED` (cancelled automatically).

### 2.1 User Transaction Process (35 points)

*User dapat melanjutkan ke proses transaksi setelah memilih properti dan kamar yang sesuai, di dalam proses transaksi user mengupload bukti pembayaran transaksi. User juga dapat melihat riwayat transaksi yang pernah dilakukan.*

**Room Reservation**
- *User dapat membuat pesanan baru berdasarkan tempat penginapan yang dipilih, dan berdasarkan ketersediaan room pada tanggal yang dipilih maupun durasi yang ditentukan.*
- *Pesanan yang baru dibuat, belum bisa diproses oleh tenant sebelum dilakukan upload bukti pembayaran*
- *Pesanan yang baru dibuat, bisa diproses secara otomatis jika pembayaran dilakukan melalui payment gateway*
- (From the User section) *User diwajibkan untuk melakukan registrasi dan login pada aplikasi jika ingin melakukan pemesanan.*

**Upload Payment Proof**
- *Untuk metode pembayaran secara transfer manual, user dapat mengupload bukti bayar untuk dapat melanjutkan proses*
- *Terdapat batasan waktu untuk melakukan upload bukti pembayaran yaitu sekitar 1 jam. Jika user belum upload bukti pembayaran, maka proses booking akan secara otomatis dibatalkan.*
- *Validasi terhadap gambar yang diupload, ekstensi yang diperbolehkan hanya .jpg atau .png*
- *Validasi max size 1MB*

**Order List**
- *User dapat melihat daftar pesanan yang sedang berlangsung maupun yang sudah selesai (sesuai dengan status pesanan yang tersedia)*
- *User dapat mencari pesanan berdasarkan tanggal dan no order*

**Cancel Order**
- *User hanya dapat membatalkan pesanan sebelum user melakukan upload bukti bayar*
- *Proses cancel order dapat terjadi apabila user tidak melakukan pembayaran sesuai tenggat waktu yang diberikan secara otomatis*

**Backend needs**
- `POST /orders` (user role, **verified only**): room, check-in, check-out/duration, guests. Recheck availability and calculate the total **on the server** with the shared price service; never trust a price sent by the client. Prevent double booking (use a transaction or lock).
- Generate an order number. Save `expiresAt` (payment deadline).
- `POST /orders/:id/payment-proof`: jpg/png only, max 1MB; status → `WAITING_CONFIRMATION`.
- Optional: payment gateway (e.g. Midtrans) with a webhook that confirms the order automatically.
- `GET /orders`: own orders only; paginated; filter by status, date and order number; sortable.
- `GET /orders/:id`.
- `PATCH /orders/:id/cancel`: only while `WAITING_PAYMENT` and no proof uploaded.
- **Scheduled job:** cancels unpaid orders after the deadline and frees the room.

### 2.2 Tenant Transaction Management (25 points)

*Tenant dapat menyetujui atau menolak bukti transaksi yang user kirim sebelumnya, transaksi yang bisa di konfirmasi hanya transaksi yang ada di properti yang tenant miliki sendiri. Apabila tenant menyetujui transaksi tersebut, sistem otomatis mengirim detail kamar dan transaksi ke email penyewa.*

**Order List**
- *Tenant dapat melihat daftar pesanan yang dibedakan berdasarkan status pemesanan*

**Confirm Payment (Manual Transfer)**
- *Tenant dapat mengkonfirmasi bukti pembayaran user*
- *Apabila ditolak, maka status pesanan akan kembali ke Menunggu Pembayaran*
- *Apabila diterima, maka status pesanan akan berubah menjadi Diproses*
- *Ada notifikasi ke user saat pembayaran diterima*

**Order Reminder**
- *Tenant dapat mengirimkan email secara otomatis, setelah pembayaran user terkonfirmasi*
- *Isi dari email tersebut berupa detail pemesanan user, dan tata cara penggunaan dan aturan dalam penggunaan properti tersebut.*
- *H-1 pada tanggal sewa transaksi yang dibuat seorang user, akan diberikan email sebagai bentuk pengingat untuk melakukan check-in. Email dikirimkan secara otomatis melalui sistem.*

**Cancel User Order**
- *Tenant hanya dapat membatalkan pesanan, ketika status bukti pembayaran belum di upload*
- *Ada pop-up konfirmasi ke tenant sebelum proses dilanjutkan*

**Backend needs**
- `GET /tenant/orders`: only orders for the tenant's own properties; paginated; filter by status; sortable.
- `PATCH /tenant/orders/:id/confirm` → `CONFIRMED`, then send the confirmation email (booking details + property rules and usage instructions) and notify the user.
- `PATCH /tenant/orders/:id/reject` → back to `WAITING_PAYMENT` (decide whether the payment deadline restarts).
- `PATCH /tenant/orders/:id/cancel`: only while no proof is uploaded.
- **Scheduled job:** sends a check-in reminder email one day before check-in (H-1).
- Property rules and usage instructions must be stored somewhere (a property field, owned by Feature 1, so agree on it).

### 2.3 Review (15 points)

*User bisa memberikan review ke properti yang telah dia sewa sebelumnya.*
- *Setelah tanggal check-out, user dapat memberikan review berupa komentar pada properti tersebut. Review hanya bisa diberikan satu kali pada satu kali proses checkin-checkout.*
- *Tenant dapat membalas review yang telah disubmit oleh user*

**Backend needs**
- `POST /orders/:id/review`: only the order's owner, only after the check-out date, only for a confirmed or completed order, one review per order (unique on `orderId`).
- `GET /properties/:id/reviews`: public, paginated (shown on the property detail page).
- `GET /tenant/reviews` (paginated) and `POST /tenant/reviews/:id/reply` (owner of the property only).

### 2.4 Report & Analysis (15 points)

**Sales Report**
- *Tenant dapat melihat laporan penjualan*
- *Laporan penjualan berdasarkan : Property; Transaction; User*
- *Sort by : date, total penjualan*
- *Filter by : date (range)*

**Property Report**
- *Tenant dapat melihat properti dan juga kamar yang dimiliki berdasarkan status ketersediaannya dalam bentuk kalender*

**Backend needs**
- `GET /tenant/reports/sales?groupBy=property|transaction|user&startDate=&endDate=&sortBy=date|total&order=`: own data only, counts only confirmed or completed orders, paginated.
- `GET /tenant/reports/availability?month=YYYY-MM&propertyId=`: availability per room per day (booked / blocked / available). Reuse the availability rule from 1.3.

### 2.5 Mentor Evaluation (10 points)
Same as 1.4.

---

## Conflicts in the brief (decide as a team)

| Topic | The brief says | Suggested decision |
|---|---|---|
| Payment deadline | User section: *paling lambat dua jam*; Upload Payment Proof: *sekitar 1 jam* | Use **1 hour** (the scored section) and keep it in config |
| Status after confirmation | *"Dikonfirmasi"* in Order Statuses, *Diproses* in Confirm Payment | One enum value `CONFIRMED`; the frontend can label it "Diproses" |
| Reviews | Main Features: *komentar yang bersifat satu arah*; Review section: *Tenant dapat membalas review* | Build tenant replies (the scored section) |
| Image rules | Profile photo: jpg/jpeg/png/gif, 1MB; payment proof: jpg/png, 1MB; property picture: not stated | Property pictures: jpg/jpeg/png, 1MB |
| Verification expiry | The sentence ends unfinished: *Jika sudah lewat dari satu jam,* | Token expired → show an error and allow resending verification |

---

## Changes needed in the frontend docs

These docs disagree with the brief and should be updated:

1. **Route tree** in [conventions.md](conventions.md) is missing:
   - `/verify-email`
   - `/reset-password` and `/reset-password/confirm`
   - the tenant pages for properties, categories, rooms, availability and peak rates
   - the property availability calendar report
2. **Guest guard:** the verify and reset-password pages must stay reachable from the email links.
3. **Feature list:** add `landing` (the homepage belongs to Feature 1) and a `/payments` gateway callback if a gateway is used.
4. **Folder structure** at the end of [stack.md](stack.md) is out of date (see earlier notes).
