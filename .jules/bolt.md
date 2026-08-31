## 2026-08-31 - [Parallelize PDF page extraction]
**Learning:** Sequential processing in loops for tasks that can be asynchronous (like getting a page and its text content from a PDF) creates a performance bottleneck.
**Action:** When extracting data from independent entities (like pages in a PDF), use `Promise.all` to process them concurrently.
