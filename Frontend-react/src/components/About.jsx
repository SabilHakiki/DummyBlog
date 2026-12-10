function About() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
        Tentang DummyBlog
      </h1>
      <div className="prose mt-6 max-w-none dark:prose-invert">
        <p>
          DummyBlog adalah blog pengembangan web yang membahas desain web,
          UI/UX, server, machine learning, CSS, dan pengembangan web secara
          umum. Artikel-artikel di sini ditulis oleh para penulis yang
          terdaftar dan dapat dikomentari, disimpan, serta diikuti
          pembacanya.
        </p>
        <p>
          Tertarik menulis? Buat akun, minta admin menaikkan rolemu menjadi
          penulis, lalu mulai terbitkan artikel pertamamu.
        </p>
      </div>
    </div>
  );
}

export default About;
