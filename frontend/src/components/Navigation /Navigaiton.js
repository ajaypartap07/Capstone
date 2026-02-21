import React from 'react';
import { NavLink } from 'react-router-dom';
import './Navigation.css';

export default function Navigation() {
    return (
        <nav className="navigation">
        <div className="logo">Rock Classifier</div>
        <ul className="nav-links">
          <li>
            <NavLink exact to="/" activeClassName="active">
              Home
            </NavLink>
          </li>
          <li>
            <NavLink to="/upload" activeClassName="active">
              Upload
            </NavLink>
          </li>
          <li>
            <NavLink to="/results" activeClassName="active">
              Results
            </NavLink>
          </li>
          <li>
            <NavLink to="/history" activeClassName="active">
              History
            </NavLink>
          </li>
        </ul>
      </nav>
    );
};