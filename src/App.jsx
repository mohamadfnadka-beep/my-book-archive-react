import React, { useState, useEffect } from 'react';
import { Search, Plus, Heart, Trash2, Edit3, X, BookOpen, Star } from 'lucide-react';

const API_URL = "https://6a6c75f49939b347ccced5f3.mockapi.io/books";

export default function App() {
  const [books, setBooks] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingBook, setEditingBook] = useState(null);


  const [title, setTitle] = useState('');
  const [author, setAuthor] = useState('');
  const [description, setDescription] = useState('');
  const [coverImage, setCoverImage] = useState('');

  useEffect(() => {
    fetchBooks();
  }, []);

  const fetchBooks = async () => {
    try {
      const response = await fetch(API_URL);
      const data = await response.json();
      setBooks(data);
    } catch (error) {
      console.error('Error fetching books:', error);
    }
  };

  //Handle Create / Update (POST / PUT)
  const handleSubmit = async (e) => {
    e.preventDefault();
    const bookData = {
      title,
      author,
      description,
      coverImage: coverImage || 'https://picsum.photos/200/300',
      isFavorite: editingBook ? editingBook.isFavorite : false,
    };

    try {
      if (editingBook) {
        // Update existing book
        const response = await fetch(`${API_URL}/${editingBook.id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(bookData),
        });
        const updated = await response.json();
        setBooks(books.map((b) => (b.id === updated.id ? updated : b)));
      } else {
        // Create new book
        const response = await fetch(API_URL, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(bookData),
        });
        const newBook = await response.json();
        setBooks([...books, newBook]);
      }
      closeModal();
    } catch (error) {
      console.error('Error saving book:', error);
    }
  };

  const toggleFavorite = async (book) => {
    console.log("Clicked book:", book);
    try {
      const updatedFavoriteStatus = !book.isFavorite;
      const response = await fetch(`${API_URL}/${book.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
    ...book,
    isFavorite: updatedFavoriteStatus,
  }),
});

      if (!response.ok) {
        throw new Error('Failed to update favorite status');
      }

      const updatedBook = await response.json();
        console.log("Updated book from server:", updatedBook);
        setBooks(
        books.map((b) => (String(b.id) === String(updatedBook.id) ? updatedBook : b))
      );
    } catch (error) {
      console.error('Error updating favorite status:', error);
    }
  };
//* delete button
  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this book?')) return;
    try {
      await fetch(`${API_URL}/${id}`, { method: 'DELETE' });
      setBooks(books.filter((b) => b.id !== id));
    } catch (error) {
      console.error('Error deleting book:', error);
    }
  };

  const openModal = (book = null) => {
    if (book) {
      setEditingBook(book);
      setTitle(book.title);
      setAuthor(book.author);
      setDescription(book.description);
      setCoverImage(book.coverImage);
    } else {
      setEditingBook(null);
      setTitle('');
      setAuthor('');
      setDescription('');
      setCoverImage('');
    }
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setEditingBook(null);
  };

  // Filter books by title or author
  const filteredBooks = books.filter(
    (book) =>
      book.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      book.author.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 font-sans">
      {/* Header */}
      <header className="bg-slate-800 border-b border-slate-700 py-6 shadow-md">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row justify-between items-center gap-4">
          <div className="flex items-center gap-2">
            <BookOpen className="w-8 h-8 text-indigo-400" />
            <h1 className="text-2xl font-bold tracking-wide">My Book Archive</h1>
          </div>
          <button
            onClick={() => openModal()}
            className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-500 text-white px-4 py-2 rounded-lg font-medium transition shadow-lg"
          >
            <Plus className="w-5 h-5" /> Add Book
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 py-8">
        {/* Search Bar Filter */}
        <div className="mb-8 relative max-w-md mx-auto">
          <span className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none text-slate-400">
            <Search className="w-5 h-5" />
          </span>
          <input
            type="text"
            placeholder="Filter books by title or author..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-3 bg-slate-800 border border-slate-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 text-slate-100 placeholder-slate-400 shadow-inner"
          />
        </div>

{/* Catalog Grid */}
        {filteredBooks.length === 0 ? (
            <div className="text-center py-16 text-slate-400">
            <p className="text-lg">No books found in your archive.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {filteredBooks.map((book) => (
              <div
                key={book.id}
                className="bg-slate-800 border border-slate-700 rounded-xl overflow-hidden flex flex-col shadow-lg relative transition hover:-translate-y-1"
              >
                {/* Floating Heart Icon */}
                <button
                  onClick={() => toggleFavorite(book)}
                  className="absolute top-3 right-3 z-10 w-8 h-8 rounded-full bg-slate-900/80 backdrop-blur flex items-center justify-center shadow-md border border-slate-700 hover:scale-110 hover:bg-slate-900 transition-all"
                >
                  <Heart
                    className={`w-4 h-4 ${
                      book.isFavorite
                        ? 'fill-rose-500 text-rose-500'
                        : 'text-slate-400'
                    }`}
                  />
                </button>

                {/* Book Cover Image */}
                <div className="h-56 w-full bg-slate-700">
                  <img
                    src={book.coverImage || 'https://picsum.photos/200/300'}
                    alt={book.title}
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      e.target.src = 'https://picsum.photos/200/300';
                    }}
                  />
                </div>

                {/* Text Content */}
                <div className="p-4 flex flex-col flex-grow text-center" dir="rtl">
                  <h3 className="text-lg font-bold text-slate-100 mb-1">
                    {book.title}
                  </h3>
                  <p className="text-sm text-indigo-400 font-medium mb-2">
                    {book.author}
                  </p>
                  <p className="text-xs text-slate-400 line-clamp-3 mb-4 flex-grow">
                    {book.description}
                  </p>

                  {/* Edit/Delete Actions */}
                  <div className="flex justify-center gap-4 pt-3 border-t border-slate-700" dir="ltr">
                    <button
                      onClick={() => openModal(book)}
                      className="p-2 text-slate-400 hover:text-indigo-400 transition"
                      title="Edit Book"
                    >
                      <Edit3 className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleDelete(book.id)}
                      className="p-2 text-slate-400 hover:text-rose-400 transition"
                      title="Delete Book"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
        </main>

      {/* Modal for Add / Edit */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
          <div className="bg-slate-800 border border-slate-700 rounded-2xl w-full max-w-lg p-6 shadow-2xl relative animate-in fade-in zoom-in-95">
            <button
              onClick={closeModal}
              className="absolute top-4 right-4 text-slate-400 hover:text-white"
            >
              <X className="w-6 h-6" />
            </button>

            <h2 className="text-xl font-bold mb-4">
              {editingBook ? 'Edit Book' : 'Add New Book'}
            </h2>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-1">
                  Title *
                </label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                  placeholder="Book title"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-300 mb-1">
                  Author *
                </label>
                <input
                  type="text"
                  required
                  value={author}
                  onChange={(e) => setAuthor(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                  placeholder="Author name"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-300 mb-1">
                  Description
                </label>
                <textarea
                  rows="3"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:outline-none resize-none"
                  placeholder="Short description..."
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-300 mb-1">
                  Cover Image URL
                </label>
                <input
                  type="url"
                  value={coverImage}
                  onChange={(e) => setCoverImage(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                  placeholder="https://picsum.photos/200/300"
                />
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-slate-700">
                <button
                  type="button"
                  onClick={closeModal}
                  className="px-4 py-2 rounded-lg bg-slate-700 hover:bg-slate-600 text-white font-medium transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-medium transition shadow-lg"
                >
                  Save
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}