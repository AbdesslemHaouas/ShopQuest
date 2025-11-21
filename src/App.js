import React, { useState, useEffect } from "react";
import axios from "axios";
import './App.css';

// Search Component
const Search = ({ onSearch }) => {
  const [query, setQuery] = useState("");
  const [suggestions, setSuggestions] = useState([]);

  const handleSearchChange = async (e) => {
    const input = e.target.value;
    setQuery(input);

    if (input.length > 0) {
      try {
        const response = await axios.get(`http://localhost:5000/api/autocomplete?term=${input}`);
        const cleanedSuggestions = response.data.map(s => s.replace(/product/gi, "").trim()).filter(s => s); // remove empty ones
        setSuggestions(cleanedSuggestions);
      } catch (err) {
        console.error("Error fetching suggestions", err);
      }
    } else {
      setSuggestions([]);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === "Enter" && query.trim()) {
      onSearch(query.trim());
      setSuggestions([]);
    }
  };

  const handleSuggestionClick = (suggestion) => {
    setQuery(suggestion);
    onSearch(suggestion);
    setSuggestions([]);
  };

  const startVoiceSearch = () => {
    const recognition = new (window.SpeechRecognition || window.webkitSpeechRecognition)();
    recognition.lang = "en-US";
    recognition.start();

    recognition.onresult = function(event) {
      const transcript = event.results[0][0].transcript;
      setQuery(transcript);
      onSearch(transcript);
    };

    recognition.onerror = function(event) {
      console.error("Error occurred during voice recognition:", event);
    };
  };

  return (
    <div className="search-container">
      <input
        type="text"
        placeholder="Search for something..."
        value={query}
        onChange={handleSearchChange}
        onKeyDown={handleKeyPress}
      />
      <button onClick={startVoiceSearch} className="voice-search-btn">🎤</button>
      {suggestions.length > 0 && (
        <ul className="suggestions-list">
          {suggestions.map((suggestion, index) => (
            <li key={index} onClick={() => handleSuggestionClick(suggestion)}>
              {suggestion}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

// Product Card Component
const ProductCard = ({ product }) => {
  return (
    <div className="product-card">
      <img src={product.image || "/default-image.jpg"} alt={product.title} />
      <h3>{product.title}</h3>
      <p>{product.description}</p>
      <p><strong>${product.price}</strong></p>
    </div>
  );
};

// Main App Component
const App = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState("");
  const [searchQuery, setSearchQuery] = useState("");

  const categories = [
    "women's clothing",
    "groceries",
    "dress",
    "men's clothing",
    "jewelery",
    "electronics"
  ];

  const handleSearch = async (query) => {
    setLoading(true);
    setHasSearched(true);
    setSearchQuery(query);

    // Handle category search
    const url = selectedCategory
      ? `http://localhost:5000/api/search?q=${query || ""}&category=${selectedCategory}`
      : `http://localhost:5000/api/search?q=${query || ""}`;

    try {
      const response = await axios.get(url);
      // Filter products based on category if category exists in the product data
      const filteredProducts = response.data.filter(product =>
        !selectedCategory || product.category === selectedCategory
      );
      setProducts(filteredProducts);
    } catch (error) {
      console.error("Error fetching products", error);
    }

    setLoading(false);
  };

  const handleCategoryChange = (e) => {
    const category = e.target.value;
    setSelectedCategory(category);
    handleSearch(""); 
  };

  useEffect(() => {
    // Ensure we fetch products if no search term is entered, but a category is selected
    if (selectedCategory) {
      handleSearch(""); // triggers a category-based search
    }
  }, [selectedCategory]);

  return (
    <div className="App">
      <header className="App-header">
        <h1>ShopQuest</h1>
        <p className="slogan">Find It Right — Find It FAST</p>
      </header>

      <div className="controls">
        <Search onSearch={handleSearch} />

        <select
          className="category-select"
          value={selectedCategory}
          onChange={handleCategoryChange}
        >
          <option value="">All Categories</option>
          {categories.map((cat, idx) => (
            <option key={idx} value={cat}>{cat}</option>
          ))}
        </select>
      </div>

      {loading ? (
        <p>Loading...</p>
      ) : (
        <div className="results-container">
          {products.length > 0 ? (
            products.map((product, index) => (
              <ProductCard key={index} product={product} />
            ))
          ) : (
            <p className="no-products-message">
              {hasSearched ? "No products found." : "Search for something to get started."}
            </p>
          )}
        </div>
      )}
    </div>
  );
};

export default App;
