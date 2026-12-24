BOOKMARKED — Hosted Books & PDFs Folder
========================================

Drop any legal PDFs here:
- Public-domain classics (Tagore, Austen, Shelley, Doyle, Kafka, etc.)
- Student poetry anthologies, club zines, essays, discussion guides

How to connect a PDF to a book in the 3D Bookstore:
1. Copy the file here, e.g. assets/books/gitanjali.pdf
2. Open data.js and add pdfUrl to the matching book:
     pdfUrl: 'assets/books/gitanjali.pdf'
3. When any student grabs the book and clicks Read in the 3D bookstore,
   the embedded PDF reader opens directly inside the website.

Tip for 500-600 college students:
Keep PDFs under ~10 MB each if storing in GitHub. If your PDF collection
grows larger, upload them to Google Drive / Cloudflare R2 / Supabase Storage
and paste the public HTTPS link into pdfUrl instead.
