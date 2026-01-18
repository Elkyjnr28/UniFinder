import React, { useEffect, useState } from "react";
import "./App.css";

const App = () => {
  const [country, setCountry] = useState("");
  const [searchCountry, setSearchCountry] = useState("");
  const [universities, setUniversities] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!searchCountry.trim()) return;

    const fetchUniversities = async () => {
      setLoading(true);
      setError("");
      setUniversities([]);

      try{
        // Encode `searchCountry` so spaces and special characters produce a
        // valid URL instead of breaking the request.
        const response = await fetch(
          `http://universities.hipolabs.com/search?country=${encodeURIComponent(searchCountry)}`
        );

        if (!response.ok) {
          throw new Error(`Network error: ${response.status}`);
        }

        const data = await response.json();

        if (data.length === 0) {
          // Use `searchCountry` here because that's the value we actually searched for (it may differ from the live `country` input).
          setError(`No universities found in "${searchCountry}".`);
        } else {
          setUniversities(data);
        }
      } catch (error) {
        console.error("Error fetching universities:", error);
        setError("Unable to fetch data. Please check your connection or try again later.");
      } finally {
        setLoading(false);
      }
    };

    fetchUniversities();
  }, [searchCountry]);

  const handleSearch = () => {
    if (!country.trim()){
      setError("Please enter a country name.");
      return;
    }
    setSearchCountry(country.trim());
  }

  return(
    <div className="container">
      <h1 className="web-name">UNI-<span>FINDER</span></h1>
      <div className="searchBar">
        <div>
          <input type="text" 
          placeholder="Enter Country name..." 
          value={country}
          onChange={(e) => {
            const value = e.target.value;
            setCountry(value);

            if (value.trim() === ""){
              setUniversities([]);
              setError("");
            }
          }} />

          <span>
            <button className="searchbtn" onClick={handleSearch}>Search</button>
          </span>
        </div>
      </div>

      {error && <p className="error-message">{error}</p>}

      {loading && <p>Loading Universities...</p>}

      <div className="cardContainer">
        {universities.map((uni, index) => {
          const name = uni.name || "";
          const words = name.split(/\s+/).filter(Boolean);
          // Build initials from up to the first three words. Fallback to the first character or '?' so we never try to access undefined
          // indices (this prevented runtime errors previously).
          const initials =
            words.slice(0, 3).map((w) => w[0]).join("") || name.charAt(0) || "?";
          // Provide safe fallbacks for domains/web_pages/alpha_two_code so rendering doesn't fail when those fields are missing.
          const domain = uni.domains?.[0] || "N/A";
          const website = uni.web_pages?.[0] || "";
          const countryCode = uni.alpha_two_code || "";

          // key added so React can track list items reliably
          return (
            <div className="card" key={`${name}-${index}`}>
              <div className="header">
                <div className="logo">
                  <span>{initials}</span>
                </div>
                <div className="uni_txt">
                  <h2 className="uni-name">{name}</h2>
                  <p className="uni-country">
                    <span className="uni-country-code">{countryCode}</span>
                    <span className="uni-country-name">{uni.country}</span>
                  </p>
                </div>
              </div>

              <div className="card-body">
                <div className="uni-info">
                  <span className="info-label">Country:</span>
                  <span className="info-value">{uni.country}</span>
                </div>

                <hr />

                <div className="uni-info">
                  <span className="info-label">Domain:</span>
                  <span className="info-value">{domain}</span>
                </div>

                <hr />

                <div className="uni-info">
                  <span className="info-label">Website:</span>
                  {website ? (
                    <a href={website} target="_blank" rel="noreferrer" className="info-value website-link">
                      {website}
                    </a>
                  ) : (
                    <span className="info-value">N/A</span>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  )
}

export default App;