import List from './pages/List.js';
import Leaderboard from './pages/Leaderboard.js';
import Roulette from './pages/Roulette.js';
import About from './pages/About.js';
import Rules from './pages/Rules.js';
import Submit from './pages/Submit.js?v=20261228-3';
import Admin from './pages/Admin.js?v=20261228-3';

export default [
    { path: '/', redirect: '/list' },
    { path: '/list', component: List },
    { path: '/about', component: About },
    { path: '/rules', component: Rules },
    { path: '/submit', component: Submit },
    { path: '/admin', component: Admin },
    { path: '/leaderboard', component: Leaderboard },
    { path: '/roulette', component: Roulette },
];
