import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Login from './Pages/Login';
import HomePage from './Pages/HomePage';
import CompleteSignin from './Pages/CompleteSignup';
import HallOfFame from './Pages/HallOfFame';
import FlagDashboard from './Pages/FlagDashboard';
import AnnouncementPage from './Pages/AnnouncementPage';


//Lets start the engine:))
function App() {
  return (
    //Dont need any other wraps, atleast for now
    <Router>
      <Routes>
        <Route path="/" element={<Login />} />  
        <Route path="/complete-signin" element={<CompleteSignin/>}/>
        <Route path="/home" element={<HomePage />} />
        <Route path="/halloffame" element={<HallOfFame />} />
        <Route path="/admin/flags" element={<FlagDashboard />} />
        <Route path="/admin/announcement" element={<AnnouncementPage />} />
      </Routes>
    </Router>
  );
}

export default App;
