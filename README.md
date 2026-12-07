# Pawpaw

Pawpaw adalah kucing pixel art yang berasal dari foto kucing Hadi. Versi pertama ditargetkan untuk desktop Windows 64-bit (x64).

![Animasi Pawpaw duduk, berjalan, dan berkedip](docs/pawpaw-preview.gif)

## Cara install di Windows


1. Buka [GitHub Releases](https://github.com/hadiindrawan/cozy-cat/releases).
2. Buka rilis terbaru, lalu di bagian **Assets** pilih file yang berakhiran `-setup.exe` untuk Windows x64.
3. Buka file yang sudah diunduh dan ikuti langkah di installer sampai selesai.
4. Buka menu **Start**, cari **Pawpaw**, lalu jalankan. Pawpaw akan muncul di desktop.

## Build dari source

Di PowerShell Windows x64, gunakan Node yang memenuhi versi Vite dalam lockfile, Rust stable MSVC, Microsoft C++ Build Tools dengan Windows SDK, dan WebView2. [Panduan setup Windows](docs/plan/init.md#build-on-hadis-pc)

1. Jalankan `npm ci` dari folder repo.
2. Jalankan `npm run tauri dev` untuk membuka Pawpaw saat development.
3. Tutup sesi dev, lalu jalankan `npx tauri build --bundles nsis`. (Di Windows PowerShell 5.1, `npm run tauri build -- --bundles nsis` gagal karena PowerShell membuang `--`.)
4. Cari installer di `src-tauri/target/release/bundle/nsis/`.

## Interaksi

Pawpaw bisa diam, jalan, bereaksi saat diklik, dipindah dengan drag, dan ikut mengetik di keyboard mininya selama kamu mengetik di app mana pun (sampai 3 detik setelah tombol terakhir). Pawpaw tidak memasang keyboard hook: ia hanya membaca waktu input terakhir dari Windows, jadi tombol apa yang ditekan tidak pernah dibaca. Scroll mouse juga bisa terhitung sebagai mengetik. Drag sambil dikocok bikin Pawpaw pusing. MVP menggunakan Tauri 2, React, TypeScript, dan Rust. Lihat [rencana pengembangan](docs/plan/init.md).
