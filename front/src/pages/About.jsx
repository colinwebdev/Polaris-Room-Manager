import { useContext, useEffect } from 'react'
import LabelsContext from '../context/context'

export default function About() {
    let { dispatch } = useContext(LabelsContext)
    useEffect(()=>{
        dispatch({ activePage: 'about' })
    }, [])
    return (
        <main>
            <h1>Room Label Manager</h1>
            <p>Version {__APP_VERSION__}</p>
            <hr />
            <div className='aboutBody'>
                <p>
                    Use the AD sync button in the header to get recently updated
                    data from Active Directory.
                </p>
                <p>
                    Changes made here will automatically sync back to AD without
                    need for extra button pressing.
                </p>
                <p>
                    Note: Only room numbers and room-related data can be
                    modified here. To manage things like title and name, those
                    changes must be made in AD.
                </p>
                <p>Need help? Contact Colin in IT</p>
            </div>
        </main>
    )
}
