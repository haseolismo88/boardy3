# Boardy Storyboard by AI Academy

Ekstrak ZIP dan masukkan kandungan folder boardy-storyboard ke root GitHub. Import repo di Vercel sebagai Vite. Pastikan package.json, src dan api berada di root projek.

Tetapkan OPENAI_API_KEY dalam Vercel Environment Variables. OPENAI_BASE_URL lalai ialah https://api.openai.com/v1. Jika menggunakan penyedia serasi OpenAI, gunakan URL asas dan kunci milik penyedia tersebut. Jangan commit kunci atau gunakan awalan VITE_. Deploy semula selepas perubahan.

Model dikunci kepada asai/gpt-6.1-sol. Sahkan akses dengan penyedia. Teks dan analisis memerlukan /chat/completions dengan vision dan JSON object. Imej memerlukan /responses dengan tool image_generation (JPEG). Nisbah imej bergantung pada sokongan penyedia. Tiada pertukaran model automatik. Uji satu prompt JSON dan satu storyboard dengan gambar rujukan.

Untuk pembangunan gunakan npm install dan npx vercel dev dengan .env.local. npm run build menghasilkan dist. Fungsi awam menggunakan kuota pemilik. Hadkan akses atau kadar permintaan sebelum berkongsi secara umum.
