import List from './pages/List.js';
import Leaderboard from './pages/Leaderboard.js?v=20261230-1';
import Roulette from './pages/Roulette.js';
import About from './pages/About.js';
import Rules from './pages/Rules.js';
import Submit from './pages/Submit.js';
import Admin from './pages/Admin.js';
import Profile from './pages/Profile.js';

export default [
    { path: '/', component: List },
    { path: '/about', component: About },
    { path: '/rules', component: Rules },
    { path: '/submit', component: Submit },
    { path: '/admin', component: Admin },
    { path: '/profile', component: Profile },
    { path: '/leaderboard', component: Leaderboard },
    { path: '/roulette', component: Roulette },
];
