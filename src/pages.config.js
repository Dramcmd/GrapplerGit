/**
 * pages.config.js - Page routing configuration
 * 
 * This file is AUTO-GENERATED. Do not add imports or modify PAGES manually.
 * Pages are auto-registered when you create files in the ./pages/ folder.
 * 
 * THE ONLY EDITABLE VALUE: mainPage
 * This controls which page is the landing page (shown when users visit the app).
 * 
 * Example file structure:
 * 
 *   import HomePage from './pages/HomePage';
 *   import Dashboard from './pages/Dashboard';
 *   import Settings from './pages/Settings';
 *   
 *   export const PAGES = {
 *       "HomePage": HomePage,
 *       "Dashboard": Dashboard,
 *       "Settings": Settings,
 *   }
 *   
 *   export const pagesConfig = {
 *       mainPage: "HomePage",
 *       Pages: PAGES,
 *   };
 * 
 * Example with Layout (wraps all pages):
 *
 *   import Home from './pages/Home';
 *   import Settings from './pages/Settings';
 *   import __Layout from './Layout.jsx';
 *
 *   export const PAGES = {
 *       "Home": Home,
 *       "Settings": Settings,
 *   }
 *
 *   export const pagesConfig = {
 *       mainPage: "Home",
 *       Pages: PAGES,
 *       Layout: __Layout,
 *   };
 *
 * To change the main page from HomePage to Dashboard, use find_replace:
 *   Old: mainPage: "HomePage",
 *   New: mainPage: "Dashboard",
 *
 * The mainPage value must match a key in the PAGES object exactly.
 */
import Community from './pages/Community';
import Compete from './pages/Compete';
import Dashboard from './pages/Dashboard';
import Events from './pages/Events';
import Feed from './pages/Feed';
import Goals from './pages/Goals';
import MyProfile from './pages/MyProfile';
import PublicProfile from './pages/PublicProfile';
import Sessions from './pages/Sessions';
import SocialLinks from './pages/SocialLinks';
import Techniques from './pages/Techniques';
import __Layout from './Layout.jsx';

export const PAGES = {
    "Community": Community,
    "Compete": Compete,
    "Dashboard": Dashboard,
    "Events": Events,
    "Feed": Feed,
    "Goals": Goals,
    "MyProfile": MyProfile,
    "PublicProfile": PublicProfile,
    "Sessions": Sessions,
    "SocialLinks": SocialLinks,
    "Techniques": Techniques,
}

export const pagesConfig = {
    mainPage: "Events",
    Pages: PAGES,
    Layout: __Layout,
};