import React from 'react';
import './About.css';

function About() {
  return (
    <div className="about-page">
      <header className="hero">
        <h1>About the Rock Classifier System</h1>
        <p>
          An AI-powered tool revolutionizing mining operations by automating rock size classification for enhanced safety and efficiency.
        </p>
      </header>

      <section className="system-overview">
        <h2>System Overview</h2>
        <p>
          The Rock Classifier System leverages advanced machine learning to classify rock fragments in real time. By integrating AI and intuitive web-based tools, the system ensures consistent rock processing and reduces operational risks.
        </p>
      </section>

      <section className="problem-solution">
        <div className="problem">
          <h2>The Problem</h2>
          <p>
            Mining operations often suffer from inefficiencies, equipment blockages, and safety risks caused by inconsistent rock size classification. Manual methods exacerbate these issues, leading to costly delays and increased wear on machinery.
          </p>
        </div>
        <div className="solution">
          <h2>Our Solution</h2>
          <p>
            The Rock Classifier automates rock classification using the YOLOv8 model, categorizing rocks into predefined size groups (Gravel, Small, Medium, Large). This reduces manual intervention, prevents equipment damage, and enhances workflow efficiency.
          </p>
        </div>
      </section>
      <section className="features">
        <h2>Key Features</h2>
        <ul className="features-list">
            <li>
            <strong>Real-Time Classification:</strong> Instantly categorize rocks into predefined size groups.
            </li>
            <li>
            <strong>Seamless Integration:</strong> Easily integrates with existing mining workflows.
            </li>
            <li>
            <strong>User-Friendly Dashboard:</strong> Simple interface to view classification results.
            </li>
            <li>
            <strong>Automated Alerts:</strong> Receive notifications for oversized rocks to prevent damage.
            </li>
            <li>
            <strong>Enhanced Safety:</strong> Reduces manual handling and improves worker safety.
            </li>
        </ul>
        </section>



      <section className="technology">
        <h2>Technology Stack</h2>
        <div className="tech-grid">
          <div>
            <h3>Frontend</h3>
            <p>React, Material UI</p>
          </div>
          <div>
            <h3>Backend</h3>
            <p>Python, Flask, YOLOv8</p>
          </div>
          <div>
            <h3>Infrastructure</h3>
            <p>AWS EC2, S3, DynamoDB</p>
          </div>
        </div>
      </section>

      <section className="future-work">
        <h2>Future Enhancements</h2>
        <p>
          Future plans include enhancing dataset diversity, improving real-time processing under extreme conditions, and adding support for additional rock categories.
        </p>
      </section>

      <footer>
        <p>© 2025 Rock Classifier System - Designed by Almat Bolatbekov</p>
      </footer>
    </div>
  );
};

export default About;
