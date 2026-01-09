import { BrowserRouter, Routes, Route } from 'react-router-dom'
import './assets/css/style.css'
import { LabelsProvider } from './context/context'
import Header from './components/Header'
import ClickCheck from './components/ClickCheck'
import Home from './pages/Home'
import StatBar from './components/StatBar'
import AddRoom from './pages/AddRoom'
// import Settings from './pages/Settings'
// import About from './pages/About'
import EditUser from './pages/EditUser'
// import Map from './pages/Map'

function App() {
    return (
        <LabelsProvider>
            <BrowserRouter>
                <Header />
                <ClickCheck>
                    <Routes>
                        <Route path='/' element={<Home />} />
                        <Route path='/add' element={<AddRoom key='add' />} />
                        <Route path='/edit/:userID' element={<EditUser key='edit' />} />
                        {/* <Route path='/settings' element={<Settings />} />
                        <Route path='/about' element={<About />} />
                        <Route path='/map' element={<Map />} /> */}
                    </Routes>
                </ClickCheck>
                <StatBar />
            </BrowserRouter>
        </LabelsProvider>
    )
}

export default App
