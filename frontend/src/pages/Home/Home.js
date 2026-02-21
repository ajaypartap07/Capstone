import React, {useEffect} from "react";
import './Home.css'

function Home() {
    return (
        <div className="home-container">
          {/* Header Section */}
          <header className="hero-section">
            <h1>Rock Classifier System</h1>
            <p>
                Transform your mining operations with AI-driven rock classification. 
                Our system reduces manual sorting, minimizes equipment blockages, and enhances 
                safety by identifying and categorizing rock sizes from the images. Prevent costly downtime, 
                improve workflow efficiency, and ensure consistent processing with this innovative solution.
            </p>    
          </header>
    
          {/* Navigation Links */}
          <nav className="quick-links">
            <a href="/upload" className="link-card">
              <h3>Start</h3>
              <p>Start classifying rock fragments by uploading images.</p>
            </a>
            <a href="/help" className="link-card">
              <h3>Help</h3>
              <p>Learn how to use the system effectively.</p>
            </a>
            <a href="/about" className="link-card">
              <h3>About</h3>
              <p>Discover the purpose and technology behind this project.</p>
            </a>
          </nav>
    
          {/* Footer */}
          <footer className="footer">
            <p>© 2025 Rock Classifier System - Designed by Almat Bolatbekov & Ajay Ludher</p>
            <p>
              For support, contact us at <a href="mailto:support@rockclassifier.com">support@rockclassifier.com</a>
            </p>
          </footer>
        </div>
      );
}

export default Home;