import React, { useState, useEffect } from 'react';

// Fallback dummy data in case your Google Sheet is empty to start
const FALLBACK_POSTS = [
  {
    id: '1',
    area: 'Area 10',
    category: 'Open House / Broker Open',
    title: 'Modern Craftsman with Ocean Views',
    address: '452 Ocean Breeze Way',
    price: '$1,250,000',
    description: 'Hosting a broker open this Tuesday from 11 AM - 1 PM. Catered lunch provided by local lender.',
    agent: 'Sarah Jenkins, Coldwell Banker',
    bac: '2.5%',
    date: 'Just now'
  }
];

export default function RealtorDashboard() {
  
  // ==========================================
  // PASTE YOUR GOOGLE WEB APP URL RIGHT HERE:
  // ==========================================
  const GOOGLE_SCRIPT_URL = "PASTE_YOUR_SCRIPT_URL_HERE";

  // State management
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedArea, setSelectedArea] = useState('Area 10');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [isModalOpen, setIsModalOpen] = useState(false);
  
  // Form State
  const [newPost, setNewPost] = useState({
    area: 'Area 10',
    category: 'Open House / Broker Open',
    title: '',
    address: '',
    price: '',
    description: '',
    bac: '',
    agent: 'Logged-in Agent (You)'
  });

  // Unique list of main areas 10-30
  const mainAreas = ['Area 10', 'Area 20', 'Area 30'];
  
  // Category tabs
  const categories = [
    'All', 
    'Open House / Broker Open', 
    'Looking for Off-Market (Want)', 
    'Offering Off-Market (Have)', 
    'Other'
  ];

  // FETCH DATA FROM GOOGLE SHEETS ON LOAD
  useEffect(() => {
    if (!GOOGLE_SCRIPT_URL || GOOGLE_SCRIPT_URL.includes("https://script.google.com/macros/s/AKfycbwGU-9fSL4S6KlT9tKAtJuQ6m6KMfPotJ-KiUQYTUR0iYVWq9ExS7ftcN0uTGfU08Bf4Q/exec")) {
      setPosts(FALLBACK_POSTS);
      setLoading(false);
      return;
    }

    fetch(GOOGLE_SCRIPT_URL)
      .then(response => response.json())
      .then(data => {
        // Reverse so newest entries display first
        setPosts(data.length > 0 ? data.reverse() : FALLBACK_POSTS);
        setLoading(false);
      })
      .catch(error => {
        console.error("Error fetching sheet:", error);
        setPosts(FALLBACK_POSTS);
        setLoading(false);
      });
  }, []);

  // Filter posts based on sidebar and top tab selection
  const filteredPosts = posts.filter(post => {
    const matchesArea = post.area === selectedArea;
    const matchesCategory = selectedCategory === 'All' || post.category === selectedCategory;
    return matchesArea && matchesCategory;
  });

  // HANDLE SUBMIT (PUSH TO GOOGLE SHEETS)
  const handleSubmit = (e) => {
    e.preventDefault();
    
    const postToAdd = {
      id: Date.now().toString(),
      ...newPost,
      date: new Date().toLocaleDateString()
    };

    // Update screen immediately so it feels fast
    setPosts([postToAdd, ...posts]);
    setIsModalOpen(false);

    // Reset form fields
    setNewPost({
      area: selectedArea,
      category: 'Open House / Broker Open',
      title: '',
      address: '',
      price: '',
      description: '',
      bac: '',
      agent: 'Logged-in Agent (You)'
    });

    // Send it to the Google Sheet API in the background
    if (GOOGLE_SCRIPT_URL && !GOOGLE_SCRIPT_URL.includes("PASTE_YOUR_SCRIPT_URL")) {
      fetch(GOOGLE_SCRIPT_URL, {
        method: 'POST',
        body: JSON.stringify(postToAdd)
      })
      .then(response => response.json())
      .then(data => console.log("Saved to Google Sheet successfully!"))
      .catch(error => console.error("Error saving to sheet:", error));
    }
  };

  return (
    <div className="flex h-screen bg-gray-50 text-gray-900 font-sans">
      
      {/* 1. LEFT SIDEBAR */}
      <aside className="w-64 bg-white border-r border-gray-200 flex flex-col hidden md:flex">
        <div className="p-5 border-b border-gray-200">
          <h1 className="text-xl font-bold tracking-tight text-blue-600">RealtyNet Private</h1>
          <p className="text-xs text-gray-500 mt-1">Independent Agent Exchange</p>
        </div>
        <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
          <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider px-3 mb-2">MLS Main Areas</p>
          {mainAreas.map((area) => (
            <button
              key={area}
              onClick={() => { setSelectedArea(area); setSelectedCategory('All'); }}
              className={`w-full text-left px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                selectedArea === area 
                  ? 'bg-blue-50 text-blue-700 font-semibold' 
                  : 'text-gray-600 hover:bg-gray-100'
              }`}
            >
              {area}
            </button>
          ))}
        </nav>
      </aside>

      {/* MAIN CONTENT WORKSPACE */}
      <div className="flex-1 flex flex-col overflow-hidden">
        
        {/* TOP APP BAR (Mobile Nav & Title) */}
        <header className="bg-white border-b border-gray-200 p-4 flex items-center justify-between md:justify-end">
          <div className="md:hidden">
            <select 
              value={selectedArea} 
              onChange={(e) => { setSelectedArea(e.target.value); setSelectedCategory('All'); }}
              className="bg-gray-100 border-none rounded-lg p-2 text-sm font-semibold text-gray-700"
            >
              {mainAreas.map(area => <option key={area} value={area}>{area}</option>)}
            </select>
          </div>
          <div className="text-sm font-medium text-gray-500">
            Viewing: <span className="text-gray-900 font-bold">{selectedArea}</span>
          </div>
        </header>

        {/* 2. TOP FILTER BAR */}
        <section className="bg-white border-b border-gray-200 overflow-x-auto whitespace-nowrap px-6 py-3 scrollbar-none">
          <div className="flex space-x-2">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-4 py-1.5 rounded-full text-xs font-medium border transition-all ${
                  selectedCategory === cat
                    ? 'bg-gray-900 border-gray-900 text-white shadow-sm'
                    : 'bg-white border-gray-200 text-gray-600 hover:border-gray-300'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </section>

        {/* 3. PROPERTY CARDS FEED */}
        <main className="flex-1 overflow-y-auto p-6 bg-gray-50">
          <div className="max-w-3xl mx-auto space-y-4">
            {loading ? (
              <div className="text-center py-12 text-sm text-gray-500">Loading exchange feed...</div>
            ) : filteredPosts.length > 0 ? (
              filteredPosts.map((post) => (
                <div key={post.id} className="bg-white rounded-xl border border-gray-200 shadow-sm hover:shadow-md transition-shadow p-5 relative overflow-hidden">
                  
                  <div className="flex justify-between items-start gap-4 mb-2">
                    <div>
                      <span className="inline-block text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded bg-gray-100 text-gray-600 mb-1">
                        {post.category}
                      </span>
                      <h3 className="text-lg font-bold text-gray-900 leading-tight">{post.title}</h3>
                      <p className="text-sm text-gray-500 font-medium">{post.address}</p>
                    </div>
                    
                    {/* COMPENSATION BADGE */}
                    <div className="bg-emerald-50 border border-emerald-200 rounded-lg p-2 text-right min-w-[110px] shadow-sm">
                      <p className="text-[10px] text-emerald-700 font-bold uppercase tracking-wide">BAC Offered</p>
                      <p className="text-base font-extrabold text-emerald-600">{post.bac}</p>
                    </div>
                  </div>

                  <p className="text-sm text-gray-600 mt-3 line-clamp-3 bg-gray-50 p-3 rounded-lg border border-gray-100">
                    {post.description}
                  </p>

                  <div className="flex justify-between items-center mt-4 pt-3 border-t border-gray-100 text-xs text-gray-500">
                    <div>
                      Post Price: <span className="font-semibold text-gray-800">{post.price}</span>
                    </div>
                    <div className="text-right">
                      <p className="font-medium text-gray-700">{post.agent}</p>
                      <p className="text-[10px] text-gray-400">{post.date} • {post.area}</p>
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <div className="text-center py-12 bg-white rounded-xl border border-dashed border-gray-300">
                <p className="text-gray-500 text-sm">No active updates matching this filter in {selectedArea}.</p>
              </div>
            )}
          </div>
        </main>

        {/* 4. FLOATING ACTION BUTTON */}
        <button
          onClick={() => setIsModalOpen(true)}
          className="fixed bottom-6 right-6 bg-blue-600 hover:bg-blue-700 text-white font-semibold px-5 py-3 rounded-full shadow-lg hover:shadow-xl transition-all flex items-center space-x-2 z-40"
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
            <path fillRule="evenodd" d="M10 3a1 1 0 011 1v5h5a1 1 0 110 2h-5v5a1 1 0 11-2 0v-5H4a1 1 0 110-2h5V4a1 1 0 011-1z" clipRule="evenodd" />
          </svg>
          <span>New Post</span>
        </button>

        {/* POSTING MODAL DIALOG */}
        {isModalOpen && (
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-xl shadow-2xl max-w-lg w-full max-h-[90vh] overflow-y-auto border border-gray-100">
              <div className="p-6 border-b border-gray-100 flex justify-between items-center">
                <h2 className="text-xl font-bold text-gray-900">Create Private Exchange Post</h2>
                <button onClick={() => setIsModalOpen(false)} className="text-gray-400 hover:text-gray-600">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
              
              <form onSubmit={handleSubmit} className="p-6 space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-gray-500 mb-1">Target Area</label>
                    <select
                      value={newPost.area}
                      onChange={(e) => setNewPost({...newPost, area: e.target.value})}
                      className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none"
                    >
                      {mainAreas.map(area => <option key={area} value={area}>{area}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-gray-500 mb-1">Sub-Category</label>
                    <select
                      value={newPost.category}
                      onChange={(e) => setNewPost({...newPost, category: e.target.value})}
                      className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none"
                    >
                      {categories.filter(c => c !== 'All').map(cat => <option key={cat} value={cat}>{cat}</option>)}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-gray-500 mb-1">Title / Headline</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g., Waterfront Broker Open Tuesday"
                    value={newPost.title}
                    onChange={(e) => setNewPost({...newPost, title: e.target.value})}
                    className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-gray-500 mb-1">Address / Location</label>
                    <input
                      type="text"
                      required
                      placeholder="Street address or target zone"
                      value={newPost.address}
                      onChange={(e) => setNewPost({...newPost, address: e.target.value})}
                      className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-gray-500 mb-1">Price / Budget Range</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g., $900,000 or Target Budget"
                      value={newPost.price}
                      onChange={(e) => setNewPost({...newPost, price: e.target.value})}
                      className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none"
                    />
                  </div>
                </div>

                {/* COMPENSATION FIELD */}
                <div className="bg-emerald-50 border border-emerald-100 rounded-lg p-4">
                  <label className="block text-xs font-bold uppercase tracking-wider text-emerald-800 mb-0.5">
                    Buyer Broker Compensation Offered
                  </label>
                  <p className="text-[11px] text-emerald-600 mb-2">
                    State percentage or dollar amount explicitly authorized by your seller client.
                  </p>
                  <input
                    type="text"
                    required
                    placeholder="e.g., 2.5%, 3%, or $10,000 Flat"
                    value={newPost.bac}
                    onChange={(e) => setNewPost({...newPost, bac: e.target.value})}
                    className="w-full rounded-lg border border-emerald-300 bg-white px-3 py-2 text-sm font-semibold text-emerald-900 outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-gray-500 mb-1">Description & Logistics</label>
                  <textarea
                    rows={4}
                    required
                    placeholder="Provide specific property features, criteria requirements, timelines, or viewing instructions..."
                    value={newPost.description}
                    onChange={(e) => setNewPost({...newPost, description: e.target.value})}
                    className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none"
                  />
                </div>

                <div className="flex space-x-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setIsModalOpen(false)}
                    className="w-1/2 border border-gray-300 text-gray-700 font-medium py-2.5 rounded-lg text-sm hover:bg-gray-50"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="w-1/2 bg-blue-600 text-white font-semibold py-2.5 rounded-lg text-sm hover:bg-blue-700 shadow"
                  >
                    Publish Post
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}